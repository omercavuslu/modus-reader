import ModbusRTU from 'modbus-serial';
import type { ConnectionProfile } from '../../shared/types.js';

export class ModbusRTUClient {
  private client: ModbusRTU;

  constructor() {
    this.client = new ModbusRTU();
  }

  async connect(config: ConnectionProfile): Promise<void> {
    if (!config.rtu) {
      throw new Error('RTU configuration is required');
    }

    await this.client.connectRTUBuffered(config.rtu.port, {
      baudRate: config.rtu.baudRate,
      dataBits: config.rtu.dataBits,
      stopBits: config.rtu.stopBits,
      parity: config.rtu.parity
    });
    
    this.client.setID(config.rtu.unitId);
    this.client.setTimeout(5000);
  }

  async disconnect(): Promise<void> {
    this.client.close(() => {});
  }

  async readRegisters(type: string, start: number, count: number): Promise<number[] | boolean[]> {
    switch (type) {
      case 'coil':
        const coils = await this.client.readCoils(start, count);
        return coils.data;
      case 'discrete':
        const discreteInputs = await this.client.readDiscreteInputs(start, count);
        return discreteInputs.data;
      case 'input':
        const inputRegisters = await this.client.readInputRegisters(start, count);
        return inputRegisters.data;
      case 'holding':
        const holdingRegisters = await this.client.readHoldingRegisters(start, count);
        return holdingRegisters.data;
      default:
        throw new Error(`Unsupported register type: ${type}`);
    }
  }

  async writeRegister(type: string, address: number, value: number | boolean): Promise<void> {
    switch (type) {
      case 'coil':
        await this.client.writeCoil(address, value as boolean);
        break;
      case 'holding':
        await this.client.writeRegister(address, value as number);
        break;
      default:
        throw new Error(`Writing to ${type} registers is not supported`);
    }
  }
}