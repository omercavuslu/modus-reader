# ModbusLens - Project Specification

## Project Overview
Cross-platform Modbus monitoring and testing tool built with Electron, supporting both Windows and macOS.

## Technical Stack
- **Framework:** Electron
- **Frontend:** React + TypeScript
- **UI Library:** shadcn/ui or Ant Design
- **Modbus Library:** modbus-serial
- **Data Visualization:** Recharts
- **State Management:** Zustand
- **Build Tool:** Vite
- **Package Manager:** npm

## Project Structure
```
modbuslens/
├── src/
│   ├── main/              # Electron main process
│   │   ├── index.ts
│   │   ├── modbus/
│   │   │   ├── ModbusManager.ts
│   │   │   ├── ModbusTCP.ts
│   │   │   ├── ModbusRTU.ts
│   │   │   └── types.ts
│   │   ├── config/
│   │   │   └── ConfigManager.ts
│   │   ├── ipc/
│   │   │   └── handlers.ts
│   │   └── preload.ts
│   ├── renderer/          # React application
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── components/
│   │   │   ├── ConnectionPanel/
│   │   │   ├── RegisterTable/
│   │   │   ├── Dashboard/
│   │   │   ├── DataLogger/
│   │   │   └── Settings/
│   │   ├── hooks/
│   │   │   ├── useModbus.ts
│   │   │   └── useConfig.ts
│   │   ├── store/
│   │   │   └── modbusStore.ts
│   │   └── types/
│   └── shared/            # Shared types and utilities
│       ├── types.ts
│       └── constants.ts
├── electron-builder.json
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Core Features

### 1. Connection Management
- Multiple connection profiles
- Support for Modbus TCP, RTU, ASCII
- Connection status monitoring
- Auto-reconnect capability

### 2. Data Operations
- Read/Write Coils (0x)
- Read Discrete Inputs (1x)
- Read Input Registers (3x)
- Read/Write Holding Registers (4x)
- Batch operations
- Periodic polling with configurable intervals

### 3. Data Visualization
- Real-time value display
- Historical trends/graphs
- Bit-level visualization
- Custom scaling and formatting

### 4. User Interface
- Tabbed interface for multiple connections
- Drag-and-drop dashboard builder
- Dark/Light theme
- Responsive layout

### 5. Data Management
- CSV/Excel export
- Data logging with timestamps
- Register aliasing
- Value mapping

### 6. Advanced Features
- Slave simulator for testing
- Script support for automation
- Register scanner
- Protocol analyzer

## Implementation Steps

### Phase 1: Core Setup (Week 1)
1. Initialize Electron + React + TypeScript project
2. Set up build configuration
3. Implement basic IPC communication
4. Create main window and basic UI structure

### Phase 2: Modbus Integration (Week 2)
1. Implement ModbusManager class
2. Add TCP connection support
3. Add RTU connection support
4. Implement read/write operations
5. Error handling and retry logic

### Phase 3: UI Components (Week 3)
1. Connection configuration panel
2. Register table with CRUD operations
3. Real-time data display
4. Basic dashboard layout

### Phase 4: Data Features (Week 4)
1. Data logging functionality
2. CSV/Excel export
3. Graph/trend visualization
4. Settings persistence

### Phase 5: Polish & Release (Week 5)
1. UI/UX improvements
2. Testing on Windows and macOS
3. Build automation
4. Documentation
5. GitHub release setup

## API Design

### Main Process API
```typescript
interface ModbusManager {
  connect(config: ConnectionConfig): Promise<void>
  disconnect(connectionId: string): Promise<void>
  readRegisters(connectionId: string, start: number, count: number): Promise<number[]>
  writeRegister(connectionId: string, address: number, value: number): Promise<void>
  startPolling(connectionId: string, config: PollingConfig): void
  stopPolling(connectionId: string): void
}
```

### Renderer Process Hooks
```typescript
// useModbus hook
const { 
  connections,
  connect,
  disconnect,
  readRegisters,
  writeRegister,
  isConnected 
} = useModbus()

// useConfig hook
const {
  profiles,
  saveProfile,
  deleteProfile,
  loadProfile
} = useConfig()
```

## Configuration Schema
```typescript
interface ConnectionProfile {
  id: string
  name: string
  type: 'TCP' | 'RTU' | 'ASCII'
  tcp?: {
    host: string
    port: number
    unitId: number
  }
  rtu?: {
    port: string
    baudRate: number
    dataBits: number
    stopBits: number
    parity: 'none' | 'even' | 'odd'
    unitId: number
  }
  polling?: {
    enabled: boolean
    interval: number
    registers: RegisterConfig[]
  }
}

interface RegisterConfig {
  address: number
  count: number
  type: 'coil' | 'discrete' | 'input' | 'holding'
  alias?: string
  scaling?: {
    factor: number
    offset: number
  }
}
```

## Build Configuration

### package.json scripts
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build && electron-builder",
    "preview": "vite preview",
    "electron": "electron .",
    "dist": "electron-builder",
    "dist:win": "electron-builder --win",
    "dist:mac": "electron-builder --mac",
    "dist:all": "electron-builder -mw"
  }
}
```

### electron-builder.json
```json
{
  "appId": "com.yourname.modbuslens",
  "productName": "ModbusLens",
  "directories": {
    "output": "dist"
  },
  "files": [
    "dist/**/*",
    "node_modules/**/*"
  ],
  "mac": {
    "category": "public.app-category.developer-tools",
    "icon": "assets/icon.icns"
  },
  "win": {
    "target": "nsis",
    "icon": "assets/icon.ico"
  },
  "linux": {
    "target": "AppImage",
    "icon": "assets/icon.png"
  }
}
```

## Dependencies

### Main Dependencies
```json
{
  "dependencies": {
    "electron": "^28.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "modbus-serial": "^8.0.0",
    "zustand": "^4.4.0",
    "recharts": "^2.10.0",
    "@radix-ui/react-icons": "^1.3.0",
    "xlsx": "^0.18.5",
    "electron-store": "^8.1.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "vite": "^5.0.0",
    "electron-builder": "^24.0.0",
    "@vitejs/plugin-react": "^4.0.0"
  }
}
```

## Getting Started Commands

```bash
# Initialize project
npm create vite@latest modbuslens -- --template react-ts
cd modbuslens

# Install Electron and Modbus dependencies
npm install electron modbus-serial electron-store
npm install -D electron-builder concurrently

# Install UI dependencies
npm install zustand recharts lucide-react
npm install @radix-ui/react-select @radix-ui/react-tabs

# Development
npm run dev

# Build for production
npm run dist:all
```

## License
MIT License - Free for commercial and personal use