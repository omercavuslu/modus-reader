import { app, BrowserWindow } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { fileURLToPath } from 'url';
import { registerIPCHandlers } from './ipc/handlers.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isDev = !app.isPackaged;
function createWindow() {
    const preloadPath = path.join(__dirname, '../preload.js');
    console.log('Preload path:', preloadPath);
    console.log('Preload exists:', fs.existsSync(preloadPath));
    console.log('__dirname:', __dirname);
    const mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: preloadPath
        },
        titleBarStyle: 'default',
        show: false
    });
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });
    if (isDev) {
        mainWindow.loadURL('http://localhost:3000');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
    }
    return mainWindow;
}
app.whenReady().then(() => {
    const mainWindow = createWindow();
    registerIPCHandlers();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
//# sourceMappingURL=index.js.map