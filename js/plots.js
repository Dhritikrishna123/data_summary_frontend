// Data visualization functionality

class PlotsManager {
    constructor() {
        this.plotColumn = document.getElementById('plot-column');
        this.plotType = document.getElementById('plot-type');
        this.yColumn = document.getElementById('y-column');
        this.plotColor = document.getElementById('plot-color');
        this.bins = document.getElementById('bins');
        this.figWidth = document.getElementById('fig-width');
        this.figHeight = document.getElementById('fig-height');
        this.missingStrategy = document.getElementById('missing-strategy');
        this.generatePlotBtn = document.getElementById('generate-plot-btn');
        this.plotContainer = document.getElementById('plot-container');
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        if (this.generatePlotBtn) {
            this.generatePlotBtn.addEventListener('click', () => {
                this.generatePlot();
            });
        }

        if (this.plotType) {
            this.plotType.addEventListener('change', () => {
                this.updatePlotOptions();
            });
        }
    }

    async loadColumns() {
        const currentSession = APIUtils.getCurrentSession();
        
        if (!currentSession) {
            APIUtils.showToast('Please upload a file first', 'warning');
            return;
        }

        try {
            const response = await api.getSummary(currentSession);
            const columns = response.columns || [];
            
            // Clear existing options
            if (this.plotColumn) {
                this.plotColumn.innerHTML = '<option value="">Select column...</option>';
            }
            if (this.yColumn) {
                this.yColumn.innerHTML = '<option value="">Select Y column...</option>';
            }

            // Populate column options
            columns.forEach(column => {
                if (this.plotColumn) {
                    const option = document.createElement('option');
                    option.value = column.name;
                    option.textContent = column.name;
                    this.plotColumn.appendChild(option.cloneNode(true));
                }
                
                if (this.yColumn) {
                    const option = document.createElement('option');
                    option.value = column.name;
                    option.textContent = column.name;
                    this.yColumn.appendChild(option.cloneNode(true));
                }
            });

            this.updatePlotOptions();
        } catch (error) {
            console.error('Failed to load columns:', error);
            APIUtils.showToast('Failed to load columns', 'error');
        }
    }

    updatePlotOptions() {
        const plotType = this.plotType?.value;
        
        // Show/hide Y column based on plot type
        const yColumnGroup = this.yColumn?.closest('.col-md-3');
        if (yColumnGroup) {
            if (plotType === 'scatter' || plotType === 'line') {
                yColumnGroup.style.display = 'block';
            } else {
                yColumnGroup.style.display = 'none';
            }
        }

        // Show/hide bins for histogram
        const binsGroup = this.bins?.closest('.col-md-3');
        if (binsGroup) {
            if (plotType === 'histogram') {
                binsGroup.style.display = 'block';
            } else {
                binsGroup.style.display = 'none';
            }
        }
    }

    async generatePlot() {
        const currentSession = APIUtils.getCurrentSession();
        
        if (!currentSession) {
            APIUtils.showToast('Please upload a file first', 'warning');
            return;
        }

        const column = this.plotColumn?.value;
        if (!column) {
            APIUtils.showToast('Please select a column to plot', 'warning');
            return;
        }

        const plotType = this.plotType?.value || 'histogram';
        const yColumn = this.yColumn?.value;
        
        // Validate Y column for scatter/line plots
        if ((plotType === 'scatter' || plotType === 'line') && !yColumn) {
            APIUtils.showToast('Please select a Y column for scatter/line plots', 'warning');
            return;
        }

        try {
            this.showPlotLoading();
            
            const options = {
                plotType: plotType,
                yColumn: yColumn,
                bins: parseInt(this.bins?.value) || 20,
                color: this.plotColor?.value || 'skyblue',
                width: parseInt(this.figWidth?.value) || 8,
                height: parseInt(this.figHeight?.value) || 6,
                missingStrategy: this.missingStrategy?.value || 'skip'
            };

            const response = await api.generatePlot(currentSession, column, options);
            await this.displayPlot(response);
            
        } catch (error) {
            console.error('Failed to generate plot:', error);
            APIUtils.showError(this.plotContainer, `Failed to generate plot: ${error.message}`);
        }
    }

    showPlotLoading() {
        if (this.plotContainer) {
            this.plotContainer.innerHTML = `
                <div class="text-center">
                    <div class="loading-spinner"></div>
                    <p class="mt-2 text-muted">Generating plot...</p>
                </div>
            `;
        }
    }

    async displayPlot(response) {
        if (!this.plotContainer) return;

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
                this.downloadPlot(blob);
            });

            this.plotContainer.innerHTML = '';
            this.plotContainer.appendChild(img);
            this.plotContainer.appendChild(downloadBtn);
        } catch (error) {
            console.error('Error displaying plot:', error);
            APIUtils.showError(this.plotContainer, `Failed to display plot: ${error.message}`);
        }
    }

    downloadPlot(blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `plot_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Method to be called when session changes
    async onSessionChange() {
        await this.loadColumns();
        this.clearPlot();
    }

    clearPlot() {
        if (this.plotContainer) {
            this.plotContainer.innerHTML = `
                <div class="text-center text-muted">
                    <i class="bi bi-image"></i> Select parameters and generate a plot
                </div>
            `;
        }
    }
}

// Initialize plots manager when DOM is loaded
let plotsManager;
document.addEventListener('DOMContentLoaded', () => {
    plotsManager = new PlotsManager();
});