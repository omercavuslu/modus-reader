import Store from 'electron-store';
import type { ConnectionProfile } from '../../shared/types.js';

interface ConfigData {
  profiles: ConnectionProfile[];
}

export class ConfigManager {
  private store: Store<ConfigData>;

  constructor() {
    this.store = new Store<ConfigData>({
      defaults: {
        profiles: []
      }
    });
  }

  saveProfile(profile: ConnectionProfile): void {
    console.log('ConfigManager: Saving profile to store:', profile);
    const profiles = this.store.get('profiles', []);
    console.log('ConfigManager: Current profiles in store:', profiles);
    
    const existingIndex = profiles.findIndex(p => p.id === profile.id);
    
    if (existingIndex >= 0) {
      profiles[existingIndex] = profile;
      console.log('ConfigManager: Updated existing profile at index:', existingIndex);
    } else {
      profiles.push(profile);
      console.log('ConfigManager: Added new profile, total count:', profiles.length);
    }
    
    this.store.set('profiles', profiles);
    console.log('ConfigManager: Profiles saved to store successfully');
    
    // Verify save
    const savedProfiles = this.store.get('profiles', []);
    console.log('ConfigManager: Verification - profiles in store after save:', savedProfiles);
  }

  loadProfiles(): ConnectionProfile[] {
    const profiles = this.store.get('profiles', []);
    console.log('ConfigManager: Loading profiles from store:', profiles);
    return profiles;
  }

  deleteProfile(profileId: string): void {
    const profiles = this.store.get('profiles', []);
    const filteredProfiles = profiles.filter(p => p.id !== profileId);
    this.store.set('profiles', filteredProfiles);
  }

  getProfile(profileId: string): ConnectionProfile | undefined {
    const profiles = this.store.get('profiles', []);
    return profiles.find(p => p.id === profileId);
  }
}