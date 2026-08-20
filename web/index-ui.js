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
        const elOriginalView = document.getElementById('original-view');
        const elFormattedView = document.getElementById('formatted-view');
        const elFormattedRawView = document.getElementById('formatted-raw-view');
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
        
        // State variables
        let loadedFiles = []; // Array of { path, name, content, formattedContent, tagsFormattedCount, status, browserOnly }
        let activeFileIndex = -1;

        // Initialize Settings from API
        fetch('/api/config')
            .then(res => res.json())
            .then(config => {
                apiToken = config.token || '';
                const sep = config.platform === 'win32' ? '\\' : '/';
                elFilePath.placeholder = `e.g. ${config.currentDir}${sep}examples${sep}sample.xhtml`;
            })
            .catch(err => showToast("Error connecting to server backend", "error"));

        // Toast Helper
        function showToast(message, type = "success") {
            const toaster = document.getElementById('toaster');
            const toast = document.createElement('div');
            toast.className = `toast toast-${type}`;
            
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
                } else {
                    showToast(data.error || `Failed to load file: ${filePath}`, "error");
                }
            } catch (err) {
                showToast(`Error connecting to server backend for: ${filePath}`, "error");
            }
        }

        // Load files selected by the browser when no absolute path is exposed.
        function loadBrowserFile(file) {
            const reader = new FileReader();
            reader.onload = event => addFileToList(file.name, file.name, event.target.result, true);
            reader.onerror = () => showToast(`Error reading file: ${file.name}`, "error");
            reader.readAsText(file, "UTF-8");
        }

        // Add file helper
        function addFileToList(path, name, content, browserOnly = false) {
            const existingIndex = loadedFiles.findIndex(f => f.path === path);
            if (existingIndex !== -1) {
                // Update existing file content
                loadedFiles[existingIndex].content = content;
                loadedFiles[existingIndex].formattedContent = "";
                loadedFiles[existingIndex].tagsFormattedCount = 0;
                loadedFiles[existingIndex].status = "loaded";
                loadedFiles[existingIndex].browserOnly = browserOnly;
                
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
                    browserOnly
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
                elFormattedRawView.style.display = "block";
                elFormattedView.style.display = "none";
                elFormatBadge.textContent = "no file selected";
                elFormatBadge.className = "pane-badge";
                elFilePath.value = "";
                elBtnFormat.classList.add('btn-disabled');
                elBtnSave.classList.add('btn-disabled');
                elBtnSave.textContent = "Save Changes";
                renderFileList();
                return;
            }
            
            activeFileIndex = index;
            const file = loadedFiles[index];
            elFilePath.value = file.path;
            elBtnSave.textContent = file.browserOnly ? "Download File" : "Save Changes";
            elOriginalView.value = file.content;
            
            // Format preview display based on current file state
            if (file.formattedContent) {
                elFormattedRawView.value = file.formattedContent;
                if (file.tagsFormattedCount === 0) {
                    elFormattedRawView.style.display = "block";
                    elFormattedView.style.display = "none";
                    elFormatBadge.textContent = "Compliant (0 changes)";
                    elFormatBadge.className = "pane-badge badge-formatted";
                    elBtnSave.classList.add('btn-disabled');
                } else {
                    elFormatBadge.textContent = `${file.tagsFormattedCount} tags changed`;
                    elFormatBadge.className = "pane-badge badge-formatted";
                    renderDiff(file.content, file.formattedContent);
                    elBtnSave.classList.remove('btn-disabled');
                }
            } else {
                // Unformatted state
                elFormattedRawView.value = "";
                elFormattedRawView.style.display = "block";
                elFormattedView.style.display = "none";
                elFormatBadge.textContent = "unformatted";
                elFormatBadge.className = "pane-badge";
                elBtnSave.classList.add('btn-disabled');
            }
            
            elBtnFormat.classList.remove('btn-disabled');
            renderFileList();
        }

        // Render file list panel
        function renderFileList() {
            elFileItemsContainer.innerHTML = "";
            elFileCount.textContent = loadedFiles.length;
            
            if (loadedFiles.length === 0) {
                elFileItemsContainer.innerHTML = `<div class="no-files-placeholder">No files loaded.<br>Use Browse or drag & drop.</div>`;
                elBtnFormatAll.classList.add('btn-disabled');
                elBtnSaveAll.classList.add('btn-disabled');
                return;
            }
            
            elBtnFormatAll.classList.remove('btn-disabled');
            
            const hasModified = loadedFiles.some(f => f.status === 'modified');
            if (hasModified) {
                elBtnSaveAll.classList.remove('btn-disabled');
            } else {
                elBtnSaveAll.classList.add('btn-disabled');
            }
            
            loadedFiles.forEach((file, idx) => {
                const item = document.createElement('div');
                item.className = `file-item ${activeFileIndex === idx ? 'active' : ''}`;
                item.title = file.path;
                
                item.addEventListener('click', (e) => {
                    if (e.target.classList.contains('file-item-remove')) return;
                    selectFile(idx);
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
                
                const remove = document.createElement('span');
                remove.className = 'file-item-remove';
                remove.innerHTML = '&times;';
                remove.title = 'Remove file';
                remove.addEventListener('click', () => {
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

        // Action: Browse File (Supports selecting multiple files)
        elBtnBrowse.addEventListener('click', () => elFileSelector.click());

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
            elBtnLoad.classList.add('btn-disabled');
            await loadAndAddFile(filePath);
            elBtnLoad.textContent = "Load File";
            elBtnLoad.classList.remove('btn-disabled');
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
            elBtnFormatAll.classList.add('btn-disabled');
            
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
            elBtnFormatAll.textContent = "Format All";
            elBtnFormatAll.classList.remove('btn-disabled');
            
            if (activeFileIndex !== -1) {
                selectFile(activeFileIndex);
            } else {
                renderFileList();
            }
        });

        // Action: Save File (Active File)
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

            file.content = file.formattedContent;
            file.formattedContent = "";
            file.tagsFormattedCount = 0;
            file.status = "compliant";
            if (selectAfter) selectFile(loadedFiles.indexOf(file));
            showToast(`Downloaded formatted file: ${file.name}`, "success");
        }

        elBtnSave.addEventListener('click', async () => {
            if (activeFileIndex === -1) return;
            const file = loadedFiles[activeFileIndex];
            if (!file.formattedContent) return;

            if (file.browserOnly) {
                downloadFormattedFile(file);
                return;
            }
            
            elBtnSave.textContent = "Saving...";
            elBtnSave.classList.add('btn-disabled');
            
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
                    selectFile(activeFileIndex);
                } else {
                    showToast(data.error || "Failed to save file.", "error");
                }
            } catch (err) {
                showToast("Error connecting to server backend", "error");
            } finally {
                elBtnSave.textContent = "Save Changes";
                elBtnSave.classList.remove('btn-disabled');
            }
        });

        // Action: Save All modified files
        elBtnSaveAll.addEventListener('click', async () => {
            const modifiedFiles = loadedFiles.filter(f => f.status === 'modified');
            if (modifiedFiles.length === 0) return;
            
            elBtnSaveAll.textContent = "Saving...";
            elBtnSaveAll.classList.add('btn-disabled');
            
            let saveCount = 0;
            for (const file of modifiedFiles) {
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
            elBtnSaveAll.textContent = "Save All";
            elBtnSaveAll.classList.remove('btn-disabled');
            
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
                        await loadAndAddFile(file.path);
                        count++;
                    } else {
                        // Direct browser text loader fallback
                        const reader = new FileReader();
                        reader.onload = (event) => {
                            addFileToList(file.name, file.name, event.target.result, true);
                        };
                        reader.readAsText(file, "UTF-8");
                        count++;
                    }
                }
                showToast(`Dropped and processed ${count} files.`, "info");
            }
        });
