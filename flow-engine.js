// Flow Engine - Core fulfillment logic
class FlowEngine {
    constructor() {
        this.reset();
    }

    reset() {
        this.currentState = {
            hold_items: [],
            ready_items: [],
            fulfillments: []
        };
        this.steps = [];
        this.currentStepIndex = -1;
    }

    // Parse items from drag-and-drop UI format
    parseItems(items) {
        const hold = items.filter(item => item.status === 'hold');
        const ready = items.filter(item => item.status === 'ready');
        
        return {
            hold_items: hold.map(item => this.createItem(item)),
            ready_items: ready.map(item => this.createItem(item)),
            fulfillments: []
        };
    }

    createItem(item) {
        return {
            id: item.id,
            type: item.type,
            status: item.status,
            split_tag: item.type === 'box_set',
            allowed_boxset: item.type === 'allowed_boxset',
            hold_tag: item.status === 'hold',
            label: `${item.type}${item.status === 'hold' ? 'H' : 'R'}`
        };
    }

    // Main execution function that returns steps for visualization
    runSimulation(initialItems) {
        this.reset();
        this.currentState = this.parseItems(initialItems);
        this.steps = [];

        // Initial state step
        this.addStep('START', 'Simulation started with initial items', 'START', this.cloneState());

        // Step P4: Check if ready_items contains ONLY allowed_boxset
        const onlyAllowed = this.onlyAllowedBoxset(this.currentState.ready_items);
        this.addStep('P4', 'Does ready_items contain ONLY allowed_boxset?', onlyAllowed, this.cloneState());

        if (onlyAllowed) {
            // Move all allowed_boxset from ready to hold
            const allowedItems = this.currentState.ready_items.filter(item => item.allowed_boxset);
            this.currentState.hold_items.push(...allowedItems);
            this.currentState.ready_items = this.currentState.ready_items.filter(item => !item.allowed_boxset);
            this.addStep('P4Y', 'Move ALL allowed_boxset from ready_items → hold_items', 'ACTION', this.cloneState());
        } else {
            this.addStep('P4N', 'Keep lists as-is', 'ACTION', this.cloneState());
        }

        // Process HOLD items loop
        this.processHoldItems();

        // Process READY items loop
        this.processReadyItems();

        // Final step
        this.addStep('Z', 'Done: list all fulfillments', 'END', this.cloneState());

        return {
            steps: this.steps,
            finalState: this.currentState
        };
    }

    processHoldItems() {
        let iterations = 0;
        const maxIterations = 50; // Safety valve

        while (this.currentState.hold_items.length > 0 && iterations < maxIterations) {
            iterations++;
            
            this.addStep('H1', 'Is hold_items empty?', false, this.cloneState());

            const regularItems = this.currentState.hold_items.filter(this.isRegular);
            const hasRegular = regularItems.length > 0;
            
            this.addStep('H2', 'Does hold_items contain items that are NEITHER split_tag NOR allowed_boxset (regular)?', 
                        hasRegular, this.cloneState());

            if (hasRegular) {
                // Move ALL regular items + ALL allowed_boxset to new fulfillment
                const allowedItems = this.currentState.hold_items.filter(item => item.allowed_boxset);
                const itemsToMove = [...regularItems, ...allowedItems];
                
                this.currentState.fulfillments.push({
                    status: 'HOLD',
                    items: itemsToMove
                });
                
                this.currentState.hold_items = this.currentState.hold_items.filter(
                    item => !itemsToMove.includes(item)
                );
                
                this.addStep('H3', 'Move ALL regular from hold_items → NEW fulfillment', 'ACTION', this.cloneState());
                if (allowedItems.length > 0) {
                    this.addStep('H3a', 'Attach ALL allowed_boxset to this fulfillment', 'ACTION', this.cloneState());
                }
                this.addStep('H7', 'Set ON HOLD; remove items; loop', 'ACTION', this.cloneState());
                continue;
            }

            // No regular items, check for allowed_boxset
            const hasAllowed = this.currentState.hold_items.some(item => item.allowed_boxset);
            this.addStep('H4', 'Does hold_items contain allowed_boxset?', hasAllowed, this.cloneState());

            const splitItems = this.currentState.hold_items.filter(item => item.split_tag);
            const takeUpTo3 = splitItems.slice(0, 3);

            if (hasAllowed) {
                const allowedItems = this.currentState.hold_items.filter(item => item.allowed_boxset);
                const itemsToMove = [...takeUpTo3, ...allowedItems];
                
                if (itemsToMove.length > 0) {
                    this.currentState.fulfillments.push({
                        status: 'HOLD',
                        items: itemsToMove
                    });
                    
                    this.currentState.hold_items = this.currentState.hold_items.filter(
                        item => !itemsToMove.includes(item)
                    );
                    
                    this.addStep('H5', 'Move UP TO 3 split_tag + ALL allowed_boxset → NEW fulfillment', 'ACTION', this.cloneState());
                    this.addStep('H7', 'Set ON HOLD; remove items; loop', 'ACTION', this.cloneState());
                } else {
                    break; // Safety exit
                }
            } else {
                if (takeUpTo3.length > 0) {
                    this.currentState.fulfillments.push({
                        status: 'HOLD',
                        items: takeUpTo3
                    });
                    
                    this.currentState.hold_items = this.currentState.hold_items.filter(
                        item => !takeUpTo3.includes(item)
                    );
                    
                    this.addStep('H6', 'Move UP TO 3 split_tag → NEW fulfillment', 'ACTION', this.cloneState());
                    this.addStep('H7', 'Set ON HOLD; remove items; loop', 'ACTION', this.cloneState());
                } else {
                    break; // No more items to process
                }
            }
        }

        if (this.currentState.hold_items.length === 0) {
            this.addStep('H1', 'Is hold_items empty?', true, this.cloneState());
        }
    }

