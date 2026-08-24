let apiToken = '';

async function apiFetch(url, options = {}) {
    const headers = { ...(options.headers || {}), 'X-Formatter-Token': apiToken };
    return fetch(url, { ...options, headers });
}

// DOM Elements
        const elFilePath = document.getElementById('file-path');
        const elBtnBrowse = document.getElementById('btn-browse');
        const elFileSelector = document.getElementById('file-selector');
        const elBtnLoad = document.getElementById('btn-load');
        const elBtnFormat = document.getElementById('btn-format');
        const elBtnSave = document.getElementById('btn-save');
        const elBtnDownload = document.getElementById('btn-download');
        const elOriginalView = document.getElementById('original-view');
        const elOriginalLines = document.getElementById('original-lines');
        const elFormattedView = document.getElementById('formatted-view');
        const elFormattedRawView = document.getElementById('formatted-raw-view');
        const elFormattedLines = document.getElementById('formatted-lines');
        const elFormatBadge = document.getElementById('format-badge');
        
        // Multi-file DOM Elements
        const elFileItemsContainer = document.getElementById('file-items-container');
        const elFileCount = document.getElementById('file-count');
        const elBtnFormatAll = document.getElementById('btn-format-all');
        const elBtnSaveAll = document.getElementById('btn-save-all');
        
        // Options
        const elOptMode = document.getElementById('opt-mode');
        const elOptIndent = document.getElementById('opt-indent');
        const elOptMinSpaces = document.getElementById('opt-min-spaces');
        const elOptSpaceAfter = document.getElementById('opt-space-after');
        const elOptBackup = document.getElementById('opt-backup');
        const elThemeControl = document.getElementById('theme-control');
        const elThemeToggle = document.getElementById('theme-toggle');
        const elThemeLabel = document.getElementById('theme-label');
        const elThemeMenu = document.getElementById('theme-menu');
        const elStartupScreen = document.getElementById('startup-screen');
        const elStartupStatus = document.getElementById('startup-status');
        const elStartupProgressBar = document.getElementById('startup-progress-bar');
        const elStartupProgressValue = document.getElementById('startup-progress-value');

        const palette = (bg, surface, raised, border, text, secondary, muted, primary, primaryHover, success, danger, syntaxTag, syntaxNumber) => ({
            bg, surface, raised, border, text, textSecondary: secondary, muted, primary, primaryHover, success, danger, syntaxTag, syntaxNumber
        });

        const themeDefinitions = [
            { id: 'tokyo-night', label: 'Tokyo Night', mode: 'Dark', colors: palette('26 27 46', '31 35 53', '36 40 59', '41 46 66', '192 202 245', '169 177 214', '86 95 137', '187 154 247', '122 162 247', '158 206 106', '247 118 142', '125 207 255', '255 158 100') },
            { id: 'tokyo-night-day', label: 'Tokyo Night Day', mode: 'Light', colors: palette('230 231 237', '247 247 251', '255 255 255', '205 208 218', '31 35 53', '65 72 104', '111 119 145', '90 74 120', '52 84 155', '72 121 44', '193 57 76', '15 118 153', '166 91 20') },
            { id: 'catppuccin-mocha', label: 'Catppuccin Mocha', mode: 'Dark', colors: palette('30 30 46', '24 24 37', '49 50 68', '69 71 90', '205 214 244', '186 194 222', '127 132 156', '203 166 247', '245 194 231', '166 227 161', '243 139 168', '137 220 235', '250 179 135') },
            { id: 'catppuccin-latte', label: 'Catppuccin Latte', mode: 'Light', colors: palette('239 241 245', '245 245 245', '255 255 255', '188 192 204', '76 79 105', '92 95 119', '140 143 161', '136 57 239', '114 135 253', '64 160 43', '210 15 57', '4 165 229', '254 100 11') },
            { id: 'nord', label: 'Nord', mode: 'Dark', colors: palette('46 52 64', '59 66 82', '67 76 94', '76 86 106', '236 239 244', '216 222 233', '129 161 193', '136 192 208', '143 188 187', '163 190 140', '191 97 106', '129 161 193', '235 203 139') },
            { id: 'nord-light', label: 'Nord Light', mode: 'Light', colors: palette('236 239 244', '229 233 240', '216 222 233', '197 203 213', '46 52 64', '59 66 82', '94 129 172', '94 129 172', '129 161 193', '79 122 74', '191 97 106', '94 129 172', '183 121 31') },
            { id: 'one-dark', label: 'One Dark Pro', mode: 'Dark', colors: palette('40 44 52', '33 37 43', '44 50 60', '62 68 81', '171 178 191', '157 165 180', '92 99 112', '97 175 239', '82 139 255', '152 195 121', '224 108 117', '86 182 194', '209 154 102') },
            { id: 'one-light', label: 'One Light', mode: 'Light', colors: palette('250 250 250', '255 255 255', '240 240 240', '212 212 212', '56 58 66', '105 108 119', '160 161 167', '64 120 242', '1 132 188', '80 161 79', '228 86 73', '1 132 188', '193 132 1') },
            { id: 'rose-pine-moon', label: 'Rosé Pine Moon', mode: 'Dark', colors: palette('35 33 54', '42 39 63', '57 53 82', '68 65 90', '224 222 244', '144 140 170', '110 106 134', '196 167 231', '235 188 186', '156 207 216', '235 111 146', '156 207 216', '246 193 119') },
            { id: 'rose-pine-dawn', label: 'Rosé Pine Dawn', mode: 'Light', colors: palette('250 244 237', '255 253 248', '242 233 222', '223 214 204', '87 82 121', '121 117 147', '152 147 165', '144 122 169', '215 130 126', '86 148 159', '180 99 122', '86 148 159', '234 157 52') },
            { id: 'ayu-mirage', label: 'Ayu Mirage', mode: 'Dark', colors: palette('31 36 48', '36 41 54', '45 51 67', '59 66 82', '203 204 198', '112 122 140', '92 103 115', '255 204 102', '255 213 128', '186 230 126', '242 135 121', '92 207 230', '255 173 102') },
            { id: 'ayu-light', label: 'Ayu Light', mode: 'Light', colors: palette('250 250 250', '255 255 255', '240 240 240', '216 216 216', '92 103 115', '112 122 140', '134 150 165', '242 174 73', '230 162 60', '134 179 0', '240 113 113', '85 180 212', '242 174 73') },
            { id: 'monokai-pro', label: 'Monokai Pro', mode: 'Dark', colors: palette('39 40 34', '46 46 46', '62 61 50', '73 72 62', '248 248 242', '207 207 194', '117 113 94', '166 226 46', '230 219 116', '166 226 46', '249 38 114', '102 217 239', '253 151 31') },
            { id: 'monokai-light', label: 'Monokai Light', mode: 'Light', colors: palette('250 248 242', '255 255 255', '241 239 232', '216 212 200', '64 62 61', '105 105 105', '143 140 131', '122 143 0', '166 124 0', '110 156 0', '199 37 78', '0 140 155', '161 92 0') },
            { id: 'gruvbox-dark', label: 'Gruvbox Dark', mode: 'Dark', colors: palette('40 40 40', '50 48 47', '60 56 54', '80 73 69', '235 219 178', '213 196 161', '146 131 116', '131 165 152', '142 192 124', '184 187 38', '251 73 52', '131 165 152', '215 153 33') },
            { id: 'gruvbox-light', label: 'Gruvbox Light', mode: 'Light', colors: palette('251 241 199', '249 245 215', '235 219 178', '213 196 161', '60 56 54', '80 73 69', '124 111 100', '7 102 120', '66 123 88', '121 116 14', '157 0 6', '7 102 120', '181 118 20') }
        ];
        const themesById = Object.fromEntries(themeDefinitions.map(theme => [theme.id, theme]));

        function renderThemeMenu() {
            elThemeMenu.innerHTML = '';
            for (const theme of themeDefinitions) {
                const option = document.createElement('button');
                option.type = 'button';
                option.className = 'theme-option';
                option.setAttribute('role', 'option');
                option.dataset.theme = theme.id;
                option.setAttribute('aria-label', `${theme.label}, ${theme.mode} theme`);

                const swatch = document.createElement('span');
                swatch.className = 'theme-option-swatch';
                swatch.style.background = `linear-gradient(135deg, rgb(${theme.colors.primary}), rgb(${theme.colors.syntaxTag}))`;

                const copy = document.createElement('span');
                copy.className = 'min-w-0';
                const name = document.createElement('span');
                name.className = 'block truncate font-medium';
                name.textContent = theme.label;
                const mode = document.createElement('span');
                mode.className = 'theme-option-meta block';
                mode.textContent = theme.mode;
                copy.append(name, mode);
                option.append(swatch, copy);
                option.addEventListener('click', () => {
                    applyTheme(theme.id);
                    closeThemeMenu();
                });
                elThemeMenu.appendChild(option);
            }
        }

        function applyTheme(themeId) {
            const theme = themesById[themeId] || themesById['tokyo-night'];
            document.documentElement.dataset.theme = theme.id;
            document.documentElement.style.colorScheme = theme.mode === 'Light' ? 'light' : 'dark';
            for (const [name, value] of Object.entries(theme.colors)) {
                document.documentElement.style.setProperty(`--theme-${name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`, value);
            }
            elThemeLabel.textContent = theme.label;
            for (const option of elThemeMenu.querySelectorAll('.theme-option')) {
                const active = option.dataset.theme === theme.id;
                option.classList.toggle('active', active);
                option.setAttribute('aria-selected', active ? 'true' : 'false');
            }
            try {
                localStorage.setItem('xhtml-formatter-theme', theme.id);
            } catch (error) {
                // Theme still applies when storage is unavailable.
            }
        }

        function closeThemeMenu() {
            elThemeMenu.classList.add('hidden');
            elThemeToggle.setAttribute('aria-expanded', 'false');
        }

        renderThemeMenu();
        let savedTheme = '';
        try {
            savedTheme = localStorage.getItem('xhtml-formatter-theme') || '';
        } catch (error) {
            savedTheme = '';
        }
        applyTheme(savedTheme);

        let startupProgress = 8;
        let startupFinished = false;
        const startupStartedAt = performance.now();
        const startupTimer = setInterval(() => {
            startupProgress = Math.min(88, startupProgress + 4);
            updateStartupProgress(startupProgress, startupProgress < 45 ? 'Loading workspace...' : 'Preparing editor...');
        }, 80);

        function updateStartupProgress(value, status) {
            if (!elStartupScreen) return;
            elStartupProgressBar.style.width = `${value}%`;
            elStartupProgressValue.textContent = `${value}%`;
            elStartupStatus.textContent = status;
        }

        function finishStartup() {
            if (startupFinished || !elStartupScreen) return;
            startupFinished = true;
            clearInterval(startupTimer);
            updateStartupProgress(100, 'Ready to format.');
            const revealDelay = Math.max(0, 650 - (performance.now() - startupStartedAt));
            setTimeout(() => {
                elStartupScreen.classList.add('is-ready');
                setTimeout(() => elStartupScreen.remove(), 550);
            }, revealDelay);
        }

        setTimeout(finishStartup, 1800);

        elThemeToggle.addEventListener('click', () => {
            const isOpen = !elThemeMenu.classList.contains('hidden');
            elThemeMenu.classList.toggle('hidden', isOpen);
            elThemeToggle.setAttribute('aria-expanded', String(!isOpen));
        });
        document.addEventListener('click', event => {
            if (!elThemeControl.contains(event.target)) closeThemeMenu();
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') closeThemeMenu();
        });

        function setButtonDisabled(button, disabled) {
            button.disabled = disabled;
            button.classList.toggle('btn-disabled', disabled);
        }

        function isXhtmlFile(fileName) {
            return /\.xhtml$/i.test(fileName || '');
        }

        function rejectUnsupportedFile(fileName) {
            showToast(`Only .xhtml files are supported: ${fileName || 'unknown file'}`, "error");
        }

        function updateLineNumbers(view, gutter, value = view.value) {
            const lineCount = Math.max(1, value.split(/\r?\n/).length);
            gutter.textContent = Array.from({ length: lineCount }, (_, index) => index + 1).join('\n');
            gutter.scrollTop = view.scrollTop;
        }

        function syncLineNumbers(view, gutter) {
            view.addEventListener('scroll', () => {
                gutter.scrollTop = view.scrollTop;
            });
        }

        syncLineNumbers(elOriginalView, elOriginalLines);
        syncLineNumbers(elFormattedView, elFormattedLines);
        syncLineNumbers(elFormattedRawView, elFormattedLines);
        
        // State variables
        let loadedFiles = []; // Array of { path, name, content, formattedContent, tagsFormattedCount, status, browserOnly, fileHandle }
        let activeFileIndex = -1;

        // Initialize Settings from API
        fetch('/api/config')
            .then(res => res.json())
            .then(config => {
                apiToken = config.token || '';
                const sep = config.platform === 'win32' ? '\\' : '/';
                elFilePath.placeholder = `e.g. ${config.currentDir}${sep}examples${sep}sample.xhtml`;
            })
            .catch(err => showToast("Error connecting to server backend", "error"))
            .finally(finishStartup);

        // Toast Helper
        function showToast(message, type = "success") {
            const toaster = document.getElementById('toaster');
            const toast = document.createElement('div');
            toast.className = `toast toast-${type}`;
            toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
            
            let icon = "🔔";
            if (type === "success") icon = "✅";
            if (type === "error") icon = "❌";
            if (type === "info") icon = "ℹ️";
            
            toast.innerHTML = `<span>${icon}</span> <div style="font-size: 0.9rem;">${message}</div>`;
            toaster.appendChild(toast);
            
            // Show toast animation
            setTimeout(() => toast.classList.add('show'), 50);
            
            // Auto hide
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 300);
            }, 4000);
        }

        // Action: Load and Add file in memory
        async function loadAndAddFile(filePath) {
            if (!isXhtmlFile(filePath)) {
                rejectUnsupportedFile(filePath);
                return false;
            }

            try {
                const response = await apiFetch('/api/load-file', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ filePath })
                });
                
                const data = await response.json();
                if (response.ok) {
                    const filename = filePath.split(/[/\\]/).pop();
                    addFileToList(filePath, filename, data.content);
                    return true;
                } else {
                    showToast(data.error || `Failed to load file: ${filePath}`, "error");
                }
            } catch (err) {
                showToast(`Error connecting to server backend for: ${filePath}`, "error");
            }

            return false;
        }

        // Load files selected by the browser when no absolute path is exposed.
        function loadBrowserFile(file, fileHandle = null) {
            if (!isXhtmlFile(file.name)) {
                rejectUnsupportedFile(file.name);
                return false;
            }

            const reader = new FileReader();
            reader.onload = event => addFileToList(file.name, file.name, event.target.result, true, fileHandle);
            reader.onerror = () => showToast(`Error reading file: ${file.name}`, "error");
            reader.readAsText(file, "UTF-8");
            return true;
        }

        async function loadBrowserFileHandle(fileHandle) {
            return loadBrowserFile(await fileHandle.getFile(), fileHandle);
        }

        // Add file helper
        function addFileToList(path, name, content, browserOnly = false, fileHandle = null) {
            const existingIndex = loadedFiles.findIndex(f => f.path === path);
            if (existingIndex !== -1) {
                // Update existing file content
                loadedFiles[existingIndex].content = content;
                loadedFiles[existingIndex].formattedContent = "";
                loadedFiles[existingIndex].tagsFormattedCount = 0;
                loadedFiles[existingIndex].status = "loaded";
                loadedFiles[existingIndex].browserOnly = browserOnly;
                loadedFiles[existingIndex].fileHandle = fileHandle;
                
                showToast(`Reloaded: ${name}`, "info");
                renderFileList();
                selectFile(existingIndex);
            } else {
                // Add new file entry
                loadedFiles.push({
                    path,
                    name,
                    content,
                    formattedContent: "",
                    tagsFormattedCount: 0,
                    status: "loaded",
                    browserOnly,
                    fileHandle
                });
                showToast(`Added to list: ${name}`, "success");
                renderFileList();
                selectFile(loadedFiles.length - 1);
            }
        }

        // Select file helper
        function selectFile(index) {
            if (index < 0 || index >= loadedFiles.length) {
                activeFileIndex = -1;
                elOriginalView.value = "";
                elFormattedRawView.value = "";
                updateLineNumbers(elOriginalView, elOriginalLines, "");
                updateLineNumbers(elFormattedRawView, elFormattedLines, "");
                elFormattedRawView.style.display = "block";
                elFormattedView.style.display = "none";
                elFormatBadge.textContent = "no file selected";
                elFormatBadge.className = "pane-badge";
                elFilePath.value = "";
                setButtonDisabled(elBtnFormat, true);
                setButtonDisabled(elBtnSave, true);
                setButtonDisabled(elBtnDownload, true);
                renderFileList();
                return;
            }
            
            activeFileIndex = index;
            const file = loadedFiles[index];
            elFilePath.value = file.path;
            elOriginalView.value = file.content;
            updateLineNumbers(elOriginalView, elOriginalLines, file.content);
            
            // Format preview display based on current file state
            if (file.formattedContent) {
                elFormattedRawView.value = file.formattedContent;
                updateLineNumbers(elFormattedRawView, elFormattedLines, file.formattedContent);
                if (file.tagsFormattedCount === 0) {
                    elFormattedRawView.style.display = "block";
                    elFormattedView.style.display = "none";
                    elFormatBadge.textContent = "Compliant (0 changes)";
                    elFormatBadge.className = "pane-badge badge-formatted";
                    setButtonDisabled(elBtnSave, true);
                    setButtonDisabled(elBtnDownload, true);
                } else {
                    elFormatBadge.textContent = `${file.tagsFormattedCount} tags changed`;
                    elFormatBadge.className = "pane-badge badge-formatted";
                    renderDiff(file.content, file.formattedContent);
                    setButtonDisabled(elBtnSave, file.browserOnly && !file.fileHandle);
                    setButtonDisabled(elBtnDownload, false);
                }
            } else {
                // Unformatted state
                elFormattedRawView.value = "";
                updateLineNumbers(elFormattedRawView, elFormattedLines, "");
                elFormattedRawView.style.display = "block";
                elFormattedView.style.display = "none";
                elFormatBadge.textContent = "unformatted";
                elFormatBadge.className = "pane-badge";
                setButtonDisabled(elBtnSave, true);
                setButtonDisabled(elBtnDownload, true);
            }
            
            setButtonDisabled(elBtnFormat, false);
            renderFileList();
        }

        // Render file list panel
        function renderFileList() {
            elFileItemsContainer.innerHTML = "";
            elFileCount.textContent = loadedFiles.length;
            
            if (loadedFiles.length === 0) {
                elFileItemsContainer.innerHTML = `<div class="no-files-placeholder">No files loaded.<br>Use Open or drop files here.</div>`;
                setButtonDisabled(elBtnFormatAll, true);
                setButtonDisabled(elBtnSaveAll, true);
                return;
            }
            
            setButtonDisabled(elBtnFormatAll, false);
            
            const hasModified = loadedFiles.some(f => f.status === 'modified');
            if (hasModified) {
                setButtonDisabled(elBtnSaveAll, false);
            } else {
                setButtonDisabled(elBtnSaveAll, true);
            }
            
            loadedFiles.forEach((file, idx) => {
                const item = document.createElement('div');
                item.className = `file-item ${activeFileIndex === idx ? 'active' : ''}`;
                item.title = file.path;
                item.setAttribute('role', 'button');
                item.tabIndex = 0;
                item.setAttribute('aria-label', `Open ${file.name}`);
                item.setAttribute('aria-pressed', activeFileIndex === idx ? 'true' : 'false');
                
                item.addEventListener('click', (e) => {
                    if (e.target.classList.contains('file-item-remove')) return;
                    selectFile(idx);
                });
                item.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectFile(idx);
                    }
                });
                
                const info = document.createElement('div');
                info.className = 'file-item-info';
                
                const dot = document.createElement('div');
                dot.className = `file-status-indicator status-${file.status}`;
                
                const name = document.createElement('span');
                name.className = 'file-item-name';
                name.textContent = file.name;
                
                info.appendChild(dot);
                info.appendChild(name);
                
                const remove = document.createElement('button');
                remove.type = 'button';
                remove.className = 'file-item-remove';
                remove.innerHTML = '&times;';
                remove.title = 'Remove file';
                remove.setAttribute('aria-label', `Remove ${file.name}`);
                remove.addEventListener('click', (event) => {
                    event.stopPropagation();
                    removeFile(idx);
                });
                
                item.appendChild(info);
                item.appendChild(remove);
                elFileItemsContainer.appendChild(item);
            });
        }

        // Remove file helper
        function removeFile(index) {
            loadedFiles.splice(index, 1);
            if (activeFileIndex === index) {
                activeFileIndex = loadedFiles.length > 0 ? 0 : -1;
            } else if (activeFileIndex > index) {
                activeFileIndex--;
            }
            renderFileList();
            selectFile(activeFileIndex);
        }

        async function browseBackendFiles() {
            elBtnBrowse.textContent = "Browsing...";
            setButtonDisabled(elBtnBrowse, true);

            try {
                const response = await apiFetch('/api/browse-file', { method: 'POST' });
                const data = await response.json();
                if (!response.ok) {
                    showToast(data.error || "Failed to browse files.", "error");
                    return;
                }

                for (const filePath of data.filePaths || []) await loadAndAddFile(filePath);
                showToast(data.filePaths?.length ? `Added ${data.filePaths.length} files to list.` : "No files selected.", "info");
            } catch (error) {
                showToast("Error connecting to the file browser.", "error");
            } finally {
                elBtnBrowse.textContent = "Browse";
                setButtonDisabled(elBtnBrowse, false);
            }
        }

        // Action: Browse File (Supports selecting multiple files)
        elBtnBrowse.addEventListener('click', async () => {
            if (!window.showOpenFilePicker) {
                await browseBackendFiles();
                return;
            }

            try {
                const fileHandles = await window.showOpenFilePicker({
                    multiple: true,
                    types: [{ description: "XHTML files", accept: { "application/xhtml+xml": [".xhtml"] } }]
                });
                for (const fileHandle of fileHandles) await loadBrowserFileHandle(fileHandle);
            } catch (error) {
                if (error.name !== "AbortError") showToast("Unable to access selected files.", "error");
            }
        });

        elFileSelector.addEventListener('change', event => {
            const files = Array.from(event.target.files || []);
            event.target.value = "";
            for (const file of files) {
                if (file.path) loadAndAddFile(file.path);
                else loadBrowserFile(file);
            }
        });

        // Action: Load File manually entered in text input
        elBtnLoad.addEventListener('click', async () => {
            const filePath = elFilePath.value.trim();
            if (!filePath) {
                showToast("Please enter a valid file path.", "error");
                return;
            }
            elBtnLoad.textContent = "Loading...";
            setButtonDisabled(elBtnLoad, true);
            await loadAndAddFile(filePath);
            elBtnLoad.textContent = "Open";
            setButtonDisabled(elBtnLoad, false);
        });

        // Action: Format Code (Active File)
        elBtnFormat.addEventListener('click', async () => {
            if (activeFileIndex === -1) return;
            const file = loadedFiles[activeFileIndex];
            
            const options = {
                mode: elOptMode.value,
                indentSize: parseInt(elOptIndent.value, 10),
                minSpacesBeforeEquals: parseInt(elOptMinSpaces.value, 10),
                spaceAfterEquals: parseInt(elOptSpaceAfter.value, 10)
            };
            
            try {
                const response = await apiFetch('/api/format', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        content: file.content,
                        options
                    })
                });
                
                const data = await response.json();
                if (response.ok) {
                    file.formattedContent = data.formatted;
                    file.tagsFormattedCount = data.changeCount;
                    file.status = data.changeCount > 0 ? "modified" : "compliant";
                    
                    selectFile(activeFileIndex);
                    
                    if (data.changeCount === 0) {
                        showToast(`File "${file.name}" is already compliant.`, "info");
                    } else {
                        showToast(`Formatted "${file.name}"!`, "success");
                    }
                } else {
                    showToast(data.error || "Failed to format code.", "error");
                }
            } catch (err) {
                showToast("Error connecting to formatting backend", "error");
            }
        });

        // Action: Format All loaded files
        elBtnFormatAll.addEventListener('click', async () => {
            if (loadedFiles.length === 0) return;
            elBtnFormatAll.textContent = "Formatting...";
            setButtonDisabled(elBtnFormatAll, true);
            
            const options = {
                mode: elOptMode.value,
                indentSize: parseInt(elOptIndent.value, 10),
                minSpacesBeforeEquals: parseInt(elOptMinSpaces.value, 10),
                spaceAfterEquals: parseInt(elOptSpaceAfter.value, 10)
            };
            
            let formatCount = 0;
            for (let i = 0; i < loadedFiles.length; i++) {
                const file = loadedFiles[i];
                try {
                    const response = await apiFetch('/api/format', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            content: file.content,
                            options
                        })
                    });
                    const data = await response.json();
                    if (response.ok) {
                        file.formattedContent = data.formatted;
                        file.tagsFormattedCount = data.changeCount;
                        file.status = data.changeCount > 0 ? "modified" : "compliant";
                        if (data.changeCount > 0) formatCount++;
                    }
                } catch (err) {
                    console.error("Format all error: ", err);
                }
            }
            
            showToast(`Batch formatted all files! ${formatCount} files need review.`, "success");
            elBtnFormatAll.textContent = "Format all";
            setButtonDisabled(elBtnFormatAll, false);
            
            if (activeFileIndex !== -1) {
                selectFile(activeFileIndex);
            } else {
                renderFileList();
            }
        });

        // Action: Download File (Active File)
        function downloadFormattedFile(file, selectAfter = true) {
            const blob = new Blob([file.formattedContent], { type: "text/plain;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = file.name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            if (file.browserOnly) {
                file.content = file.formattedContent;
                file.formattedContent = "";
                file.tagsFormattedCount = 0;
                file.status = "compliant";
                if (selectAfter) selectFile(loadedFiles.indexOf(file));
            }
            showToast(`Downloaded formatted file: ${file.name}`, "success");
        }

        elBtnDownload.addEventListener('click', () => {
            if (activeFileIndex === -1) return;
            const file = loadedFiles[activeFileIndex];
            if (file.formattedContent) downloadFormattedFile(file);
        });

        async function saveBrowserFile(file) {
            const permission = await file.fileHandle.requestPermission({ mode: "readwrite" });
            if (permission !== "granted") throw new Error("Write permission was not granted.");

            const writable = await file.fileHandle.createWritable();
            await writable.write(file.formattedContent);
            await writable.close();

            file.content = file.formattedContent;
            file.formattedContent = "";
            file.tagsFormattedCount = 0;
            file.status = "compliant";
            showToast(`Saved "${file.name}" successfully!`, "success");
        }

        // Action: Save File (Active File)
        elBtnSave.addEventListener('click', async () => {
            if (activeFileIndex === -1) return;
            const file = loadedFiles[activeFileIndex];
            if (!file.formattedContent) return;

            if (file.fileHandle) {
                elBtnSave.textContent = "Saving...";
                setButtonDisabled(elBtnSave, true);
                try {
                    await saveBrowserFile(file);
                } catch (err) {
                    showToast(err.message || "Failed to save file.", "error");
                } finally {
                    elBtnSave.textContent = "Save";
                    selectFile(activeFileIndex);
                }
                return;
            }

            if (file.browserOnly) return;
            
            elBtnSave.textContent = "Saving...";
            setButtonDisabled(elBtnSave, true);
            
            try {
                const response = await apiFetch('/api/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        filePath: file.path,
                        content: file.formattedContent,
                        backup: elOptBackup.checked
                    })
                });
                
                const data = await response.json();
                if (response.ok) {
                    showToast(data.backupCreated ? `File "${file.name}" saved! Backup created.` : `Saved "${file.name}" successfully!`, "success");
                    file.content = file.formattedContent;
                    file.formattedContent = "";
                    file.tagsFormattedCount = 0;
                    file.status = "compliant";
                } else {
                    showToast(data.error || "Failed to save file.", "error");
                }
            } catch (err) {
                showToast("Error connecting to server backend", "error");
            } finally {
                elBtnSave.textContent = "Save";
                selectFile(activeFileIndex);
            }
        });

        // Action: Save All modified files
        elBtnSaveAll.addEventListener('click', async () => {
            const modifiedFiles = loadedFiles.filter(f => f.status === 'modified');
            if (modifiedFiles.length === 0) return;
            
            elBtnSaveAll.textContent = "Saving...";
            setButtonDisabled(elBtnSaveAll, true);
            
            let saveCount = 0;
            for (const file of modifiedFiles) {
                if (file.fileHandle) {
                    try {
                        await saveBrowserFile(file);
                        saveCount++;
                    } catch (error) {
                        console.error("Save all error: ", error);
                    }
                    continue;
                }
                if (file.browserOnly) {
                    downloadFormattedFile(file, false);
                    saveCount++;
                    continue;
                }
                try {
                    const response = await apiFetch('/api/save', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            filePath: file.path,
                            content: file.formattedContent,
                            backup: elOptBackup.checked
                        })
                    });
                    const data = await response.json();
                    if (response.ok) {
                        file.content = file.formattedContent;
                        file.formattedContent = "";
                        file.tagsFormattedCount = 0;
                        file.status = "compliant";
                        saveCount++;
                    }
                } catch (err) {
                    console.error("Save all error: ", err);
                }
            }
            
            showToast(`Batch saved ${saveCount} files successfully!`, "success");
            elBtnSaveAll.textContent = "Save all";
            setButtonDisabled(elBtnSaveAll, false);
            
            if (activeFileIndex !== -1) {
                selectFile(activeFileIndex);
            } else {
                renderFileList();
            }
        });

        // Render Side-by-side highlighting diff
        function renderDiff(orig, form) {
            const origLines = orig.split(/\r?\n/);
            const formLines = form.split(/\r?\n/);
            
            elFormattedRawView.style.display = "none";
            elFormattedView.style.display = "block";
            elFormattedView.innerHTML = "";
            updateLineNumbers(elFormattedView, elFormattedLines, form);
            
            const maxLines = Math.max(origLines.length, formLines.length);
            
            for (let i = 0; i < maxLines; i++) {
                const formLine = formLines[i] !== undefined ? formLines[i] : "";
                const origLine = origLines[i] !== undefined ? origLines[i] : "";
                
                const lineDiv = document.createElement('span');
                lineDiv.className = 'diff-line';
                
                const text = formLine.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
                lineDiv.innerHTML = text || "&nbsp;";
                
                if (formLine !== origLine) {
                    lineDiv.classList.add('added');
                } else {
                    lineDiv.classList.add('normal');
                }
                
                elFormattedView.appendChild(lineDiv);
            }
        }

        // Drag & Drop Handling (Supports dropping multiple files)
        const dropZone = document.getElementById('drop-zone');
        const dropOverlay = document.getElementById('drop-overlay');

        window.addEventListener('dragenter', (e) => {
            e.preventDefault();
            dropOverlay.classList.add('active');
        });

        dropOverlay.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        dropOverlay.addEventListener('dragleave', (e) => {
            e.preventDefault();
            if (e.target === dropOverlay) {
                dropOverlay.classList.remove('active');
            }
        });

        dropOverlay.addEventListener('drop', async (e) => {
            e.preventDefault();
            dropOverlay.classList.remove('active');
            
            if (e.dataTransfer.files.length > 0) {
                let count = 0;
                for (let i = 0; i < e.dataTransfer.files.length; i++) {
                    const file = e.dataTransfer.files[i];
                    if (file.path) {
                        if (await loadAndAddFile(file.path)) count++;
                    } else {
                        if (loadBrowserFile(file)) count++;
                    }
                }
                showToast(`Dropped and processed ${count} files.`, "info");
            }
        });
