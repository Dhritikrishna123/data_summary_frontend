// Health monitoring functionality

class HealthManager {
    constructor() {
        this.healthContent = document.getElementById('health-content');
        this.refreshBtn = document.getElementById('refresh-health');
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        if (this.refreshBtn) {
            this.refreshBtn.addEventListener('click', () => {
                this.loadHealth();
            });
        }
    }

    async loadHealth() {
        try {
            APIUtils.showLoading(this.healthContent);
            
            const response = await api.getHealth();
            this.displayHealth(response);
            
        } catch (error) {
            console.error('Failed to load health status:', error);
            APIUtils.showError(this.healthContent, `Failed to load health status: ${error.message}`);
        }
    }

    displayHealth(healthData) {
        if (!this.healthContent) return;

        const system = healthData.system || {};
        const api = healthData.api || {};
        const application = healthData.application || {};
        const healthIndicators = healthData.health_indicators || [];

        let html = `
            <div class="row mb-4">
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${this.getHealthIndicator(healthData.status)}</div>
                        <div class="stats-label">Overall Status</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${APIUtils.formatNumber(api.active_sessions || 0)}</div>
                        <div class="stats-label">Active Sessions</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${(system.memory?.percent || 0).toFixed(1)}%</div>
                        <div class="stats-label">Memory Usage</div>
                    </div>
                </div>
                <div class="col-md-3">
                    <div class="stats-card text-center">
                        <div class="stats-number">${(system.disk?.percent || 0).toFixed(1)}%</div>
                        <div class="stats-label">Disk Usage</div>
                    </div>
                </div>
            </div>
        `;

        // System Health
        html += this.createSystemHealthSection(system);

        // API Health
        html += this.createAPIHealthSection(api);

        // Application Health
        html += this.createApplicationHealthSection(application);

        // Health Indicators
        if (healthIndicators.length > 0) {
            html += this.createHealthIndicatorsSection(healthIndicators);
        }

        this.healthContent.innerHTML = html;
    }

    createSystemHealthSection(system) {
        const cpu = system.cpu || {};
        const memory = system.memory || {};
        const disk = system.disk || {};
        const process = system.process || {};

        return `
            <div class="card mb-4">
                <div class="card-header">
                    <h6 class="mb-0"><i class="bi bi-cpu"></i> System Health</h6>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-6 mb-3">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span>CPU Usage</span>
                                <span class="badge ${this.getStatusClass(cpu.status)}">${cpu.percent?.toFixed(1)}%</span>
                            </div>
                            <div class="progress mb-2">
                                <div class="progress-bar ${this.getProgressBarClass(cpu.percent)}" 
                                     style="width: ${cpu.percent || 0}%"></div>
                            </div>
                            <small class="text-muted">${cpu.count || 0} cores</small>
                        </div>
                        
                        <div class="col-md-6 mb-3">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span>Memory Usage</span>
                                <span class="badge ${this.getStatusClass(memory.status)}">${memory.percent?.toFixed(1)}%</span>
                            </div>
                            <div class="progress mb-2">
                                <div class="progress-bar ${this.getProgressBarClass(memory.percent)}" 
                                     style="width: ${memory.percent || 0}%"></div>
                            </div>
                            <small class="text-muted">${memory.used_gb?.toFixed(1)} GB / ${memory.total_gb?.toFixed(1)} GB</small>
                        </div>
                        
                        <div class="col-md-6 mb-3">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span>Disk Usage</span>
                                <span class="badge ${this.getStatusClass(disk.status)}">${disk.percent?.toFixed(1)}%</span>
                            </div>
                            <div class="progress mb-2">
                                <div class="progress-bar ${this.getProgressBarClass(disk.percent)}" 
                                     style="width: ${disk.percent || 0}%"></div>
                            </div>
                            <small class="text-muted">${disk.used_gb?.toFixed(1)} GB / ${disk.total_gb?.toFixed(1)} GB</small>
                        </div>
                        
                        <div class="col-md-6 mb-3">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span>Process Memory</span>
                                <span class="badge bg-info">${process.memory_mb?.toFixed(1)} MB</span>
                            </div>
                            <div class="d-flex justify-content-between align-items-center">
                                <small class="text-muted">CPU: ${process.cpu_percent?.toFixed(1)}%</small>
                                <small class="text-muted">Memory: ${process.memory_percent?.toFixed(1)}%</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    createAPIHealthSection(api) {
        const sessions = api.session_details || [];

        let html = `
            <div class="card mb-4">
                <div class="card-header">
                    <h6 class="mb-0"><i class="bi bi-cloud"></i> API Health</h6>
                </div>
                <div class="card-body">
                    <div class="row mb-3">
                        <div class="col-md-4">
                            <div class="text-center">
                                <div class="h4 text-primary">${api.active_sessions || 0}</div>
                                <div class="text-muted">Active Sessions</div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="text-center">
                                <div class="h4 text-primary">${api.total_session_memory_mb?.toFixed(1)} MB</div>
                                <div class="text-muted">Total Memory</div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="text-center">
                                <span class="badge ${this.getStatusClass(api.status)} fs-6">${api.status || 'Unknown'}</span>
                                <div class="text-muted mt-1">API Status</div>
                            </div>
                        </div>
                    </div>
        `;

        if (sessions.length > 0) {
            html += `
                <h6>Session Details</h6>
                <div class="table-responsive">
                    <table class="table table-sm">
                        <thead>
                            <tr>
                                <th>Session ID</th>
                                <th>Filename</th>
                                <th>Rows</th>
                                <th>Memory</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            sessions.forEach(session => {
                html += `
                    <tr>
                        <td><code>${session.session_id?.substring(0, 8)}...</code></td>
                        <td>${session.filename}</td>
                        <td>${APIUtils.formatNumber(session.row_count)}</td>
                        <td>${session.memory_mb?.toFixed(1)} MB</td>
                    </tr>
                `;
            });

            html += `
                        </tbody>
                    </table>
                </div>
            `;
        }

