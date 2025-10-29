// Upload functionality

class UploadManager {
    constructor() {
        this.uploadArea = document.getElementById('upload-area');
        this.fileInput = document.getElementById('file-input');
        this.includeSample = document.getElementById('include-sample');
        this.encoding = document.getElementById('encoding');
        this.uploadProgress = document.getElementById('upload-progress');
        this.progressBar = this.uploadProgress?.querySelector('.progress-bar');
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // File input change
        if (this.fileInput) {
            this.fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    this.handleFile(e.target.files[0]);
                }
            });
        }

        // Drag and drop events
        if (this.uploadArea) {
            this.uploadArea.addEventListener('click', () => {
                this.fileInput.click();
            });

            this.uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                this.uploadArea.classList.add('dragover');
            });

            this.uploadArea.addEventListener('dragleave', (e) => {
                e.preventDefault();
                this.uploadArea.classList.remove('dragover');
            });

            this.uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                this.uploadArea.classList.remove('dragover');
                
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    this.handleFile(files[0]);
                }
            });
        }
    }

    async handleFile(file) {
        // Validate file type
        if (!this.isValidFileType(file)) {
            APIUtils.showToast('Please select a CSV or Excel file (.csv, .xlsx)', 'error');
            return;
        }

        // Validate file size (100MB limit)
        if (file.size > 100 * 1024 * 1024) {
            APIUtils.showToast('File size exceeds 100MB limit', 'error');
            return;
        }

        // Skip client-side CSV validation to avoid blocking valid files
        // Let the server handle all validation

        try {
            this.showUploadProgress();
            this.updateProgress(0);

            const includeSample = this.includeSample?.checked || false;
            const encoding = this.encoding?.value || '';

            console.log('Starting upload with:', { 
                filename: file.name, 
                size: file.size, 
                includeSample, 
                encoding 
            });

            // Simulate progress for better UX
            this.simulateProgress();

            const response = await api.uploadFile(file, includeSample, encoding);
            
            console.log('Upload response:', response);
            console.log('Response type:', typeof response);
            console.log('Response keys:', Object.keys(response || {}));
            
            this.updateProgress(100);
            
            // Validate response structure
            if (!response || !response.session_id) {
                throw new Error('Invalid response from server. Missing session ID.');
            }
            
            // Store session ID
            APIUtils.setCurrentSession(response.session_id);
            
            // Show success message
            APIUtils.showToast(`File uploaded successfully! Session: ${response.session_id.substring(0, 8)}...`, 'success');
            
            // Update UI with file info
            this.displayUploadResult(response);
            
            // Refresh sessions and update other sections
            this.refreshRelatedSections();
            
        } catch (error) {
            console.error('Upload failed:', error);
            console.error('Error details:', {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            
            // Provide more specific error messages
            let errorMessage = error.message;
            if (error.message.includes('FILE_VALIDATION_ERROR')) {
                errorMessage = 'File validation failed. Please ensure your file is a valid CSV or Excel file.';
            } else if (error.message.includes('File type')) {
                errorMessage = 'Unsupported file type. Please use CSV or Excel files only.';
            } else if (error.message.includes('size')) {
                errorMessage = 'File size exceeds the maximum limit.';
            } else if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
                errorMessage = 'Network error. Please check if the API server is running.';
            } else if (error.message.includes('400')) {
                errorMessage = 'Bad request. Please check your file format.';
            } else if (error.message.includes('500')) {
                errorMessage = 'Server error. Please try again later.';
            }
            
            APIUtils.showToast(`Upload failed: ${errorMessage}`, 'error');
        } finally {
            this.hideUploadProgress();
        }
    }

    isValidFileType(file) {
        const validTypes = [
            'text/csv',
            'application/csv',
            'text/plain',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ];
        
        const validExtensions = ['.csv', '.xlsx'];
        
        // Get file extension more robustly
        const fileName = file.name.toLowerCase();
        const lastDotIndex = fileName.lastIndexOf('.');
        const fileExtension = lastDotIndex > 0 ? fileName.substring(lastDotIndex) : '';
        
        // Check by extension first (more reliable)
        if (validExtensions.includes(fileExtension)) {
            return true;
        }
        
        // Then check by MIME type
        return validTypes.includes(file.type);
    }

    showUploadProgress() {
        if (this.uploadProgress) {
            this.uploadProgress.style.display = 'block';
        }
    }

    hideUploadProgress() {
        if (this.uploadProgress) {
            this.uploadProgress.style.display = 'none';
        }
    }
    
    updateProgress(percentage) {
        if (this.progressBar) {
            this.progressBar.style.width = `${percentage}%`;
            this.progressBar.setAttribute('aria-valuenow', percentage);
        }
    }

    simulateProgress() {
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 90) {
                progress = 90;
                clearInterval(interval);
            }
            this.updateProgress(progress);
        }, 200);
    }

    displayUploadResult(response) {
        const uploadArea = this.uploadArea;
        if (!uploadArea) return;

        const fileSize = APIUtils.formatFileSize(response.metadata?.memory_estimate?.total_bytes || 0);
        const rowCount = APIUtils.formatNumber(response.metadata?.row_count || 0);
        const columnCount = response.metadata?.column_count || 0;

        uploadArea.innerHTML = `
            <div class="upload-success">
                <i class="bi bi-check-circle-fill text-success" style="font-size: 3rem;"></i>
                <h5 class="text-success mt-3">Upload Successful!</h5>
                <div class="row mt-3">
                    <div class="col-md-4">
                        <div class="stats-card text-center">
                            <div class="stats-number">${rowCount}</div>
                            <div class="stats-label">Rows</div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="stats-card text-center">
                            <div class="stats-number">${columnCount}</div>
                            <div class="stats-label">Columns</div>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="stats-card text-center">
                            <div class="stats-number">${fileSize}</div>
                            <div class="stats-label">File Size</div>
                        </div>
                    </div>
                </div>
                <div class="mt-3">
                    <p class="text-muted">
                        <strong>File:</strong> ${response.filename}<br>
                        <strong>Type:</strong> ${response.filetype}<br>
                        <strong>Session:</strong> ${response.session_id.substring(0, 8)}...
                    </p>
                </div>
                <button class="btn btn-primary mt-2" onclick="uploadManager.resetUploadArea()">
                    <i class="bi bi-upload"></i> Upload Another File
                </button>
            </div>
        `;
    }

    resetUploadArea() {
        if (this.uploadArea) {
            this.uploadArea.innerHTML = `
                <div class="upload-content">
                    <i class="bi bi-cloud-upload upload-icon"></i>
                    <h5>Drag & Drop your file here</h5>
                    <p class="text-muted">or click to browse</p>
                    <button class="btn btn-primary" onclick="document.getElementById('file-input').click()">
                        Choose File
                    </button>
                </div>
            `;
        }

        // Reset form
        if (this.fileInput) {
            this.fileInput.value = '';
        }
        if (this.includeSample) {
            this.includeSample.checked = false;
        }
        if (this.encoding) {
            this.encoding.value = '';
        }
    }

    async refreshRelatedSections() {
        // Refresh sessions list
        if (typeof sessionsManager !== 'undefined') {
            await sessionsManager.loadSessions();
        }

        // Update column dropdowns in plots section
        if (typeof plotsManager !== 'undefined') {
            await plotsManager.loadColumns();
        }

        // Load summary data
        if (typeof summaryManager !== 'undefined') {
            await summaryManager.loadSummary();
        }

        // Load missing values analysis
        if (typeof missingValuesManager !== 'undefined') {
            await missingValuesManager.loadMissingValues();
        }
    }

    // Helper method to read file as text
    async readFileAsText(file, maxBytes = 1024) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            
            // Read only the first part of the file
            const blob = file.slice(0, maxBytes);
            reader.readAsText(blob);
        });
    }

    // Helper method to check if text looks like CSV
    looksLikeCSV(text) {
        if (!text || text.length === 0) return false;
        
        // Check for common CSV patterns
        const lines = text.split('\n');
        if (lines.length < 2) return false;
        
        // Check if first line looks like headers (contains commas)
        const firstLine = lines[0];
        if (!firstLine.includes(',')) return false;
        
        // Check if we have at least one data row
        const dataLines = lines.slice(1).filter(line => line.trim().length > 0);
        if (dataLines.length === 0) return false;
        
        // Check if data rows have similar structure to headers
        const headerColumns = firstLine.split(',').length;
        const hasConsistentColumns = dataLines.some(line => {
            const columns = line.split(',').length;
            return Math.abs(columns - headerColumns) <= 1; // Allow for slight variations
        });
        
        return hasConsistentColumns;
    }
}

// Initialize upload manager when DOM is loaded
let uploadManager;
document.addEventListener('DOMContentLoaded', () => {
    uploadManager = new UploadManager();
});
