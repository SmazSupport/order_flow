// Main Application Initialization
class FulfillmentApp {
    constructor() {
        this.flowEngine = null;
        this.uiController = null;
        this.init();
    }

    async init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setup());
        } else {
            this.setup();
        }
    }

    setup() {
        // Initialize core components
        this.flowEngine = new FlowEngine();
        this.uiController = new UIController(this.flowEngine);
        
        // Make UI controller globally available for HTML onclick handlers
        window.uiController = this.uiController;
        
        // Setup global error handling
        this.setupErrorHandling();
        
        // Setup keyboard shortcuts
        this.setupKeyboardShortcuts();
        
        // Setup sample data for demo
        this.setupSampleData();
        
        // Setup flow source modal
        this.setupFlowSourceModal();
        
        console.log('🚀 Fulfillment Flow Simulator initialized successfully!');
    }

    setupErrorHandling() {
        window.addEventListener('error', (event) => {
            console.error('Application error:', event.error);
            this.showNotification('An error occurred. Check the console for details.', 'error');
        });

        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            this.showNotification('An async error occurred. Check the console for details.', 'error');
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Only trigger shortcuts when not typing in inputs
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }

            switch (e.key) {
                case ' ': // Spacebar - start/toggle auto play
                    e.preventDefault();
                    if (this.flowEngine.steps.length > 0) {
                        this.uiController.toggleAutoPlay();
                    }
                    break;
                case 'ArrowRight': // Right arrow - next step
                    e.preventDefault();
                    if (this.flowEngine.hasNextStep()) {
                        this.uiController.nextStep();
                    }
                    break;
                case 'ArrowLeft': // Left arrow - previous step
                    e.preventDefault();
                    if (this.flowEngine.hasPrevStep()) {
                        this.uiController.prevStep();
                    }
                    break;
                case 'r': // R - reset simulation
                    e.preventDefault();
                    this.uiController.resetSimulation();
                    break;
                case 's': // S - start simulation
                    e.preventDefault();
                    if (this.uiController.droppedItems.length > 0) {
                        this.uiController.startSimulation();
                    }
                    break;
                case 'c': // C - clear all items
                    e.preventDefault();
                    this.uiController.clearAllItems();
                    break;
            }
        });

        // Show keyboard shortcuts help
        this.addKeyboardShortcutsHelp();
    }

    addKeyboardShortcutsHelp() {
        const helpButton = document.createElement('button');
        helpButton.className = 'btn btn-outline btn-sm';
        helpButton.innerHTML = '⌨️ Shortcuts';
        helpButton.style.position = 'fixed';
        helpButton.style.bottom = '20px';
        helpButton.style.right = '20px';
        helpButton.style.zIndex = '1000';
        
        helpButton.addEventListener('click', () => {
            this.showKeyboardShortcuts();
        });
        
        document.body.appendChild(helpButton);
    }

    showKeyboardShortcuts() {
        const shortcuts = [
            { key: 'Space', action: 'Toggle auto-play' },
            { key: '→ (Right)', action: 'Next step' },
            { key: '← (Left)', action: 'Previous step' },
            { key: 'S', action: 'Start simulation' },
            { key: 'R', action: 'Reset simulation' },
            { key: 'C', action: 'Clear all items' }
        ];

        const message = shortcuts.map(s => `${s.key}: ${s.action}`).join('\n');
        alert(`Keyboard Shortcuts:\n\n${message}`);
    }

    setupSampleData() {
        // Add sample test cases if none exist
        if (this.uiController.savedCases.length === 0) {
            const sampleCases = [
                {
                    id: Date.now() + 1,
                    name: 'Mixed Items Example',
                    items: [
                        { id: 'sample1', type: 'normal', name: 'Normal Item', icon: '📦', status: 'ready' },
                        { id: 'sample2', type: 'box_set', name: 'Box Set', icon: '📋', status: 'ready' },
                        { id: 'sample3', type: 'allowed_boxset', name: 'Allowed Box Set', icon: '✅', status: 'hold' }
                    ],
                    created: new Date().toISOString()
                },
                {
                    id: Date.now() + 2,
                    name: 'All Hold Items',
                    items: [
                        { id: 'sample4', type: 'normal', name: 'Normal Item', icon: '📦', status: 'hold' },
                        { id: 'sample5', type: 'normal', name: 'Normal Item', icon: '📦', status: 'hold' },
                        { id: 'sample6', type: 'box_set', name: 'Box Set', icon: '📋', status: 'hold' }
                    ],
                    created: new Date().toISOString()
                },
                {
                    id: Date.now() + 3,
                    name: 'Only Allowed Boxsets',
                    items: [
                        { id: 'sample7', type: 'allowed_boxset', name: 'Allowed Box Set', icon: '✅', status: 'ready' },
                        { id: 'sample8', type: 'allowed_boxset', name: 'Allowed Box Set', icon: '✅', status: 'ready' }
                    ],
                    created: new Date().toISOString()
                }
            ];

            this.uiController.savedCases = sampleCases;
            this.uiController.saveCasesToStorage();
            this.uiController.renderSavedCases();
        }

        // Show welcome message with tips
        setTimeout(() => {
            this.showWelcomeMessage();
        }, 1000);
    }

    showWelcomeMessage() {
        this.showNotification(
            '🎉 Welcome to the Fulfillment Flow Simulator! Try dragging items from the left panel or load a sample case to get started.',
            'info',
            5000
        );
    }

    showNotification(message, type = 'info', duration = 3000) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ef4444' : type === 'success' ? '#22c55e' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 1000;
            max-width: 400px;
            animation: slideInRight 0.3s ease;
            font-size: 0.9rem;
            line-height: 1.4;
        `;

        // Add animation styles
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }

        notification.textContent = message;
        
        // Add close button
        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '×';
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 1.2rem;
            cursor: pointer;
            margin-left: 1rem;
            padding: 0;
        `;
        closeBtn.onclick = () => this.removeNotification(notification);
        
        notification.appendChild(closeBtn);
        document.body.appendChild(notification);

        // Auto remove after duration
        if (duration > 0) {
            setTimeout(() => {
                this.removeNotification(notification);
            }, duration);
        }
    }

    removeNotification(notification) {
        if (notification && notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    }

    // Utility methods for external access
    exportCurrentCase() {
        if (this.uiController.droppedItems.length === 0) {
            this.showNotification('No items to export', 'error');
            return;
        }

        const caseData = {
            name: 'Exported Case',
            items: this.uiController.droppedItems,
            exported: new Date().toISOString()
        };

        const dataStr = JSON.stringify(caseData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'fulfillment-case.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        this.showNotification('Case exported successfully!', 'success');
    }

    importCase(fileInput) {
        const file = fileInput.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const caseData = JSON.parse(e.target.result);
                if (caseData.items && Array.isArray(caseData.items)) {
                    this.uiController.droppedItems = caseData.items;
                    this.uiController.renderDroppedItems();
                    this.uiController.updateUI();
                    this.uiController.resetSimulation();
                    this.showNotification('Case imported successfully!', 'success');
                } else {
                    throw new Error('Invalid case format');
                }
            } catch (error) {
                console.error('Import error:', error);
                this.showNotification('Error importing case. Please check the file format.', 'error');
            }
        };
        reader.readAsText(file);
    }

    setupFlowSourceModal() {
        const modal = document.getElementById('flowModal');
        const viewFlowBtn = document.getElementById('viewFlowSource');
        const closeBtn = document.getElementById('closeModal');
        const copyBtn = document.getElementById('copyFlow');
        const flowSource = document.getElementById('flowSource');

        // Load flow content
        this.loadFlowSource();

        // Open modal
        viewFlowBtn.addEventListener('click', () => {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        });

        // Close modal
        const closeModal = () => {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        };

        closeBtn.addEventListener('click', closeModal);
        
        // Close when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });

        // Close with escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.style.display === 'block') {
                closeModal();
            }
        });

        // Copy to clipboard
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(flowSource.value);
                copyBtn.innerHTML = '✅ Copied!';
                setTimeout(() => {
                    copyBtn.innerHTML = '📋 Copy to Clipboard';
                }, 2000);
                this.showNotification('Flow source copied to clipboard!', 'success');
            } catch (err) {
                // Fallback for older browsers
                flowSource.select();
                document.execCommand('copy');
                copyBtn.innerHTML = '✅ Copied!';
                setTimeout(() => {
                    copyBtn.innerHTML = '📋 Copy to Clipboard';
                }, 2000);
                this.showNotification('Flow source copied to clipboard!', 'success');
            }
        });
    }

    async loadFlowSource() {
        const flowText = `flowchart TD
  %% 0) Start & prepare lists
  A["Order created"] --> T["Start 11-minute timer"]
  T --> W["When timer expires → Trigger process"]
  W --> P1["Collect all items"]
  P1 --> P2["Build hold_items = items with hold_tag"]
  P2 --> P3["Build ready_items = all items minus hold_items"]
  P3 --> P4{"Does ready_items contain ONLY allowed_boxset items?"}
  P4 -- "Yes" --> P4Y["Move ALL allowed_boxset from ready_items → hold_items"]
  P4 -- "No" --> P4N["Keep lists as-is"]
  P4Y --> H1
  P4N --> H1

  %% 1) Process HOLD fulfillments (loop until hold_items is empty)
  H1{"Is hold_items empty?"}
  H1 -- "Yes" --> R1{"Is ready_items empty?"}
  H1 -- "No" --> H2{"Does hold_items contain any items that are NEITHER split_tag NOR allowed_boxset (regular items)?"}

  %% Hold branch: regular items present
  H2 -- "Yes" --> H3["Move ALL regular items from hold_items → NEW fulfillment"]
  H3 --> H3a["Attach ALL allowed_boxset currently in hold_items to this fulfillment"]
  H3a --> H7["Set fulfillment ON HOLD; remove moved items from hold_items; loop"]
  H7 --> H1

  %% Hold branch: regular items NOT present (only split_tag and/or allowed_boxset)
  H2 -- "No" --> H4{"Does hold_items contain any allowed_boxset?"}
  H4 -- "Yes" --> H5["Move UP TO 3 split_tag items + ALL allowed_boxset → NEW fulfillment"]
  H5 --> H7
  H4 -- "No" --> H6["Move UP TO 3 split_tag items → NEW fulfillment"]
  H6 --> H7

  %% 2) Process READY fulfillments (loop until ready_items is empty)
  R1 -- "Yes" --> Z["Done: emit all fulfillments (some ON HOLD, some READY)"]

  %% Ready branch: regular items present
  R1 -- "No" --> R2{"Does ready_items contain any items that are NEITHER split_tag NOR allowed_boxset (regular items)?"}
  R2 -- "Yes" --> R3["Move ALL regular items from ready_items → NEW READY fulfillment"]
  R3 --> R3a["Attach ALL allowed_boxset currently in ready_items to this fulfillment"]
  R3a --> R8["Remove moved items from ready_items; loop"]

  %% Ready branch: only split_tag and/or allowed_boxset remain
  R2 -- "No" --> R4{"Does ready_items contain any allowed_boxset items?"}
  R4 -- "Yes" --> R5["Move UP TO 3 split_tag items + ALL allowed_boxset → NEW READY fulfillment"]
  R4 -- "No" --> R7["Move UP TO 3 split_tag items → NEW READY fulfillment"]

  R8 --> R1
  R5 --> R8
  R7 --> R8`;

        document.getElementById('flowSource').value = flowText;
    }
}

// Initialize the application
window.addEventListener('load', () => {
    window.fulfillmentApp = new FulfillmentApp();
});

// Export for external access
window.FulfillmentApp = FulfillmentApp;
