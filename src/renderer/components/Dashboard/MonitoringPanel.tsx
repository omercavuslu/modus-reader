import React, { useState, useEffect, useRef } from 'react';
import { useModbus } from '../../hooks/useModbus';
import { MemoryView } from './MemoryView';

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
  success?: boolean; // For blink effect on successful reads
}

interface WritingConfig {
  id: string;
  name: string;
  type: 'coil' | 'holding';
  startAddress: number;
  endAddress: number;
  interval: number; // ms
  valueMode: 'random' | 'fixed' | 'sequence';
  fixedValue?: number | boolean;
  minValue?: number;
  maxValue?: number;
  sequenceValues?: (number | boolean)[];
  isActive: boolean;
  lastWrite?: number;
}

interface WritingLog {
  configId: string;
  address: number;
  value: number | boolean;
  timestamp: number;
  type: string;
  success: boolean;
  error?: string;
}

export function MonitoringPanel({ connectionId }: MonitoringPanelProps) {
  const { readRegisters, writeRegister } = useModbus();
  
  // Multiple polling configurations
  const [pollingConfigs, setPollingConfigs] = useState<PollingConfig[]>([]);
  const [monitoringData, setMonitoringData] = useState<MonitoringData[]>([]);
  
  // Auto-writing configurations
  const [writingConfigs, setWritingConfigs] = useState<WritingConfig[]>([]);
  const [writingLogs, setWritingLogs] = useState<WritingLog[]>([]);
  
  // Active tab for monitoring/writing
  const [activeTab, setActiveTab] = useState<'monitoring' | 'writing'>('monitoring');
  
  // New config form
  const [newConfig, setNewConfig] = useState({
    name: '',
    type: 'holding' as const,
    startAddress: 0,
    endAddress: 9,
    interval: 1000
  });
  
  // New writing config form
  const [newWritingConfig, setNewWritingConfig] = useState({
    name: '',
    type: 'holding' as const,
    startAddress: 0,
    endAddress: 9,
    interval: 2000,
    valueMode: 'random' as const,
    fixedValue: 100,
    minValue: 0,
    maxValue: 1000,
    sequenceValues: [0, 50, 100, 150, 200]
  });

  const intervalRefs = useRef<Map<string, NodeJS.Timeout>>(new Map());
  const writingIntervalRefs = useRef<Map<string, NodeJS.Timeout>>(new Map());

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
        // Create new data and check for value changes
        const newData: MonitoringData[] = result.data.map((value, index) => {
          const address = config.startAddress + index;
          
          // Check if value changed from previous reading
          const previousData = monitoringData.find(d => 
            d.configId === config.id && d.address === address
          );
          const valueChanged = !previousData || previousData.value !== value;
          
          return {
            configId: config.id,
            address,
            value,
            timestamp: now,
            type: config.type,
            success: valueChanged // Only mark as success if value changed
          };
        });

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
      writingIntervalRefs.current.forEach(intervalRef => {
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

  // Auto-writing functions
  const generateDefaultWritingName = () => {
    const registerType = newWritingConfig.type === 'coil' ? 'Coils' : 'Holding';
    const addressRange = newWritingConfig.startAddress === newWritingConfig.endAddress 
      ? `${newWritingConfig.startAddress}`
      : `${newWritingConfig.startAddress}-${newWritingConfig.endAddress}`;
    
    const valueDescription = (() => {
      switch (newWritingConfig.valueMode) {
        case 'random':
          return `Random (${newWritingConfig.minValue}-${newWritingConfig.maxValue})`;
        case 'fixed':
          return `Fixed (${newWritingConfig.fixedValue})`;
        case 'sequence':
          return `Sequence (${newWritingConfig.sequenceValues.length} values)`;
        default:
          return 'Auto';
      }
    })();

    return `${registerType} ${addressRange} - ${valueDescription}`;
  };

  const addWritingConfig = () => {
    if (newWritingConfig.startAddress > newWritingConfig.endAddress) {
      alert('Start address must be <= End address');
      return;
    }

    const count = newWritingConfig.endAddress - newWritingConfig.startAddress + 1;
    if (count > 50) {
      alert('Maximum 50 addresses per configuration');
      return;
    }

    // Generate default name if empty
    const configName = newWritingConfig.name.trim() || generateDefaultWritingName();

    const config: WritingConfig = {
      id: `write_${Date.now()}`,
      name: configName,
      type: newWritingConfig.type,
      startAddress: newWritingConfig.startAddress,
      endAddress: newWritingConfig.endAddress,
      interval: newWritingConfig.interval,
      valueMode: newWritingConfig.valueMode,
      fixedValue: newWritingConfig.fixedValue,
      minValue: newWritingConfig.minValue,
      maxValue: newWritingConfig.maxValue,
      sequenceValues: [...newWritingConfig.sequenceValues],
      isActive: false
    };

    setWritingConfigs(prev => [...prev, config]);
    setNewWritingConfig({
      name: '',
      type: 'holding',
      startAddress: 0,
      endAddress: 9,
      interval: 2000,
      valueMode: 'random',
      fixedValue: 100,
      minValue: 0,
      maxValue: 1000,
      sequenceValues: [0, 50, 100, 150, 200]
    });
  };

  const removeWritingConfig = (configId: string) => {
    // Stop writing if active
    const intervalRef = writingIntervalRefs.current.get(configId);
    if (intervalRef) {
      clearInterval(intervalRef);
      writingIntervalRefs.current.delete(configId);
    }

    // Remove config
    setWritingConfigs(prev => prev.filter(c => c.id !== configId));
    
    // Remove logs
    setWritingLogs(prev => prev.filter(d => d.configId !== configId));
  };

  const toggleWriting = async (configId: string) => {
    const config = writingConfigs.find(c => c.id === configId);
    if (!config) return;

    if (config.isActive) {
      // Stop writing
      const intervalRef = writingIntervalRefs.current.get(configId);
      if (intervalRef) {
        clearInterval(intervalRef);
        writingIntervalRefs.current.delete(configId);
      }
      
      setWritingConfigs(prev => 
        prev.map(c => c.id === configId ? { ...c, isActive: false } : c)
      );
    } else {
      // Start writing
      console.log('Starting auto-writing for config:', config.name);
      
      setWritingConfigs(prev => 
        prev.map(c => c.id === configId ? { ...c, isActive: true } : c)
      );

      // Initial write
      await performWrite(config);

      // Start interval
      const intervalRef = setInterval(async () => {
        await performWrite(config);
      }, config.interval);

      writingIntervalRefs.current.set(configId, intervalRef);
    }
  };

  const generateValue = (config: WritingConfig, sequenceIndex?: number): number | boolean => {
    switch (config.valueMode) {
      case 'fixed':
        return config.fixedValue || 0;
      case 'random':
        if (config.type === 'coil') {
          return Math.random() > 0.5;
        } else {
          const min = config.minValue || 0;
          const max = config.maxValue || 100;
          return Math.floor(Math.random() * (max - min + 1)) + min;
        }
      case 'sequence':
        if (config.sequenceValues && config.sequenceValues.length > 0) {
          const index = sequenceIndex || 0;
          return config.sequenceValues[index % config.sequenceValues.length];
        }
        return 0;
      default:
        return 0;
    }
  };

  // Keep track of sequence indices for each config
  const sequenceIndices = useRef<Map<string, number>>(new Map());

  const performWrite = async (config: WritingConfig) => {
    try {
      const now = Date.now();
      const addressCount = config.endAddress - config.startAddress + 1;
      
      // Write to each address in the range
      for (let i = 0; i < addressCount; i++) {
        const currentAddress = config.startAddress + i;
        
        // Get sequence index for this specific address
        let sequenceIndex = sequenceIndices.current.get(`${config.id}_${currentAddress}`) || 0;
        
        const value = generateValue(config, sequenceIndex);
        
        // Check if this value is different from last written value
        const lastLog = writingLogs.find(log => 
          log.configId === config.id && 
          log.address === currentAddress && 
          log.success
        );
        const valueChanged = !lastLog || lastLog.value !== value;
        
        // Update sequence index for this address
        if (config.valueMode === 'sequence') {
          sequenceIndices.current.set(`${config.id}_${currentAddress}`, sequenceIndex + 1);
        }
        
        const result = await writeRegister(
          connectionId,
          config.type,
          currentAddress,
          value
        );

        const logEntry: WritingLog = {
          configId: config.id,
          address: currentAddress,
          value,
          timestamp: now,
          type: config.type,
          success: result.success && valueChanged, // Only success if write succeeded AND value changed
          error: result.success ? undefined : result.error
        };

        // Add to logs (keep last 100 entries)
        setWritingLogs(prev => [logEntry, ...prev.slice(0, 99)]);

        if (!result.success) {
          console.error('Write error for config', config.name, 'address', currentAddress, ':', result.error);
        }
      }

      // Update last write time
      setWritingConfigs(prev => 
        prev.map(c => c.id === config.id ? { ...c, lastWrite: now } : c)
      );
    } catch (error) {
      console.error('Writing error for config', config.name, ':', error);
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
    <div style={{ 
      backgroundColor: '#1e1e1e', 
      color: '#ffffff', 
      minHeight: '100vh', 
      padding: '16px',
      width: '100%',
      maxWidth: '100%',
      overflow: 'hidden',
      boxSizing: 'border-box'
    }}>
      <h3 style={{ color: '#ffffff', marginBottom: '24px' }}>Real-time Monitoring & Writing</h3>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', marginBottom: '24px', borderBottom: '2px solid #555555' }}>
        <button
          onClick={() => setActiveTab('monitoring')}
          style={{
            padding: '12px 24px',
            backgroundColor: activeTab === 'monitoring' ? '#0d7377' : 'transparent',
            color: activeTab === 'monitoring' ? '#ffffff' : '#b3b3b3',
            border: 'none',
            borderBottom: activeTab === 'monitoring' ? '3px solid #0d7377' : '3px solid transparent',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '500',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            if (activeTab !== 'monitoring') {
              e.target.style.color = '#ffffff';
              e.target.style.backgroundColor = '#2d2d2d';
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'monitoring') {
              e.target.style.color = '#b3b3b3';
              e.target.style.backgroundColor = 'transparent';
            }
          }}
        >
          📊 Monitoring
        </button>
        <button
          onClick={() => setActiveTab('writing')}
          style={{
            padding: '12px 24px',
            backgroundColor: activeTab === 'writing' ? '#7b1fa2' : 'transparent',
            color: activeTab === 'writing' ? '#ffffff' : '#b3b3b3',
            border: 'none',
            borderBottom: activeTab === 'writing' ? '3px solid #7b1fa2' : '3px solid transparent',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '500',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            if (activeTab !== 'writing') {
              e.target.style.color = '#ffffff';
              e.target.style.backgroundColor = '#2d2d2d';
            }
          }}
          onMouseLeave={(e) => {
            if (activeTab !== 'writing') {
              e.target.style.color = '#b3b3b3';
              e.target.style.backgroundColor = 'transparent';
            }
          }}
        >
          ✏️ Auto Writing
        </button>
      </div>

      {/* Custom scrollbar styles */}
      <style>{`
        .memory-scroll-container::-webkit-scrollbar {
          height: 8px;
        }
        .memory-scroll-container::-webkit-scrollbar-track {
          background: #1e1e1e;
          border-radius: 4px;
        }
        .memory-scroll-container::-webkit-scrollbar-thumb {
          background: #555555;
          border-radius: 4px;
        }
        .memory-scroll-container::-webkit-scrollbar-thumb:hover {
          background: #777777;
        }
      `}</style>

      {/* Monitoring Tab Content */}
      {activeTab === 'monitoring' && (
        <>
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
              type="text"
              placeholder="0"
              value={newConfig.startAddress === 0 ? '' : newConfig.startAddress.toString()}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '' || /^\d+$/.test(value)) {
                  const numValue = value === '' ? 0 : parseInt(value);
                  if (numValue <= 65535) {
                    setNewConfig({ ...newConfig, startAddress: numValue });
                  }
                }
              }}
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
              type="text"
              placeholder="9"
              value={newConfig.endAddress === 0 ? '' : newConfig.endAddress.toString()}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '' || /^\d+$/.test(value)) {
                  const numValue = value === '' ? 0 : parseInt(value);
                  if (numValue <= 65535) {
                    setNewConfig({ ...newConfig, endAddress: numValue });
                  }
                }
              }}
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
              type="text"
              placeholder="1000"
              value={newConfig.interval === 0 ? '' : newConfig.interval.toString()}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '' || /^\d+$/.test(value)) {
                  const numValue = value === '' ? 0 : parseInt(value);
                  if (numValue <= 60000) {
                    setNewConfig({ ...newConfig, interval: numValue || 1000 });
                  }
                }
              }}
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

      {/* Live Data Tables - RAM-like View */}
      {pollingConfigs.filter(c => c.isActive).map(config => {
        const configData = monitoringData.filter(d => d.configId === config.id);
        
        if (configData.length === 0) return null;

        const lastUpdate = configData.length > 0 ? configData[0].timestamp : 0;

        return (
          <MemoryView
            key={config.id}
            configId={config.id}
            configName={config.name}
            registerType={config.type}
            startAddress={config.startAddress}
            endAddress={config.endAddress}
            data={configData}
            lastUpdate={lastUpdate}
          />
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
        </>
      )}

      {/* Writing Tab Content */}
      {activeTab === 'writing' && (
        <>
          {/* Add New Writing Configuration */}
          <div style={{
            padding: '20px',
            border: '1px solid #555555',
            borderRadius: '8px',
            marginBottom: '24px',
            backgroundColor: '#2d2d2d'
          }}>
            <h4 style={{ color: '#ffffff', marginBottom: '16px' }}>Add New Auto-Writing Configuration</h4>
            
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>Configuration Name (Optional):</label>
                <input
                  type="text"
                  placeholder="Leave empty for auto-generated name"
                  value={newWritingConfig.name}
                  onChange={(e) => setNewWritingConfig({ ...newWritingConfig, name: e.target.value })}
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
                  value={newWritingConfig.type}
                  onChange={(e) => setNewWritingConfig({ ...newWritingConfig, type: e.target.value as any })}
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
                  <option value="holding" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>Holding (4x)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>Start:</label>
                <input
                  type="text"
                  placeholder="0"
                  value={newWritingConfig.startAddress === 0 ? '' : newWritingConfig.startAddress.toString()}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || /^\d+$/.test(value)) {
                      const numValue = value === '' ? 0 : parseInt(value);
                      if (numValue <= 65535) {
                        setNewWritingConfig({ ...newWritingConfig, startAddress: numValue });
                      }
                    }
                  }}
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
                  type="text"
                  placeholder="9"
                  value={newWritingConfig.endAddress === 0 ? '' : newWritingConfig.endAddress.toString()}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || /^\d+$/.test(value)) {
                      const numValue = value === '' ? 0 : parseInt(value);
                      if (numValue <= 65535) {
                        setNewWritingConfig({ ...newWritingConfig, endAddress: numValue });
                      }
                    }
                  }}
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
                  type="text"
                  placeholder="2000"
                  value={newWritingConfig.interval === 0 ? '' : newWritingConfig.interval.toString()}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || /^\d+$/.test(value)) {
                      const numValue = value === '' ? 0 : parseInt(value);
                      if (numValue <= 60000) {
                        setNewWritingConfig({ ...newWritingConfig, interval: numValue || 2000 });
                      }
                    }
                  }}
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
                <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>Value Mode:</label>
                <select
                  value={newWritingConfig.valueMode}
                  onChange={(e) => setNewWritingConfig({ ...newWritingConfig, valueMode: e.target.value as any })}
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
                  <option value="random" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>🎲 Random</option>
                  <option value="fixed" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>📌 Fixed</option>
                  <option value="sequence" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>🔄 Sequence</option>
                </select>
              </div>

              <div style={{ alignSelf: 'end' }}>
                <button
                  onClick={addWritingConfig}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: '#7b1fa2',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#6a1b9a'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#7b1fa2'}
                >
                  ➕ Add
                </button>
              </div>
            </div>

            {/* Value Mode Configuration */}
            {newWritingConfig.valueMode === 'random' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px', padding: '16px', backgroundColor: '#1e1e1e', borderRadius: '6px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>Min Value:</label>
                  <input
                    type="number"
                    value={newWritingConfig.minValue}
                    onChange={(e) => setNewWritingConfig({ ...newWritingConfig, minValue: parseInt(e.target.value) || 0 })}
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
                  <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>Max Value:</label>
                  <input
                    type="number"
                    value={newWritingConfig.maxValue}
                    onChange={(e) => setNewWritingConfig({ ...newWritingConfig, maxValue: parseInt(e.target.value) || 100 })}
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
              </div>
            )}

            {newWritingConfig.valueMode === 'fixed' && (
              <div style={{ marginTop: '16px', padding: '16px', backgroundColor: '#1e1e1e', borderRadius: '6px' }}>
                <div style={{ maxWidth: '200px' }}>
                  <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>
                    Fixed Value {newWritingConfig.type === 'coil' ? '(0=OFF, 1=ON)' : ''}:
                  </label>
                  <input
                    type="number"
                    value={newWritingConfig.fixedValue}
                    onChange={(e) => setNewWritingConfig({ 
                      ...newWritingConfig, 
                      fixedValue: newWritingConfig.type === 'coil' 
                        ? (parseInt(e.target.value) ? 1 : 0)
                        : parseInt(e.target.value) || 0 
                    })}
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
              </div>
            )}

            {newWritingConfig.valueMode === 'sequence' && (
              <div style={{ marginTop: '16px', padding: '16px', backgroundColor: '#1e1e1e', borderRadius: '6px' }}>
                <label style={{ display: 'block', marginBottom: '6px', color: '#b3b3b3', fontSize: '14px' }}>
                  Sequence Values (comma-separated):
                </label>
                <input
                  type="text"
                  placeholder={newWritingConfig.type === 'coil' ? "0,1,0,1,1,0" : "100,200,300,150,50"}
                  value={newWritingConfig.sequenceValues.join(',')}
                  onChange={(e) => {
                    const values = e.target.value.split(',').map(v => {
                      const num = parseInt(v.trim());
                      return newWritingConfig.type === 'coil' ? (num ? true : false) : (num || 0);
                    }).filter(v => !isNaN(v as number) || typeof v === 'boolean');
                    setNewWritingConfig({ ...newWritingConfig, sequenceValues: values });
                  }}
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
                <div style={{ fontSize: '12px', color: '#b3b3b3', marginTop: '4px' }}>
                  {newWritingConfig.type === 'coil' ? 'Use 0 for OFF, 1 for ON' : 'Enter numeric values separated by commas'}
                </div>
              </div>
            )}
          </div>

          {/* Active Writing Configurations */}
          {writingConfigs.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ color: '#ffffff', marginBottom: '16px' }}>Auto-Writing Configurations</h4>
              {writingConfigs.map(config => (
                <div 
                  key={config.id}
                  style={{
                    padding: '16px',
                    margin: '12px 0',
                    border: `1px solid ${config.isActive ? '#7b1fa2' : '#555555'}`,
                    borderRadius: '8px',
                    backgroundColor: config.isActive ? '#2d2d2d' : '#2d2d2d',
                    borderLeft: `4px solid ${config.type === 'coil' ? '#388e3c' : '#0d7377'}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', color: '#ffffff', fontSize: '16px' }}>{config.name}</div>
                      <div style={{ fontSize: '14px', color: '#b3b3b3', margin: '4px 0' }}>
                        {config.type === 'coil' ? 'Coils' : 'Holding Registers'} {config.startAddress}-{config.endAddress} • {config.interval}ms • {config.valueMode}
                        {config.valueMode === 'random' && ` (${config.minValue}-${config.maxValue})`}
                        {config.valueMode === 'fixed' && ` (${config.fixedValue})`}
                        {config.valueMode === 'sequence' && ` (${config.sequenceValues?.length} values)`}
                      </div>
                      {config.isActive && config.lastWrite && (
                        <div style={{ fontSize: '12px', color: '#7b1fa2', marginTop: '4px' }}>
                          🟣 Last write: {new Date(config.lastWrite).toLocaleTimeString()}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button
                        onClick={() => toggleWriting(config.id)}
                        style={{
                          padding: '8px 16px',
                          backgroundColor: config.isActive ? '#f44336' : '#7b1fa2',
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
                        onClick={() => removeWritingConfig(config.id)}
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

          {/* Active Writing Memory Views */}
          {writingConfigs.filter(c => c.isActive).map(config => {
            // Convert writing logs to memory data format for this config
            // Only show logs from actual write operations, not monitoring reads
            const configLogs = writingLogs
              .filter(log => log.configId === config.id)
              .reduce((acc, log) => {
                // Keep only the latest SUCCESSFUL write log for each address
                const existingIndex = acc.findIndex(item => item.address === log.address);
                const memoryData = {
                  address: log.address,
                  value: log.value,
                  timestamp: log.timestamp,
                  type: log.type,
                  success: log.success // Use the original success value from the write operation
                };
                
                if (existingIndex >= 0) {
                  // Always keep the most recent log, but only mark as success if it's a recent successful write
                  if (log.timestamp > acc[existingIndex].timestamp) {
                    acc[existingIndex] = memoryData;
                  }
                } else {
                  acc.push(memoryData);
                }
                return acc;
              }, [] as any[]);

            if (configLogs.length === 0) return null;

            const lastUpdate = Math.max(...configLogs.map(log => log.timestamp));

            return (
              <MemoryView
                key={`writing_${config.id}`}
                configId={config.id}
                configName={`✏️ ${config.name}`}
                registerType={config.type}
                startAddress={config.startAddress}
                endAddress={config.endAddress}
                data={configLogs}
                lastUpdate={lastUpdate}
              />
            );
          })}


          {writingConfigs.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '48px',
              color: '#b3b3b3',
              backgroundColor: '#2d2d2d',
              borderRadius: '8px',
              border: '1px solid #555555'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>✏️</div>
              <p style={{ fontSize: '18px', color: '#ffffff', marginBottom: '8px' }}>
                Add auto-writing configurations to start automated register writing
              </p>
              <p style={{ fontSize: '14px', color: '#b3b3b3' }}>
                💡 Configure address ranges with random values, fixed values, or sequences to write at regular intervals
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}