    processReadyItems() {
        let iterations = 0;
        const maxIterations = 50; // Safety valve

        while (this.currentState.ready_items.length > 0 && iterations < maxIterations) {
            iterations++;
            
            this.addStep('R1', 'Is ready_items empty?', false, this.cloneState());

            const regularItems = this.currentState.ready_items.filter(this.isRegular);
            const hasRegular = regularItems.length > 0;
            
            this.addStep('R2', 'Does ready_items contain items that are NEITHER split_tag NOR allowed_boxset (regular)?', 
                        hasRegular, this.cloneState());

            if (hasRegular) {
                // Move ALL regular items + ALL allowed_boxset to new READY fulfillment
                const allowedItems = this.currentState.ready_items.filter(item => item.allowed_boxset);
                const itemsToMove = [...regularItems, ...allowedItems];
                
                this.currentState.fulfillments.push({
                    status: 'READY',
                    items: itemsToMove
                });
                
                this.currentState.ready_items = this.currentState.ready_items.filter(
                    item => !itemsToMove.includes(item)
                );
                
                this.addStep('R3', 'Move ALL regular from ready_items → NEW READY fulfillment', 'ACTION', this.cloneState());
                if (allowedItems.length > 0) {
                    this.addStep('R3a', 'Attach ALL allowed_boxset to this fulfillment', 'ACTION', this.cloneState());
                }
                this.addStep('R8', 'Remove items; loop', 'ACTION', this.cloneState());
                continue;
            }

            // No regular items, check for allowed_boxset
            const hasAllowed = this.currentState.ready_items.some(item => item.allowed_boxset);
            this.addStep('R4', 'Does ready_items contain allowed_boxset?', hasAllowed, this.cloneState());

            const splitItems = this.currentState.ready_items.filter(item => item.split_tag);
            const takeUpTo3 = splitItems.slice(0, 3);

            if (hasAllowed) {
                const allowedItems = this.currentState.ready_items.filter(item => item.allowed_boxset);
                const itemsToMove = [...takeUpTo3, ...allowedItems];
                
                if (itemsToMove.length > 0) {
                    this.currentState.fulfillments.push({
                        status: 'READY',
                        items: itemsToMove
                    });
                    
                    this.currentState.ready_items = this.currentState.ready_items.filter(
                        item => !itemsToMove.includes(item)
                    );
                    
                    this.addStep('R5', 'Move UP TO 3 split_tag + ALL allowed_boxset → NEW READY fulfillment', 'ACTION', this.cloneState());
                    this.addStep('R8', 'Remove items; loop', 'ACTION', this.cloneState());
                } else {
                    break; // Safety exit
                }
            } else {
                if (takeUpTo3.length > 0) {
                    this.currentState.fulfillments.push({
                        status: 'READY',
                        items: takeUpTo3
                    });
                    
                    this.currentState.ready_items = this.currentState.ready_items.filter(
                        item => !takeUpTo3.includes(item)
                    );
                    
                    this.addStep('R7', 'Move UP TO 3 split_tag → NEW READY fulfillment', 'ACTION', this.cloneState());
                    this.addStep('R8', 'Remove items; loop', 'ACTION', this.cloneState());
                } else {
                    break; // No more items to process
                }
            }
        }

        if (this.currentState.ready_items.length === 0) {
            this.addStep('R1', 'Is ready_items empty?', true, this.cloneState());
        }
    }

    addStep(id, text, verdict, snapshot) {
        this.steps.push({
            id,
            text,
            verdict,
            snapshot: snapshot
        });
    }

    cloneState() {
        return {
            hold_items: this.currentState.hold_items.map(item => ({ ...item })),
            ready_items: this.currentState.ready_items.map(item => ({ ...item })),
            fulfillments: this.currentState.fulfillments.map(f => ({
                status: f.status,
                items: f.items.map(item => ({ ...item }))
            }))
        };
    }

    onlyAllowedBoxset(items) {
        return items.length > 0 && items.every(item => item.allowed_boxset);
    }

    isRegular(item) {
        return !item.split_tag && !item.allowed_boxset;
    }

    // Playback controls
    setStep(index) {
        if (index >= 0 && index < this.steps.length) {
            this.currentStepIndex = index;
            return this.steps[index];
        }
        return null;
    }

    nextStep() {
        if (this.currentStepIndex < this.steps.length - 1) {
            this.currentStepIndex++;
            return this.steps[this.currentStepIndex];
        }
        return null;
    }

    prevStep() {
        if (this.currentStepIndex > 0) {
            this.currentStepIndex--;
            return this.steps[this.currentStepIndex];
        }
        return null;
    }

    getCurrentStep() {
        if (this.currentStepIndex >= 0 && this.currentStepIndex < this.steps.length) {
            return this.steps[this.currentStepIndex];
        }
        return null;
    }

    hasNextStep() {
        return this.currentStepIndex < this.steps.length - 1;
    }

    hasPrevStep() {
        return this.currentStepIndex > 0;
    }
}

// Export for use in other files
window.FlowEngine = FlowEngine;
