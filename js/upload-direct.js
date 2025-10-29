// Direct data input functionality for Upload page

class UploadDirectManager {
    constructor() {
        // Input method selection elements
        this.fileUploadMethod = document.getElementById('file-upload-method');
        this.directInputMethod = document.getElementById('direct-input-method');
        this.fileUploadSection = document.getElementById('file-upload-section');
        this.directInputSection = document.getElementById('direct-input-section');
        
        // Direct input elements
        this.headersInput = document.getElementById('direct-headers');
        this.dataInput = document.getElementById('direct-data');
        this.addRowBtn = document.getElementById('add-row-btn');
        this.clearDataBtn = document.getElementById('clear-data-btn');
        this.sampleDataBtn = document.getElementById('sample-data-btn');
        this.importCsvBtn = document.getElementById('import-csv-btn');
        this.exportCsvBtn = document.getElementById('export-csv-btn');
        
        // Direct plot elements
        this.directXColumn = document.getElementById('direct-x-column');
        this.directPlotType = document.getElementById('direct-plot-type');
        this.directYColumn = document.getElementById('direct-y-column');
        this.directPlotColor = document.getElementById('direct-plot-color');
        this.directBins = document.getElementById('direct-bins');
        this.directFigWidth = document.getElementById('direct-fig-width');
        this.directFigHeight = document.getElementById('direct-fig-height');
        this.directMissingStrategy = document.getElementById('direct-missing-strategy');
        this.generateDirectPlotBtn = document.getElementById('generate-direct-plot-btn');
        this.directPlotContainer = document.getElementById('direct-plot-container');
        
        this.currentMode = 'file'; // 'file' or 'direct'
        
        this.initializeEventListeners();
        this.loadSampleData();
        
        // Initialize UI state
        this.switchToFileMode();
    }

    initializeEventListeners() {
        // Input method selection listeners
        if (this.fileUploadMethod) {
            this.fileUploadMethod.addEventListener('change', () => {
                if (this.fileUploadMethod.checked) {
                    this.switchToFileMode();
                }
            });
        }

        if (this.directInputMethod) {
            this.directInputMethod.addEventListener('change', () => {
                if (this.directInputMethod.checked) {
                    this.switchToDirectMode();
                }
            });
        }

        // Direct input listeners
        if (this.addRowBtn) {
            this.addRowBtn.addEventListener('click', () => {
                this.addDataRow();
            });
        }

        if (this.clearDataBtn) {
            this.clearDataBtn.addEventListener('click', () => {
                this.clearData();
            });
        }

        if (this.sampleDataBtn) {
            this.sampleDataBtn.addEventListener('click', () => {
                this.loadSampleData();
            });
        }

        if (this.importCsvBtn) {
            this.importCsvBtn.addEventListener('click', () => {
                this.showImportCsvDialog();
            });
        }

        if (this.exportCsvBtn) {
            this.exportCsvBtn.addEventListener('click', () => {
                this.exportAsCSV();
            });
        }

        if (this.headersInput) {
            this.headersInput.addEventListener('input', () => {
                this.updateColumnOptions();
                this.updateHeaderRow();
            });
        }

        if (this.directPlotType) {
            this.directPlotType.addEventListener('change', () => {
                this.updatePlotOptions();
            });
        }

        if (this.generateDirectPlotBtn) {
            this.generateDirectPlotBtn.addEventListener('click', () => {
                this.generateDirectPlot();
            });
        }

        // Add keyboard shortcuts for direct input mode
        document.addEventListener('keydown', (e) => {
            if (this.currentMode === 'direct') {
                // Ctrl+Enter to generate plot
                if (e.ctrlKey && e.key === 'Enter') {
                    e.preventDefault();
                    this.generateDirectPlot();
                }
                // Ctrl+N to add new row
                if (e.ctrlKey && e.key === 'n') {
                    e.preventDefault();
                    this.addDataRow();
                }
                // Ctrl+D to duplicate current row
                if (e.ctrlKey && e.key === 'd') {
                    e.preventDefault();
                    this.duplicateCurrentRow();
                }
            }
        });
    }

    // Mode switching methods
    switchToFileMode() {
        this.currentMode = 'file';
        if (this.fileUploadSection) {
            this.fileUploadSection.style.display = 'block';
        }
        if (this.directInputSection) {
            this.directInputSection.style.display = 'none';
        }
        this.clearDirectPlot();
    }

