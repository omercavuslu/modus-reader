import { useEffect } from 'react';
import { useModbusStore } from '../store/modbusStore';
import type { ConnectionProfile, RegisterConfig } from '@shared/types';

export function useModbus() {
  const { 
    connections, 
    profiles, 
    activeConnectionId,
    setConnectionStatus,
    setActiveConnection
  } = useModbusStore();

  useEffect(() => {
    console.log('useModbus: Setting up event listeners');
    const removeConnectionListener = window.electronAPI?.onConnectionStatusChange?.((status) => {
      console.log('useModbus: Received connection status change:', status);
      setConnectionStatus(status);
    });

    const removeDataListener = window.electronAPI?.onModbusDataUpdate?.((data) => {
      console.log('useModbus: Received modbus data update:', data);
    });

    return () => {
      removeConnectionListener?.();
      removeDataListener?.();
    };
  }, [setConnectionStatus]);

  const connect = async (config: ConnectionProfile) => {
    console.log('useModbus: Connecting to:', config);
    // Add timestamp to prevent IPC caching
    const configWithTimestamp = { ...config, _timestamp: Date.now() };
    const result = await window.electronAPI.modbusConnect(configWithTimestamp);
    console.log('useModbus: Connect result:', result);
    if (result.success) {
      setActiveConnection(config.id);
    }
    return result;
  };

  const disconnect = async (connectionId: string) => {
    console.log('useModbus: Disconnecting from:', connectionId);
    const result = await window.electronAPI.modbusDisconnect(connectionId);
    console.log('useModbus: Disconnect result:', result);
    if (result.success && activeConnectionId === connectionId) {
      setActiveConnection(null);
    }
    return result;
  };

  const readRegisters = async (connectionId: string, type: string, start: number, count: number) => {
    return await window.electronAPI.modbusReadRegisters(connectionId, type, start, count);
  };

  const writeRegister = async (connectionId: string, type: string, address: number, value: number) => {
    return await window.electronAPI.modbusWriteRegister(connectionId, type, address, value);
  };

  const startPolling = async (connectionId: string, registers: RegisterConfig[], interval: number) => {
    return await window.electronAPI.modbusStartPolling(connectionId, registers, interval);
  };

  const stopPolling = async (connectionId: string) => {
    return await window.electronAPI.modbusStopPolling(connectionId);
  };

  const isConnected = (connectionId: string) => {
    return connections.get(connectionId)?.connected || false;
  };

  return {
    connections: Array.from(connections.values()),
    profiles,
    activeConnectionId,
    connect,
    disconnect,
    readRegisters,
    writeRegister,
    startPolling,
    stopPolling,
    isConnected
  };
}