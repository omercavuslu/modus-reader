import React, { useState } from 'react';
import { useModbus } from '../../hooks/useModbus';

interface RegisterTableProps {
  connectionId: string;
}

interface RegisterRead {
  type: 'coil' | 'discrete' | 'input' | 'holding';
  address: number;
  count: number;
  values?: (number | boolean)[];
  error?: string;
  timestamp?: number;
}

export function RegisterTable({ connectionId }: RegisterTableProps) {
  const { readRegisters, writeRegister } = useModbus();
  const [reads, setReads] = useState<RegisterRead[]>([]);
  const [readForm, setReadForm] = useState({
    type: 'holding' as const,
    address: 0,
    count: 1
  });
  const [writeForm, setWriteForm] = useState({
    type: 'holding' as const,
    address: 0,
    value: 0
  });

  const handleRead = async () => {
    const result = await readRegisters(
      connectionId,
      readForm.type,
      readForm.address,
      readForm.count
    );

    const newRead: RegisterRead = {
      ...readForm,
      timestamp: Date.now(),
      values: result.success ? result.data : undefined,
      error: result.success ? undefined : result.error
    };

    setReads(prev => [newRead, ...prev.slice(0, 19)]); // Keep last 20 reads
  };

  const handleWrite = async () => {
    const result = await writeRegister(
      connectionId,
      writeForm.type,
      writeForm.address,
      writeForm.value
    );

    if (result.success) {
      alert('Write successful');
      // Trigger a read to see the updated value
      const readResult = await readRegisters(
        connectionId,
        writeForm.type,
        writeForm.address,
        1
      );
      
      if (readResult.success) {
        const newRead: RegisterRead = {
          type: writeForm.type,
          address: writeForm.address,
          count: 1,
          timestamp: Date.now(),
          values: readResult.data
        };
        setReads(prev => [newRead, ...prev.slice(0, 19)]);
      }
    } else {
      alert(`Write failed: ${result.error}`);
    }
  };

  return (
    <div style={{ backgroundColor: '#1e1e1e', color: '#ffffff', minHeight: '100vh', padding: '16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginBottom: '32px' }}>
        {/* Read Section */}
        <div style={{ padding: '24px', border: '1px solid #555555', borderRadius: '12px', backgroundColor: '#2d2d2d' }}>
          <h4 style={{ color: '#ffffff', marginBottom: '20px', fontSize: '18px' }}>Read Registers</h4>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#b3b3b3', fontSize: '14px' }}>Type:</label>
            <select
              value={readForm.type}
              onChange={(e) => setReadForm({ ...readForm, type: e.target.value as any })}
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                backgroundColor: '#3a3a3a',
                border: '1px solid #555555',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '14px'
              }}
            >
              <option value="coil" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>Coils (0x)</option>
              <option value="discrete" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>Discrete Inputs (1x)</option>
              <option value="input" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>Input Registers (3x)</option>
              <option value="holding" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>Holding Registers (4x)</option>
            </select>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#b3b3b3', fontSize: '14px' }}>Start Address:</label>
            <input
              type="number"
              value={readForm.address}
              onChange={(e) => setReadForm({ ...readForm, address: parseInt(e.target.value) || 0 })}
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                backgroundColor: '#3a3a3a',
                border: '1px solid #555555',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '14px'
              }}
            />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#b3b3b3', fontSize: '14px' }}>Count:</label>
            <input
              type="number"
              min="1"
              max="125"
              value={readForm.count}
              onChange={(e) => setReadForm({ ...readForm, count: parseInt(e.target.value) || 1 })}
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                backgroundColor: '#3a3a3a',
                border: '1px solid #555555',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '14px'
              }}
            />
          </div>
          <button 
            onClick={handleRead} 
            style={{ 
              width: '100%',
              padding: '12px',
              backgroundColor: '#0d7377',
              border: 'none',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#0a5d61'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#0d7377'}
          >
            📖 Read
          </button>
        </div>

        {/* Write Section */}
        <div style={{ padding: '24px', border: '1px solid #555555', borderRadius: '12px', backgroundColor: '#2d2d2d' }}>
          <h4 style={{ color: '#ffffff', marginBottom: '20px', fontSize: '18px' }}>Write Register</h4>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#b3b3b3', fontSize: '14px' }}>Type:</label>
            <select
              value={writeForm.type}
              onChange={(e) => setWriteForm({ ...writeForm, type: e.target.value as any })}
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                backgroundColor: '#3a3a3a',
                border: '1px solid #555555',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '14px'
              }}
            >
              <option value="coil" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>Coils (0x)</option>
              <option value="holding" style={{ backgroundColor: '#3a3a3a', color: '#ffffff' }}>Holding Registers (4x)</option>
            </select>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#b3b3b3', fontSize: '14px' }}>Address:</label>
            <input
              type="number"
              value={writeForm.address}
              onChange={(e) => setWriteForm({ ...writeForm, address: parseInt(e.target.value) || 0 })}
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                backgroundColor: '#3a3a3a',
                border: '1px solid #555555',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '14px'
              }}
            />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#b3b3b3', fontSize: '14px' }}>Value:</label>
            <input
              type="number"
              value={writeForm.value}
              onChange={(e) => setWriteForm({ ...writeForm, value: parseInt(e.target.value) || 0 })}
              style={{ 
                width: '100%', 
                padding: '10px 12px', 
                backgroundColor: '#3a3a3a',
                border: '1px solid #555555',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '14px'
              }}
            />
          </div>
          <button 
            onClick={handleWrite} 
            style={{ 
              width: '100%',
              padding: '12px',
              backgroundColor: '#ff9800',
              border: 'none',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#f57c00'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#ff9800'}
          >
            ✏️ Write
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div>
        <h4 style={{ color: '#ffffff', marginBottom: '16px', fontSize: '18px' }}>Recent Reads</h4>
        <div style={{ 
          overflowX: 'auto', 
          border: '1px solid #555555', 
          borderRadius: '12px',
          backgroundColor: '#2d2d2d'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ 
                backgroundColor: '#3a3a3a',
                borderBottom: '2px solid #555555'
              }}>
                <th style={{ 
                  border: 'none', 
                  padding: '16px', 
                  textAlign: 'left', 
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>Time</th>
                <th style={{ 
                  border: 'none', 
                  padding: '16px', 
                  textAlign: 'left', 
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>Type</th>
                <th style={{ 
                  border: 'none', 
                  padding: '16px', 
                  textAlign: 'left', 
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>Address</th>
                <th style={{ 
                  border: 'none', 
                  padding: '16px', 
                  textAlign: 'left', 
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>Count</th>
                <th style={{ 
                  border: 'none', 
                  padding: '16px', 
                  textAlign: 'left', 
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>Values</th>
                <th style={{ 
                  border: 'none', 
                  padding: '16px', 
                  textAlign: 'left', 
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {reads.map((read, index) => (
                <tr key={index} style={{
                  borderBottom: index < reads.length - 1 ? '1px solid #555555' : 'none',
                  transition: 'background-color 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#3a3a3a'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <td style={{ 
                    border: 'none', 
                    padding: '12px 16px', 
                    color: '#b3b3b3',
                    fontSize: '13px',
                    fontFamily: 'Monaco, Consolas, monospace'
                  }}>
                    {read.timestamp ? new Date(read.timestamp).toLocaleTimeString() : ''}
                  </td>
                  <td style={{ 
                    border: 'none', 
                    padding: '12px 16px', 
                    color: '#ffffff',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}>{read.type}</td>
                  <td style={{ 
                    border: 'none', 
                    padding: '12px 16px', 
                    color: '#0d7377',
                    fontSize: '14px',
                    fontFamily: 'Monaco, Consolas, monospace',
                    fontWeight: '600'
                  }}>{read.address}</td>
                  <td style={{ 
                    border: 'none', 
                    padding: '12px 16px', 
                    color: '#0d7377',
                    fontSize: '14px',
                    fontFamily: 'Monaco, Consolas, monospace',
                    fontWeight: '600'
                  }}>{read.count}</td>
                  <td style={{ 
                    border: 'none', 
                    padding: '12px 16px', 
                    color: '#ffffff',
                    fontSize: '13px',
                    fontFamily: 'Monaco, Consolas, monospace'
                  }}>
                    {read.values ? read.values.join(', ') : '-'}
                  </td>
                  <td style={{ 
                    border: 'none', 
                    padding: '12px 16px',
                    color: read.error ? '#f44336' : '#4caf50',
                    fontSize: '13px',
                    fontWeight: '500'
                  }}>
                    {read.error ? `❌ ${read.error}` : '✅ Success'}
                  </td>
                </tr>
              ))}
              {reads.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ 
                    border: 'none', 
                    padding: '40px', 
                    textAlign: 'center',
                    color: '#b3b3b3',
                    fontSize: '16px'
                  }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>📄</div>
                    <div>No reads performed yet</div>
                    <div style={{ fontSize: '14px', marginTop: '8px' }}>Use the forms above to read or write registers</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}