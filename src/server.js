const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { exec } = require('child_process');
const { formatXhtml, DEFAULT_OPTIONS, normalizeOptions } = require('./formatter-core');
const { readUtf8File, writeUtf8File } = require('./file-io');

const PORT = 3000;
const MAX_BODY_BYTES = 10 * 1024 * 1024;
const requestToken = crypto.randomBytes(32).toString('hex');
const WEB_DIR = path.join(__dirname, '..', 'web');

function sendJson(res, status, value) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(value));
}

function sendAsset(res, filePath, contentType) {
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        res.writeHead(200, { 'Content-Type': contentType + '; charset=utf-8' });
        res.end(content);
    } catch (error) {
        sendJson(res, 404, { error: 'Asset not found' });
    }
}

function readBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        let size = 0;
        let tooLarge = false;
        req.setEncoding('utf8');
        req.on('data', chunk => {
            size += Buffer.byteLength(chunk, 'utf8');
            if (size > MAX_BODY_BYTES) {
                tooLarge = true;
                return;
            }
            body += chunk;
        });
        req.on('end', () => {
            if (tooLarge) reject(Object.assign(new Error('Request body is too large'), { statusCode: 413 }));
            else resolve(body);
        });
        req.on('error', reject);
    });
}

async function readJson(req) {
    try {
        return JSON.parse(await readBody(req));
    } catch (error) {
        if (error.statusCode) throw error;
        throw Object.assign(new Error('Invalid JSON body'), { statusCode: 400 });
    }
}

function requireToken(req) {
    if (req.headers['x-formatter-token'] !== requestToken) {
        throw Object.assign(new Error('Invalid request token'), { statusCode: 403 });
    }
}

function browseCommand() {
    if (process.platform === 'win32') {
        return "powershell -NoProfile -ExecutionPolicy Bypass -Command \"& { Add-Type -AssemblyName System.Windows.Forms; $f = New-Object System.Windows.Forms.OpenFileDialog; $f.Multiselect = $true; $f.Filter = 'XHTML/HTML Files (*.xhtml;*.html)|*.xhtml;*.html|All files (*.*)|*.*'; $f.Title = 'Select XHTML/HTML Files to Format'; $res = $f.ShowDialog(); if ($res -eq 'OK') { Write-Output $f.FileNames } }\"";
    }
    if (process.platform === 'darwin') {
        return "osascript -e 'set theFiles to choose file of type {\"xhtml\", \"html\", \"xml\"} with prompt \"Select XHTML/HTML Files to Format\" with multiple selections allowed' -e 'set output to \"\"' -e 'repeat with aFile in theFiles' -e 'set output to output & POSIX path of aFile & linefeed' -e 'end repeat' -e 'output'";
    }
    return 'zenity --file-selection --multiple --separator="\\n" --file-filter="*.xhtml *.html" 2>/dev/null || echo ""';
}

function runServer() {
    const server = http.createServer(async (req, res) => {
        try {
            if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
                return sendAsset(res, path.join(WEB_DIR, 'index.html'), 'text/html');
            }
            if (req.method === 'GET' && req.url === '/index.css') return sendAsset(res, path.join(WEB_DIR, 'index.css'), 'text/css');
            if (req.method === 'GET' && req.url === '/index-ui.js') return sendAsset(res, path.join(WEB_DIR, 'index-ui.js'), 'text/javascript');
            if (req.method === 'GET' && req.url === '/formatter-core.js') return sendAsset(res, path.join(__dirname, 'formatter-core.js'), 'text/javascript');
            if (req.method === 'GET' && req.url === '/api/config') {
                return sendJson(res, 200, {
                    defaultOptions: DEFAULT_OPTIONS,
                    currentDir: process.cwd(),
                    platform: process.platform,
                    token: requestToken
                });
            }
            if (req.method !== 'POST') return sendJson(res, 404, { error: 'Not Found' });
            requireToken(req);

            if (req.url === '/api/browse-file') {
                return exec(browseCommand(), (error, stdout) => {
                    if (error) return sendJson(res, 500, { error: error.message });
                    return sendJson(res, 200, {
                        filePaths: stdout.split(/\r?\n/).map(value => value.trim()).filter(Boolean)
                    });
                });
            }

            if (req.url === '/api/load-file') {
                const data = await readJson(req);
                return sendJson(res, 200, { content: readUtf8File(data.filePath) });
            }

            if (req.url === '/api/format') {
                const data = await readJson(req);
                const options = normalizeOptions(data.options || {});
                return sendJson(res, 200, formatXhtml(data.content, options));
            }

            if (req.url === '/api/save') {
                const data = await readJson(req);
                const result = writeUtf8File(data.filePath, data.content, data.backup !== false);
                return sendJson(res, 200, { success: true, ...result });
            }

            return sendJson(res, 404, { error: 'Not Found' });
        } catch (error) {
            const status = error.statusCode ||
                (error.code === 'ENOENT' ? 404 :
                    error instanceof RangeError || error instanceof TypeError ? 400 : 500);
            return sendJson(res, status, { error: error.message });
        }
    });

    server.listen(PORT, '127.0.0.1', () => {
        const url = 'http://127.0.0.1:' + PORT;
        console.log('XHTML Formatter GUI Server started at ' + url);
        const openCommand = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
        exec(openCommand + ' ' + url);
    });
    return server;
}

module.exports = { MAX_BODY_BYTES, runServer };
