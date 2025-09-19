// UI Controller - Handles all user interface interactions and updates
class UIController {
    constructor(flowEngine) {
        this.flowEngine = flowEngine;
        this.droppedItems = [];
        this.savedCases = this.loadSavedCases();
        this.autoPlayInterval = null;
        this.initializeUI();
    }

    initializeUI() {
        this.setupDragAndDrop();
        this.setupEventListeners();
        this.setupMermaidDiagram();
        this.renderSavedCases();
        this.setupScrollIndicators();
    }

    // Drag and Drop functionality
    setupDragAndDrop() {
        const itemTypes = document.querySelectorAll('.item-type');
        const dropZone = document.getElementById('dropZone');
        const droppedItemsContainer = document.getElementById('droppedItems');

        // Make item types draggable
        itemTypes.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', JSON.stringify({
                    type: item.dataset.type,
                    icon: item.querySelector('.item-icon').textContent,
                    name: item.querySelector('h3').textContent
                }));
            });
        });

        // Drop zone events
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('drag-over');
        });

        dropZone.addEventListener('dragleave', (e) => {
            if (!dropZone.contains(e.relatedTarget)) {
                dropZone.classList.remove('drag-over');
            }
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            
            try {
                const itemData = JSON.parse(e.dataTransfer.getData('text/plain'));
                this.addDroppedItem(itemData);
            } catch (error) {
                console.error('Error parsing dropped data:', error);
            }
        });
    }

    addDroppedItem(itemData) {
        const id = `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const newItem = {
            id,
            type: itemData.type,
            name: itemData.name,
            icon: itemData.icon,
            status: 'ready' // Default to ready
        };

        this.droppedItems.push(newItem);
        this.renderDroppedItems();
        this.updateUI();
    }

    renderDroppedItems() {
        const container = document.getElementById('droppedItems');
        const placeholder = document.querySelector('.drop-zone-content');
        
        if (this.droppedItems.length === 0) {
            container.innerHTML = '';
            placeholder.classList.remove('hidden');
            return;
        }

        placeholder.classList.add('hidden');
        
        container.innerHTML = this.droppedItems.map(item => `
            <div class="dropped-item ${item.status}" data-id="${item.id}">
                <span class="item-icon">${item.icon}</span>
                <span class="item-name">${item.name}</span>
                <span class="status-badge ${item.status}">${item.status}</span>
                <button class="remove-btn" data-id="${item.id}">×</button>
            </div>
        `).join('');

        // Add click handlers for status toggle and remove
        container.querySelectorAll('.dropped-item').forEach(itemEl => {
            const itemId = itemEl.dataset.id;
            
            // Toggle status on click (but not on remove button)
            itemEl.addEventListener('click', (e) => {
                if (!e.target.classList.contains('remove-btn')) {
                    this.toggleItemStatus(itemId);
                }
            });
        });

        container.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeDroppedItem(btn.dataset.id);
            });
        });
    }

    toggleItemStatus(itemId) {
        const item = this.droppedItems.find(i => i.id === itemId);
        if (item) {
            item.status = item.status === 'ready' ? 'hold' : 'ready';
            this.renderDroppedItems();
            this.updateUI();
        }
    }

    removeDroppedItem(itemId) {
        this.droppedItems = this.droppedItems.filter(i => i.id !== itemId);
        this.renderDroppedItems();
        this.updateUI();
    }

    clearAllItems() {
        this.droppedItems = [];
        this.renderDroppedItems();
        this.updateUI();
        this.resetSimulation();
    }

    // Event Listeners
    setupEventListeners() {
        // Clear all button
        document.getElementById('clearAll').addEventListener('click', () => {
            this.clearAllItems();
        });

        // Start simulation
        document.getElementById('startSimulation').addEventListener('click', () => {
            this.startSimulation();
        });

        // Simulation controls
        document.getElementById('prevStep').addEventListener('click', () => {
            this.prevStep();
        });

        document.getElementById('nextStep').addEventListener('click', () => {
            this.nextStep();
        });

        document.getElementById('autoPlay').addEventListener('click', () => {
            this.toggleAutoPlay();
        });

        document.getElementById('resetSim').addEventListener('click', () => {
            this.resetSimulation();
        });

        // Save/Load cases
        document.getElementById('saveCase').addEventListener('click', () => {
            this.saveCurrentCase();
        });

        document.getElementById('loadCase').addEventListener('click', () => {
            this.showLoadCaseDialog();
        });
    }

    // Simulation Control
    startSimulation() {
        if (this.droppedItems.length === 0) {
            alert('Please add some items first!');
            return;
        }

        const result = this.flowEngine.runSimulation(this.droppedItems);
        this.flowEngine.setStep(0);
        this.updateSimulationUI();
        this.updateSimulationControls();
    }

    nextStep() {
        const step = this.flowEngine.nextStep();
        if (step) {
            this.updateSimulationUI();
            this.updateSimulationControls();
        }
    }

    prevStep() {
        const step = this.flowEngine.prevStep();
        if (step) {
            this.updateSimulationUI();
            this.updateSimulationControls();
        }
    }

    toggleAutoPlay() {
        const btn = document.getElementById('autoPlay');
        
        if (this.autoPlayInterval) {
            // Stop auto play
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
            btn.innerHTML = '▶️ Auto';
        } else {
            // Start auto play
            btn.innerHTML = '⏸️ Stop';
            this.autoPlayInterval = setInterval(() => {
                if (!this.flowEngine.hasNextStep()) {
                    this.toggleAutoPlay(); // Stop when done
                    return;
                }
                this.nextStep();
            }, 1500);
        }
    }

    resetSimulation() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
            document.getElementById('autoPlay').innerHTML = '▶️ Auto';
        }

        this.flowEngine.reset();
        this.clearSimulationUI();
        this.updateSimulationControls();
    }

    // UI Updates
    updateUI() {
        const hasItems = this.droppedItems.length > 0;
        document.getElementById('startSimulation').disabled = !hasItems;
        document.getElementById('saveCase').disabled = !hasItems;
    }

    updateSimulationControls() {
        const hasSteps = this.flowEngine.steps.length > 0;
        const currentStep = this.flowEngine.getCurrentStep();
        
        document.getElementById('prevStep').disabled = !this.flowEngine.hasPrevStep();
        document.getElementById('nextStep').disabled = !this.flowEngine.hasNextStep();
        document.getElementById('autoPlay').disabled = !this.flowEngine.hasNextStep();
        document.getElementById('resetSim').disabled = !hasSteps;
    }

    updateSimulationUI() {
        const currentStep = this.flowEngine.getCurrentStep();
        if (!currentStep) return;

        // Get previous step for trail effect
        const previousStep = this.flowEngine.currentStepIndex > 0 ? 
            this.flowEngine.steps[this.flowEngine.currentStepIndex - 1] : null;

        this.updateFlowDiagram(currentStep.id, previousStep?.id);
        this.updateStateMonitor(currentStep);
    }

    async updateFlowDiagram(currentNodeId, previousNodeId = null) {
        const diagramContainer = document.getElementById('flowDiagram');
        
        // Redesigned vertical mermaid diagram for better readability
        const mermaidCode = `
flowchart TB
    %% === SETUP PHASE ===
    A["🏁 Order Created<br/>Start Process"] 
    A --> T["⏱️ Wait 11 minutes<br/>Timer Complete"]
    T --> W["⚡ Trigger Process<br/>Begin Analysis"]
    W --> P1["📦 Collect All Items<br/>Get Order Data"]
    
    P1 --> P2["🔴 Build hold_items<br/>Items with hold_tag"]
    P2 --> P3["🟢 Build ready_items<br/>All minus hold_items"]
    
    %% === INITIAL DECISION ===
    P3 --> P4{"🔍 Does ready_items contain<br/>ONLY allowed_boxset items?"}
    
    P4 -->|"✅ YES"| P4Y["⬆️ Move ALL allowed_boxset<br/>from ready → hold"]
    P4 -->|"❌ NO"| P4N["✋ Keep lists as-is<br/>Continue with current state"]
    
    P4Y --> HOLD_START["🔄 Begin Hold Processing"]
    P4N --> HOLD_START
    
    %% === HOLD PROCESSING LOOP ===
    HOLD_START --> H1{"❓ Are hold_items empty?"}
    
    H1 -->|"✅ YES<br/>No hold items"| READY_START["🔄 Begin Ready Processing"]
    H1 -->|"❌ NO<br/>Has hold items"| H2{"🔍 Does hold_items contain<br/>regular items?<br/>(not split_tag or allowed_boxset)"}
    
    %% Hold - Regular Items Path
    H2 -->|"✅ YES<br/>Has regular"| H3["📤 Move ALL regular items<br/>→ NEW fulfillment"]
    H3 --> H3a["➕ Attach ALL allowed_boxset<br/>(from hold_items)"]
    H3a --> H7["🔴 Mark fulfillment ON HOLD<br/>Remove items from hold_items"]
    H7 --> H1
    
    %% Hold - No Regular Items Path  
    H2 -->|"❌ NO<br/>No regular"| H4{"🔍 Does hold_items contain<br/>allowed_boxset items?"}
    
    H4 -->|"✅ YES<br/>Has allowed"| H5["📤 Move UP TO 3 split_tag +<br/>ALL allowed_boxset → NEW fulfillment"]
    H4 -->|"❌ NO<br/>No allowed"| H6["📤 Move UP TO 3 split_tag<br/>→ NEW fulfillment"]
    
    H5 --> H7
    H6 --> H7
    
    %% === READY PROCESSING LOOP ===
    READY_START --> R1{"❓ Are ready_items empty?"}
    
    R1 -->|"✅ YES<br/>All processed"| Z["🎉 DONE!<br/>List all fulfillments<br/>(HOLD + READY)"]
    R1 -->|"❌ NO<br/>Has ready items"| R2{"🔍 Does ready_items contain<br/>regular items?<br/>(not split_tag or allowed_boxset)"}
    
    %% Ready - Regular Items Path
    R2 -->|"✅ YES<br/>Has regular"| R3["📤 Move ALL regular items<br/>→ NEW READY fulfillment"]
    R3 --> R3a["➕ Attach ALL allowed_boxset<br/>(from ready_items)"]
    R3a --> R8["🟢 Mark fulfillment READY<br/>Remove items from ready_items"]
    R8 --> R1
    
    %% Ready - No Regular Items Path
    R2 -->|"❌ NO<br/>No regular"| R4{"🔍 Does ready_items contain<br/>allowed_boxset items?"}
    
    R4 -->|"✅ YES<br/>Has allowed"| R5["📤 Move UP TO 3 split_tag +<br/>ALL allowed_boxset → NEW READY fulfillment"]
    R4 -->|"❌ NO<br/>No allowed"| R7["📤 Move UP TO 3 split_tag<br/>→ NEW READY fulfillment"]
    
    R5 --> R8
    R7 --> R8

    %% === STYLING ===
    classDef startNode fill:#1e293b,stroke:#22c55e,stroke-width:4px,color:#e2e8f0,font-weight:bold
    classDef questionNode fill:#1e293b,stroke:#3b82f6,stroke-width:3px,color:#e2e8f0,font-weight:bold
    classDef actionNode fill:#1e293b,stroke:#8b5cf6,stroke-width:3px,color:#e2e8f0,font-weight:bold
    classDef loopNode fill:#1e293b,stroke:#f59e0b,stroke-width:3px,color:#e2e8f0,font-weight:bold
    classDef endNode fill:#1e293b,stroke:#ef4444,stroke-width:4px,color:#e2e8f0,font-weight:bold
    classDef currentNode fill:#4f46e5,stroke:#ffffff,stroke-width:6px,color:#ffffff,font-weight:bold
    classDef previousNode fill:#1e293b,stroke:#64748b,stroke-width:2px,stroke-dasharray: 5 5,color:#94a3b8

    class A,T,W,P1,P2,P3 startNode
    class H1,H2,H4,R1,R2,R4,P4 questionNode
    class P4Y,P4N,H3,H3a,H5,H6,H7,R3,R3a,R5,R7,R8 actionNode
    class HOLD_START,READY_START loopNode
    class Z endNode
    ${currentNodeId ? `class ${currentNodeId} currentNode` : ''}
    ${previousNodeId ? `class ${previousNodeId} previousNode` : ''}
`;

        try {
            const { svg } = await window.mermaid.render('flow-diagram', mermaidCode);
            
            // Check if we should preserve zoom and existing container
            const existingSvgContainer = diagramContainer.querySelector('.svg-container');
            const shouldPreserveZoom = existingSvgContainer && this.currentZoom !== undefined;
            
            if (shouldPreserveZoom) {
                // Just update the SVG content, preserving zoom
                existingSvgContainer.innerHTML = svg;
                // Pan to center the current node if specified
                if (currentNodeId) {
                    this.panToNode(currentNodeId, existingSvgContainer);
                }
            } else {
                // Create new container (first time or reset)
                const zoomControls = document.createElement('div');
                zoomControls.className = 'diagram-controls';
                zoomControls.innerHTML = `
                    <button class="zoom-btn" id="zoomOut">🔍➖</button>
                    <button class="zoom-btn" id="zoomIn">🔍➕</button>
                    <button class="zoom-btn" id="zoomReset">↻</button>
                `;
                
                const svgContainer = document.createElement('div');
                svgContainer.className = 'svg-container';
                svgContainer.style.cssText = `
                    transform-origin: top left;
                    transition: transform 0.3s ease;
                    overflow: visible;
                `;
                svgContainer.innerHTML = svg;
                
                diagramContainer.innerHTML = '';
                diagramContainer.appendChild(zoomControls);
                diagramContainer.appendChild(svgContainer);
                
                this.setupZoomControls(svgContainer);
            }
            
        } catch (error) {
            console.error('Error rendering diagram:', error);
            diagramContainer.innerHTML = `
                <div class="diagram-controls">
                    <button class="zoom-btn" id="zoomOut">🔍➖</button>
                    <button class="zoom-btn" id="zoomIn">🔍➕</button>
                    <button class="zoom-btn" id="zoomReset">↻</button>
                </div>
                <div class="diagram-placeholder">
                    <div class="placeholder-icon">⚠️</div>
                    <p>Error rendering diagram</p>
                </div>
            `;
        }
    }

    updateStateMonitor(step) {
        const snapshot = step.snapshot;
        
        // Update hold items
        this.renderItemPills('holdItems', snapshot.hold_items);
        
        // Update ready items
        this.renderItemPills('readyItems', snapshot.ready_items);
        
        // Update fulfillments
        this.renderFulfillments(snapshot.fulfillments);
        
        // Update step info
        this.renderStepInfo(step);
    }

    renderItemPills(containerId, items) {
        const container = document.getElementById(containerId);
        
        if (items.length === 0) {
            container.innerHTML = '<div class="empty-state">No items</div>';
            return;
        }

        container.innerHTML = items.map(item => `
            <div class="item-pill ${item.type} ${item.status}">
                ${this.getItemIcon(item.type)} ${item.type}${item.hold_tag ? 'H' : 'R'}
            </div>
        `).join('');
    }

    renderFulfillments(fulfillments) {
        const container = document.getElementById('fulfillments');
        
        if (fulfillments.length === 0) {
            container.innerHTML = '<div class="empty-state">No fulfillments created</div>';
            return;
        }

        container.innerHTML = fulfillments.map((fulfillment, index) => `
            <div class="fulfillment ${fulfillment.status.toLowerCase()}">
                <div class="fulfillment-header">
                    <div class="fulfillment-title">
                        ${fulfillment.status === 'HOLD' ? '🔴' : '🟢'} Fulfillment #${index + 1}
                    </div>
                    <div class="status-badge ${fulfillment.status.toLowerCase()}">
                        ${fulfillment.status}
                    </div>
                </div>
                <div class="fulfillment-items">
                    ${fulfillment.items.map(item => `
                        <div class="item-pill ${item.type}">
                            ${this.getItemIcon(item.type)} ${item.type}
                        </div>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    renderStepInfo(step) {
        const stepNumber = document.querySelector('.step-number');
        const stepProgressFill = document.getElementById('stepProgressFill');
        const stepTitle = document.querySelector('.step-details .step-title');
        const stepVerdict = document.querySelector('.step-details .step-verdict');
        
        if (!stepNumber || !stepProgressFill || !stepTitle || !stepVerdict) return;
        
        // Update step counter and progress
        const currentIndex = this.flowEngine.currentStepIndex + 1;
        const totalSteps = this.flowEngine.steps.length;
        const progressPercent = totalSteps > 0 ? (currentIndex / totalSteps) * 100 : 0;
        
        stepNumber.textContent = `Step ${currentIndex}/${totalSteps}`;
        stepProgressFill.style.width = `${progressPercent}%`;
        
        // Update step details
        stepTitle.textContent = step.text;
        
        // Update verdict with appropriate styling
        let verdictClass = '';
        let verdictText = '';
        
        if (typeof step.verdict === 'boolean') {
            verdictClass = step.verdict ? 'positive' : 'negative';
            verdictText = `Decision: ${step.verdict ? '✅ YES' : '❌ NO'}`;
        } else if (step.verdict === 'ACTION') {
            verdictClass = 'action';
            verdictText = '⚡ Action performed →';
        } else if (step.verdict === 'START') {
            verdictClass = 'action';
            verdictText = '🚀 Simulation started';
        } else if (step.verdict === 'END') {
            verdictClass = 'positive';
            verdictText = '🎉 Simulation complete';
        }
        
        stepVerdict.className = `step-verdict ${verdictClass}`;
        stepVerdict.textContent = verdictText;
    }

    setupZoomControls(svgContainer) {
        this.currentZoom = 1;
        this.panX = 0;
        this.panY = 0;
        this.isDragging = false;
        this.startX = 0;
        this.startY = 0;

        const updateTransform = () => {
            svgContainer.style.transform = `scale(${this.currentZoom}) translate(${this.panX}px, ${this.panY}px)`;
        };
        
        document.getElementById('zoomIn').onclick = () => {
            this.currentZoom = Math.min(this.currentZoom + 0.2, 3);
            updateTransform();
        };
        
        document.getElementById('zoomOut').onclick = () => {
            this.currentZoom = Math.max(this.currentZoom - 0.2, 0.3);
            updateTransform();
        };
        
        document.getElementById('zoomReset').onclick = () => {
            this.currentZoom = 1;
            this.panX = 0;
            this.panY = 0;
            updateTransform();
        };

        // Add pan/drag functionality
        svgContainer.style.cursor = 'grab';
        
        svgContainer.addEventListener('mousedown', (e) => {
            if (this.currentZoom > 1) {
                this.isDragging = true;
                this.startX = e.clientX - this.panX;
                this.startY = e.clientY - this.panY;
                svgContainer.style.cursor = 'grabbing';
                e.preventDefault();
            }
        });

        document.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                this.panX = e.clientX - this.startX;
                this.panY = e.clientY - this.startY;
                updateTransform();
            }
        });

        document.addEventListener('mouseup', () => {
            if (this.isDragging) {
                this.isDragging = false;
                svgContainer.style.cursor = this.currentZoom > 1 ? 'grab' : 'default';
            }
        });

        // Mouse wheel zoom
        svgContainer.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.1 : 0.1;
            this.currentZoom = Math.max(0.3, Math.min(3, this.currentZoom + delta));
            updateTransform();
        });
    }

    panToNode(nodeId, svgContainer) {
        if (!nodeId || !svgContainer) return;
        
        setTimeout(() => {
            const svg = svgContainer.querySelector('svg');
            if (!svg) return;
            
            // Find the node element by ID
            const nodeElement = svg.querySelector(`#${nodeId}`);
            if (!nodeElement) return;
            
            // Get node position
            const bbox = nodeElement.getBBox();
            const svgRect = svg.getBoundingClientRect();
            const containerRect = svgContainer.parentElement.getBoundingClientRect();
            
            // Calculate center position
            const nodeCenterX = bbox.x + bbox.width / 2;
            const nodeCenterY = bbox.y + bbox.height / 2;
            
            // Calculate desired pan to center the node in viewport
            const viewportCenterX = containerRect.width / 2;
            const viewportCenterY = containerRect.height / 2;
            
            // Adjust for current zoom level
            this.panX = (viewportCenterX - nodeCenterX * this.currentZoom) / this.currentZoom;
            this.panY = (viewportCenterY - nodeCenterY * this.currentZoom) / this.currentZoom;
            
            // Apply the transform
            svgContainer.style.transform = `scale(${this.currentZoom}) translate(${this.panX}px, ${this.panY}px)`;
        }, 100);
    }

    clearSimulationUI() {
        document.getElementById('flowDiagram').innerHTML = `
            <div class="diagram-controls">
                <button class="zoom-btn" id="zoomOut">🔍➖</button>
                <button class="zoom-btn" id="zoomIn">🔍➕</button>
                <button class="zoom-btn" id="zoomReset">↻</button>
            </div>
            <div class="diagram-placeholder">
                <div class="placeholder-icon">🎯</div>
                <p>Start a simulation to see the flow diagram</p>
            </div>
        `;
        
        // Reset step status bar
        const stepNumber = document.querySelector('.step-number');
        const stepProgressFill = document.getElementById('stepProgressFill');
        const stepTitle = document.querySelector('.step-details .step-title');
        const stepVerdict = document.querySelector('.step-details .step-verdict');
        
        if (stepNumber) stepNumber.textContent = 'Step 0/0';
        if (stepProgressFill) stepProgressFill.style.width = '0%';
        if (stepTitle) stepTitle.textContent = 'Start simulation to begin';
        if (stepVerdict) {
            stepVerdict.className = 'step-verdict';
            stepVerdict.textContent = 'Ready to go';
        }
        
        document.getElementById('holdItems').innerHTML = '<div class="empty-state">No items on hold</div>';
        document.getElementById('readyItems').innerHTML = '<div class="empty-state">No ready items</div>';
        document.getElementById('fulfillments').innerHTML = '<div class="empty-state">No fulfillments created</div>';
    }

    getItemIcon(type) {
        const icons = {
            'normal': '📦',
            'box_set': '📋',
            'allowed_boxset': '✅'
        };
        return icons[type] || '📦';
    }

    // Save/Load functionality
    saveCurrentCase() {
        if (this.droppedItems.length === 0) return;

        const name = prompt('Enter a name for this test case:');
        if (!name) return;

        const testCase = {
            id: Date.now(),
            name: name.trim(),
            items: [...this.droppedItems],
            created: new Date().toISOString()
        };

        this.savedCases.push(testCase);
        this.saveCasesToStorage();
        this.renderSavedCases();
    }

    loadCase(caseId) {
        const testCase = this.savedCases.find(c => c.id === caseId);
        if (!testCase) return;

        this.droppedItems = [...testCase.items];
        this.renderDroppedItems();
        this.updateUI();
        this.resetSimulation();
    }

    deleteCase(caseId) {
        this.savedCases = this.savedCases.filter(c => c.id !== caseId);
        this.saveCasesToStorage();
        this.renderSavedCases();
    }

    renderSavedCases() {
        const container = document.getElementById('savedCases');
        
        if (this.savedCases.length === 0) {
            container.innerHTML = '';
            return;
        }

        container.innerHTML = `
            <h4 style="margin: 1rem 0 0.5rem; color: #94a3b8; font-size: 0.9rem;">Saved Test Cases</h4>
            ${this.savedCases.map(testCase => `
                <div class="saved-case">
                    <div class="saved-case-name">${testCase.name}</div>
                    <div class="saved-case-actions">
                        <button onclick="uiController.loadCase(${testCase.id})" title="Load">📁</button>
                        <button onclick="uiController.deleteCase(${testCase.id})" title="Delete">🗑️</button>
                    </div>
                </div>
            `).join('')}
        `;
    }

    showLoadCaseDialog() {
        if (this.savedCases.length === 0) {
            alert('No saved test cases found.');
            return;
        }

        // For now, just show the saved cases section - in a real app you might use a modal
        document.getElementById('savedCases').scrollIntoView({ behavior: 'smooth' });
    }

    loadSavedCases() {
        try {
            const saved = localStorage.getItem('fulfillment-test-cases');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading saved cases:', error);
            return [];
        }
    }

    saveCasesToStorage() {
        try {
            localStorage.setItem('fulfillment-test-cases', JSON.stringify(this.savedCases));
        } catch (error) {
            console.error('Error saving cases:', error);
        }
    }

    setupScrollIndicators() {
        const scrollableElements = [
            { element: document.querySelector('.item-builder'), indicator: 'Scroll for more items' },
            { element: document.querySelector('.state-monitor'), indicator: 'Scroll for more details' }
        ];

        scrollableElements.forEach(({ element, indicator }) => {
            if (!element) return;

            // Create scroll indicator
            const scrollIndicator = document.createElement('div');
            scrollIndicator.className = 'scroll-indicator';
            scrollIndicator.textContent = indicator;
            element.appendChild(scrollIndicator);

            const checkScroll = () => {
                const hasScroll = element.scrollHeight > element.clientHeight;
                element.classList.toggle('has-scroll', hasScroll);
            };

            // Check on scroll and resize
            element.addEventListener('scroll', checkScroll);
            window.addEventListener('resize', checkScroll);
            
            // Initial check
            setTimeout(checkScroll, 100);
            
            // Recheck when content changes
            const observer = new MutationObserver(checkScroll);
            observer.observe(element, { childList: true, subtree: true });
        });
    }

    // Mermaid setup
    async setupMermaidDiagram() {
        // Show the flowchart immediately on page load
        await this.updateFlowDiagram(null);
    }
}

// Export for use in app.js
window.UIController = UIController;
