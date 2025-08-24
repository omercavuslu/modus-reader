export interface ConnectionProfile {
  id: string;
  name: string;
  type: 'TCP' | 'RTU' | 'ASCII';
  tcp?: {
    host: string;
    port: number;
    unitId: number;
  };
  rtu?: {
    port: string;
    baudRate: number;
    dataBits: number;
    stopBits: number;
    parity: 'none' | 'even' | 'odd';
    unitId: number;
  };
  polling?: {
    enabled: boolean;
    interval: number;
    registers: RegisterConfig[];
  };
}

export interface RegisterConfig {
  address: number;
  count: number;
  type: 'coil' | 'discrete' | 'input' | 'holding';
  alias?: string;
  scaling?: {
    factor: number;
    offset: number;
  };
}

export interface ModbusData {
  connectionId: string;
  timestamp: number;
  registers: RegisterValue[];
}

export interface RegisterValue {
  address: number;
  value: number | boolean;
  type: 'coil' | 'discrete' | 'input' | 'holding';
}

export interface ConnectionStatus {
  id: string;
  connected: boolean;
  lastUpdate?: number;
  error?: string;
}