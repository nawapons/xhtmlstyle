const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { formatXhtml } = require('../src/formatter-core');

test('formats multiline attributes and is idempotent', () => {
    const source = '<p:commandButton\n    id = "save"\n    value = "บันทึก" />';
    const first = formatXhtml(source);
    assert.equal(first.changeCount, 1);
    assert.equal(first.formatted.includes('บันทึก'), true);
    assert.equal(formatXhtml(first.formatted).changeCount, 0);
});

test('preserves embedded script comparisons', () => {
    const source = '<x:root>\n<script>\n  if (a < b) {\n    alert("x");\n  }\n</script>\n</x:root>';
    const result = formatXhtml(source, { mode: 'all' });
    assert.equal(result.formatted, source);
    assert.equal(result.changeCount, 0);
});

test('preserves comments, CDATA, and EL expressions', () => {
    const source = '<x:root>\n<!-- a > b -->\n<![CDATA[a < b]]>\n<x:button\n value="#{bean.value > 0 ? \'yes\' : \'no\'}"\n/>\n</x:root>';
    const result = formatXhtml(source);
    assert.match(result.formatted, /a > b/);
    assert.match(result.formatted, /a < b/);
    assert.match(result.formatted, /bean.value > 0/);
});

test('rejects invalid options and content', () => {
    assert.throws(() => formatXhtml(42), /content must be a string/);
    assert.throws(() => formatXhtml('<x:a\n id="1"\n/>', { indentSize: -1 }), /indentSize/);
    assert.throws(() => formatXhtml('<x:a/>', { mode: 'bad' }), /mode/);
});

test('sample remains unchanged', () => {
    const sample = fs.readFileSync(path.join(__dirname, '..', 'examples', 'sample.xhtml'), 'utf8');
    assert.equal(formatXhtml(sample).changeCount, 0);
});
