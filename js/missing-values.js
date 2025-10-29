// Missing values analysis and handling functionality

class MissingValuesManager {
    constructor() {
        this.missingValuesContent = document.getElementById('missing-values-content');
    }

    async loadMissingValues() {
        const currentSession = APIUtils.getCurrentSession();
        
        if (!currentSession) {
            APIUtils.showEmpty(this.missingValuesContent, 'Upload a file to analyze missing values');
            return;
        }

        try {
            APIUtils.showLoading(this.missingValuesContent);
            
            const response = await api.getMissingValues(currentSession);
            this.displayMissingValues(response);
            
        } catch (error) {
            console.error('Failed to load missing values:', error);
            APIUtils.showError(this.missingValuesContent, `Failed to load missing values: ${error.message}`);
        }
    }

    displayMissingValues(data) {
        if (!this.missingValuesContent) return;

        const report = data.report || {};
        const statistics = data.statistics || {};
        const missingSummary = report.missing_summary || {};
        const missingPatterns = report.missing_patterns || {};
        const recommendations = report.recommendations || [];

        let html = `
            <div class="row mb-4">
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${APIUtils.formatNumber(statistics.overall?.total_cells || 0)}</div>
                        <div class="stats-label">Total Cells</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${APIUtils.formatNumber(statistics.overall?.missing_cells || 0)}</div>
                        <div class="stats-label">Missing Cells</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${APIUtils.formatPercentage(statistics.overall?.missing_percentage || 0)}</div>
                        <div class="stats-label">Missing %</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${APIUtils.formatNumber(statistics.by_row?.rows_with_missing || 0)}</div>
                        <div class="stats-label">Rows with Missing</div>
                    </div>
                </div>
            </div>
        `;

        // Missing values by column
        if (Object.keys(missingSummary).length > 0) {
            html += this.createMissingByColumnTable(missingSummary);
        }

        // Missing patterns
        if (Object.keys(missingPatterns).length > 0) {
            html += this.createMissingPatternsSection(missingPatterns);
        }

        // Recommendations
        if (recommendations.length > 0) {
            html += this.createRecommendationsSection(recommendations);
        }

        // Missing value handling section
        html += this.createHandlingSection();

        this.missingValuesContent.innerHTML = html;
        this.attachEventListeners();
    }

