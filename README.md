# XHTML Formatter

A local XHTML and PrimeFaces formatter with a command-line interface and a desktop-focused web GUI. It aligns attributes while preserving UTF-8 text, JSF EL expressions, comments, CDATA, and embedded scripts.

## Features

- Formats XHTML and HTML attributes, including PrimeFaces tags
- Supports CLI and local browser GUI workflows
- Shows original and formatted code side by side with line numbers
- Highlights changed lines before saving
- Provides 16 selectable light and dark editor themes
- GUI uploads currently accept `.xhtml` files only
- Creates `.bak` backups when saving by default
- Preserves Thai characters and UTF-8 file content

## Requirements

- Node.js 18 or later
- npm 9 or later for rebuilding the Tailwind stylesheet

## Quick start

Start the GUI directly from the project directory:

```bash
node main.js --gui
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000) if it does not open automatically.

The GUI workflow is:

1. Open an `.xhtml` file with `Browse`, `Open`, or drag and drop.
2. Choose formatting rules in the configuration panel.
3. Click `Format` and review the line-numbered comparison.
4. Click `Save` to write the result; the `.bak` option is enabled by default.

Use the theme button in the top-right corner to choose a light or dark theme. The selected theme is saved for the next session.

### Rebuild the stylesheet

The generated `web/index.css` is committed for direct use. Rebuild it after changing Tailwind classes or theme components:

```bash
npm ci
npm run build:css
```

The launcher files under `scripts/` still reference the old `format-code.js` entrypoint. Until those scripts are updated, use `node main.js --gui`.

## Command-line usage

Format an XHTML or HTML file:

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

The current entrypoint is `main.js`; the CLI help output still contains the legacy `format-code.js` name.

## Testing

Run the built-in Node.js test suite:

```bash
node --test
```

## Project structure

```text
format-code/
├── examples/             Sample XHTML files
├── scripts/              Legacy platform launcher scripts
├── src/                  Formatter, CLI, file, and server code
├── test/                 Node.js tests
├── web/                  GUI HTML, generated CSS, and UI code
├── main.js               Application entry point
├── package.json          Tailwind build script and dependency
├── tailwind.config.js    Tailwind theme configuration
└── README.md             Project documentation
```

## License

No license has been specified yet.
