import { ipcMain, BrowserWindow } from 'electron';
import { ModbusManager } from '../modbus/ModbusManager.js';
import { ConfigManager } from '../config/ConfigManager.js';
let modbusManager;
let configManager;
export function registerIPCHandlers() {
    console.log('IPC: Registering IPC handlers...');
    modbusManager = new ModbusManager();
    configManager = new ConfigManager();
    modbusManager.on('connection-status', (status) => {
        console.log('IPC: Received connection-status event, sending to renderer:', status);
        const mainWindow = BrowserWindow.getAllWindows()[0];
        if (mainWindow) {
            mainWindow.webContents.send('modbus:connection-status', status);
            console.log('IPC: Sent connection-status to renderer');
        }
        else {
            console.log('IPC: No main window available to send connection-status');
        }
    });
    modbusManager.on('data-update', (data) => {
        const mainWindow = BrowserWindow.getAllWindows()[0];
        if (mainWindow) {
            mainWindow.webContents.send('modbus:data-update', data);
        }
    });
    ipcMain.handle('modbus:connect', async (event, config) => {
        console.log('\n=== IPC MODBUS:CONNECT START ===');
        console.log('IPC: Received modbus:connect request for:', config);
        try {
            await modbusManager.connect(config);
            console.log('IPC: modbus:connect successful');
            console.log('=== IPC MODBUS:CONNECT END (SUCCESS) ===\n');
            return { success: true };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Connection failed';
            console.log('IPC: modbus:connect failed:', message);
            console.log('=== IPC MODBUS:CONNECT END (FAILED) ===\n');
            return { success: false, error: message };
        }
    });
    ipcMain.handle('modbus:disconnect', async (event, connectionId) => {
        console.log('IPC: Received modbus:disconnect request for:', connectionId);
        try {
            await modbusManager.disconnect(connectionId);
            console.log('IPC: modbus:disconnect successful');
            return { success: true };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Disconnect failed';
            console.log('IPC: modbus:disconnect failed:', message);
            return { success: false, error: message };
        }
    });
    ipcMain.handle('modbus:read-registers', async (event, connectionId, type, start, count) => {
        return await modbusManager.readRegisters(connectionId, type, start, count);
    });
    ipcMain.handle('modbus:write-register', async (event, connectionId, type, address, value) => {
        return await modbusManager.writeRegister(connectionId, type, address, value);
    });
    ipcMain.handle('modbus:start-polling', async (event, connectionId, registers, interval) => {
        try {
            await modbusManager.startPolling(connectionId, registers, interval);
            return { success: true };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Polling start failed';
            return { success: false, error: message };
        }
    });
    ipcMain.handle('modbus:stop-polling', async (event, connectionId) => {
        try {
            await modbusManager.stopPolling(connectionId);
            return { success: true };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Polling stop failed';
            return { success: false, error: message };
        }
    });
    ipcMain.handle('config:save-profile', (event, profile) => {
        console.log('IPC: Received save-profile request:', profile);
        try {
            configManager.saveProfile(profile);
            console.log('IPC: Profile saved successfully');
            return { success: true };
        }
        catch (error) {
            console.error('IPC: Error saving profile:', error);
            const message = error instanceof Error ? error.message : 'Save failed';
            return { success: false, error: message };
        }
    });
    ipcMain.handle('config:load-profiles', () => {
        console.log('IPC: Received load-profiles request');
        try {
            const profiles = configManager.loadProfiles();
            console.log('IPC: Loaded profiles:', profiles);
            return { success: true, data: profiles };
        }
        catch (error) {
            console.error('IPC: Error loading profiles:', error);
            const message = error instanceof Error ? error.message : 'Load failed';
            return { success: false, error: message };
        }
    });
    ipcMain.handle('config:delete-profile', (event, profileId) => {
        try {
            configManager.deleteProfile(profileId);
            return { success: true };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Delete failed';
            return { success: false, error: message };
        }
    });
}
//# sourceMappingURL=handlers.js.map