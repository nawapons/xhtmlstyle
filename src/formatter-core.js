(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.XhtmlFormatter = factory();
    }
}(typeof globalThis === 'object' ? globalThis : this, function () {
    const DEFAULT_OPTIONS = Object.freeze({
        indentSize: 4,
        minSpacesBeforeEquals: 3,
        spaceAfterEquals: 1,
        mode: 'multiline-only',
        backup: true
    });
    const RAW_BLOCK_TAGS = new Set(['script', 'style', 'textarea']);

    function validateInteger(name, value, min, max) {
        if (!Number.isInteger(value) || value < min || value > max) {
            throw new RangeError(name + ' must be an integer between ' + min + ' and ' + max);
        }
        return value;
    }

    function normalizeOptions(customOptions = {}) {
        if (customOptions === null || typeof customOptions !== 'object') {
            throw new TypeError('options must be an object');
        }
        const options = { ...DEFAULT_OPTIONS, ...customOptions };
        if (options.mode !== 'multiline-only' && options.mode !== 'all') {
            throw new RangeError('mode must be multiline-only or all');
        }
        return {
            ...options,
            indentSize: validateInteger('indentSize', options.indentSize, 0, 32),
            minSpacesBeforeEquals: validateInteger('minSpacesBeforeEquals', options.minSpacesBeforeEquals, 0, 64),
            spaceAfterEquals: validateInteger('spaceAfterEquals', options.spaceAfterEquals, 0, 16)
        };
    }

    function findTagEnd(xhtml, start) {
        let quote = null;
        for (let index = start + 1; index < xhtml.length; index++) {
            const char = xhtml[index];
            if (quote) {
                if (char === quote && xhtml[index - 1] !== '\\') quote = null;
            } else if (char === '"' || char === "'") {
                quote = char;
            } else if (char === '>') {
                return index + 1;
            }
        }
        return xhtml.length;
    }

    function tagNameFromOpenTag(raw) {
        const match = raw.match(/^<\s*([^\s/>]+)/);
        return match ? match[1].toLowerCase() : '';
    }

    function tokenize(xhtml) {
        if (typeof xhtml !== 'string') throw new TypeError('content must be a string');
        let index = 0;
        const tokens = [];
        const len = xhtml.length;

        while (index < len) {
            if (xhtml.startsWith('<!--', index)) {
                let end = xhtml.indexOf('-->', index + 4);
                end = end === -1 ? len : end + 3;
                tokens.push({ type: 'comment', raw: xhtml.slice(index, end) });
                index = end;
                continue;
            }
            if (xhtml.startsWith('<![CDATA[', index)) {
                let end = xhtml.indexOf(']]>', index + 9);
                end = end === -1 ? len : end + 3;
                tokens.push({ type: 'cdata', raw: xhtml.slice(index, end) });
                index = end;
                continue;
            }
            if (xhtml.startsWith('<?', index)) {
                let end = xhtml.indexOf('?>', index + 2);
                end = end === -1 ? len : end + 2;
                tokens.push({ type: 'pi', raw: xhtml.slice(index, end) });
                index = end;
                continue;
            }
            if (xhtml.slice(index, index + 9).toUpperCase() === '<!DOCTYPE') {
                const end = findTagEnd(xhtml, index);
                tokens.push({ type: 'doctype', raw: xhtml.slice(index, end) });
                index = end;
                continue;
            }
            if (xhtml.startsWith('</', index)) {
                const end = findTagEnd(xhtml, index);
                tokens.push({ type: 'tag_close', raw: xhtml.slice(index, end) });
                index = end;
                continue;
            }
            if (xhtml[index] === '<') {
                const end = findTagEnd(xhtml, index);
                const raw = xhtml.slice(index, end);
                tokens.push({ type: 'tag_open', raw });
                index = end;

                const blockName = tagNameFromOpenTag(raw);
                if (RAW_BLOCK_TAGS.has(blockName) && !/\/\s*>$/.test(raw.trim())) {
                    const closePattern = new RegExp('</\\s*' + blockName + '\\s*>', 'ig');
                    closePattern.lastIndex = index;
                    const closeMatch = closePattern.exec(xhtml);
                    const blockEnd = closeMatch ? closeMatch.index + closeMatch[0].length : len;
                    if (blockEnd > index) {
                        tokens.push({ type: 'raw_block', raw: xhtml.slice(index, blockEnd) });
                        index = blockEnd;
                    }
                }
                continue;
            }

            let nextOpen = xhtml.indexOf('<', index);
            if (nextOpen === -1) nextOpen = len;
            tokens.push({ type: 'text', raw: xhtml.slice(index, nextOpen) });
            index = nextOpen;
        }
        return tokens;
    }

    function parseTag(tagRaw) {
        let index = 1;
        const len = tagRaw.length;
        while (index < len && /\s/.test(tagRaw[index])) index++;
        const nameStart = index;
        while (index < len && !/\s|\/|>/.test(tagRaw[index])) index++;
        const name = tagRaw.slice(nameStart, index);
        const attributes = [];

        while (index < len) {
            while (index < len && /\s/.test(tagRaw[index])) index++;
            if (index >= len || tagRaw[index] === '/' || tagRaw[index] === '>') break;
            const attrNameStart = index;
            while (index < len && !/\s|=|\/|>/.test(tagRaw[index])) index++;
            const attrName = tagRaw.slice(attrNameStart, index);
            while (index < len && /\s/.test(tagRaw[index])) index++;

            let value = null;
            if (tagRaw[index] === '=') {
                index++;
                while (index < len && /\s/.test(tagRaw[index])) index++;
                if (tagRaw[index] === '"' || tagRaw[index] === "'") {
                    const quote = tagRaw[index];
                    const valueStart = index++;
                    while (index < len) {
                        if (tagRaw[index] === quote && tagRaw[index - 1] !== '\\') {
                            index++;
                            break;
                        }
                        index++;
                    }
                    value = tagRaw.slice(valueStart, index);
                } else {
                    const valueStart = index;
                    while (index < len && !/\s|\/|>/.test(tagRaw[index])) index++;
                    value = tagRaw.slice(valueStart, index);
                }
            }
            if (attrName) attributes.push({ name: attrName, value });
        }
        return { name, attributes, isSelfClosing: /\/\s*>$/.test(tagRaw.trim()) };
    }

    function isNamespace(name) {
        return name === 'xmlns' || name.startsWith('xmlns:');
    }

    function formatTag(parsedTag, parentIndentation = '', customOptions = {}) {
        const options = normalizeOptions(customOptions);
        const { name, attributes, isSelfClosing } = parsedTag;
        if (attributes.length === 0) return '<' + name + (isSelfClosing ? ' />' : '>');

        const attrIndent = parentIndentation + ' '.repeat(options.indentSize);
        const namespaces = attributes.filter(attr => isNamespace(attr.name));
        const normalAttrs = attributes.filter(attr => !isNamespace(attr.name));
        const lines = [];

        if (normalAttrs.length === 0 && namespaces.length > 0) {
            for (const attr of namespaces) {
                lines.push(attr.name + (attr.value === null ? '' : '=' + attr.value));
            }
        } else {
            const maxNameLength = Math.max(...normalAttrs.map(attr => attr.name.length), 0);
            const targetEqualsColumn = maxNameLength + options.minSpacesBeforeEquals;
            for (const attr of attributes) {
                if (isNamespace(attr.name)) {
                    lines.push(attr.name + (attr.value === null ? '' : '=' + attr.value));
                } else if (attr.value === null) {
                    lines.push(attr.name);
                } else {
                    const padding = ' '.repeat(targetEqualsColumn - attr.name.length);
                    lines.push(attr.name + padding + '=' + ' '.repeat(options.spaceAfterEquals) + attr.value);
                }
            }
        }

        return '<' + name + lines.map(line => '\n' + attrIndent + line).join('') + (isSelfClosing ? ' />' : '>');
    }

    function getIndentation(tokens, index) {
        const previous = tokens[index - 1];
        if (!previous || previous.type !== 'text') return '';
        const lines = previous.raw.split(/\r?\n/);
        const match = lines[lines.length - 1].match(/^[ \t]*/);
        return match ? match[0] : '';
    }

    function formatXhtml(content, customOptions = {}) {
        if (typeof content !== 'string') throw new TypeError('content must be a string');
        const options = normalizeOptions(customOptions);
        const tokens = tokenize(content);
        let formatted = '';
        let changeCount = 0;

        for (let index = 0; index < tokens.length; index++) {
            const token = tokens[index];
            if (token.type === 'tag_open' && token.raw.endsWith('>')) {
                const multiline = token.raw.includes('\n');
                const shouldFormat = options.mode === 'all' || (options.mode === 'multiline-only' && multiline);
                if (shouldFormat) {
                    const parsed = parseTag(token.raw);
                    if (parsed.attributes.length > 0) {
                        const candidate = formatTag(parsed, getIndentation(tokens, index), options);
                        if (candidate !== token.raw) {
                            formatted += candidate;
                            changeCount++;
                            continue;
                        }
                    }
                }
            }
            formatted += token.raw;
        }
        return { formatted, changeCount };
    }

    return { DEFAULT_OPTIONS, normalizeOptions, tokenize, parseTag, formatTag, formatXhtml };
}));
