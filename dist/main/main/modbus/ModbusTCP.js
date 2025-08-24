import ModbusRTU from 'modbus-serial';
export class ModbusTCPClient {
    constructor() {
        this.client = new ModbusRTU();
    }
    async connect(config) {
        if (!config.tcp) {
            throw new Error('TCP configuration is required');
        }
        // localhost -> 127.0.0.1 çevir (IPv6 sorununu önlemek için)
        const host = config.tcp.host === 'localhost' ? '127.0.0.1' : config.tcp.host;
        console.log(`Connecting to ${host}:${config.tcp.port}...`);
        await this.client.connectTCP(host, { port: config.tcp.port });
        this.client.setID(config.tcp.unitId);
        this.client.setTimeout(5000);
        console.log('Modbus TCP connection established');
    }
    async disconnect() {
        this.client.close(() => { });
    }
    async readRegisters(type, start, count) {
        console.log(`ModbusTCP: Reading ${type} registers at ${start}, count ${count}`);
        switch (type) {
            case 'coil':
                const coils = await this.client.readCoils(start, count);
                console.log(`ModbusTCP: Coils result:`, coils.data);
                return coils.data;
            case 'discrete':
                const discreteInputs = await this.client.readDiscreteInputs(start, count);
                console.log(`ModbusTCP: Discrete inputs result:`, discreteInputs.data);
                return discreteInputs.data;
            case 'input':
                const inputRegisters = await this.client.readInputRegisters(start, count);
                console.log(`ModbusTCP: Input registers result:`, inputRegisters.data);
                return inputRegisters.data;
            case 'holding':
                const holdingRegisters = await this.client.readHoldingRegisters(start, count);
                console.log(`ModbusTCP: Holding registers result:`, holdingRegisters.data);
                return holdingRegisters.data;
            default:
                throw new Error(`Unsupported register type: ${type}`);
        }
    }
    async writeRegister(type, address, value) {
        switch (type) {
            case 'coil':
                await this.client.writeCoil(address, value);
                break;
            case 'holding':
                await this.client.writeRegister(address, value);
                break;
            default:
                throw new Error(`Writing to ${type} registers is not supported`);
        }
    }
}
//# sourceMappingURL=ModbusTCP.js.map