import { useEffect } from 'react';
import { useModbusStore } from '../store/modbusStore';
import type { ConnectionProfile } from '@shared/types';

export function useConfig() {
  const { 
    profiles, 
    setProfiles, 
    addProfile, 
    updateProfile, 
    removeProfile 
  } = useModbusStore();

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    console.log('Loading profiles...');
    console.log('window.electronAPI:', window.electronAPI);
    console.log('Is Electron?', typeof window !== 'undefined' && window.electronAPI);
    
    if (!window.electronAPI) {
      console.error('electronAPI is not available - running in browser mode');
      // Browser mode için mock data
      setProfiles([]);
      return;
    }
    
    const result = await window.electronAPI.configLoadProfiles();
    console.log('Load profiles result:', result);
    if (result.success) {
      setProfiles(result.data);
    }
  };

  const saveProfile = async (profile: ConnectionProfile) => {
    console.log('Saving profile:', profile);
    if (!window.electronAPI) {
      console.error('electronAPI is not available for save - using browser mode');
      // Browser mode için local storage kullan
      const existingProfile = profiles.find(p => p.id === profile.id);
      if (existingProfile) {
        console.log('Updating existing profile in browser mode');
        updateProfile(profile);
      } else {
        console.log('Adding new profile in browser mode');
        addProfile(profile);
      }
      return { success: true };
    }
    
    const result = await window.electronAPI.configSaveProfile(profile);
    console.log('Save profile result:', result);
    if (result.success) {
      const existingProfile = profiles.find(p => p.id === profile.id);
      if (existingProfile) {
        console.log('Updating existing profile');
        updateProfile(profile);
      } else {
        console.log('Adding new profile');
        addProfile(profile);
      }
    }
    return result;
  };

  const deleteProfile = async (profileId: string) => {
    const result = await window.electronAPI.configDeleteProfile(profileId);
    if (result.success) {
      removeProfile(profileId);
    }
    return result;
  };

  return {
    profiles,
    loadProfiles,
    saveProfile,
    deleteProfile
  };
}