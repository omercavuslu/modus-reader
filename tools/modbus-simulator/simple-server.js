import net from 'net';

// Modbus TCP server port
const PORT = 8502;
const HOST = '127.0.0.1';

// Memory areas
const memory = {
    coils: new Array(100).fill(false),
    discreteInputs: new Array(100).fill(false), 
    inputRegisters: new Array(100).fill(0),
    holdingRegisters: new Array(100).fill(0)
};

// Demo data
memory.coils[0] = true;
memory.coils[1] = false;
memory.coils[5] = true;

memory.discreteInputs[0] = true;
memory.discreteInputs[2] = true;

memory.inputRegisters[0] = 12345;
memory.inputRegisters[1] = 54321; // 67890 -> 54321 (16-bit max: 65535)
memory.inputRegisters[10] = 100;
memory.inputRegisters[11] = 200;

memory.holdingRegisters[0] = 1000;
memory.holdingRegisters[1] = 2000;
memory.holdingRegisters[5] = 42;
memory.holdingRegisters[10] = 9999;

function parseModbusRequest(buffer) {
    if (buffer.length < 8) return null;
    
    const transactionId = buffer.readUInt16BE(0);
    const protocolId = buffer.readUInt16BE(2);
    const length = buffer.readUInt16BE(4);
    const unitId = buffer.readUInt8(6);
    const functionCode = buffer.readUInt8(7);
    
    let startAddr, quantity, value;
    
    switch (functionCode) {
        case 1: // Read Coils
        case 2: // Read Discrete Inputs  
        case 3: // Read Holding Registers
        case 4: // Read Input Registers
            if (buffer.length >= 12) {
                startAddr = buffer.readUInt16BE(8);
                quantity = buffer.readUInt16BE(10);
                return { transactionId, protocolId, unitId, functionCode, startAddr, quantity };
            }
            break;
        case 5: // Write Single Coil
        case 6: // Write Single Register
            if (buffer.length >= 12) {
                startAddr = buffer.readUInt16BE(8);
                value = buffer.readUInt16BE(10);
                return { transactionId, protocolId, unitId, functionCode, startAddr, value };
            }
            break;
    }
    
    return null;
}

function createResponse(request, data = null, error = null) {
    let responseLength;
    let responseData = Buffer.alloc(0);
    
    if (error) {
        responseLength = 3;
        responseData = Buffer.from([request.unitId, 0x80 + request.functionCode, error]);
    } else {
        switch (request.functionCode) {
            case 1: // Read Coils
            case 2: // Read Discrete Inputs
                const byteCount = Math.ceil(request.quantity / 8);
                responseData = Buffer.alloc(3 + byteCount);
                responseData[0] = request.unitId;
                responseData[1] = request.functionCode;
                responseData[2] = byteCount;
                
                // Pack bits into bytes
                for (let i = 0; i < request.quantity; i++) {
                    if (data[i]) {
                        const byteIndex = Math.floor(i / 8);
                        const bitIndex = i % 8;
                        responseData[3 + byteIndex] |= (1 << bitIndex);
                    }
                }
                responseLength = 3 + byteCount;
                break;
                
            case 3: // Read Holding Registers
            case 4: // Read Input Registers  
                responseData = Buffer.alloc(3 + request.quantity * 2);
                responseData[0] = request.unitId;
                responseData[1] = request.functionCode;
                responseData[2] = request.quantity * 2; // byte count
                
                for (let i = 0; i < request.quantity; i++) {
                    responseData.writeUInt16BE(data[i], 3 + i * 2);
                }
                responseLength = 3 + request.quantity * 2;
                break;
                
            case 5: // Write Single Coil
            case 6: // Write Single Register
                responseData = Buffer.alloc(6);
                responseData[0] = request.unitId;
                responseData[1] = request.functionCode;
                responseData.writeUInt16BE(request.startAddr, 2);
                responseData.writeUInt16BE(request.value, 4);
                responseLength = 6;
                break;
        }
    }
    
    // Create full TCP response
    const response = Buffer.alloc(6 + responseLength);
    response.writeUInt16BE(request.transactionId, 0);
    response.writeUInt16BE(request.protocolId, 2);
    response.writeUInt16BE(responseLength, 4);
    responseData.copy(response, 6);
    
    return response;
}

