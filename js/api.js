// API Configuration and Utility Functions

const API_BASE_URL = 'http://localhost:8000';

// Debug function to test API base URL
function testAPIBaseURL() {
    console.log('API Base URL:', API_BASE_URL);
    return API_BASE_URL;
}

class DataSummaryAPI {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    // Generic request method
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                ...options.headers
            },
            ...options
        };
        
        // Only set Content-Type if not already set (for FormData uploads)
        if (!config.headers['Content-Type'] && !(options.body instanceof FormData)) {
            config.headers['Content-Type'] = 'application/json';
        }

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
                throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`);
            }

            // Check if response is JSON
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            } else {
                // For file downloads or other non-JSON responses
                return response;
            }
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    // Upload file
    async uploadFile(file, includeSample = false, encoding = '') {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('include_sample', includeSample);
        if (encoding) {
            formData.append('encoding', encoding);
        }

        try {
            return await this.request('/upload/', {
                method: 'POST',
                headers: {}, // Let browser set Content-Type for FormData
                body: formData
            });
        } catch (error) {
            // Handle specific file validation errors
            if (error.message.includes('FILE_VALIDATION_ERROR')) {
                throw new Error(`File validation failed: ${error.message}`);
            }
            throw error;
        }
    }

    // Get data summary
    async getSummary(sessionId, options = {}) {
        const params = new URLSearchParams({
            session_id: sessionId,
            include_categorical: options.includeCategorical || false,
            include_correlation: options.includeCorrelation || false,
            include_quality: options.includeQuality || false
        });

        if (options.columns) {
            params.append('columns', options.columns);
        }

        return this.request(`/summary/?${params}`);
    }

    // Generate plot
    async generatePlot(sessionId, column, options = {}) {
        const params = new URLSearchParams({
            session_id: sessionId,
            column: column,
            plot_type: options.plotType || 'histogram',
            bins: options.bins || 20,
            color: options.color || 'skyblue',
            fig_width: options.width || 8,
            fig_height: options.height || 6,
            missing_strategy: options.missingStrategy || 'skip'
        });

        if (options.yColumn) {
            params.append('y_column', options.yColumn);
        }

        return this.request(`/plot/?${params}`);
    }

    // Get sessions
    async getSessions() {
        return this.request('/sessions/');
    }

    // Delete session
    async deleteSession(sessionId) {
        return this.request(`/sessions/${sessionId}`, {
            method: 'DELETE'
        });
    }

    // Get column details
    async getColumnDetails(sessionId, column = null) {
        const endpoint = column 
            ? `/columns/${sessionId}?column=${column}`
            : `/columns/${sessionId}`;
        return this.request(endpoint);
    }

    // Get missing values analysis
    async getMissingValues(sessionId) {
        return this.request(`/missing-values/${sessionId}`);
    }

    // Handle missing values
    async handleMissingValues(sessionId, strategy, columns = null) {
        const params = new URLSearchParams({
            strategy: strategy
        });

        if (columns) {
            params.append('columns', columns);
        }

        return this.request(`/missing-values/${sessionId}/handle?${params}`, {
            method: 'POST'
        });
    }

    // Export data
    async exportData(sessionId, format = 'csv', options = {}) {
        const params = new URLSearchParams({
            format: format
        });

        if (options.columns) {
            params.append('columns', options.columns);
        }

        if (options.rows) {
            params.append('rows', options.rows);
        }

        return this.request(`/export/${sessionId}?${params}`);
    }

    // Generate plot from direct data input
    async generateDirectPlot(plotData) {
        return this.request('/direct-plot/', {
            method: 'POST',
            body: JSON.stringify(plotData)
        });
    }

    // Get health status
    async getHealth() {
        return this.request('/health/');
    }

    // Get simple health status
    async getSimpleHealth() {
        return this.request('/health/simple');
    }
}

// Create global API instance
const api = new DataSummaryAPI();

// Utility functions for common operations
const APIUtils = {
    // Show loading state
    showLoading(element) {
        if (element) {
            element.innerHTML = `
                <div class="text-center">
                    <div class="loading-spinner"></div>
                    <p class="mt-2 text-muted">Loading...</p>
                </div>
            `;
        }
    },

    // Show error state
    showError(element, message) {
        if (element) {
            element.innerHTML = `
                <div class="text-center text-danger">
                    <i class="bi bi-exclamation-triangle"></i>
                    <p class="mt-2">${message}</p>
                </div>
            `;
        }
    },

    // Show empty state
    showEmpty(element, message, icon = 'info-circle') {
        if (element) {
            element.innerHTML = `
                <div class="text-center text-muted">
                    <i class="bi bi-${icon}"></i>
                    <p class="mt-2">${message}</p>
                </div>
            `;
        }
    },

    // Format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    // Format number with commas
    formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    },

    // Format percentage
    formatPercentage(num, decimals = 2) {
        return (num * 100).toFixed(decimals) + '%';
    },

    // Show toast notification
    showToast(message, type = 'info') {
        const toastElement = document.getElementById('toast');
        const toastBody = document.getElementById('toast-body');
        
        if (toastElement && toastBody) {
            toastBody.textContent = message;
            
            // Update toast header icon and color based on type
            const toastHeader = toastElement.querySelector('.toast-header');
            const icon = toastHeader.querySelector('i');
            
            switch (type) {
                case 'success':
                    icon.className = 'bi bi-check-circle text-success me-2';
                    break;
                case 'error':
                    icon.className = 'bi bi-exclamation-triangle text-danger me-2';
                    break;
                case 'warning':
                    icon.className = 'bi bi-exclamation-circle text-warning me-2';
                    break;
                default:
                    icon.className = 'bi bi-info-circle text-primary me-2';
            }
            
            const toast = new bootstrap.Toast(toastElement);
            toast.show();
        }
    },

    // Download file from response
    async downloadFile(response, filename) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    },

    // Validate session ID
    isValidSessionId(sessionId) {
        return sessionId && sessionId.length > 0;
    },

    // Get current session from localStorage
    getCurrentSession() {
        return localStorage.getItem('currentSession');
    },

    // Set current session in localStorage
    setCurrentSession(sessionId) {
        localStorage.setItem('currentSession', sessionId);
        this.updateSessionDisplay();
    },

    // Clear current session
    clearCurrentSession() {
        localStorage.removeItem('currentSession');
        this.updateSessionDisplay();
    },

    // Update session display
    updateSessionDisplay() {
        const sessionElement = document.getElementById('current-session');
        const currentSession = this.getCurrentSession();
        
        if (sessionElement) {
            if (currentSession) {
                sessionElement.textContent = `Session: ${currentSession.substring(0, 8)}...`;
                sessionElement.className = 'badge bg-success text-white';
            } else {
                sessionElement.textContent = 'No Active Session';
                sessionElement.className = 'badge bg-light text-dark';
            }
        }
    }
};

// Initialize session display on page load
document.addEventListener('DOMContentLoaded', () => {
    APIUtils.updateSessionDisplay();
});
