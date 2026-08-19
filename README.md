# XHTML Style

A lightweight XHTML and PrimeFaces formatter with a command-line interface and a local web GUI.
This project is 100% Vibe Code.

## Features

- Formats XHTML and PrimeFaces attributes
- Supports command-line and browser-based workflows
- Creates `.bak` backups when formatting files
- Preserves comments, CDATA, EL expressions, and embedded scripts
- Uses UTF-8 file encoding

## Requirements

- Node.js 18 or later

## Quick Start

Clone the repository and open the project directory:

```bash
git clone https://github.com/nawapons/xhtmlstyle.git
cd xhtmlstyle
```

Start the web GUI directly:

```bash
node main.js --gui
```

The GUI opens at [http://127.0.0.1:3000](http://127.0.0.1:3000).

### Using the launcher scripts

On macOS, Linux, or Git Bash for Windows:

```bash
chmod +x scripts/run.sh
./scripts/run.sh
```

On Windows Command Prompt or PowerShell:

```powershell
scripts\run.bat
```

## Command-Line Usage

Format an XHTML file:

```bash
node main.js path/to/file.xhtml
```

Available options:

```text
--mode=<multiline-only|all>
--indent=<number>
--min-spaces=<number>
--space-after=<number>
--no-backup
--help
```

Example:

```bash
node main.js examples/sample.xhtml --mode=all --indent=4
```

## Testing

Run the built-in test suite:

```bash
node --test
```

## Project Structure

```text
xhtmlstyle/
├── examples/       Sample XHTML files
├── scripts/        Platform launchers
├── src/            Formatter, CLI, file, and server code
├── test/           Node.js tests
├── web/            GUI assets
├── main.js         Application entry point
└── README.md       Project documentation
```
## License

No license has been specified yet.
