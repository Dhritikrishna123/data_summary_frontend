// Session management functionality

class SessionsManager {
    constructor() {
        this.sessionsContent = document.getElementById('sessions-content');
        this.refreshBtn = document.getElementById('refresh-sessions');
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        if (this.refreshBtn) {
            this.refreshBtn.addEventListener('click', () => {
                this.loadSessions();
            });
        }
    }

    async loadSessions() {
        try {
            APIUtils.showLoading(this.sessionsContent);
            
            const response = await api.getSessions();
            this.displaySessions(response);
            
        } catch (error) {
            console.error('Failed to load sessions:', error);
            APIUtils.showError(this.sessionsContent, `Failed to load sessions: ${error.message}`);
        }
    }

    displaySessions(sessionsData) {
        if (!this.sessionsContent) return;

        if (!sessionsData.sessions || sessionsData.sessions.length === 0) {
            APIUtils.showEmpty(this.sessionsContent, 'No active sessions found');
            return;
        }

        const totalSessions = sessionsData.total_sessions || 0;
        const totalMemory = sessionsData.sessions.reduce((sum, session) => sum + (session.memory_usage_mb || 0), 0);

        let html = `
            <div class="row mb-4">
                <div class="col-md-4">
                    <div class="stats-card text-center">
                        <div class="stats-number">${totalSessions}</div>
                        <div class="stats-label">Active Sessions</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="stats-card text-center">
                        <div class="stats-number">${totalMemory.toFixed(1)} MB</div>
                        <div class="stats-label">Total Memory Usage</div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="stats-card text-center">
                        <div class="stats-number">${APIUtils.formatNumber(sessionsData.sessions.reduce((sum, session) => sum + (session.row_count || 0), 0))}</div>
                        <div class="stats-label">Total Rows</div>
                    </div>
                </div>
            </div>
        `;

        html += '<div class="row">';

        sessionsData.sessions.forEach(session => {
            const currentSession = APIUtils.getCurrentSession();
            const isActive = currentSession === session.session_id;
            
            html += `
                <div class="col-md-6 col-lg-4 mb-3">
                    <div class="session-card ${isActive ? 'border-primary' : ''}">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="mb-0">${session.filename}</h6>
                            ${isActive ? '<span class="badge bg-success">Active</span>' : ''}
                        </div>
                        
                        <div class="session-id mb-2">${session.session_id}</div>
                        
                        <div class="row text-center mb-3">
                            <div class="col-4">
                                <div class="text-muted small">Type</div>
                                <div class="fw-bold">${session.filetype}</div>
                            </div>
                            <div class="col-4">
                                <div class="text-muted small">Rows</div>
                                <div class="fw-bold">${APIUtils.formatNumber(session.row_count)}</div>
                            </div>
                            <div class="col-4">
                                <div class="text-muted small">Columns</div>
                                <div class="fw-bold">${session.column_count}</div>
                            </div>
                        </div>
                        
                        <div class="row text-center mb-3">
                            <div class="col-6">
                                <div class="text-muted small">Memory</div>
                                <div class="fw-bold">${session.memory_usage_mb?.toFixed(1)} MB</div>
                            </div>
                            <div class="col-6">
                                <div class="text-muted small">Last Access</div>
                                <div class="fw-bold small">${this.formatDate(session.last_access_time)}</div>
                            </div>
                        </div>
                        
                        <div class="d-flex gap-2">
                            ${!isActive ? `
                                <button class="btn btn-primary btn-sm flex-fill" onclick="sessionsManager.activateSession('${session.session_id}')">
                                    <i class="bi bi-play"></i> Activate
                                </button>
                            ` : ''}
                            <button class="btn btn-danger btn-sm" onclick="sessionsManager.deleteSession('${session.session_id}')">
                                <i class="bi bi-trash"></i> Delete
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });

        html += '</div>';

        this.sessionsContent.innerHTML = html;
    }

    formatDate(dateString) {
        if (!dateString) return 'Unknown';
        
        try {
            const date = new Date(dateString);
            return date.toLocaleString();
        } catch (error) {
            return dateString;
        }
    }

    async activateSession(sessionId) {
        try {
            APIUtils.setCurrentSession(sessionId);
            APIUtils.showToast(`Session activated: ${sessionId.substring(0, 8)}...`, 'success');
            
            // Refresh the sessions display
            await this.loadSessions();
            
            // Update other sections
            await this.updateOtherSections();
            
        } catch (error) {
            console.error('Failed to activate session:', error);
            APIUtils.showToast(`Failed to activate session: ${error.message}`, 'error');
        }
    }

    async deleteSession(sessionId) {
        if (!confirm('Are you sure you want to delete this session? This action cannot be undone.')) {
            return;
        }

        try {
            await api.deleteSession(sessionId);
            APIUtils.showToast(`Session deleted: ${sessionId.substring(0, 8)}...`, 'success');
            
            // If this was the current session, clear it
            const currentSession = APIUtils.getCurrentSession();
            if (currentSession === sessionId) {
                APIUtils.clearCurrentSession();
            }
            
            // Refresh the sessions display
            await this.loadSessions();
            
            // Update other sections
            await this.updateOtherSections();
            
        } catch (error) {
            console.error('Failed to delete session:', error);
            APIUtils.showToast(`Failed to delete session: ${error.message}`, 'error');
        }
    }

    async updateOtherSections() {
        // Update summary section
        if (typeof summaryManager !== 'undefined') {
            await summaryManager.loadSummary();
        }

        // Update plots section
        if (typeof plotsManager !== 'undefined') {
            await plotsManager.onSessionChange();
        }

        // Update missing values section
        if (typeof missingValuesManager !== 'undefined') {
            await missingValuesManager.loadMissingValues();
        }
    }
}

// Initialize sessions manager when DOM is loaded
let sessionsManager;
document.addEventListener('DOMContentLoaded', () => {
    sessionsManager = new SessionsManager();
    // Load sessions on page load
    sessionsManager.loadSessions();
});
