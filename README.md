# ModbusLens

Cross-platform Modbus monitoring and testing tool built with Electron, React, and TypeScript.

## Features

- **Multiple Connection Types**: Support for Modbus TCP and RTU protocols
- **Real-time Monitoring**: Read and write Modbus registers in real-time
- **Connection Profiles**: Save and manage multiple connection configurations
- **Register Operations**: Read/write coils, discrete inputs, input registers, and holding registers
- **Cross-platform**: Runs on Windows and macOS

## Tech Stack

- **Electron**: Desktop application framework
- **React + TypeScript**: Frontend UI framework
- **Vite**: Build tool and development server
- **modbus-serial**: Modbus communication library
- **Zustand**: State management
- **electron-store**: Configuration persistence

## Development

### Prerequisites

- Node.js (v18 or higher)
- npm

### Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm run dev
   ```
   This will start both the Vite dev server and Electron app.

### Building

- Build for current platform:
  ```bash
  npm run dist
  ```

- Build for specific platforms:
  ```bash
  npm run dist:win    # Windows
  npm run dist:mac    # macOS
  npm run dist:all    # Both platforms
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

## Usage

1. **Create Connection Profile**: Click "New" to create a new Modbus connection profile
2. **Configure Connection**: Set up TCP (host/port) or RTU (serial port) parameters
3. **Connect**: Click "Connect" to establish connection to the Modbus device
4. **Read/Write Registers**: Use the register table to perform Modbus operations

## Testing with Built-in Simulator

For testing purposes, the project includes a Modbus TCP slave simulator:

1. **Start the simulator**:
   ```bash
   cd tools/modbus-simulator
   npm install
   npm start
   ```

2. **Connect from ModbusLens**:
   - Create new connection with:
   - **Type**: TCP
   - **Host**: `localhost` 
   - **Port**: `8502`
   - **Unit ID**: `1`

3. **Test with sample data**:
   - Coils (0x): Try reading address 0, 1, 5
   - Discrete Inputs (1x): Try reading address 0, 2  
   - Input Registers (3x): Try reading address 0, 1, 10, 11
   - Holding Registers (4x): Try reading/writing address 0, 1, 5, 10

The simulator includes pre-loaded test data and supports all standard Modbus functions.

### Supported Operations

- **Coils (0x)**: Read/Write boolean values
- **Discrete Inputs (1x)**: Read-only boolean values
- **Input Registers (3x)**: Read-only 16-bit values
- **Holding Registers (4x)**: Read/Write 16-bit values

## License

MIT License