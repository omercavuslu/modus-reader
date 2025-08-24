import { EventEmitter } from 'events';
import { ModbusTCPClient } from './ModbusTCP.js';
import { ModbusRTUClient } from './ModbusRTU.js';
export class ModbusManager extends EventEmitter {
    constructor() {
        super(...arguments);
        this.connections = new Map();
    }
    async connect(config) {
        console.log('ModbusManager: Connect called for:', config.id);
        try {
            if (this.connections.has(config.id)) {
                console.log('ModbusManager: Existing connection found, disconnecting first');
                await this.disconnect(config.id);
            }
            let client;
            switch (config.type) {
                case 'TCP':
                    client = new ModbusTCPClient();
                    break;
                case 'RTU':
                    client = new ModbusRTUClient();
                    break;
                default:
                    throw new Error(`Unsupported connection type: ${config.type}`);
            }
            console.log('ModbusManager: Creating new client and connecting...');
            await client.connect(config);
            const connection = {
                id: config.id,
                client,
                config,
                isConnected: true
            };
            this.connections.set(config.id, connection);
            console.log('ModbusManager: Connection established, emitting status...');
            this.emitConnectionStatus(config.id, true);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            console.log('ModbusManager: Connect failed:', message);
            this.emitConnectionStatus(config.id, false, message);
            throw error;
        }
    }
    async disconnect(connectionId) {
        console.log('ModbusManager: Disconnect called for:', connectionId);
        const connection = this.connections.get(connectionId);
        if (!connection) {
            console.log('ModbusManager: No connection found for:', connectionId);
            return;
        }
        try {
            if (connection.pollingInterval) {
                clearInterval(connection.pollingInterval);
            }
            console.log('ModbusManager: Disconnecting client...');
            await connection.client.disconnect();
            this.connections.delete(connectionId);
            console.log('ModbusManager: Connection deleted, emitting status...');
            this.emitConnectionStatus(connectionId, false);
        }
        catch (error) {
            console.error('ModbusManager: Error disconnecting:', error);
        }
    }
    async readRegisters(connectionId, type, start, count) {
        const connection = this.connections.get(connectionId);
        if (!connection || !connection.isConnected) {
            return { success: false, error: 'Connection not found or not connected' };
        }
        try {
            const data = await connection.client.readRegisters(type, start, count);
            return { success: true, data };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Read error';
            return { success: false, error: message };
        }
    }
    async writeRegister(connectionId, type, address, value) {
        const connection = this.connections.get(connectionId);
        if (!connection || !connection.isConnected) {
            return { success: false, error: 'Connection not found or not connected' };
        }
        try {
            await connection.client.writeRegister(type, address, value);
            return { success: true };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Write error';
            return { success: false, error: message };
        }
    }
    async startPolling(connectionId, registers, interval) {
        const connection = this.connections.get(connectionId);
        if (!connection || !connection.isConnected) {
            throw new Error('Connection not found or not connected');
        }
        if (connection.pollingInterval) {
            clearInterval(connection.pollingInterval);
        }
        connection.pollingInterval = setInterval(async () => {
            for (const register of registers) {
                try {
                    const result = await this.readRegisters(connectionId, register.type, register.address, register.count);
                    if (result.success && result.data) {
                        this.emit('data-update', {
                            connectionId,
                            timestamp: Date.now(),
                            register,
                            data: result.data
                        });
                    }
                }
                catch (error) {
                    console.error('Polling error:', error);
                }
            }
        }, interval);
    }
    async stopPolling(connectionId) {
        const connection = this.connections.get(connectionId);
        if (connection && connection.pollingInterval) {
            clearInterval(connection.pollingInterval);
            connection.pollingInterval = undefined;
        }
    }
    isConnected(connectionId) {
        const connection = this.connections.get(connectionId);
        return connection ? connection.isConnected : false;
    }
    emitConnectionStatus(connectionId, connected, error) {
        const status = {
            id: connectionId,
            connected,
            lastUpdate: Date.now(),
            error
        };
        console.log('ModbusManager: Emitting connection status:', status);
        this.emit('connection-status', status);
    }
}
//# sourceMappingURL=ModbusManager.js.map