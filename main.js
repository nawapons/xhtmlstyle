const core = require('./src/formatter-core');
const { printHelp, runCli } = require('./src/cli');
const { runServer } = require('./src/server');

function main() {
    const args = process.argv.slice(2);
    if (args.length === 0 || args[0] === '--gui') return runServer();
    if (args[0] === '--help' || args[0] === '-h') return printHelp();
    return runCli(args[0], args.slice(1));
}

if (require.main === module) main();

module.exports = core;
