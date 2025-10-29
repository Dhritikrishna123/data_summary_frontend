// Summary statistics functionality

class SummaryManager {
    constructor() {
        this.summaryContent = document.getElementById('summary-content');
        this.includeCategorical = false;
        this.includeCorrelation = false;
        this.includeQuality = false;
    }

    async loadSummary() {
        const currentSession = APIUtils.getCurrentSession();
        
        if (!currentSession) {
            APIUtils.showEmpty(this.summaryContent, 'Upload a file to see summary statistics');
            return;
        }

        try {
            APIUtils.showLoading(this.summaryContent);
            
            const options = {
                includeCategorical: this.includeCategorical,
                includeCorrelation: this.includeCorrelation,
                includeQuality: this.includeQuality
            };
            
            const summary = await api.getSummary(currentSession, options);
            this.displaySummary(summary);
            
        } catch (error) {
            console.error('Failed to load summary:', error);
            APIUtils.showError(this.summaryContent, `Failed to load summary: ${error.message}`);
        }
    }

    displaySummary(summary) {
        if (!this.summaryContent) return;

        const numericColumns = summary.numeric_columns || 0;
        const categoricalColumns = summary.categorical_columns || 0;
        const totalRows = APIUtils.formatNumber(summary.row_count || 0);
        const totalColumns = summary.column_count || 0;

        let html = `
            <div class="row mb-4">
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${totalRows}</div>
                        <div class="stats-label">Total Rows</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${totalColumns}</div>
                        <div class="stats-label">Total Columns</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${numericColumns}</div>
                        <div class="stats-label">Numeric Columns</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${categoricalColumns}</div>
                        <div class="stats-label">Categorical Columns</div>
                    </div>
                </div>
            </div>
        `;

        // Summary options toggle
        html += `
            <div class="card mb-4">
                <div class="card-header">
                    <h6 class="mb-0">Summary Options</h6>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-4">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" id="include-categorical" ${this.includeCategorical ? 'checked' : ''}>
                                <label class="form-check-label" for="include-categorical">
                                    Include Categorical Analysis
                                </label>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" id="include-correlation" ${this.includeCorrelation ? 'checked' : ''}>
                                <label class="form-check-label" for="include-correlation">
                                    Include Correlation Matrix
                                </label>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="form-check">
                                <input class="form-check-input" type="checkbox" id="include-quality" ${this.includeQuality ? 'checked' : ''}>
                                <label class="form-check-label" for="include-quality">
                                    Include Data Quality Metrics
                                </label>
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-primary mt-3" onclick="summaryManager.refreshSummary()">
                        <i class="bi bi-arrow-clockwise"></i> Refresh Summary
                    </button>
                </div>
            </div>
        `;

        // Numeric summary
        if (summary.summary?.numeric_summary) {
            html += this.createNumericSummaryTable(summary.summary.numeric_summary);
        }

        // Categorical summary
        if (summary.summary?.categorical_summary && this.includeCategorical) {
            html += this.createCategoricalSummaryTable(summary.summary.categorical_summary);
        }

        // Correlation matrix
        if (summary.summary?.correlation_matrix && this.includeCorrelation) {
            html += this.createCorrelationMatrix(summary.summary.correlation_matrix);
        }

        // Data quality
        if (summary.summary?.data_quality && this.includeQuality) {
            html += this.createDataQualityTable(summary.summary.data_quality);
        }

        // Warnings
        if (summary.warnings && summary.warnings.length > 0) {
            html += this.createWarningsSection(summary.warnings);
        }

        this.summaryContent.innerHTML = html;
        this.attachEventListeners();
    }

