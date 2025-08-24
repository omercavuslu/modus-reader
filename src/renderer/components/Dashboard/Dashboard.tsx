import React, { useState } from 'react';
import { RegisterTable } from '../RegisterTable/RegisterTable';
import { MonitoringPanel } from './MonitoringPanel';

interface DashboardProps {
  connectionId: string;
}

export function Dashboard({ connectionId }: DashboardProps) {
  const [activeTab, setActiveTab] = useState('registers');

  return (
    <div style={{ backgroundColor: '#1e1e1e', color: '#ffffff', minHeight: '100vh' }}>
      <div style={{ borderBottom: '2px solid #555555', marginBottom: '24px', backgroundColor: '#2d2d2d', padding: '0 24px' }}>
        <div style={{ display: 'flex', gap: '0' }}>
          <button
            onClick={() => setActiveTab('registers')}
            style={{
              padding: '12px 24px',
              border: 'none',
              borderBottom: activeTab === 'registers' ? '3px solid #0d7377' : '3px solid transparent',
              backgroundColor: activeTab === 'registers' ? '#3a3a3a' : 'transparent',
              color: activeTab === 'registers' ? '#ffffff' : '#b3b3b3',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              if (activeTab !== 'registers') {
                e.target.style.backgroundColor = '#3a3a3a';
                e.target.style.color = '#ffffff';
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== 'registers') {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#b3b3b3';
              }
            }}
          >
            📊 Registers
          </button>
          <button
            onClick={() => setActiveTab('monitoring')}
            style={{
              padding: '12px 24px',
              border: 'none',
              borderBottom: activeTab === 'monitoring' ? '3px solid #0d7377' : '3px solid transparent',
              backgroundColor: activeTab === 'monitoring' ? '#3a3a3a' : 'transparent',
              color: activeTab === 'monitoring' ? '#ffffff' : '#b3b3b3',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              if (activeTab !== 'monitoring') {
                e.target.style.backgroundColor = '#3a3a3a';
                e.target.style.color = '#ffffff';
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== 'monitoring') {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#b3b3b3';
              }
            }}
          >
            🔍 Monitoring
          </button>
          <button
            onClick={() => setActiveTab('logger')}
            style={{
              padding: '12px 24px',
              border: 'none',
              borderBottom: activeTab === 'logger' ? '3px solid #0d7377' : '3px solid transparent',
              backgroundColor: activeTab === 'logger' ? '#3a3a3a' : 'transparent',
              color: activeTab === 'logger' ? '#ffffff' : '#b3b3b3',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              if (activeTab !== 'logger') {
                e.target.style.backgroundColor = '#3a3a3a';
                e.target.style.color = '#ffffff';
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== 'logger') {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#b3b3b3';
              }
            }}
          >
            📝 Data Logger
          </button>
        </div>
      </div>

      <div style={{ padding: '0 24px' }}>
        {activeTab === 'registers' && <RegisterTable connectionId={connectionId} />}
        {activeTab === 'monitoring' && <MonitoringPanel connectionId={connectionId} />}
        {activeTab === 'logger' && (
          <div style={{ 
            textAlign: 'center', 
            padding: '80px 40px', 
            color: '#b3b3b3',
            backgroundColor: '#2d2d2d',
            borderRadius: '12px',
            border: '1px solid #555555'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '24px' }}>📝</div>
            <h3 style={{ color: '#ffffff', marginBottom: '12px' }}>Data Logger</h3>
            <p style={{ fontSize: '16px' }}>Advanced data logging functionality coming soon...</p>
            <p style={{ fontSize: '14px', marginTop: '8px' }}>Export data to CSV, JSON, and more formats</p>
          </div>
        )}
      </div>
    </div>
  );
}