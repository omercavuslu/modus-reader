import React, { useState, useEffect, useRef } from 'react';
import { useModbus } from '../../hooks/useModbus';

interface MonitoringPanelProps {
  connectionId: string;
}

interface PollingConfig {
  id: string;
  name: string;
  type: 'coil' | 'discrete' | 'input' | 'holding';
  startAddress: number;
  endAddress: number;
  interval: number; // ms
  isActive: boolean;
  lastUpdate?: number;
}

interface MonitoringData {
  configId: string;
  address: number;
  value: number | boolean;
  timestamp: number;
  type: string;
}

export function MonitoringPanel({ connectionId }: MonitoringPanelProps) {
  const { readRegisters } = useModbus();
  
  // Multiple polling configurations
  const [pollingConfigs, setPollingConfigs] = useState<PollingConfig[]>([]);
  const [monitoringData, setMonitoringData] = useState<MonitoringData[]>([]);
  
  // New config form
  const [newConfig, setNewConfig] = useState({
    name: '',
    type: 'holding' as const,
    startAddress: 0,
    endAddress: 9,
    interval: 1000
  });

  const intervalRefs = useRef<Map<string, NodeJS.Timeout>>(new Map());

  const addPollingConfig = () => {
    if (!newConfig.name.trim()) {
      alert('Please enter a configuration name');
      return;
    }

    if (newConfig.startAddress > newConfig.endAddress) {
      alert('Start address must be <= End address');
      return;
    }

    const count = newConfig.endAddress - newConfig.startAddress + 1;
    if (count > 50) {
      alert('Maximum 50 registers per configuration');
      return;
    }

    const config: PollingConfig = {
      id: `config_${Date.now()}`,
      name: newConfig.name,
      type: newConfig.type,
      startAddress: newConfig.startAddress,
      endAddress: newConfig.endAddress,
      interval: newConfig.interval,
      isActive: false
    };

    setPollingConfigs(prev => [...prev, config]);
    setNewConfig({
      name: '',
      type: 'holding',
      startAddress: 0,
      endAddress: 9,
      interval: 1000
    });
  };

  const removePollingConfig = (configId: string) => {
    // Stop polling if active
    const intervalRef = intervalRefs.current.get(configId);
    if (intervalRef) {
      clearInterval(intervalRef);
      intervalRefs.current.delete(configId);
    }

    // Remove config
    setPollingConfigs(prev => prev.filter(c => c.id !== configId));
    
    // Remove data
    setMonitoringData(prev => prev.filter(d => d.configId !== configId));
  };

  const togglePolling = async (configId: string) => {
    const config = pollingConfigs.find(c => c.id === configId);
    if (!config) return;

    if (config.isActive) {
      // Stop polling
      const intervalRef = intervalRefs.current.get(configId);
      if (intervalRef) {
        clearInterval(intervalRef);
        intervalRefs.current.delete(configId);
      }
      
      setPollingConfigs(prev => 
        prev.map(c => c.id === configId ? { ...c, isActive: false } : c)
      );
    } else {
      // Start polling
      console.log('Starting polling for config:', config.name);
      
      setPollingConfigs(prev => 
        prev.map(c => c.id === configId ? { ...c, isActive: true } : c)
      );

      // Initial read
      await performRead(config);

      // Start interval
      const intervalRef = setInterval(async () => {
        await performRead(config);
      }, config.interval);

      intervalRefs.current.set(configId, intervalRef);
    }
  };

  const performRead = async (config: PollingConfig) => {
    try {
      const count = config.endAddress - config.startAddress + 1;
      const result = await readRegisters(
        connectionId,
        config.type,
        config.startAddress,
        count
      );

      if (result.success && result.data) {
        const now = Date.now();
        const newData: MonitoringData[] = result.data.map((value, index) => ({
          configId: config.id,
          address: config.startAddress + index,
          value,
          timestamp: now,
          type: config.type
        }));

        // Update monitoring data for this config
        setMonitoringData(prev => {
          const filtered = prev.filter(d => d.configId !== config.id);
          return [...filtered, ...newData];
        });

        // Update last update time
        setPollingConfigs(prev => 
          prev.map(c => c.id === config.id ? { ...c, lastUpdate: now } : c)
        );
      } else {
        console.error('Read error for config', config.name, ':', result.error);
      }
    } catch (error) {
      console.error('Polling error for config', config.name, ':', error);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      intervalRefs.current.forEach(intervalRef => {
        clearInterval(intervalRef);
      });
    };
  }, []);

  const getRegisterTypeDisplay = (type: string) => {
    switch (type) {
      case 'coil': return 'Coils (0x)';
      case 'discrete': return 'Discrete Inputs (1x)';
      case 'input': return 'Input Registers (3x)';
      case 'holding': return 'Holding Registers (4x)';
      default: return type;
    }
  };

  const getRegisterTypeColor = (type: string) => {
    switch (type) {
      case 'coil': return '#388e3c';
      case 'discrete': return '#f57c00';
      case 'input': return '#7b1fa2';
      case 'holding': return '#0d7377';
      default: return '#555555';
    }
  };

  const formatValue = (value: number | boolean) => {
    if (typeof value === 'boolean') {
      return value ? '1 (TRUE)' : '0 (FALSE)';
    }
    return value.toString();
  };

  // Quick presets
  const addPreset = (preset: 'holding-demo' | 'input-demo' | 'coils-demo') => {
    const presets = {
      'holding-demo': {
        name: 'Holding Registers Demo',
        type: 'holding' as const,
        startAddress: 0,
        endAddress: 10,
        interval: 1000
      },
      'input-demo': {
        name: 'Input Registers Demo',
        type: 'input' as const,
        startAddress: 0,
        endAddress: 11,
        interval: 1500
      },
      'coils-demo': {
        name: 'Coils Demo',
        type: 'coil' as const,
        startAddress: 0,
        endAddress: 9,
        interval: 2000
      }
    };

    setNewConfig(presets[preset]);
  };

  return (
    <div style={{ backgroundColor: '#1e1e1e', color: '#ffffff', minHeight: '100vh', padding: '16px' }}>
      <h3 style={{ color: '#ffffff', marginBottom: '24px' }}>Real-time Monitoring</h3>

      {/* Quick Presets */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ color: '#b3b3b3', marginBottom: '12px' }}>Quick Presets:</h4>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button 
            onClick={() => addPreset('holding-demo')}
            style={{ 
              padding: '10px 16px', 
              backgroundColor: '#0d7377', 
              border: '1px solid #0d7377', 
              borderRadius: '6px', 
              cursor: 'pointer',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#0a5d61'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#0d7377'}
          >
            📊 Holding Registers (0-10)
          </button>
          <button 
            onClick={() => addPreset('input-demo')}
            style={{ 
              padding: '10px 16px', 
              backgroundColor: '#7b1fa2', 
              border: '1px solid #7b1fa2', 
              borderRadius: '6px', 
              cursor: 'pointer',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#6a1b9a'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#7b1fa2'}
          >
            📈 Input Registers (0-11)
          </button>
          <button 
            onClick={() => addPreset('coils-demo')}
            style={{ 
              padding: '10px 16px', 
              backgroundColor: '#388e3c', 
              border: '1px solid #388e3c', 
              borderRadius: '6px', 
              cursor: 'pointer',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#2e7d32'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#388e3c'}
          >
            🔘 Coils (0-9)
          </button>
        </div>
      </div>

      {/* Add New Configuration */}
      <div style={{
        padding: '20px',
        border: '1px solid #555555',
        borderRadius: '8px',
        marginBottom: '24px',
        backgroundColor: '#2d2d2d'
      }}>
        <h4 style={{ color: '#ffffff', marginBottom: '16px' }}>Add New Monitoring Configuration</h4>
        
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr', gap: '16px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>Configuration Name:</label>
            <input
              type="text"
              placeholder="e.g. Temperature Sensors"
              value={newConfig.name}
              onChange={(e) => setNewConfig({ ...newConfig, name: e.target.value })}
              style={{ 
                width: '100%', 
                padding: '8px 12px', 
                color: '#ffffff', 
                backgroundColor: '#3a3a3a', 
                border: '1px solid #555555',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>Type:</label>
            <select
              value={newConfig.type}
              onChange={(e) => setNewConfig({ ...newConfig, type: e.target.value as any })}
              style={{ 
                width: '100%', 
                padding: '8px 12px', 
                color: '#ffffff', 
                backgroundColor: '#3a3a3a', 
                border: '1px solid #555555',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            >
              <option value="coil" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>Coils (0x)</option>
              <option value="discrete" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>Discrete (1x)</option>
              <option value="input" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>Input (3x)</option>
              <option value="holding" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>Holding (4x)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>Start:</label>
            <input
              type="number"
              min="0"
              max="65535"
              value={newConfig.startAddress}
              onChange={(e) => setNewConfig({ ...newConfig, startAddress: parseInt(e.target.value) || 0 })}
              style={{ 
                width: '100%', 
                padding: '8px 12px', 
                color: '#ffffff', 
                backgroundColor: '#3a3a3a', 
                border: '1px solid #555555',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>End:</label>
            <input
              type="number"
              min="0"
              max="65535"
              value={newConfig.endAddress}
              onChange={(e) => setNewConfig({ ...newConfig, endAddress: parseInt(e.target.value) || 0 })}
              style={{ 
                width: '100%', 
                padding: '8px 12px', 
                color: '#ffffff', 
                backgroundColor: '#3a3a3a', 
                border: '1px solid #555555',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>Interval (ms):</label>
            <input
              type="number"
              min="100"
              max="60000"
              step="100"
              value={newConfig.interval}
              onChange={(e) => setNewConfig({ ...newConfig, interval: parseInt(e.target.value) || 1000 })}
              style={{ 
                width: '100%', 
                padding: '8px 12px', 
                color: '#ffffff', 
                backgroundColor: '#3a3a3a', 
                border: '1px solid #555555',
                borderRadius: '4px',
                fontSize: '14px'
              }}
            />
          </div>

          <div style={{ alignSelf: 'end' }}>
            <button
              onClick={addPollingConfig}
              style={{
                width: '100%',
                padding: '10px',
                backgroundColor: '#4caf50',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#4caf50'}
            >
              ➕ Add
            </button>
          </div>
        </div>
      </div>

      {/* Active Configurations */}
      {pollingConfigs.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h4 style={{ color: '#ffffff', marginBottom: '16px' }}>Monitoring Configurations</h4>
          {pollingConfigs.map(config => (
            <div 
              key={config.id}
              style={{
                padding: '16px',
                margin: '12px 0',
                border: `1px solid ${config.isActive ? '#4caf50' : '#555555'}`,
                borderRadius: '8px',
                backgroundColor: config.isActive ? '#2d2d2d' : '#2d2d2d',
                borderLeft: `4px solid ${getRegisterTypeColor(config.type)}`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 'bold', color: '#ffffff', fontSize: '16px' }}>{config.name}</div>
                  <div style={{ fontSize: '14px', color: '#b3b3b3', margin: '4px 0' }}>
                    {getRegisterTypeDisplay(config.type)} • Address {config.startAddress}-{config.endAddress} • {config.interval}ms
                  </div>
                  {config.isActive && config.lastUpdate && (
                    <div style={{ fontSize: '12px', color: '#4caf50', marginTop: '4px' }}>
                      🟢 Last update: {new Date(config.lastUpdate).toLocaleTimeString()}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    onClick={() => togglePolling(config.id)}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: config.isActive ? '#f44336' : '#4caf50',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.target.style.opacity = '0.8'}
                    onMouseLeave={(e) => e.target.style.opacity = '1'}
                  >
                    {config.isActive ? '⏸ Stop' : '▶ Start'}
                  </button>
                  <button
                    onClick={() => removePollingConfig(config.id)}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#757575',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#616161'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#757575'}
                  >
                    🗑 Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Live Data Tables */}
      {pollingConfigs.filter(c => c.isActive).map(config => {
        const configData = monitoringData.filter(d => d.configId === config.id);
        
        if (configData.length === 0) return null;

        return (
          <div key={config.id} style={{ marginBottom: '32px' }}>
            <h4 style={{ 
              color: '#ffffff', 
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ 
                width: '4px', 
                height: '20px', 
                backgroundColor: getRegisterTypeColor(config.type),
                borderRadius: '2px'
              }}></span>
              📊 {config.name} - {getRegisterTypeDisplay(config.type)}
            </h4>
            <div style={{ 
              overflowY: 'auto', 
              maxHeight: '400px', 
              border: '1px solid #555555',
              borderRadius: '8px',
              backgroundColor: '#2d2d2d'
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ 
                    backgroundColor: '#3a3a3a', 
                    position: 'sticky', 
                    top: 0,
                    borderBottom: '2px solid #555555'
                  }}>
                    <th style={{ 
                      border: 'none', 
                      padding: '12px 16px', 
                      textAlign: 'left', 
                      color: '#ffffff',
                      fontSize: '14px',
                      fontWeight: '600'
                    }}>Address</th>
                    <th style={{ 
                      border: 'none', 
                      padding: '12px 16px', 
                      textAlign: 'left', 
                      color: '#ffffff',
                      fontSize: '14px',
                      fontWeight: '600'
                    }}>Value</th>
                    <th style={{ 
                      border: 'none', 
                      padding: '12px 16px', 
                      textAlign: 'left', 
                      color: '#ffffff',
                      fontSize: '14px',
                      fontWeight: '600'
                    }}>Last Update</th>
                  </tr>
                </thead>
                <tbody>
                  {configData.map((item, index) => (
                    <tr key={index} style={{
                      borderBottom: '1px solid #555555',
                      transition: 'background-color 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#3a3a3a'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ 
                        border: 'none', 
                        padding: '12px 16px', 
                        color: '#ffffff', 
                        fontFamily: 'Monaco, Consolas, monospace',
                        fontSize: '14px'
                      }}>
                        {item.address}
                      </td>
                      <td style={{ 
                        border: 'none', 
                        padding: '12px 16px', 
                        color: getRegisterTypeColor(config.type), 
                        fontFamily: 'Monaco, Consolas, monospace',
                        fontSize: '14px',
                        fontWeight: '600'
                      }}>
                        {formatValue(item.value)}
                      </td>
                      <td style={{ 
                        border: 'none', 
                        padding: '12px 16px', 
                        color: '#b3b3b3', 
                        fontSize: '13px'
                      }}>
                        {new Date(item.timestamp).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}

      {pollingConfigs.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '48px',
          color: '#b3b3b3',
          backgroundColor: '#2d2d2d',
          borderRadius: '8px',
          border: '1px solid #555555'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
          <p style={{ fontSize: '18px', color: '#ffffff', marginBottom: '8px' }}>
            Add monitoring configurations to start real-time data collection
          </p>
          <p style={{ fontSize: '14px', color: '#b3b3b3' }}>
            💡 Use quick presets or create custom configurations for different register ranges
          </p>
        </div>
      )}
    </div>
  );
}