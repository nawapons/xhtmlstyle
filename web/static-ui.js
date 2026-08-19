const { formatXhtml } = window.XhtmlFormatter;

// UI & INTERACTION INTERFACE
        // ==========================================

        // DOM Elements
        const elBtnBrowse = document.getElementById('btn-browse');
        const elFileSelector = document.getElementById('file-selector');
        const elFileNameBadge = document.getElementById('file-name-badge');
        const elBtnFormat = document.getElementById('btn-format');
        const elBtnDownload = document.getElementById('btn-download');
        
        const elOriginalView = document.getElementById('original-view');
        const elFormattedView = document.getElementById('formatted-view');
        const elFormattedRawView = document.getElementById('formatted-raw-view');
        const elFormatBadge = document.getElementById('format-badge');
        
        // Options
        const elOptMode = document.getElementById('opt-mode');
        const elOptIndent = document.getElementById('opt-indent');
        const elOptMinSpaces = document.getElementById('opt-min-spaces');
        const elOptSpaceAfter = document.getElementById('opt-space-after');
        
        // State variables
        let loadedContent = "";
        let formattedContent = "";
        let tagsFormattedCount = 0;
        let originalFileName = "formatted-code.xhtml";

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
            
            setTimeout(() => toast.classList.add('show'), 50);
            
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 300);
            }, 4000);
        }

        // Open File Selector Dialog
        elBtnBrowse.addEventListener('click', () => {
            elFileSelector.click();
        });

        // Handle File Selection
        elFileSelector.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                loadFile(e.target.files[0]);
            }
        });

        // Load File Content (Strict UTF-8 for Thai characters)
        function loadFile(file) {
            originalFileName = file.name;
            elFileNameBadge.textContent = file.name;
            
            const reader = new FileReader();
            reader.onload = (event) => {
                loadedContent = event.target.result;
                elOriginalView.value = loadedContent;
                
                // Reset formatting state
                elFormattedRawView.value = "";
                elFormattedRawView.style.display = "block";
                elFormattedView.style.display = "none";
                elFormattedView.innerHTML = "";
                
                elBtnFormat.classList.remove('btn-disabled');
                elBtnDownload.classList.add('btn-disabled');
                elFormatBadge.textContent = "unformatted";
                elFormatBadge.className = "pane-badge";
                
                showToast(`File "${file.name}" loaded successfully!`, "success");
            };
            reader.onerror = () => showToast("Error reading file", "error");
            reader.readAsText(file, "UTF-8");
        }

        // Format Action
        elBtnFormat.addEventListener('click', () => {
            if (!loadedContent) return;
            
            const options = {
                mode: elOptMode.value,
                indentSize: parseInt(elOptIndent.value, 10),
                minSpacesBeforeEquals: parseInt(elOptMinSpaces.value, 10),
                spaceAfterEquals: parseInt(elOptSpaceAfter.value, 10)
            };
            
            // Format 100% Client Side in Browser!
            const result = formatXhtml(loadedContent, options);
            formattedContent = result.formatted;
            tagsFormattedCount = result.changeCount;
            
            elFormattedRawView.value = formattedContent;
            
            if (tagsFormattedCount === 0) {
                elFormatBadge.textContent = "Compliant (0 changes)";
                elFormatBadge.className = "pane-badge badge-formatted";
                showToast("File is already formatted. No changes needed.", "info");
                elBtnDownload.classList.add('btn-disabled');
            } else {
                elFormatBadge.textContent = `${tagsFormattedCount} tags changed`;
                elFormatBadge.className = "pane-badge badge-formatted";
                showToast(`Formatted ${tagsFormattedCount} tags!`, "success");
                elBtnDownload.classList.remove('btn-disabled');
                
                // Show side-by-side Diff highlight
                renderDiff(loadedContent, formattedContent);
            }
        });

        // Download Action (saves back to developer's PC)
        elBtnDownload.addEventListener('click', () => {
            if (!formattedContent) return;
            
            // Enforce UTF-8 byte order mark (BOM) in Blob for correct Windows notepad / text editor encoding support
            const blob = new Blob([formattedContent], { type: "text/plain;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            
            const link = document.createElement("a");
            link.href = url;
            link.download = originalFileName;
            
            document.body.appendChild(link);
            link.click();
            
            // Cleanup
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            showToast(`Downloaded formatted file: ${originalFileName}`, "success");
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
                
                // Escape HTML characters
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

        // Drag & Drop Handling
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

        dropOverlay.addEventListener('drop', (e) => {
            e.preventDefault();
            dropOverlay.classList.remove('active');
            
            if (e.dataTransfer.files.length > 0) {
                loadFile(e.dataTransfer.files[0]);
            }
        });