function handleModbusRequest(request) {
    const { functionCode, startAddr, quantity, value } = request;
    
    console.log(`📖 Function ${functionCode}: addr=${startAddr}, quantity=${quantity || 1}, value=${value || 'N/A'}`);
    
    try {
        switch (functionCode) {
            case 1: // Read Coils
                if (startAddr + quantity > memory.coils.length) {
                    return createResponse(request, null, 2); // Illegal data address
                }
                const coilData = memory.coils.slice(startAddr, startAddr + quantity);
                console.log(`✅ Returning coils: ${coilData}`);
                return createResponse(request, coilData);
                
            case 2: // Read Discrete Inputs
                if (startAddr + quantity > memory.discreteInputs.length) {
                    return createResponse(request, null, 2);
                }
                const discreteData = memory.discreteInputs.slice(startAddr, startAddr + quantity);
                console.log(`✅ Returning discrete inputs: ${discreteData}`);
                return createResponse(request, discreteData);
                
            case 3: // Read Holding Registers
                if (startAddr + quantity > memory.holdingRegisters.length) {
                    return createResponse(request, null, 2);
                }
                const holdingData = memory.holdingRegisters.slice(startAddr, startAddr + quantity);
                console.log(`✅ Returning holding registers: ${holdingData}`);
                return createResponse(request, holdingData);
                
            case 4: // Read Input Registers
                if (startAddr + quantity > memory.inputRegisters.length) {
                    return createResponse(request, null, 2);
                }
                const inputData = memory.inputRegisters.slice(startAddr, startAddr + quantity);
                console.log(`✅ Returning input registers: ${inputData}`);
                return createResponse(request, inputData);
                
            case 5: // Write Single Coil
                if (startAddr >= memory.coils.length) {
                    return createResponse(request, null, 2);
                }
                memory.coils[startAddr] = value === 0xFF00;
                console.log(`✅ Coil ${startAddr} set to ${memory.coils[startAddr]}`);
                return createResponse(request);
                
            case 6: // Write Single Register
                if (startAddr >= memory.holdingRegisters.length) {
                    return createResponse(request, null, 2);
                }
                memory.holdingRegisters[startAddr] = value;
                console.log(`✅ Holding register ${startAddr} set to ${memory.holdingRegisters[startAddr]}`);
                return createResponse(request);
                
            default:
                return createResponse(request, null, 1); // Illegal function
        }
    } catch (error) {
        console.error('❌ Error processing request:', error);
        return createResponse(request, null, 4); // Server failure
    }
}

// TCP Server
const server = net.createServer((socket) => {
    console.log(`🔗 New client connected: ${socket.remoteAddress}:${socket.remotePort}`);
    
    socket.on('data', (data) => {
        const request = parseModbusRequest(data);
        if (request) {
            const response = handleModbusRequest(request);
            socket.write(response);
        } else {
            console.log('❌ Invalid Modbus request');
        }
    });
    
    socket.on('end', () => {
        console.log(`📤 Client disconnected: ${socket.remoteAddress}:${socket.remotePort}`);
    });
    
    socket.on('error', (err) => {
        console.error('❌ Socket error:', err);
    });
});

server.listen(PORT, HOST, () => {
    console.log('🚀 Modbus TCP Slave Server started!');
    console.log(`📍 Listening on: ${HOST}:${PORT}`);
    console.log('🔢 Unit ID: 1');
    console.log('');
    console.log('📊 Available test data:');
    console.log('  Coils (0x):');
    console.log('    Address 0: true');
    console.log('    Address 1: false');  
    console.log('    Address 5: true');
    console.log('  Discrete Inputs (1x):');
    console.log('    Address 0: true');
    console.log('    Address 2: true');
    console.log('  Input Registers (3x):');
    console.log('    Address 0: 12345');
    console.log('    Address 1: 54321');
    console.log('    Address 10: 100');
    console.log('    Address 11: 200'); 
    console.log('  Holding Registers (4x):');
    console.log('    Address 0: 1000');
    console.log('    Address 1: 2000');
    console.log('    Address 5: 42');
    console.log('    Address 10: 9999');
    console.log('');
    console.log('💡 Connect from ModbusLens with:');
    console.log('   Host: 127.0.0.1 (or localhost)');
    console.log('   Port: 8502');
    console.log('   Unit ID: 1');
    console.log('');
});

server.on('error', (err) => {
    console.error('❌ Server error:', err);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down Modbus server...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

// Simulate changing values
setInterval(() => {
    memory.holdingRegisters[10] = Math.floor(Math.random() * 1000);
    memory.inputRegisters[10] = Math.floor(Math.random() * 500);
    memory.coils[5] = !memory.coils[5];
    memory.discreteInputs[2] = !memory.discreteInputs[2];
}, 5000);