    createMissingByColumnTable(missingSummary) {
        let html = `
            <div class="card mb-4">
                <div class="card-header">
                    <h6 class="mb-0"><i class="bi bi-exclamation-triangle"></i> Missing Values by Column</h6>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-striped">
                            <thead>
                                <tr>
                                    <th>Column</th>
                                    <th>Data Type</th>
                                    <th>Total Values</th>
                                    <th>Missing Count</th>
                                    <th>Missing %</th>
                                    <th>Non-Missing</th>
                                    <th>Quality Rating</th>
                                </tr>
                            </thead>
                            <tbody>
        `;

        Object.entries(missingSummary).forEach(([column, stats]) => {
            const qualityClass = this.getQualityClass(stats.quality_rating);
            const missingPercent = APIUtils.formatPercentage(stats.missing_percent || 0);
            
            html += `
                <tr>
                    <td><strong>${column}</strong></td>
                    <td><span class="badge bg-info">${stats.data_type || 'N/A'}</span></td>
                    <td>${APIUtils.formatNumber(stats.total_values || 0)}</td>
                    <td>
                        <span class="badge ${stats.missing_count > 0 ? 'bg-warning' : 'bg-success'}">
                            ${APIUtils.formatNumber(stats.missing_count || 0)}
                        </span>
                    </td>
                    <td>
                        <div class="progress" style="height: 20px;">
                            <div class="progress-bar ${this.getProgressBarClass(stats.missing_percent || 0)}" 
                                 style="width: ${stats.missing_percent || 0}%">
                                ${missingPercent}
                            </div>
                        </div>
                    </td>
                    <td>${APIUtils.formatNumber(stats.non_missing_count || 0)}</td>
                    <td>
                        <span class="badge ${qualityClass}">
                            ${stats.quality_rating || 'Unknown'}
                        </span>
                    </td>
                </tr>
            `;
        });

        html += `
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        return html;
    }

    createMissingPatternsSection(missingPatterns) {
        let html = `
            <div class="card mb-4">
                <div class="card-header">
                    <h6 class="mb-0"><i class="bi bi-diagram-3"></i> Missing Value Patterns</h6>
                </div>
                <div class="card-body">
                    <div class="row">
        `;

        Object.entries(missingPatterns).forEach(([column, pattern]) => {
            const patternClass = this.getPatternClass(pattern);
            html += `
                <div class="col-md-4 mb-3">
                    <div class="card border-0 bg-light">
                        <div class="card-body text-center">
                            <h6 class="card-title">${column}</h6>
                            <span class="badge ${patternClass}">${pattern}</span>
                        </div>
                    </div>
                </div>
            `;
        });

        html += `
                    </div>
                </div>
            </div>
        `;

        return html;
    }

    createRecommendationsSection(recommendations) {
        let html = `
            <div class="card mb-4">
                <div class="card-header bg-warning text-dark">
                    <h6 class="mb-0"><i class="bi bi-lightbulb"></i> Recommendations</h6>
                </div>
                <div class="card-body">
                    <ul class="list-unstyled">
        `;

        recommendations.forEach(recommendation => {
            html += `<li class="mb-2"><i class="bi bi-arrow-right text-warning me-2"></i>${recommendation}</li>`;
        });

        html += `
                    </ul>
                </div>
            </div>
        `;

        return html;
    }

    createHandlingSection() {
        return `
            <div class="card">
                <div class="card-header">
                    <h6 class="mb-0"><i class="bi bi-tools"></i> Handle Missing Values</h6>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-4">
                            <label for="missing-strategy" class="form-label">Strategy:</label>
                            <select class="form-select" id="missing-strategy">
                                <option value="skip">Skip rows with missing values</option>
                                <option value="fill_mean">Fill with mean (numeric) / mode (categorical)</option>
                                <option value="fill_median">Fill with median (numeric) / mode (categorical)</option>
                                <option value="fill_mode">Fill with most common value</option>
                                <option value="forward_fill">Forward fill</option>
                                <option value="backward_fill">Backward fill</option>
                            </select>
                        </div>
                        <div class="col-md-4">
                            <label for="missing-columns" class="form-label">Columns (optional):</label>
                            <input type="text" class="form-control" id="missing-columns" placeholder="e.g., age,salary">
                            <div class="form-text">Leave empty to process all columns</div>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label">&nbsp;</label>
                            <div>
                                <button class="btn btn-primary" id="handle-missing-btn">
                                    <i class="bi bi-tools"></i> Handle Missing Values
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getQualityClass(quality) {
        switch (quality?.toLowerCase()) {
            case 'excellent': return 'bg-success';
            case 'good': return 'bg-info';
            case 'fair': return 'bg-warning';
            case 'poor': return 'bg-danger';
            default: return 'bg-secondary';
        }
    }

    getPatternClass(pattern) {
        switch (pattern) {
            case 'no_missing': return 'bg-success';
            case 'low_missing': return 'bg-info';
            case 'moderate_missing': return 'bg-warning';
            case 'high_missing': return 'bg-danger';
            default: return 'bg-secondary';
        }
    }

    getProgressBarClass(missingPercent) {
        if (missingPercent >= 50) return 'bg-danger';
        if (missingPercent >= 20) return 'bg-warning';
        if (missingPercent >= 5) return 'bg-info';
        return 'bg-success';
    }

    attachEventListeners() {
        const handleBtn = document.getElementById('handle-missing-btn');
        if (handleBtn) {
            handleBtn.addEventListener('click', () => {
                this.handleMissingValues();
            });
        }
    }

    async handleMissingValues() {
        const currentSession = APIUtils.getCurrentSession();
        
        if (!currentSession) {
            APIUtils.showToast('Please upload a file first', 'warning');
            return;
        }

        const strategy = document.getElementById('missing-strategy')?.value;
        const columns = document.getElementById('missing-columns')?.value;

        if (!strategy) {
            APIUtils.showToast('Please select a strategy', 'warning');
            return;
        }

        try {
            const response = await api.handleMissingValues(currentSession, strategy, columns);
            APIUtils.showToast(`Missing values handled successfully using ${strategy} strategy`, 'success');
            
            // Reload missing values analysis
            await this.loadMissingValues();
            
        } catch (error) {
            console.error('Failed to handle missing values:', error);
            APIUtils.showToast(`Failed to handle missing values: ${error.message}`, 'error');
        }
    }
}

// Initialize missing values manager when DOM is loaded
let missingValuesManager;
document.addEventListener('DOMContentLoaded', () => {
    missingValuesManager = new MissingValuesManager();
});