    switchToDirectMode() {
        this.currentMode = 'direct';
        if (this.fileUploadSection) {
            this.fileUploadSection.style.display = 'none';
        }
        if (this.directInputSection) {
            this.directInputSection.style.display = 'block';
        }
        this.updateColumnOptions();
        this.clearDirectPlot();
    }

    // Direct data input methods
    loadSampleData() {
        // Multiple sample datasets for variety
        const sampleDatasets = [
            {
                name: 'Employee Data',
                headers: ['Age', 'Salary', 'Experience'],
                data: [
                    [25, 50000, 2],
                    [30, 60000, 5],
                    [35, 70000, 8],
                    [28, 55000, 3],
                    [40, 80000, 12],
                    [32, 65000, 6],
                    [27, 52000, 2],
                    [38, 75000, 10]
                ]
            },
            {
                name: 'Sales Data',
                headers: ['Month', 'Revenue', 'Customers', 'Products_Sold'],
                data: [
                    ['Jan', 15000, 120, 45],
                    ['Feb', 18000, 150, 52],
                    ['Mar', 22000, 180, 68],
                    ['Apr', 19000, 160, 55],
                    ['May', 25000, 200, 75],
                    ['Jun', 28000, 220, 82]
                ]
            },
            {
                name: 'Student Grades',
                headers: ['Student_ID', 'Math', 'Science', 'English'],
                data: [
                    [101, 85, 92, 78],
                    [102, 78, 88, 85],
                    [103, 92, 95, 90],
                    [104, 76, 82, 88],
                    [105, 88, 90, 85],
                    [106, 95, 98, 92]
                ]
            }
        ];

        // Use the first dataset by default, but could be randomized
        const selectedDataset = sampleDatasets[0];
        
        if (this.headersInput) {
            this.headersInput.value = selectedDataset.headers.join(',');
        }

        this.populateDataTable(selectedDataset.data);
        this.updateColumnOptions();
        
        // Show a toast about the sample data
        APIUtils.showToast(`Loaded ${selectedDataset.name} sample dataset`, 'info');
    }

    populateDataTable(data, showHeaders = true) {
        if (!this.dataInput) {
            return;
        }

        // Clear existing content
        this.dataInput.innerHTML = '';

        // Add header row if showing headers
        if (showHeaders) {
            const headers = this.getHeaders();
            if (headers.length > 0) {
                const headerRow = this.createDataRow(headers, 0, true);
                this.dataInput.appendChild(headerRow);
            }
        }

        // Add data rows
        data.forEach((row, index) => {
            const rowElement = this.createDataRow(row, index + 1);
            this.dataInput.appendChild(rowElement);
        });
    }

    createDataRow(rowData, index, isHeader = false) {
        const rowDiv = document.createElement('div');
        rowDiv.className = isHeader ? 'row mb-2 fw-bold bg-light p-2' : 'row mb-2';
        rowDiv.setAttribute('data-row-index', index);

        const headers = this.getHeaders();
        
        rowData.forEach((cell, cellIndex) => {
            const colDiv = document.createElement('div');
            colDiv.className = 'col';
            
            if (isHeader) {
                // For header row, show the column name as a label
                const label = document.createElement('div');
                label.className = 'form-label';
                label.textContent = cell || `Column ${cellIndex + 1}`;
                label.style.fontWeight = 'bold';
                label.style.marginBottom = '0';
                colDiv.appendChild(label);
            } else {
                // For data rows, show input field
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'form-control';
                input.value = cell;
                input.placeholder = headers[cellIndex] ? `${headers[cellIndex]} value` : `Value ${cellIndex + 1}`;
                
                // Add input validation and formatting
                input.addEventListener('blur', () => {
                    this.validateAndFormatInput(input, cellIndex);
                });
                
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        // Move to next input or add new row if at end
                        const nextInput = input.parentElement.nextElementSibling?.querySelector('input');
                        if (nextInput) {
                            nextInput.focus();
                        } else if (cellIndex === rowData.length - 1) {
                            this.addDataRow();
                            // Focus on first input of new row
                            setTimeout(() => {
                                const newRow = this.dataInput.lastElementChild;
                                if (newRow) {
                                    const firstInput = newRow.querySelector('input');
                                    if (firstInput) firstInput.focus();
                                }
                            }, 10);
                        }
                    }
                });
                
                colDiv.appendChild(input);
            }
            
