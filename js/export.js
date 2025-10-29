// Data export functionality

class ExportManager {
    constructor() {
        this.exportFormat = document.getElementById('export-format');
        this.exportColumns = document.getElementById('export-columns');
        this.exportRows = document.getElementById('export-rows');
        this.exportDataBtn = document.getElementById('export-data-btn');
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        if (this.exportDataBtn) {
            this.exportDataBtn.addEventListener('click', () => {
                this.exportData();
            });
        }
    }

    async exportData() {
        const currentSession = APIUtils.getCurrentSession();
        
        if (!currentSession) {
            APIUtils.showToast('Please upload a file first', 'warning');
            return;
        }

        const format = this.exportFormat?.value || 'csv';
        const columns = this.exportColumns?.value?.trim() || null;
        const rows = this.exportRows?.value ? parseInt(this.exportRows.value) : null;

        // Validate format
        if (!['csv', 'json'].includes(format)) {
            APIUtils.showToast('Please select a valid format (CSV or JSON)', 'warning');
            return;
        }

        // Validate rows if provided
        if (rows && (rows < 1 || rows > 1000000)) {
            APIUtils.showToast('Number of rows must be between 1 and 1,000,000', 'warning');
            return;
        }

        try {
            this.showExportLoading();
            
            const options = {
                columns: columns,
                rows: rows
            };

            const response = await api.exportData(currentSession, format, options);
            
            // Generate filename
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `export_${timestamp}.${format}`;
            
            // Download the file
            await APIUtils.downloadFile(response, filename);
            
            APIUtils.showToast(`Data exported successfully as ${filename}`, 'success');
            
        } catch (error) {
            console.error('Failed to export data:', error);
            APIUtils.showToast(`Failed to export data: ${error.message}`, 'error');
        } finally {
            this.hideExportLoading();
        }
    }

    showExportLoading() {
        if (this.exportDataBtn) {
            this.exportDataBtn.disabled = true;
            this.exportDataBtn.innerHTML = '<div class="loading-spinner me-2"></div>Exporting...';
        }
    }

    hideExportLoading() {
        if (this.exportDataBtn) {
            this.exportDataBtn.disabled = false;
            this.exportDataBtn.innerHTML = '<i class="bi bi-download"></i> Export Data';
        }
    }

    // Method to validate export parameters
    validateExportParams(format, columns, rows) {
        const errors = [];

        // Validate format
        if (!['csv', 'json'].includes(format)) {
            errors.push('Invalid format. Must be CSV or JSON.');
        }

        // Validate columns format if provided
        if (columns && columns.trim()) {
            const columnList = columns.split(',').map(col => col.trim());
            const invalidColumns = columnList.filter(col => !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(col));
            if (invalidColumns.length > 0) {
                errors.push(`Invalid column names: ${invalidColumns.join(', ')}`);
            }
        }

        // Validate rows if provided
        if (rows !== null && (rows < 1 || rows > 1000000)) {
            errors.push('Number of rows must be between 1 and 1,000,000');
        }

        return errors;
    }

    // Method to get export preview (if API supports it)
    async getExportPreview() {
        const currentSession = APIUtils.getCurrentSession();
        
        if (!currentSession) {
            return null;
        }

        try {
            // Export a small sample for preview
            const response = await api.exportData(currentSession, 'csv', { rows: 5 });
            const text = await response.text();
            return text;
        } catch (error) {
            console.error('Failed to get export preview:', error);
            return null;
        }
    }

    // Method to show export preview
    async showExportPreview() {
        const preview = await this.getExportPreview();
        
        if (!preview) {
            APIUtils.showToast('Could not generate preview', 'warning');
            return;
        }

        // Create modal for preview
        const modalHtml = `
            <div class="modal fade" id="exportPreviewModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Export Preview</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <pre class="bg-light p-3 rounded" style="max-height: 400px; overflow-y: auto;">${preview}</pre>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                            <button type="button" class="btn btn-primary" onclick="exportManager.exportData()">Export Full Data</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existingModal = document.getElementById('exportPreviewModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add modal to DOM
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('exportPreviewModal'));
        modal.show();
    }
}

// Initialize export manager when DOM is loaded
let exportManager;
document.addEventListener('DOMContentLoaded', () => {
    exportManager = new ExportManager();
});
