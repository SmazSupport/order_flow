# 🚀 Order Fulfillment Flow Simulator

An interactive drag-and-drop simulator that visualizes order fulfillment logic with real-time step-by-step flow visualization. Perfect for understanding complex fulfillment algorithms and testing different scenarios.

![Demo](https://via.placeholder.com/800x400/0f172a/6366f1?text=Fulfillment+Flow+Simulator+Demo)

## ✨ Features

### 🎯 Drag & Drop Interface
- **Intuitive Item Builder**: Drag items from the palette to create test cases
- **Status Toggle**: Click items to switch between Ready/Hold status
- **Visual Feedback**: Color-coded items with clear status indicators

### 🔄 Flow Visualization  
- **Interactive Flowchart**: Real-time Mermaid.js diagram with step highlighting
- **Step-by-Step Playback**: Navigate through each decision point
- **Auto-Play Mode**: Watch the entire flow automatically
- **Current Node Highlighting**: See exactly where you are in the process

### 📊 Live State Monitor
- **Real-time Updates**: Watch items move between hold/ready states
- **Fulfillment Tracking**: See new fulfillments created in real-time  
- **Step Details**: Understand each decision with detailed explanations
- **Visual Pills**: Color-coded item representations

### 💾 Save & Load
- **Test Case Management**: Save your scenarios for later use
- **Local Storage**: Automatically persists between sessions
- **Sample Cases**: Includes pre-built examples to get started
- **Export/Import**: Share test cases with your team

### ⌨️ Keyboard Shortcuts
- `Space` - Toggle auto-play
- `←/→` - Navigate steps  
- `S` - Start simulation
- `R` - Reset simulation
- `C` - Clear all items

## 🎮 How to Use

### 1. Build Your Test Case
1. **Drag items** from the left panel into the drop zone
2. **Click items** to toggle between Ready (🟢) and Hold (🔴) status
3. **Add multiple items** to create complex scenarios

### 2. Run the Simulation
1. Click **"▶️ Start Simulation"** to begin
2. Use **Next/Prev** buttons or arrow keys to navigate
3. Watch the **flowchart highlight** the current step
4. Monitor **live state changes** in the right panel

### 3. Understand the Flow
The simulator implements this fulfillment logic:

```
1. Separate items into hold_items and ready_items
2. If ready_items contains ONLY allowed_boxset → move to hold_items
3. Process hold_items first:
   - Regular items → Create HOLD fulfillment (attach allowed_boxset)
   - Only split_tag/allowed_boxset → Group up to 3 splits + all allowed
4. Process ready_items:
   - Regular items → Create READY fulfillment (attach allowed_boxset) 
   - Only split_tag/allowed_boxset → Group up to 3 splits + all allowed
5. Continue until all items are processed
```

## 🛠️ Item Types

| Type | Icon | Description | Behavior |
|------|------|-------------|----------|
| **Normal** | 📦 | Regular product | Groups with other regulars |
| **Box Set** | 📋 | Split tag item | Limited to 3 per fulfillment |
| **Allowed Box Set** | ✅ | Special allowed item | Always attaches to fulfillments |

## 🚀 Getting Started

### Quick Start
1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/order-fulfillment-flow-simulator.git
   cd order-fulfillment-flow-simulator
   ```

2. **Serve locally** (choose one):
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Python 2  
   python -m SimpleHTTPServer 8000
   
   # Node.js (if you have http-server installed)
   npx http-server
   
   # Or just open index.html in your browser
   ```

3. **Open in browser**
   ```
   http://localhost:8000
   ```

### Try Sample Cases
The app includes sample test cases:
- **Mixed Items Example**: Combination of all item types
- **All Hold Items**: Everything starts on hold
- **Only Allowed Boxsets**: Tests the special P4 logic branch

## 🏗️ Project Structure

```
order_hold_split/
├── index.html          # Main HTML structure
├── styles.css          # Modern UI styling
├── app.js              # Application initialization & coordination
├── flow-engine.js      # Core fulfillment logic engine
├── ui-controller.js    # UI interactions & updates
├── package.json        # Project metadata
├── README.md          # This file
└── flow.txt           # Original Mermaid flow definition
```

## 🎨 Architecture

### Core Components
- **FlowEngine**: Implements the fulfillment algorithm and step tracking
- **UIController**: Manages all user interactions and visual updates
- **FulfillmentApp**: Coordinates components and handles global functionality

### Key Features
- **Modular Design**: Separated concerns for maintainability
- **Event-Driven**: Reactive UI updates based on state changes
- **Error Handling**: Comprehensive error catching and user feedback
- **Responsive**: Works on desktop, tablet, and mobile devices

## 🌟 Advanced Features

### Keyboard Navigation
Full keyboard control for power users with visual shortcuts help.

### Auto-Play with Timing
Configurable auto-play speed for presentations and demos.

### Export/Import
Share test cases as JSON files with your team.

### Local Storage
Automatically saves your test cases between browser sessions.

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Mermaid.js** for beautiful flow diagrams
- **Inter Font** for clean typography
- **Modern CSS** patterns for responsive design

## 🐛 Issues & Support

Found a bug or have a feature request? Please open an issue on [GitHub Issues](https://github.com/yourusername/order-fulfillment-flow-simulator/issues).

---

Made with ❤️ for better fulfillment logic understanding
