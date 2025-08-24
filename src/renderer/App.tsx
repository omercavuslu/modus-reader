import React from 'react';
import { ConnectionPanel } from './components/ConnectionPanel/ConnectionPanel';
import { Dashboard } from './components/Dashboard/Dashboard';
import { useModbus } from './hooks/useModbus';

function App() {
  const { activeConnectionId, isConnected } = useModbus();
  const hasActiveConnection = activeConnectionId && isConnected(activeConnectionId);

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={{ width: '300px', borderRight: '1px solid #ccc', padding: '16px' }}>
        <ConnectionPanel />
      </div>
      <div style={{ flex: 1, padding: '16px' }}>
        {hasActiveConnection ? (
          <Dashboard connectionId={activeConnectionId} />
        ) : (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: '100%',
            color: '#666'
          }}>
            <h2>Select and connect to a Modbus device to start monitoring</h2>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;