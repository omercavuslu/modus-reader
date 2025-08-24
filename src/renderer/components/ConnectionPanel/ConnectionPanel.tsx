import React, { useState } from 'react';
import { useModbus } from '../../hooks/useModbus';
import { useConfig } from '../../hooks/useConfig';
import { ConnectionForm } from './ConnectionForm';
import type { ConnectionProfile } from '@shared/types';

export function ConnectionPanel() {
  const { connections, activeConnectionId, connect, disconnect } = useModbus();
  const { profiles } = useConfig();
  const [showForm, setShowForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState<ConnectionProfile | null>(null);


  const handleConnect = async (profileId: string) => {
    console.log('handleConnect called with profileId:', profileId);
    const profile = profiles.find(p => p.id === profileId);
    console.log('Found profile:', profile);
    if (profile) {
      console.log('Calling connect...');
      const result = await connect(profile);
      console.log('Connect result:', result);
    }
  };

  const handleDisconnect = async (connectionId: string) => {
    await disconnect(connectionId);
  };

  const handleEdit = (profile: ConnectionProfile) => {
    setEditingProfile(profile);
    setShowForm(true);
  };

  const handleNewConnection = () => {
    setEditingProfile(null);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingProfile(null);
  };

  return (
    <div style={{ backgroundColor: '#1e1e1e', color: '#ffffff', minHeight: '100vh', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h3 style={{ color: '#ffffff', fontSize: '20px', margin: 0 }}>🔗 Connections</h3>
        <button 
          onClick={handleNewConnection}
          style={{
            padding: '8px 16px',
            backgroundColor: '#0d7377',
            border: 'none',
            borderRadius: '6px',
            color: '#ffffff',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#0a5d61'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#0d7377'}
        >
          ➕ New Connection
        </button>
      </div>

      {showForm && (
        <ConnectionForm
          profile={editingProfile}
          onClose={handleFormClose}
        />
      )}

      <div style={{ marginTop: '20px' }}>
        {profiles.map((profile) => {
          const connection = connections.find(c => c.id === profile.id);
          const isConnected = connection?.connected || false;
          const isActive = activeConnectionId === profile.id;

          return (
            <div 
              key={profile.id}
              style={{
                padding: '16px',
                margin: '12px 0',
                border: `1px solid ${isActive ? '#0d7377' : '#555555'}`,
                borderRadius: '8px',
                backgroundColor: isActive ? '#2d2d2d' : '#2d2d2d',
                borderLeft: `4px solid ${isConnected ? '#4caf50' : '#f44336'}`,
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#3a3a3a';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#2d2d2d';
                }
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 'bold', color: '#ffffff', fontSize: '16px', marginBottom: '4px' }}>
                    {profile.name}
                  </div>
                  <div style={{ fontSize: '14px', color: '#b3b3b3', marginBottom: '6px' }}>
                    📡 {profile.type} - {profile.tcp?.host || profile.rtu?.port}{profile.tcp?.port ? `:${profile.tcp.port}` : ''}
                  </div>
                  <div style={{ 
                    fontSize: '13px', 
                    color: isConnected ? '#4caf50' : '#f44336',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
                    {profile.tcp?.unitId && (
                      <span style={{ color: '#b3b3b3' }}>• Unit ID: {profile.tcp.unitId}</span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
                  <button 
                    onClick={() => handleEdit(profile)}
                    style={{ 
                      padding: '6px 12px', 
                      fontSize: '13px',
                      backgroundColor: '#757575',
                      border: 'none',
                      borderRadius: '4px',
                      color: '#ffffff',
                      cursor: 'pointer',
                      fontWeight: '500',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#616161'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#757575'}
                  >
                    ⚙️ Edit
                  </button>
                  {isConnected ? (
                    <button 
                      onClick={() => handleDisconnect(profile.id)}
                      style={{ 
                        padding: '6px 12px', 
                        fontSize: '13px', 
                        backgroundColor: '#f44336',
                        border: 'none',
                        borderRadius: '4px',
                        color: '#ffffff',
                        cursor: 'pointer',
                        fontWeight: '500',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#d32f2f'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#f44336'}
                    >
                      🔌 Disconnect
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleConnect(profile.id)}
                      style={{ 
                        padding: '6px 12px', 
                        fontSize: '13px', 
                        backgroundColor: '#4caf50',
                        border: 'none',
                        borderRadius: '4px',
                        color: '#ffffff',
                        cursor: 'pointer',
                        fontWeight: '500',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#4caf50'}
                    >
                      🚀 Connect
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        
        {profiles.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '60px 40px',
            color: '#b3b3b3',
            backgroundColor: '#2d2d2d',
            borderRadius: '12px',
            border: '1px solid #555555',
            margin: '20px 0'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>🔗</div>
            <h3 style={{ color: '#ffffff', marginBottom: '12px' }}>No Connections</h3>
            <p style={{ fontSize: '16px', marginBottom: '8px' }}>Get started by creating your first Modbus connection</p>
            <p style={{ fontSize: '14px' }}>Support for TCP, RTU, and ASCII protocols</p>
          </div>
        )}
      </div>
    </div>
  );
}