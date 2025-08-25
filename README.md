# ModbusLens 🔍

A modern, professional Modbus communication tool built with Electron, React, and TypeScript. Designed specifically for developers and engineers working with industrial automation systems.

![ModbusLens](https://img.shields.io/badge/ModbusLens-v0.1.0-blue.svg)
![Electron](https://img.shields.io/badge/Electron-Latest-9feaf9.svg)
![React](https://img.shields.io/badge/React-18+-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-3178c6.svg)

## ✨ Features

### 🔗 **Connection Management**
- **Multiple Protocol Support**: TCP, RTU, and ASCII Modbus protocols
- **Connection Profiles**: Save and manage multiple device connections
- **Real-time Status**: Live connection status with visual indicators
- **Auto-reconnection**: Intelligent connection management

### 📊 **Data Operations**
- **Register Reading**: Support for all Modbus register types
  - Coils (0x) - Digital outputs
  - Discrete Inputs (1x) - Digital inputs  
  - Input Registers (3x) - Analog inputs
  - Holding Registers (4x) - Analog outputs/storage
- **Register Writing**: Write to coils and holding registers
- **Batch Operations**: Read multiple registers in single requests

### 🔄 **Real-time Monitoring**
- **Multi-configuration Polling**: Set up multiple simultaneous monitoring sessions
- **Flexible Intervals**: Configure polling intervals from 100ms to 60 seconds
- **Live Data Tables**: Real-time data visualization with timestamps
- **Quick Presets**: Pre-configured monitoring templates

### 🎨 **Modern Dark Theme**
- **Developer-focused UI**: Professional dark theme optimized for developers
- **Color-coded Register Types**: Visual distinction between register types
- **Responsive Design**: Clean, modern interface with smooth animations
- **Accessibility**: High contrast ratios and readable typography

### 🛠️ **Developer Tools**
- **Built-in Simulator**: Modbus TCP server for testing and development
- **Debug Logging**: Comprehensive logging for troubleshooting
- **Hot Module Reloading**: Fast development iteration
- **Type Safety**: Full TypeScript support throughout

## 🏗️ Technology Stack

**Core Technologies:**
- **Electron**: Cross-platform desktop application framework
- **React 18**: Modern UI library with hooks
- **TypeScript**: Type-safe JavaScript development
- **Vite**: Fast build tool and development server

**Modbus Communication:**
- **modbus-serial**: Robust Modbus protocol implementation
- **TCP/RTU/ASCII**: Full protocol support
- **Connection pooling**: Efficient connection management

**State Management:**
- **Zustand**: Lightweight state management
- **electron-store**: Persistent configuration storage

**Development Tools:**
- **Concurrently**: Run multiple development processes
- **Hot Module Reloading**: Fast development feedback
- **ESLint + Prettier**: Code quality and formatting

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd modbus-reader
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Start the test Modbus server** (optional)
   ```bash
   npm run simulator
   ```

### Building for Production

```bash
# Build the application
npm run build

# Package for distribution (platform-specific)
npm run dist
```

## Project Structure

```
src/
├── main/              # Electron main process
│   ├── index.ts       # Main entry point
│   ├── preload.ts     # Preload script for IPC
│   ├── modbus/        # Modbus connection management
│   ├── config/        # Configuration management
│   └── ipc/           # IPC handlers
├── renderer/          # React application
│   ├── App.tsx        # Main React component
│   ├── components/    # UI components
│   ├── hooks/         # React hooks
│   ├── store/         # State management
│   └── types/         # TypeScript types
└── shared/            # Shared types and utilities
    ├── types.ts       # Shared TypeScript interfaces
    └── constants.ts   # Application constants
```

## 📋 Usage Guide

### Creating Connections

1. Click **"➕ New Connection"** in the connection panel
2. Choose your protocol (TCP/RTU/ASCII)
3. Configure connection parameters:
   - **TCP**: Host, Port, Unit ID
   - **RTU**: Serial Port, Baud Rate, Unit ID
4. Save the connection profile

### Reading Registers

1. Select a connected device
2. Navigate to the **"📊 Registers"** tab
3. Choose register type and address range
4. Click **"📖 Read"**

### Real-time Monitoring

1. Go to the **"🔍 Monitoring"** tab
2. Use quick presets or create custom configurations
3. Set polling intervals and address ranges
4. Click **"▶ Start"** to begin real-time monitoring

### Using the Built-in Simulator

The project includes a Modbus TCP simulator for testing:

```bash
npm run simulator
```

**Default test data:**
- **Host**: `127.0.0.1`
- **Port**: `8502`
- **Unit ID**: `1`

**Available test registers:**
- Coils: Addresses 0, 1, 5 with demo values
- Input Registers: Addresses 0, 1, 10, 11 with demo values  
- Holding Registers: Addresses 0, 1, 5, 10 with demo values

## 🎨 Theme Customization

ModbusLens uses a carefully crafted dark theme optimized for developers:

### Color Palette
```typescript
const theme = {
  background: '#1e1e1e',      // Main background
  surface: '#2d2d2d',         // Card/panel background
  surfaceLight: '#3a3a3a',    // Input backgrounds
  textPrimary: '#ffffff',     // Primary text
  textSecondary: '#b3b3b3',   // Secondary text
  accent: '#0d7377',          // Primary accent color
  
  // Register type colors
  holding: '#0d7377',         // Teal
  input: '#7b1fa2',          // Purple
  coils: '#388e3c',          // Green
  discrete: '#f57c00'        // Orange
};
```

## 🧪 Testing

### Manual Testing with Simulator

1. Start the built-in simulator:
   ```bash
   npm run simulator
   ```

2. Create a TCP connection:
   - Host: `127.0.0.1` or `localhost`
   - Port: `8502`
   - Unit ID: `1`

3. Test various operations:
   - Read different register types
   - Set up monitoring configurations
   - Test write operations

### Debugging

The application includes comprehensive logging:

- **Main Process**: Terminal/console logs
- **Renderer Process**: Browser DevTools console
- **IPC Communication**: Cross-process communication logs

## 🐛 Troubleshooting

### Common Issues

**Connection Problems:**
- Verify device IP address and port
- Check network connectivity
- Ensure Unit ID matches device configuration

**Performance Issues:**
- Reduce polling intervals for better performance
- Limit concurrent monitoring configurations
- Close unnecessary connections

**Development Issues:**
- Restart development server if HMR stops working
- Clear electron-store data if configuration issues occur
- Check browser DevTools for renderer process errors

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes with appropriate tests
4. Ensure code quality with `npm run lint`
5. Submit a pull request

### Development Setup

```bash
# Install dependencies
npm install

# Start development environment
npm run dev

# Run linting
npm run lint

# Run type checking
npm run type-check
```

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **modbus-serial**: Excellent Modbus protocol implementation
- **Electron**: Enabling cross-platform desktop applications
- **React Team**: Amazing UI library and ecosystem
- **TypeScript Team**: Making JavaScript development safer and more productive

---

**Built with ❤️ for the industrial automation community**