            rowDiv.appendChild(colDiv);
        });

        // Add delete button (only for data rows, not headers)
        if (!isHeader) {
            const deleteColDiv = document.createElement('div');
            deleteColDiv.className = 'col-auto';
            
            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.className = 'btn btn-outline-danger btn-sm';
            deleteBtn.innerHTML = '<i class="bi bi-trash"></i>';
            deleteBtn.title = 'Delete row';
            deleteBtn.addEventListener('click', () => {
                this.removeDataRow(rowDiv);
            });
            
            deleteColDiv.appendChild(deleteBtn);
            rowDiv.appendChild(deleteColDiv);
        }

        return rowDiv;
    }

    validateAndFormatInput(input, columnIndex) {
        const value = input.value.trim();
        const headers = this.getHeaders();
        const headerName = headers[columnIndex]?.toLowerCase() || '';
        
        // Try to detect numeric columns and format accordingly
        if (value && !isNaN(value)) {
            const numValue = parseFloat(value);
            
            // Format based on column name hints
            if (headerName.includes('salary') || headerName.includes('revenue') || headerName.includes('price')) {
                input.value = numValue.toLocaleString();
            } else if (headerName.includes('percentage') || headerName.includes('rate')) {
                input.value = numValue.toFixed(2) + '%';
            } else if (headerName.includes('age') || headerName.includes('count') || headerName.includes('id')) {
                input.value = Math.round(numValue).toString();
            } else {
                input.value = numValue.toString();
            }
        }
        
        // Add visual feedback for validation
        if (value) {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
        } else {
            input.classList.remove('is-valid');
        }
    }

    addDataRow() {
        const headers = this.getHeaders();
        if (headers.length === 0) {
            APIUtils.showToast('Please enter headers first', 'warning');
            return;
        }

        const newRow = new Array(headers.length).fill('');
        const rowElement = this.createDataRow(newRow, this.dataInput.children.length);
        this.dataInput.appendChild(rowElement);
    }

    removeDataRow(rowElement) {
        rowElement.remove();
    }

    duplicateCurrentRow() {
        const activeElement = document.activeElement;
        if (activeElement && activeElement.tagName === 'INPUT') {
            const rowElement = activeElement.closest('[data-row-index]');
            if (rowElement) {
                const inputs = rowElement.querySelectorAll('input[type="text"]');
                const rowData = Array.from(inputs).map(input => input.value);
                const newRowElement = this.createDataRow(rowData, this.dataInput.children.length);
                this.dataInput.appendChild(newRowElement);
                
                // Focus on first input of new row
                setTimeout(() => {
                    const firstInput = newRowElement.querySelector('input');
                    if (firstInput) firstInput.focus();
                }, 10);
            }
        }
    }

    // Import data from CSV text
    importFromCSV(csvText) {
        try {
            const lines = csvText.trim().split('\n');
            if (lines.length < 2) {
                APIUtils.showToast('CSV must have at least 2 lines (headers + data)', 'warning');
                return;
            }

            const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
            const data = lines.slice(1).map(line => {
                return line.split(',').map(cell => {
                    const trimmed = cell.trim().replace(/"/g, '');
                    return isNaN(trimmed) ? trimmed : parseFloat(trimmed);
                });
            });

            if (this.headersInput) {
                this.headersInput.value = headers.join(',');
            }

            this.populateDataTable(data);
            this.updateColumnOptions();
            
            APIUtils.showToast(`Imported ${data.length} rows with ${headers.length} columns`, 'success');
        } catch (error) {
            console.error('CSV import error:', error);
            APIUtils.showToast('Failed to import CSV data', 'error');
        }
    }

    // Export current data as CSV
    exportAsCSV() {
        const headers = this.getHeaders();
        const dataRows = this.getDataRows();
        
        if (headers.length === 0 || dataRows.length === 0) {
            APIUtils.showToast('No data to export', 'warning');
            return;
        }

        const csvContent = [
            headers.join(','),
            ...dataRows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `data_${Date.now()}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        APIUtils.showToast('Data exported as CSV', 'success');
    }

    showImportCsvDialog() {
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Import CSV Data</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="mb-3">
                            <label for="csv-text-input" class="form-label">Paste CSV data here (with headers):</label>
                            <textarea class="form-control" id="csv-text-input" rows="10" placeholder="e.g.&#10;Name, Age, Salary&#10;John, 25, 50000&#10;Jane, 30, 60000"></textarea>
                            <small class="text-muted">First line should be headers, subsequent lines are data rows</small>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" id="import-csv-confirm">Import</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
        
        const confirmBtn = modal.querySelector('#import-csv-confirm');
        confirmBtn.addEventListener('click', () => {
            const csvText = modal.querySelector('#csv-text-input').value;
            if (csvText.trim()) {
                this.importFromCSV(csvText);
                bsModal.hide();
            } else {
                APIUtils.showToast('Please enter CSV data', 'warning');
            }
        });
        
        modal.addEventListener('hidden.bs.modal', () => {
            document.body.removeChild(modal);
        });
    }

    clearData() {
        if (this.dataInput) {
            this.dataInput.innerHTML = '';
        }
        if (this.headersInput) {
            this.headersInput.value = '';
        }
        this.updateColumnOptions();
        this.clearDirectPlot();
    }

    getHeaders() {
        if (!this.headersInput) return [];
        return this.headersInput.value.split(',').map(h => h.trim()).filter(h => h.length > 0);
    }

    getDataRows() {
        if (!this.dataInput) return [];
        
        const rows = [];
        const rowElements = this.dataInput.querySelectorAll('[data-row-index]');
        
        rowElements.forEach(rowElement => {
            // Skip header row (index 0)
            if (rowElement.getAttribute('data-row-index') === '0') {
                return;
            }
            
            const inputs = rowElement.querySelectorAll('input[type="text"]');
            const row = Array.from(inputs).map(input => {
                let value = input.value.trim();
                
                // Clean formatted values (remove commas, %, etc.)
                value = value.replace(/,/g, '').replace(/%/g, '');
                
                // Try to convert to number if possible
                if (!isNaN(value) && value !== '') {
                    return parseFloat(value);
                }
                
                return value;
            });
            rows.push(row);
        });
        
        return rows;
    }

    updateColumnOptions() {
        // For direct mode, use headers from input
        const headers = this.getHeaders();
        
        // Clear existing options
        if (this.directXColumn) {
            this.directXColumn.innerHTML = '<option value="">Select X column...</option>';
        }
        if (this.directYColumn) {
            this.directYColumn.innerHTML = '<option value="">Select Y column...</option>';
        }

        // Populate options
        headers.forEach(header => {
            if (this.directXColumn) {
                const option = document.createElement('option');
                option.value = header;
                option.textContent = header;
                this.directXColumn.appendChild(option.cloneNode(true));
            }
            
            if (this.directYColumn) {
                const option = document.createElement('option');
                option.value = header;
                option.textContent = header;
                this.directYColumn.appendChild(option.cloneNode(true));
            }
        });
    }

    updateHeaderRow() {
        if (!this.dataInput) return;
        
        // Find the header row (index 0)
        const headerRow = this.dataInput.querySelector('[data-row-index="0"]');
        if (!headerRow) return;
        
        const headers = this.getHeaders();
        const headerLabels = headerRow.querySelectorAll('.form-label, .col');
        
        headerLabels.forEach((label, index) => {
            if (index < headers.length && label.querySelector) {
                const labelElement = label.querySelector('.form-label');
                if (labelElement) {
                    labelElement.textContent = headers[index] || `Column ${index + 1}`;
                }
            }
        });
        
        // If number of columns changed, rebuild the table
        const currentCols = headerLabels.length - 1; // Subtract 1 for delete button area
        if (currentCols !== headers.length && headers.length > 0) {
            this.loadSampleData();
        }
    }

    updatePlotOptions() {
        const plotType = this.directPlotType?.value;
        
        // Show/hide Y column based on plot type
        const yColumnGroup = this.directYColumn?.closest('.col-md-3');
        if (yColumnGroup) {
            if (plotType === 'scatter' || plotType === 'line') {
                yColumnGroup.style.display = 'block';
            } else {
                yColumnGroup.style.display = 'none';
            }
        }

        // Show/hide bins for histogram
        const binsGroup = this.directBins?.closest('.col-md-3');
        if (binsGroup) {
            if (plotType === 'histogram') {
                binsGroup.style.display = 'block';
            } else {
                binsGroup.style.display = 'none';
            }
        }
    }

    async generateDirectPlot() {
        const headers = this.getHeaders();
        const dataRows = this.getDataRows();

        if (headers.length === 0) {
            APIUtils.showToast('Please enter column headers', 'warning');
            return;
        }

        if (dataRows.length === 0) {
            APIUtils.showToast('Please enter at least one row of data', 'warning');
            return;
        }

        const xColumn = this.directXColumn?.value;
        if (!xColumn) {
            APIUtils.showToast('Please select an X column', 'warning');
            return;
        }

        const plotType = this.directPlotType?.value || 'histogram';
        const yColumn = this.directYColumn?.value;
        
        // Validate Y column for scatter/line plots
        if ((plotType === 'scatter' || plotType === 'line') && !yColumn) {
            APIUtils.showToast('Please select a Y column for scatter/line plots', 'warning');
            return;
        }

        try {
            this.showDirectPlotLoading();
            
            const plotData = {
                headers: headers,
                data: dataRows,
                plot_type: plotType,
                x_column: xColumn,
                y_column: yColumn,
                bins: parseInt(this.directBins?.value) || 20,
                color: this.directPlotColor?.value || 'skyblue',
                fig_width: parseInt(this.directFigWidth?.value) || 8,
                fig_height: parseInt(this.directFigHeight?.value) || 6,
                missing_strategy: this.directMissingStrategy?.value || 'skip'
            };

            console.log('Generating plot with data:', plotData);
            const response = await api.generateDirectPlot(plotData);
            console.log('Plot generated successfully');
            await this.displayDirectPlot(response);
            
        } catch (error) {
            console.error('Failed to generate plot:', error);
            if (this.directPlotContainer) {
                this.directPlotContainer.innerHTML = `
                    <div class="alert alert-danger">
                        <strong>Error:</strong> ${error.message}
                    </div>
                `;
            }
            APIUtils.showError(this.directPlotContainer, `Failed to generate plot: ${error.message}`);
        }
    }

    showDirectPlotLoading() {
        if (this.directPlotContainer) {
            this.directPlotContainer.innerHTML = `
                <div class="text-center">
                    <div class="loading-spinner"></div>
                    <p class="mt-2 text-muted">Generating plot...</p>
                </div>
            `;
        }
    }

    async displayDirectPlot(response) {
        if (!this.directPlotContainer) return;

        try {
            // Convert response to blob
            const blob = await response.blob();
            
            // Create image element for the plot
            const img = document.createElement('img');
            img.src = URL.createObjectURL(blob);
            img.className = 'img-fluid';
            img.style.maxWidth = '100%';
            img.style.height = 'auto';
            img.style.borderRadius = '0.5rem';
            img.style.boxShadow = '0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)';

            // Add download button
            const downloadBtn = document.createElement('button');
            downloadBtn.className = 'btn btn-outline-primary mt-3';
            downloadBtn.innerHTML = '<i class="bi bi-download"></i> Download Plot';
            downloadBtn.addEventListener('click', () => {
                this.downloadDirectPlot(blob);
            });

            this.directPlotContainer.innerHTML = '';
            this.directPlotContainer.appendChild(img);
            this.directPlotContainer.appendChild(downloadBtn);
        } catch (error) {
            console.error('Error displaying plot:', error);
            APIUtils.showError(this.directPlotContainer, `Failed to display plot: ${error.message}`);
        }
    }

    async downloadDirectPlot(blob) {
        // Convert blob to data URL to avoid file locking issues
        const reader = new FileReader();
        reader.onloadend = function() {
            const url = reader.result;
            const a = document.createElement('a');
            a.href = url;
            a.download = `direct_plot_${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };
        reader.readAsDataURL(blob);
    }

    clearDirectPlot() {
        if (this.directPlotContainer) {
            this.directPlotContainer.innerHTML = `
                <div class="text-center text-muted">
                    <i class="bi bi-image"></i> Enter data and generate a plot
                </div>
            `;
        }
    }
}

// Initialize upload direct manager when DOM is loaded
let uploadDirectManager;
document.addEventListener('DOMContentLoaded', () => {
    uploadDirectManager = new UploadDirectManager();
    // Make it globally accessible for debugging
    window.uploadDirectManager = uploadDirectManager;
});
