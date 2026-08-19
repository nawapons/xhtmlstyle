const fs = require('fs');
const path = require('path');

function assertFile(filePath) {
    if (typeof filePath !== 'string' || filePath.trim() === '') {
        throw new TypeError('filePath must be a non-empty string');
    }
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) throw new Error('Target path is not a file');
}

function readUtf8File(filePath) {
    assertFile(filePath);
    return fs.readFileSync(filePath, 'utf8');
}

function writeUtf8File(filePath, content, makeBackup = true) {
    if (typeof content !== 'string') throw new TypeError('content must be a string');
    assertFile(filePath);
    if (makeBackup) fs.copyFileSync(filePath, filePath + '.bak');

    const directory = path.dirname(filePath);
    const temporaryPath = path.join(directory, '.' + path.basename(filePath) + '.' + process.pid + '.' + Date.now() + '.tmp');
    try {
        fs.writeFileSync(temporaryPath, content, { encoding: 'utf8', flag: 'wx' });
        if (process.platform === 'win32') {
            // ponytail: Windows has no portable atomic replace in Node stdlib; backup remains the recovery path.
            fs.copyFileSync(temporaryPath, filePath);
            fs.unlinkSync(temporaryPath);
        } else {
            fs.renameSync(temporaryPath, filePath);
        }
    } finally {
        if (fs.existsSync(temporaryPath)) fs.unlinkSync(temporaryPath);
    }
    return { backupCreated: makeBackup };
}

module.exports = { assertFile, readUtf8File, writeUtf8File };
