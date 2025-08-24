import React, { useState, useEffect } from 'react';
import { useConfig } from '../../hooks/useConfig';
import type { ConnectionProfile } from '@shared/types';

interface ConnectionFormProps {
  profile: ConnectionProfile | null;
  onClose: () => void;
}

export function ConnectionForm({ profile, onClose }: ConnectionFormProps) {
  const { saveProfile } = useConfig();
  const [formData, setFormData] = useState<ConnectionProfile>({
    id: '',
    name: '',
    type: 'TCP',
    tcp: {
      host: 'localhost',
      port: 502,
      unitId: 1
    },
    rtu: {
      port: '',
      baudRate: 9600,
      dataBits: 8,
      stopBits: 1,
      parity: 'none',
      unitId: 1
    }
  });

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    } else {
      setFormData({
        id: `conn_${Date.now()}`,
        name: '',
        type: 'TCP',
        tcp: {
          host: 'localhost',
          port: 502,
          unitId: 1
        },
        rtu: {
          port: '',
          baudRate: 9600,
          dataBits: 8,
          stopBits: 1,
          parity: 'none',
          unitId: 1
        }
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted with data:', formData);
    
    if (!formData.name.trim()) {
      console.log('Name is empty, returning');
      return;
    }

    try {
      console.log('Calling saveProfile...');
      const result = await saveProfile(formData);
      console.log('Save result:', result);
      onClose();
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  };

  const handleTypeChange = (type: 'TCP' | 'RTU' | 'ASCII') => {
    setFormData({ ...formData, type });
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        backgroundColor: '#2d2d2d',
        color: '#ffffff',
        padding: '32px',
        borderRadius: '16px',
        width: '480px',
        maxHeight: '85vh',
        overflow: 'auto',
        border: '1px solid #555555',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ color: '#ffffff', fontSize: '20px', margin: 0 }}>
            {profile ? '⚙️ Edit Connection' : '🆕 New Connection'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '6px',
              backgroundColor: 'transparent',
              border: '1px solid #555555',
              borderRadius: '4px',
              color: '#b3b3b3',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ color: '#b3b3b3', display: 'block', marginBottom: '8px', fontSize: '14px' }}>Connection Name:</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. My Modbus Device"
              style={{ 
                width: '100%', 
                padding: '12px', 
                color: '#ffffff', 
                backgroundColor: '#3a3a3a', 
                border: '1px solid #555555',
                borderRadius: '6px',
                fontSize: '14px'
              }}
              required
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ color: '#b3b3b3', display: 'block', marginBottom: '12px', fontSize: '14px' }}>Protocol Type:</label>
            <div style={{ display: 'flex', gap: '12px' }}>
              {(['TCP', 'RTU', 'ASCII'] as const).map((type) => (
                <label key={type} style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  padding: '10px 16px',
                  backgroundColor: formData.type === type ? '#0d7377' : '#3a3a3a',
                  border: `1px solid ${formData.type === type ? '#0d7377' : '#555555'}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: formData.type === type ? '#ffffff' : '#b3b3b3'
                }}>
                  <input
                    type="radio"
                    value={type}
                    checked={formData.type === type}
                    onChange={() => handleTypeChange(type)}
                    style={{ display: 'none' }}
                  />
                  {type === 'TCP' && '🌐'} {type === 'RTU' && '🔌'} {type === 'ASCII' && '📝'} {type}
                </label>
              ))}
            </div>
          </div>

          {formData.type === 'TCP' && (
            <div style={{ 
              backgroundColor: '#3a3a3a', 
              padding: '20px', 
              borderRadius: '8px', 
              border: '1px solid #555555',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <span style={{ fontSize: '20px' }}>🌐</span>
                <h4 style={{ color: '#ffffff', margin: 0 }}>TCP Configuration</h4>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ color: '#b3b3b3', display: 'block', marginBottom: '8px', fontSize: '14px' }}>Host / IP Address:</label>
                  <input
                    type="text"
                    value={formData.tcp?.host || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      tcp: { ...formData.tcp!, host: e.target.value }
                    })}
                    placeholder="localhost or 192.168.1.100"
                    style={{ 
                      width: '100%', 
                      padding: '12px', 
                      color: '#ffffff', 
                      backgroundColor: '#2d2d2d', 
                      border: '1px solid #555555',
                      borderRadius: '6px',
                      fontSize: '14px',
                      fontFamily: 'Monaco, Consolas, monospace'
                    }}
                  />
                </div>
                <div>
                  <label style={{ color: '#b3b3b3', display: 'block', marginBottom: '8px', fontSize: '14px' }}>Port:</label>
                  <input
                    type="number"
                    value={formData.tcp?.port || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      tcp: { ...formData.tcp!, port: parseInt(e.target.value) }
                    })}
                    placeholder="502"
                    style={{ 
                      width: '100%', 
                      padding: '12px', 
                      color: '#ffffff', 
                      backgroundColor: '#2d2d2d', 
                      border: '1px solid #555555',
                      borderRadius: '6px',
                      fontSize: '14px',
                      fontFamily: 'Monaco, Consolas, monospace'
                    }}
                  />
                </div>
              </div>
              
              <div>
                <label style={{ color: '#b3b3b3', display: 'block', marginBottom: '8px', fontSize: '14px' }}>Unit ID:</label>
                <input
                  type="number"
                  value={formData.tcp?.unitId || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    tcp: { ...formData.tcp!, unitId: parseInt(e.target.value) }
                  })}
                  placeholder="1"
                  style={{ 
                    width: '100px', 
                    padding: '12px', 
                    color: '#ffffff', 
                    backgroundColor: '#2d2d2d', 
                    border: '1px solid #555555',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontFamily: 'Monaco, Consolas, monospace'
                  }}
                />
              </div>
            </div>
          )}

          {formData.type === 'RTU' && (
            <div style={{ 
              backgroundColor: '#3a3a3a', 
              padding: '20px', 
              borderRadius: '8px', 
              border: '1px solid #555555',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <span style={{ fontSize: '20px' }}>🔌</span>
                <h4 style={{ color: '#ffffff', margin: 0 }}>RTU Configuration</h4>
              </div>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: '#b3b3b3', display: 'block', marginBottom: '8px', fontSize: '14px' }}>Serial Port:</label>
                <input
                  type="text"
                  value={formData.rtu?.port || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    rtu: { ...formData.rtu!, port: e.target.value }
                  })}
                  placeholder="/dev/ttyUSB0 or COM1"
                  style={{ 
                    width: '100%', 
                    padding: '12px', 
                    color: '#ffffff', 
                    backgroundColor: '#2d2d2d', 
                    border: '1px solid #555555',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontFamily: 'Monaco, Consolas, monospace'
                  }}
                />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ color: '#b3b3b3', display: 'block', marginBottom: '8px', fontSize: '14px' }}>Baud Rate:</label>
                  <select
                    value={formData.rtu?.baudRate || 9600}
                    onChange={(e) => setFormData({
                      ...formData,
                      rtu: { ...formData.rtu!, baudRate: parseInt(e.target.value) }
                    })}
                    style={{ 
                      width: '100%', 
                      padding: '12px', 
                      color: '#ffffff', 
                      backgroundColor: '#2d2d2d', 
                      border: '1px solid #555555',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  >
                    <option value={9600} style={{ backgroundColor: '#2d2d2d', color: '#ffffff' }}>9600</option>
                    <option value={19200} style={{ backgroundColor: '#2d2d2d', color: '#ffffff' }}>19200</option>
                    <option value={38400} style={{ backgroundColor: '#2d2d2d', color: '#ffffff' }}>38400</option>
                    <option value={57600} style={{ backgroundColor: '#2d2d2d', color: '#ffffff' }}>57600</option>
                    <option value={115200} style={{ backgroundColor: '#2d2d2d', color: '#ffffff' }}>115200</option>
                  </select>
                </div>
                <div>
                  <label style={{ color: '#b3b3b3', display: 'block', marginBottom: '8px', fontSize: '14px' }}>Unit ID:</label>
                  <input
                    type="number"
                    value={formData.rtu?.unitId || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      rtu: { ...formData.rtu!, unitId: parseInt(e.target.value) }
                    })}
                    placeholder="1"
                    style={{ 
                      width: '100%', 
                      padding: '12px', 
                      color: '#ffffff', 
                      backgroundColor: '#2d2d2d', 
                      border: '1px solid #555555',
                      borderRadius: '6px',
                      fontSize: '14px',
                      fontFamily: 'Monaco, Consolas, monospace'
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #555555' }}>
            <button 
              type="button" 
              onClick={onClose}
              style={{ 
                padding: '12px 24px', 
                border: '1px solid #555555', 
                backgroundColor: 'transparent', 
                color: '#b3b3b3',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#3a3a3a';
                e.target.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#b3b3b3';
              }}
            >
              ❌ Cancel
            </button>
            <button 
              type="submit"
              style={{ 
                padding: '12px 24px', 
                border: 'none', 
                backgroundColor: '#0d7377', 
                color: '#ffffff',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#0a5d61'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#0d7377'}
            >
              ✅ {profile ? 'Update' : 'Create'} Connection
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}