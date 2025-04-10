# TAUver Mission Control

A comprehensive control interface for the TAUver Mars rover project, providing real-time monitoring, control systems, and visualization tools for rover operations.

## 🚀 Features

- **3D Visualization**: Real-time 3D representation of the rover and its environment using Three.js
- **Dashboard Widgets**: Modular components for monitoring battery status, sensor information, camera feeds
- **Interactive Map**: Path planning and waypoint management on Mars terrain
- **Telemetry**: Real-time plots for voltage, current, and sensor data
- **Mission Management**: Task tracking and mission progress visualization
- **Robot Arm Controls**: Interface for precise control of the rover's robotic arm
- **ROS Integration**: Communication with ROS (Robot Operating System) for rover control

## 🛠️ Tech Stack

- **Frontend Framework**: React 19 with TypeScript
- **3D Rendering**: Three.js, @react-three/fiber, @react-three/drei
- **UI Components**: Radix UI primitives with custom styling
- **State Management**: Zustand for global state
- **Styling**: TailwindCSS 4.x
- **Charting**: @nivo/line for data visualization
- **Physics**: @react-three/cannon for physics simulation
- **ROS Communication**: roslib for connecting to ROS
- **Build Tool**: Vite

## 📁 Project Structure

```
src/
├── components/            # Reusable UI components
│   ├── 3D/                # Three.js components (GlobalCanvas, Lights)
│   ├── ui/                # UI components (buttons, cards, etc.)
│   └── icons/             # Custom SVG icons
├── sections/              # Main application sections
│   ├── Dashboard/         # Main control dashboard
│   │   └── widgets/       # Dashboard widgets
│   │       ├── Battery/   # Battery monitoring
│   │       ├── CamerasFeed/   # Camera feeds
│   │       ├── Map/       # Interactive 3D map
│   │       └── ...        # Other widgets
│   ├── Header/            # Application header with controls
│   └── Footer/            # Footer with additional info
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities, types, and constants
│   ├── hooks/             # App-specific hooks
│   └── types.ts           # TypeScript type definitions
├── App.tsx                # Main application component
└── main.tsx              # Application entry point
```

## 📦 Main Libraries

- **UI Components**: Radix UI primitives for accessible components
- **3D Visualization**: Three.js with React Three Fiber
- **Data Visualization**:
  - react-gauge-component for gauges
  - @nivo/line for real-time charts
- **ROS Integration**:
  - roslib for ROS communication
- **State Management**: Zustand for state management

## 🚀 Getting Started

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

## 🔗 Resources

- [Robot Web Tools](https://robotwebtools.github.io/)
- [React Gauge Component](https://github.com/antoniolago/react-gauge-component)
- [Apex Charts](https://apexcharts.com/react-chart-demos/line-charts/realtime/)
- [Space Grotesk Font](https://fonts.google.com/specimen/Space+Grotesk)
- [ROS 3D.js](https://github.com/RobotWebTools/ros3djs)
- [RCLNodejs](https://github.com/RobotWebTools/rclnodejs)