        html += `
                </div>
            </div>
        `;

        return html;
    }

    createApplicationHealthSection(application) {
        const uptimeHours = application.uptime_hours || 0;
        const pythonVersion = application.python_version || 'Unknown';
        const pid = application.pid || 'Unknown';

        return `
            <div class="card mb-4">
                <div class="card-header">
                    <h6 class="mb-0"><i class="bi bi-gear"></i> Application Health</h6>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-3">
                            <div class="text-center">
                                <div class="h5 text-primary">${uptimeHours.toFixed(1)}h</div>
                                <div class="text-muted">Uptime</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="text-center">
                                <div class="h5 text-primary">${pythonVersion}</div>
                                <div class="text-muted">Python Version</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="text-center">
                                <div class="h5 text-primary">${pid}</div>
                                <div class="text-muted">Process ID</div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="text-center">
                                <span class="badge ${this.getStatusClass(application.status)} fs-6">${application.status || 'Unknown'}</span>
                                <div class="text-muted mt-1">Status</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    createHealthIndicatorsSection(indicators) {
        let html = `
            <div class="card">
                <div class="card-header">
                    <h6 class="mb-0"><i class="bi bi-check-circle"></i> Health Indicators</h6>
                </div>
                <div class="card-body">
                    <ul class="list-unstyled">
        `;

        indicators.forEach(indicator => {
            html += `
                <li class="mb-2">
                    <i class="bi bi-check-circle text-success me-2"></i>
                    ${indicator}
                </li>
            `;
        });

        html += `
                    </ul>
                </div>
            </div>
        `;

        return html;
    }

    getHealthIndicator(status) {
        switch (status?.toLowerCase()) {
            case 'healthy': return '<i class="bi bi-heart-pulse text-success"></i>';
            case 'warning': return '<i class="bi bi-exclamation-triangle text-warning"></i>';
            case 'error': return '<i class="bi bi-x-circle text-danger"></i>';
            default: return '<i class="bi bi-question-circle text-secondary"></i>';
        }
    }

    getStatusClass(status) {
        switch (status?.toLowerCase()) {
            case 'healthy': return 'bg-success';
            case 'warning': return 'bg-warning';
            case 'error': return 'bg-danger';
            default: return 'bg-secondary';
        }
    }

    getProgressBarClass(percentage) {
        if (percentage >= 90) return 'bg-danger';
        if (percentage >= 70) return 'bg-warning';
        if (percentage >= 50) return 'bg-info';
        return 'bg-success';
    }
}

// Initialize health manager when DOM is loaded
let healthManager;
document.addEventListener('DOMContentLoaded', () => {
    healthManager = new HealthManager();
    // Load health status on page load
    healthManager.loadHealth();
});
