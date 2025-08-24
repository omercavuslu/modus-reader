import { create } from 'zustand';
import type { ConnectionProfile, ConnectionStatus } from '@shared/types';

interface ModbusStore {
  connections: Map<string, ConnectionStatus>;
  profiles: ConnectionProfile[];
  activeConnectionId: string | null;
  
  setConnectionStatus: (status: ConnectionStatus) => void;
  setProfiles: (profiles: ConnectionProfile[]) => void;
  addProfile: (profile: ConnectionProfile) => void;
  updateProfile: (profile: ConnectionProfile) => void;
  removeProfile: (profileId: string) => void;
  setActiveConnection: (connectionId: string | null) => void;
}

export const useModbusStore = create<ModbusStore>((set, get) => ({
  connections: new Map(),
  profiles: [],
  activeConnectionId: null,

  setConnectionStatus: (status: ConnectionStatus) => {
    console.log('Store: setConnectionStatus called with:', status);
    set((state) => {
      const newConnections = new Map(state.connections);
      newConnections.set(status.id, status);
      console.log('Store: Updated connections:', newConnections);
      return { connections: newConnections };
    });
  },

  setProfiles: (profiles: ConnectionProfile[]) => {
    console.log('Store: setProfiles called with:', profiles);
    set({ profiles });
  },

  addProfile: (profile: ConnectionProfile) => {
    console.log('Store: addProfile called with:', profile);
    set((state) => ({
      profiles: [...state.profiles, profile]
    }));
  },

  updateProfile: (profile: ConnectionProfile) => {
    console.log('Store: updateProfile called with:', profile);
    set((state) => ({
      profiles: state.profiles.map(p => p.id === profile.id ? profile : p)
    }));
  },

  removeProfile: (profileId: string) => {
    set((state) => ({
      profiles: state.profiles.filter(p => p.id !== profileId)
    }));
  },

  setActiveConnection: (connectionId: string | null) => {
    console.log('Store: setActiveConnection called with:', connectionId);
    set({ activeConnectionId: connectionId });
  }
}));