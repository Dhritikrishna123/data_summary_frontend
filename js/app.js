// Main application controller

class DataSummaryApp {
    constructor() {
        this.currentSection = 'upload';
        this.initializeApp();
    }

    initializeApp() {
        this.setupNavigation();
        this.setupEventListeners();
        this.showSection('upload');
    }

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link[data-section]');
        
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.getAttribute('data-section');
                this.showSection(section);
            });
        });
    }

    setupEventListeners() {
        // Handle window resize for responsive design
        window.addEventListener('resize', () => {
            this.handleResize();
        });

        // Handle session changes
        window.addEventListener('storage', (e) => {
            if (e.key === 'currentSession') {
                this.handleSessionChange();
            }
        });

        // Handle page visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                this.handlePageVisible();
            }
        });
    }

    showSection(sectionName) {
        // Hide all sections
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            section.style.display = 'none';
        });

        // Show selected section
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.style.display = 'block';
            targetSection.classList.add('fade-in');
        }

        // Update navigation
        const navLinks = document.querySelectorAll('.nav-link[data-section]');
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === sectionName) {
                link.classList.add('active');
            }
        });

        this.currentSection = sectionName;

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    async loadSectionData(sectionName) {
        switch (sectionName) {
            case 'upload':
                // Upload section doesn't need additional data loading
                break;
            case 'summary':
                if (typeof summaryManager !== 'undefined') {
                    await summaryManager.loadSummary();
                }
                break;
            case 'plots':
                if (typeof plotsManager !== 'undefined') {
                    await plotsManager.loadColumns();
                }
                break;
            case 'sessions':
                if (typeof sessionsManager !== 'undefined') {
                    await sessionsManager.loadSessions();
                }
                break;
            case 'missing-values':
                if (typeof missingValuesManager !== 'undefined') {
                    await missingValuesManager.loadMissingValues();
                }
                break;
            case 'export':
                // Export section doesn't need additional data loading
                break;
            case 'health':
                if (typeof healthManager !== 'undefined') {
                    await healthManager.loadHealth();
                }
                break;
        }
    }

    handleResize() {
        // Handle responsive design adjustments
        const isMobile = window.innerWidth < 768;
        
        // Adjust chart containers if needed
        const chartContainers = document.querySelectorAll('.chart-container');
        chartContainers.forEach(container => {
            if (isMobile) {
                container.style.height = '300px';
            } else {
                container.style.height = '400px';
            }
        });
    }

    handleSessionChange() {
        // Reload data for all sections when session changes
        this.loadSectionData(this.currentSection);
    }

    handlePageVisible() {
        // Refresh data when page becomes visible
        if (this.currentSection === 'sessions' && typeof sessionsManager !== 'undefined') {
            sessionsManager.loadSessions();
        }
        if (this.currentSection === 'health' && typeof healthManager !== 'undefined') {
            healthManager.loadHealth();
        }
    }

    // Utility method to show notifications
    showNotification(message, type = 'info') {
        APIUtils.showToast(message, type);
    }

    // Method to handle API errors globally
    handleAPIError(error, context = '') {
        console.error(`API Error in ${context}:`, error);
        
        let message = 'An unexpected error occurred';
        if (error.message) {
            message = error.message;
        }
        
        this.showNotification(message, 'error');
    }

    // Method to check API connectivity
    async checkAPIConnectivity() {
        try {
            const response = await api.getSimpleHealth();
            console.log('API connectivity check successful:', response);
            return true;
        } catch (error) {
            console.error('API connectivity check failed:', error);
            return false;
        }
    }

    // Method to initialize app with connectivity check
    async initializeWithConnectivityCheck() {
        const isConnected = await this.checkAPIConnectivity();
        
        if (!isConnected) {
            this.showNotification('Unable to connect to the API. Please ensure the server is running on http://localhost:8000', 'error');
        }
    }
}

// Initialize the application when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new DataSummaryApp();
    
    // Initialize with connectivity check
    app.initializeWithConnectivityCheck();
});

// Global function to test API connection
async function testAPIConnection() {
    try {
        console.log('Testing API connection...');
        
        // Test basic connection first
        const response = await fetch('http://localhost:8000/cors-test');
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const data = await response.json();
        console.log('CORS test successful:', data);
        
        // Test health endpoint
        const healthResponse = await api.getSimpleHealth();
        console.log('API connection successful:', healthResponse);
        APIUtils.showToast('API connection and CORS working!', 'success');
    } catch (error) {
        console.error('API connection failed:', error);
        APIUtils.showToast(`API connection failed: ${error.message}`, 'error');
    }
}

// Global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    if (app) {
        app.handleAPIError(event.error, 'Global');
    }
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    if (app) {
        app.handleAPIError(event.reason, 'Promise Rejection');
    }
});