    createNumericSummaryTable(numericSummary) {
        let html = `
            <div class="card mb-4">
                <div class="card-header">
                    <h6 class="mb-0"><i class="bi bi-calculator"></i> Numeric Summary</h6>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-striped">
                            <thead>
                                <tr>
                                    <th>Column</th>
                                    <th>Count</th>
                                    <th>Mean</th>
                                    <th>Median</th>
                                    <th>Std Dev</th>
                                    <th>Min</th>
                                    <th>Max</th>
                                    <th>25%</th>
                                    <th>75%</th>
                                    <th>Missing</th>
                                </tr>
                            </thead>
                            <tbody>
        `;

        Object.entries(numericSummary).forEach(([column, stats]) => {
            html += `
                <tr>
                    <td><strong>${column}</strong></td>
                    <td>${APIUtils.formatNumber(stats.count || 0)}</td>
                    <td>${(stats.mean || 0).toFixed(2)}</td>
                    <td>${(stats.median || 0).toFixed(2)}</td>
                    <td>${(stats.std || 0).toFixed(2)}</td>
                    <td>${stats.min || 0}</td>
                    <td>${stats.max || 0}</td>
                    <td>${(stats.percentile_25 || 0).toFixed(2)}</td>
                    <td>${(stats.percentile_75 || 0).toFixed(2)}</td>
                    <td>
                        <span class="badge ${stats.missing > 0 ? 'bg-warning' : 'bg-success'}">
                            ${stats.missing || 0} (${APIUtils.formatPercentage(stats.percent_missing || 0)})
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

    createCategoricalSummaryTable(categoricalSummary) {
        let html = `
            <div class="card mb-4">
                <div class="card-header">
                    <h6 class="mb-0"><i class="bi bi-tags"></i> Categorical Summary</h6>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-striped">
                            <thead>
                                <tr>
                                    <th>Column</th>
                                    <th>Count</th>
                                    <th>Unique</th>
                                    <th>Most Common</th>
                                    <th>Frequency</th>
                                    <th>Missing</th>
                                    <th>Data Type</th>
                                </tr>
                            </thead>
                            <tbody>
        `;

        Object.entries(categoricalSummary).forEach(([column, stats]) => {
            html += `
                <tr>
                    <td><strong>${column}</strong></td>
                    <td>${APIUtils.formatNumber(stats.count || 0)}</td>
                    <td>${APIUtils.formatNumber(stats.unique_count || 0)}</td>
                    <td>${stats.most_common_value || 'N/A'}</td>
                    <td>${APIUtils.formatNumber(stats.most_common_count || 0)}</td>
                    <td>
                        <span class="badge ${stats.missing > 0 ? 'bg-warning' : 'bg-success'}">
                            ${stats.missing || 0} (${APIUtils.formatPercentage(stats.percent_missing || 0)})
                        </span>
                    </td>
                    <td><span class="badge bg-info">${stats.data_type || 'N/A'}</span></td>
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

    createCorrelationMatrix(correlationData) {
        const columns = correlationData.columns || [];
        const matrix = correlationData.correlation_matrix || {};

        let html = `
            <div class="card mb-4">
                <div class="card-header">
                    <h6 class="mb-0"><i class="bi bi-diagram-3"></i> Correlation Matrix</h6>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-bordered">
                            <thead>
                                <tr>
                                    <th></th>
        `;

        columns.forEach(col => {
            html += `<th class="text-center">${col}</th>`;
        });

        html += `
                                </tr>
                            </thead>
                            <tbody>
        `;

        columns.forEach(row => {
            html += `<tr><th>${row}</th>`;
            columns.forEach(col => {
                const value = matrix[row]?.[col] || 0;
                const colorClass = this.getCorrelationColorClass(value);
                html += `<td class="text-center ${colorClass}">${value.toFixed(3)}</td>`;
            });
            html += `</tr>`;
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

    getCorrelationColorClass(value) {
        const absValue = Math.abs(value);
        if (absValue >= 0.8) return 'bg-danger text-white';
        if (absValue >= 0.6) return 'bg-warning';
        if (absValue >= 0.4) return 'bg-info text-white';
        return 'bg-light';
    }

    createDataQualityTable(qualityData) {
        let html = `
            <div class="card mb-4">
                <div class="card-header">
                    <h6 class="mb-0"><i class="bi bi-shield-check"></i> Data Quality Metrics</h6>
                </div>
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-striped">
                            <thead>
                                <tr>
                                    <th>Column</th>
                                    <th>Total Values</th>
                                    <th>Missing Values</th>
                                    <th>Missing %</th>
                                    <th>Quality Rating</th>
                                </tr>
                            </thead>
                            <tbody>
        `;

        Object.entries(qualityData).forEach(([column, stats]) => {
            const qualityClass = this.getQualityClass(stats.data_quality);
            html += `
                <tr>
                    <td><strong>${column}</strong></td>
                    <td>${APIUtils.formatNumber(stats.total_values || 0)}</td>
                    <td>${APIUtils.formatNumber(stats.missing_values || 0)}</td>
                    <td>${APIUtils.formatPercentage(stats.percent_missing || 0)}</td>
                    <td>
                        <span class="badge ${qualityClass}">
                            ${stats.data_quality || 'Unknown'}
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

    getQualityClass(quality) {
        switch (quality?.toLowerCase()) {
            case 'excellent': return 'bg-success';
            case 'good': return 'bg-info';
            case 'fair': return 'bg-warning';
            case 'poor': return 'bg-danger';
            default: return 'bg-secondary';
        }
    }

    createWarningsSection(warnings) {
        let html = `
            <div class="card mb-4">
                <div class="card-header bg-warning text-dark">
                    <h6 class="mb-0"><i class="bi bi-exclamation-triangle"></i> Warnings</h6>
                </div>
                <div class="card-body">
                    <ul class="list-unstyled">
        `;

        warnings.forEach(warning => {
            html += `<li class="mb-2"><i class="bi bi-exclamation-circle text-warning me-2"></i>${warning}</li>`;
        });

        html += `
                    </ul>
                </div>
            </div>
        `;

        return html;
    }

    attachEventListeners() {
        // Summary options checkboxes
        const categoricalCheckbox = document.getElementById('include-categorical');
        const correlationCheckbox = document.getElementById('include-correlation');
        const qualityCheckbox = document.getElementById('include-quality');

        if (categoricalCheckbox) {
            categoricalCheckbox.addEventListener('change', (e) => {
                this.includeCategorical = e.target.checked;
            });
        }

        if (correlationCheckbox) {
            correlationCheckbox.addEventListener('change', (e) => {
                this.includeCorrelation = e.target.checked;
            });
        }

        if (qualityCheckbox) {
            qualityCheckbox.addEventListener('change', (e) => {
                this.includeQuality = e.target.checked;
            });
        }
    }

    async refreshSummary() {
        await this.loadSummary();
    }
}

// Initialize summary manager when DOM is loaded
let summaryManager;
document.addEventListener('DOMContentLoaded', () => {
    summaryManager = new SummaryManager();
});
