export const IPC_CHANNELS = {
    MODBUS_CONNECT: 'modbus:connect',
    MODBUS_DISCONNECT: 'modbus:disconnect',
    MODBUS_READ_REGISTERS: 'modbus:read-registers',
    MODBUS_WRITE_REGISTER: 'modbus:write-register',
    MODBUS_START_POLLING: 'modbus:start-polling',
    MODBUS_STOP_POLLING: 'modbus:stop-polling',
    MODBUS_DATA_UPDATE: 'modbus:data-update',
    MODBUS_CONNECTION_STATUS: 'modbus:connection-status',
    CONFIG_SAVE_PROFILE: 'config:save-profile',
    CONFIG_LOAD_PROFILES: 'config:load-profiles',
    CONFIG_DELETE_PROFILE: 'config:delete-profile'
};
export const DEFAULT_PORTS = {
    MODBUS_TCP: 502,
    RTU_BAUD_RATES: [9600, 19200, 38400, 57600, 115200],
    DATA_BITS: [7, 8],
    STOP_BITS: [1, 2],
    PARITY: ['none', 'even', 'odd']
};
export const REGISTER_TYPES = {
    COIL: 'coil',
    DISCRETE: 'discrete',
    INPUT: 'input',
    HOLDING: 'holding'
};
//# sourceMappingURL=constants.js.map