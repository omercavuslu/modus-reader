import React, { useEffect, useState } from 'react';

interface MemoryData {
  address: number;
  value: number | boolean;
  timestamp: number;
  type: string;
  success?: boolean; // For indicating successful writes
}

interface MemoryViewProps {
  configId: string;
  configName: string;
  registerType: 'coil' | 'discrete' | 'input' | 'holding';
  startAddress: number;
  endAddress: number;
  data: MemoryData[];
  lastUpdate: number;
}

const getRegisterTypeColor = (type: string) => {
  switch (type) {
    case 'coil': return '#388e3c';
    case 'discrete': return '#f57c00';
    case 'input': return '#7b1fa2';
    case 'holding': return '#0d7377';
    default: return '#555555';
  }
};

const getRegisterTypeDisplay = (type: string) => {
  switch (type) {
    case 'coil': return 'Coils (0x)';
    case 'discrete': return 'Discrete Inputs (1x)';
    case 'input': return 'Input Registers (3x)';
    case 'holding': return 'Holding Registers (4x)';
    default: return type;
  }
};

const formatValue = (value: number | boolean) => {
  if (typeof value === 'boolean') {
    return value ? '1 (TRUE)' : '0 (FALSE)';
  }
  return value.toString();
};

export function MemoryView({ 
  configId, 
  configName, 
  registerType, 
  startAddress, 
  endAddress, 
  data, 
  lastUpdate 
}: MemoryViewProps) {
  // Force re-render for blink effect
  const [, forceUpdate] = useState(0);
  
  // Sort data by address
  const sortedData = data.sort((a, b) => a.address - b.address);

  // Force re-render periodically to update blink states
  useEffect(() => {
    const interval = setInterval(() => {
      forceUpdate(prev => prev + 1);
    }, 100);
    
    return () => clearInterval(interval);
  }, []);

  // Check if this is a recent successful operation (within last 800ms)
  const isRecentSuccess = (item: MemoryData) => {
    const shouldBlink = item.success && (Date.now() - item.timestamp) < 800;
    if (shouldBlink) {
      console.log(`[${configName}] Address ${item.address} should blink - success: ${item.success}, timestamp: ${item.timestamp}, now: ${Date.now()}, diff: ${Date.now() - item.timestamp}`);
    }
    return shouldBlink;
  };

  return (
    <div style={{ marginBottom: '32px' }}>
      <style>{`
        @keyframes successBlink {
          0% { 
            background-color: #3a3a3a;
          }
          20% { 
            background-color: #66bb6a;
            box-shadow: 0 0 10px rgba(102, 187, 106, 0.8);
          }
          100% { 
            background-color: #3a3a3a;
          }
        }
      `}</style>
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
          backgroundColor: getRegisterTypeColor(registerType),
          borderRadius: '2px'
        }}></span>
        📊 {configName} - {getRegisterTypeDisplay(registerType)}
      </h4>
      
      {/* Memory View Container - ABSOLUTELY CONSTRAINED */}
      <div style={{ 
        border: '1px solid #555555',
        borderRadius: '8px',
        backgroundColor: '#2d2d2d',
        position: 'relative',
        width: '100%'
      }}>
        {/* Header - FIXED */}
        <div style={{
          backgroundColor: '#3a3a3a',
          padding: '12px 16px',
          borderBottom: '2px solid #555555',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ 
            color: '#ffffff', 
            fontSize: '14px', 
            fontWeight: '600' 
          }}>
            Memory View - Addresses {startAddress} to {endAddress}
          </span>
          <span style={{ 
            color: '#b3b3b3', 
            fontSize: '13px' 
          }}>
            Last Update: {new Date(lastUpdate).toLocaleTimeString()}
          </span>
        </div>
        
        {/* SCROLL CONTAINER - VIEWPORT CONSTRAINED */}
        <div style={{ 
          height: '120px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            overflowX: 'auto',
            overflowY: 'hidden',
            padding: '16px',
            boxSizing: 'border-box'
          }}
          className="memory-scroll-container"
          >
            <table style={{ 
              borderCollapse: 'separate',
              borderSpacing: '2px',
              display: 'table'
            }}>
              {/* Address Headers Row */}
              <tbody>
                <tr>
                  <td style={{ 
                    padding: '4px 8px',
                    textAlign: 'center',
                    fontSize: '12px',
                    color: '#b3b3b3',
                    fontWeight: '600',
                    backgroundColor: '#1e1e1e',
                    borderRadius: '4px',
                    fontFamily: 'Monaco, Consolas, monospace',
                    width: '60px',
                    whiteSpace: 'nowrap'
                  }}>
                    ADDR
                  </td>
                  {sortedData.map(item => (
                    <td key={`addr_${item.address}`} style={{ 
                      padding: '4px 8px',
                      textAlign: 'center',
                      fontSize: '12px',
                      color: '#ffffff',
                      backgroundColor: getRegisterTypeColor(registerType),
                      borderRadius: '4px',
                      fontFamily: 'Monaco, Consolas, monospace',
                      fontWeight: '600',
                      width: '80px',
                      whiteSpace: 'nowrap'
                    }}>
                      {item.address}
                    </td>
                  ))}
                </tr>
                
                {/* Values Row */}
                <tr>
                  <td style={{ 
                    padding: '8px',
                    textAlign: 'center',
                    fontSize: '12px',
                    color: '#b3b3b3',
                    fontWeight: '600',
                    backgroundColor: '#1e1e1e',
                    borderRadius: '4px',
                    fontFamily: 'Monaco, Consolas, monospace',
                    width: '60px',
                    whiteSpace: 'nowrap'
                  }}>
                    VAL
                  </td>
                  {sortedData.map(item => {
                    const isSuccess = isRecentSuccess(item);
                    return (
                      <td key={`val_${item.address}`} 
                        style={{ 
                          padding: '8px',
                          textAlign: 'center',
                          fontSize: '14px',
                          color: '#ffffff',
                          backgroundColor: '#3a3a3a',
                          borderRadius: '4px',
                          fontFamily: 'Monaco, Consolas, monospace',
                          fontWeight: '600',
                          border: `2px solid ${getRegisterTypeColor(registerType)}`,
                          transition: 'all 0.2s ease',
                          width: '80px',
                          minWidth: '80px',
                          maxWidth: '80px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          animation: isSuccess ? 'successBlink 0.4s ease-out' : 'none'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSuccess) {
                            e.currentTarget.style.backgroundColor = getRegisterTypeColor(registerType);
                            e.currentTarget.style.color = '#000000';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSuccess) {
                            e.currentTarget.style.backgroundColor = '#3a3a3a';
                            e.currentTarget.style.color = '#ffffff';
                          }
                        }}
                        title={formatValue(item.value)}
                      >
                        {formatValue(item.value)}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}