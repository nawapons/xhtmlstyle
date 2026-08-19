const { formatXhtml, DEFAULT_OPTIONS, normalizeOptions } = require('./formatter-core');
const { readUtf8File, writeUtf8File } = require('./file-io');

function printHelp() {
    console.log([
        'XHTML & PrimeFaces Formatter',
        'Usage:',
        '  node format-code.js <file-path> [options]',
        '  node format-code.js --gui',
        '',
        'Options:',
        '  --mode=<multiline-only|all>',
        '  --indent=<number>',
        '  ' + '--min-spaces=<number>',
        '  --space-after=<number>',
        '  --no-backup',
        '  --help'
    ].join('\n'));
}

function parseCliOptions(args) {
    const options = { ...DEFAULT_OPTIONS };
    for (const arg of args) {
        const [name, value] = arg.split('=', 2);
        if (name === '--mode') options.mode = value;
        else if (name === '--indent') options.indentSize = Number(value);
        else if (name === '--min-spaces') options.minSpacesBeforeEquals = Number(value);
        else if (name === '--space-after') options.spaceAfterEquals = Number(value);
        else if (arg === '--no-backup') options.backup = false;
    }
    return normalizeOptions(options);
}

function runCli(filePath, args) {
    try {
        const options = parseCliOptions(args);
        const source = readUtf8File(filePath);
        const result = formatXhtml(source, options);
        console.log('Formatting: ' + filePath);
        console.log('Options: mode=' + options.mode + ', indent=' + options.indentSize + ', min-spaces-before-equals=' + options.minSpacesBeforeEquals + ', space-after-equals=' + options.spaceAfterEquals);
        if (result.changeCount === 0) {
            console.log('No formatting changes needed. File is already compliant.');
            return;
        }
        const writeResult = writeUtf8File(filePath, result.formatted, options.backup);
        if (writeResult.backupCreated) console.log('Created backup at: ' + filePath + '.bak');
        console.log('Successfully formatted ' + result.changeCount + ' tags in ' + filePath);
    } catch (error) {
        console.error('Error processing file: ' + error.message);
        process.exitCode = 1;
    }
}

module.exports = { printHelp, parseCliOptions, runCli };
