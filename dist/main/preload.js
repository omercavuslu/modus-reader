const { contextBridge, ipcRenderer } = require('electron');
const electronAPI = {
    // Modbus operations
    modbusConnect: (config) => {
        console.log('preload: modbusConnect called with:', config);
        return ipcRenderer.invoke('modbus:connect', config);
    },
    modbusDisconnect: (connectionId) => {
        console.log('preload: modbusDisconnect called with:', connectionId);
        return ipcRenderer.invoke('modbus:disconnect', connectionId);
    },
    modbusReadRegisters: (connectionId, type, start, count) => ipcRenderer.invoke('modbus:read-registers', connectionId, type, start, count),
    modbusWriteRegister: (connectionId, type, address, value) => ipcRenderer.invoke('modbus:write-register', connectionId, type, address, value),
    modbusStartPolling: (connectionId, registers, interval) => ipcRenderer.invoke('modbus:start-polling', connectionId, registers, interval),
    modbusStopPolling: (connectionId) => ipcRenderer.invoke('modbus:stop-polling', connectionId),
    // Event listeners
    onModbusDataUpdate: (callback) => {
        ipcRenderer.on('modbus:data-update', (event, data) => callback(data));
        return () => ipcRenderer.removeAllListeners('modbus:data-update');
    },
    onConnectionStatusChange: (callback) => {
        ipcRenderer.on('modbus:connection-status', (event, status) => callback(status));
        return () => ipcRenderer.removeAllListeners('modbus:connection-status');
    },
    // Config operations
    configSaveProfile: (profile) => ipcRenderer.invoke('config:save-profile', profile),
    configLoadProfiles: () => ipcRenderer.invoke('config:load-profiles'),
    configDeleteProfile: (profileId) => ipcRenderer.invoke('config:delete-profile', profileId),
};
contextBridge.exposeInMainWorld('electronAPI', electronAPI);
//# sourceMappingURL=preload.js.map