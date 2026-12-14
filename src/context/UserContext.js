import React, { createContext, useState, useEffect, useContext } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@kostfinder_global_user_state';

const UserContext = createContext();

export function UserProvider({ children }) {
  // Task 01: Global State (dibaca lintas layar: Home, Profile, Settings)
  const [userName, setUserName] = useState('Mahasiswa');
  const [campusTarget, setCampusTarget] = useState('Kampus 3 UMM Malang');
  const [themeMode, setThemeMode] = useState('light'); // 'light' | 'dark'
  const [isHydrated, setIsHydrated] = useState(false);

  // Task 03: App Lifecycle State (active | inactive | background)
  const [currentAppState, setCurrentAppState] = useState(AppState.currentState);
  const [lifecycleLogs, setLifecycleLogs] = useState([
    {
      id: 'init',
      state: AppState.currentState,
      time: new Date().toLocaleTimeString('id-ID'),
      note: 'Aplikasi dimulai (Hydration)',
    },
  ]);

  // Task 02A: Hydration — Memulihkan data persisten dari AsyncStorage saat aplikasi dibuka
  useEffect(() => {
    const hydrateState = async () => {
      try {
        const savedJson = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedJson) {
          const parsed = JSON.parse(savedJson);
          if (parsed.userName) setUserName(parsed.userName);
          if (parsed.campusTarget) setCampusTarget(parsed.campusTarget);
          if (parsed.themeMode) setThemeMode(parsed.themeMode);
        }
      } catch (error) {
        console.log('Gagal memulihkan state dari AsyncStorage:', error);
      } finally {
        setIsHydrated(true);
      }
    };

    hydrateState();
  }, []);

  // Task 02B: Fungsi Simpan Persisten ke AsyncStorage
  const saveUserProfile = async (newName, newCampus, newTheme) => {
    const updatedName = newName.trim() || 'Mahasiswa';
    const updatedCampus = newCampus.trim() || 'Kampus 3 UMM Malang';
    const updatedTheme = newTheme || themeMode;

    // 1. Perbarui Global State (langsung sinkron ke seluruh layar)
    setUserName(updatedName);
    setCampusTarget(updatedCampus);
    setThemeMode(updatedTheme);

    // 2. Simpan ke AsyncStorage agar bertahan setelah restart
    try {
      const payload = JSON.stringify({
        userName: updatedName,
        campusTarget: updatedCampus,
        themeMode: updatedTheme,
      });
      await AsyncStorage.setItem(STORAGE_KEY, payload);
    } catch (error) {
      console.log('Gagal menyimpan ke AsyncStorage:', error);
    }
  };

  // Reset penyimpanan persisten
  const clearPersistedProfile = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setUserName('Mahasiswa');
      setCampusTarget('Kampus 3 UMM Malang');
      setThemeMode('light');
    } catch (error) {
      console.log('Gagal menghapus AsyncStorage:', error);
    }
  };

  // Task 03: AppState Lifecycle Listener + Cleanup
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextState) => {
      setCurrentAppState(nextState);

      let note = 'Aplikasi kembali aktif di layar (Foreground)';
      if (nextState === 'background') {
        note = 'Pindah ke Background — State diamankan otomatis';
        // Auto-save state terakhir saat pindah ke background
        try {
          await AsyncStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ userName, campusTarget, themeMode })
          );
        } catch (e) {}
      } else if (nextState === 'inactive') {
        note = 'Interupsi sistem sementara (Inactive)';
      }

      setLifecycleLogs((prev) => [
        {
          id: `${Date.now()}-${Math.random()}`,
          state: nextState,
          time: new Date().toLocaleTimeString('id-ID'),
          note,
        },
        ...prev.slice(0, 9), // Simpan 10 log terbaru
      ]);
    });

    // Cleanup wajib agar tidak terjadi listener ganda saat unmount
    return () => {
      subscription.remove();
    };
  }, [userName, campusTarget, themeMode]);

  return (
    <UserContext.Provider
      value={{
        userName,
        campusTarget,
        themeMode,
        isHydrated,
        currentAppState,
        lifecycleLogs,
        saveUserProfile,
        clearPersistedProfile,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);