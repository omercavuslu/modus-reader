# ModbusLens Test Simulator 🕰️

A simple Modbus TCP slave simulator for testing ModbusLens and other Modbus clients. Built with Node.js and designed for development and testing purposes.

## ✨ Features

- **Pure JavaScript Implementation**: No external dependencies
- **Standard Modbus Functions**: Supports all basic function codes
- **Pre-loaded Test Data**: Ready-to-use test values
- **Real-time Value Simulation**: Automatically changing values for dynamic testing  
- **Comprehensive Logging**: Detailed request/response logging
- **Easy Configuration**: Simple setup and customization

## 🚀 Usage

### Standalone Usage

1. **Navigate to simulator directory**:
   ```bash
   cd tools/modbus-simulator
   ```

2. **Start the simulator**:
   ```bash
   npm start
   # or
   node simple-server.js
   ```

### With ModbusLens Development

From the main project directory:

```bash
# Start the simulator in background
npm run simulator

# In another terminal, start ModbusLens
npm run dev
```

## ⚙️ Default Configuration

- **Host**: `127.0.0.1`
- **Port**: `8502`
- **Unit ID**: `1`
- **Memory Size**: 100 registers/coils per type

## 📋 Pre-loaded Test Data

### Coils (0x - Digital Outputs)
```javascript
Address 0: true
Address 1: false  
Address 5: true (toggles every 5 seconds)
// All others: false
```

### Discrete Inputs (1x - Digital Inputs)
```javascript
Address 0: true
Address 2: true (toggles every 5 seconds)
// All others: false
```

### Input Registers (3x - Analog Inputs)
```javascript
Address 0: 12345
Address 1: 54321
Address 10: 100 (changes every 5 seconds)
Address 11: 200
// All others: 0
```

### Holding Registers (4x - Analog Outputs)
```javascript
Address 0: 1000
Address 1: 2000
Address 5: 42
Address 10: 9999 (changes every 5 seconds)
// All others: 0
```

## 🧪 Testing with ModbusLens

1. **Create a new TCP connection** in ModbusLens:
   - Host: `127.0.0.1` or `localhost`
   - Port: `8502`
   - Unit ID: `1`

2. **Test reading operations**:
   ```
   Read Coils (0x):
   - Start Address: 0, Count: 10
   - Expected: [true, false, false, false, false, true, ...]
   
   Read Holding Registers (4x):  
   - Start Address: 0, Count: 5
   - Expected: [1000, 2000, 0, 0, 0]
   ```

3. **Test write operations**:
   ```
   Write Single Coil:
   - Address: 2, Value: true
   
   Write Single Register:
   - Address: 3, Value: 1234
   ```

## 🛠️ Supported Function Codes

| Code | Function | Description |
|------|----------|-------------|
| 1 | Read Coils | Read 1-2000 contiguous coils |
| 2 | Read Discrete Inputs | Read 1-2000 contiguous discrete inputs |
| 3 | Read Holding Registers | Read 1-125 contiguous holding registers |
| 4 | Read Input Registers | Read 1-125 contiguous input registers |
| 5 | Write Single Coil | Write single coil value |
| 6 | Write Single Register | Write single holding register value |

## 📊 Dynamic Value Simulation

The simulator automatically changes certain values every 5 seconds:

- **Holding Register 10**: Random value 0-999
- **Input Register 10**: Random value 0-499  
- **Coil 5**: Toggles true/false
- **Discrete Input 2**: Toggles true/false

This provides realistic testing for real-time monitoring features.

## 📝 Logging Output

The simulator provides detailed logging:

```
🚀 Modbus TCP Slave Server started!
📍 Listening on: 127.0.0.1:8502
🔢 Unit ID: 1

🔗 New client connected: 127.0.0.1:54321
📖 Function 3: addr=0, quantity=10, value=N/A
✅ Returning holding registers: 1000,2000,0,0,0,42,0,0,0,0
```

## ⚠️ Error Simulation

The simulator returns appropriate Modbus exception codes:

- **Code 1**: Illegal Function (unsupported function codes)
- **Code 2**: Illegal Data Address (address out of range)
- **Code 4**: Slave Device Failure (internal errors)

## 🔧 Troubleshooting

### Port Already in Use
```bash
Error: listen EADDRINUSE :::8502
```
**Solution**: Change the PORT constant or kill existing processes using port 8502.

### Connection Refused
```bash  
Error: connect ECONNREFUSED 127.0.0.1:8502
```
**Solution**: Ensure the simulator is running and listening on the correct address/port.

### No Response from Server
- Check firewall settings
- Verify IP address and port configuration
- Ensure Unit ID matches (default: 1)

## 📝 License

MIT License - Same as the main ModbusLens project.

---

**Perfect for testing industrial automation applications! 🏢**