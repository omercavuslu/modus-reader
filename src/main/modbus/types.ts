export interface ModbusConnection {
  id: string;
  client: any;
  config: any;
  isConnected: boolean;
  pollingInterval?: NodeJS.Timeout;
}

export interface ReadResult {
  success: boolean;
  data?: number[] | boolean[];
  error?: string;
}

export interface WriteResult {
  success: boolean;
  error?: string;
}