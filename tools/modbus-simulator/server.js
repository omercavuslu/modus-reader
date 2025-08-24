import ModbusRTU from 'modbus-serial';

// Modbus server oluştur
const serverTCP = new ModbusRTU.ServerTCP({
    host: '127.0.0.1',
    port: 8502,
    debug: true,
    unitID: 1
});

// Memory areas - Modbus register alanları
const memory = {
    // Coils (0x) - Boolean values
    coils: new Array(100).fill(false),
    
    // Discrete Inputs (1x) - Read-only boolean values  
    discreteInputs: new Array(100).fill(false),
    
    // Input Registers (3x) - Read-only 16-bit values
    inputRegisters: new Array(100).fill(0),
    
    // Holding Registers (4x) - Read/Write 16-bit values
    holdingRegisters: new Array(100).fill(0)
};

// Demo data ile memory'yi doldur
memory.coils[0] = true;
memory.coils[1] = false; 
memory.coils[5] = true;

memory.discreteInputs[0] = true;
memory.discreteInputs[2] = true;

memory.inputRegisters[0] = 12345;
memory.inputRegisters[1] = 67890; 
memory.inputRegisters[10] = 100;
memory.inputRegisters[11] = 200;

memory.holdingRegisters[0] = 1000;
memory.holdingRegisters[1] = 2000;
memory.holdingRegisters[5] = 42;
memory.holdingRegisters[10] = 9999;

// Read Coils (Function Code 1)
serverTCP.setRequestHandler(1, (addr, length, unitID) => {
    console.log(`📖 Read Coils: addr=${addr}, length=${length}, unitID=${unitID}`);
    
    if (addr + length > memory.coils.length) {
        console.log('❌ Address out of range for coils');
        return { error: 'Address out of range' };
    }
    
    const values = memory.coils.slice(addr, addr + length);
    console.log(`✅ Returning coils: ${values}`);
    return { data: values };
});

// Read Discrete Inputs (Function Code 2) 
serverTCP.setRequestHandler(2, (addr, length, unitID) => {
    console.log(`📖 Read Discrete Inputs: addr=${addr}, length=${length}, unitID=${unitID}`);
    
    if (addr + length > memory.discreteInputs.length) {
        console.log('❌ Address out of range for discrete inputs');
        return { error: 'Address out of range' };
    }
    
    const values = memory.discreteInputs.slice(addr, addr + length);
    console.log(`✅ Returning discrete inputs: ${values}`);
    return { data: values };
});

// Read Input Registers (Function Code 4)
serverTCP.setRequestHandler(4, (addr, length, unitID) => {
    console.log(`📖 Read Input Registers: addr=${addr}, length=${length}, unitID=${unitID}`);
    
    if (addr + length > memory.inputRegisters.length) {
        console.log('❌ Address out of range for input registers');
        return { error: 'Address out of range' };
    }
    
    const values = memory.inputRegisters.slice(addr, addr + length);
    console.log(`✅ Returning input registers: ${values}`);
    return { data: values };
});

// Read Holding Registers (Function Code 3)
serverTCP.setRequestHandler(3, (addr, length, unitID) => {
    console.log(`📖 Read Holding Registers: addr=${addr}, length=${length}, unitID=${unitID}`);
    
    if (addr + length > memory.holdingRegisters.length) {
        console.log('❌ Address out of range for holding registers'); 
        return { error: 'Address out of range' };
    }
    
    const values = memory.holdingRegisters.slice(addr, addr + length);
    console.log(`✅ Returning holding registers: ${values}`);
    return { data: values };
});

// Write Single Coil (Function Code 5)
serverTCP.setRequestHandler(5, (addr, value, unitID) => {
    console.log(`✏️  Write Single Coil: addr=${addr}, value=${value}, unitID=${unitID}`);
    
    if (addr >= memory.coils.length) {
        console.log('❌ Address out of range for coil write');
        return { error: 'Address out of range' };
    }
    
    memory.coils[addr] = !!value; // Convert to boolean
    console.log(`✅ Coil ${addr} set to ${memory.coils[addr]}`);
    return { data: memory.coils[addr] };
});

// Write Single Holding Register (Function Code 6)
serverTCP.setRequestHandler(6, (addr, value, unitID) => {
    console.log(`✏️  Write Single Holding Register: addr=${addr}, value=${value}, unitID=${unitID}`);
    
    if (addr >= memory.holdingRegisters.length) {
        console.log('❌ Address out of range for holding register write');
        return { error: 'Address out of range' };
    }
    
    memory.holdingRegisters[addr] = value;
    console.log(`✅ Holding register ${addr} set to ${memory.holdingRegisters[addr]}`);
    return { data: memory.holdingRegisters[addr] };
});

// Write Multiple Coils (Function Code 15)
serverTCP.setRequestHandler(15, (addr, values, unitID) => {
    console.log(`✏️  Write Multiple Coils: addr=${addr}, values=${values}, unitID=${unitID}`);
    
    if (addr + values.length > memory.coils.length) {
        console.log('❌ Address out of range for multiple coils write');
        return { error: 'Address out of range' };
    }
    
    for (let i = 0; i < values.length; i++) {
        memory.coils[addr + i] = !!values[i];
    }
    
    console.log(`✅ Written ${values.length} coils starting at ${addr}`);
    return { data: values.length };
});

// Write Multiple Holding Registers (Function Code 16)
serverTCP.setRequestHandler(16, (addr, values, unitID) => {
    console.log(`✏️  Write Multiple Holding Registers: addr=${addr}, values=${values}, unitID=${unitID}`);
    
    if (addr + values.length > memory.holdingRegisters.length) {
        console.log('❌ Address out of range for multiple holding registers write');
        return { error: 'Address out of range' };
    }
    
    for (let i = 0; i < values.length; i++) {
        memory.holdingRegisters[addr + i] = values[i];
    }
    
    console.log(`✅ Written ${values.length} holding registers starting at ${addr}`);
    return { data: values.length };
});

// Server'i başlat
serverTCP.on('listening', () => {
    console.log('🚀 Modbus TCP Slave Server started!');
    console.log('📍 Listening on: 127.0.0.1:8502');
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
    console.log('    Address 1: 67890');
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

serverTCP.on('error', (err) => {
    console.error('❌ Server error:', err);
});

serverTCP.on('connection', (socket) => {
    console.log(`🔗 New client connected: ${socket.remoteAddress}:${socket.remotePort}`);
});

serverTCP.on('disconnect', (socket) => {
    console.log(`📤 Client disconnected: ${socket.remoteAddress}:${socket.remotePort}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down Modbus server...');
    serverTCP.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

// Periyodik olarak bazı değerleri değiştir (simülasyon için)
setInterval(() => {
    // Holding register'ları simulate et
    memory.holdingRegisters[10] = Math.floor(Math.random() * 1000);
    memory.inputRegisters[10] = Math.floor(Math.random() * 500);
    
    // Bazı coil'ları toggle et
    memory.coils[5] = !memory.coils[5];
    memory.discreteInputs[2] = !memory.discreteInputs[2];
}, 5000); // Her 5 saniyede bir değiştir