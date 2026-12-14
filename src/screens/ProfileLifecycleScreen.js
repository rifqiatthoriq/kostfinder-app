import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useUser } from '../context/UserContext';

export default function ProfileLifecycleScreen({ onBack }) {
  const {
    userName,
    campusTarget,
    themeMode,
    currentAppState,
    lifecycleLogs,
    saveUserProfile,
    clearPersistedProfile,
  } = useUser();

  const [nameInput, setNameInput] = useState(userName);
  const [campusInput, setCampusInput] = useState(campusTarget);
  const [selectedTheme, setSelectedTheme] = useState(themeMode);

  const isDark = themeMode === 'dark';

  const handleSave = async () => {
    await saveUserProfile(nameInput, campusInput, selectedTheme);
    Alert.alert(
      '✅ Global & Persistent State Disimpan',
      'Nama profil dan tema telah diperbarui di seluruh halaman serta disimpan ke AsyncStorage. Coba kembali ke Katalog atau tutup aplikasi lalu buka lagi!'
    );
  };

  const handleReset = async () => {
    await clearPersistedProfile();
    setNameInput('Mahasiswa');
    setCampusInput('Kampus 3 UMM Malang');
    setSelectedTheme('light');
    Alert.alert('🗑️ Storage Dihapus', 'Data persisten telah di-reset ke nilai awal.');
  };

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>⬅ Katalog</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDark && styles.textLight]}>
          Profil & Lifecycle
        </Text>
        <View style={styles.statePill}>
          <Text style={styles.statePillText}>● {currentAppState.toUpperCase()}</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Task 01 & 02: Form Global State + AsyncStorage Persistence */}
        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={[styles.cardTitle, isDark && styles.textLight]}>
            👤 Global Profile & Persistence (AsyncStorage)
          </Text>
          <Text style={[styles.cardSub, isDark && styles.textMutedDark]}>
            Perubahan di sini langsung menyinkronkan sapaan di halaman Home dan tetap bertahan walau aplikasi di-restart.
          </Text>

          <Text style={[styles.label, isDark && styles.textLight]}>Nama Mahasiswa</Text>
          <TextInput
            style={[styles.input, isDark && styles.inputDark]}
            value={nameInput}
            onChangeText={setNameInput}
            placeholder="Masukkan nama Anda..."
            placeholderTextColor="#868E96"
          />

          <Text style={[styles.label, isDark && styles.textLight]}>Area Kampus Tujuan</Text>
          <TextInput
            style={[styles.input, isDark && styles.inputDark]}
            value={campusInput}
            onChangeText={setCampusInput}
            placeholder="Contoh: Kampus 3 UMM Malang"
            placeholderTextColor="#868E96"
          />

          <Text style={[styles.label, isDark && styles.textLight]}>Preferensi Tema Aplikasi</Text>
          <View style={styles.themeRow}>
            <TouchableOpacity
              style={[
                styles.themeBtn,
                selectedTheme === 'light' && styles.themeBtnActive,
              ]}
              onPress={() => setSelectedTheme('light')}
            >
              <Text
                style={[
                  styles.themeBtnText,
                  selectedTheme === 'light' && styles.themeBtnTextActive,
                ]}
              >
                ☀️ Terang (Light)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.themeBtn,
                selectedTheme === 'dark' && styles.themeBtnActive,
              ]}
              onPress={() => setSelectedTheme('dark')}
            >
              <Text
                style={[
                  styles.themeBtnText,
                  selectedTheme === 'dark' && styles.themeBtnTextActive,
                ]}
              >
                🌙 Gelap (Dark)
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>💾 Simpan & Terapkan Global State</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetBtnText}>Hapus Simpanan (Reset Storage)</Text>
          </TouchableOpacity>
        </View>

        {/* Task 03: Monitor AppState Lifecycle */}
        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={[styles.cardTitle, isDark && styles.textLight]}>
            🔄 Monitor App Lifecycle (AppState)
          </Text>
          <Text style={[styles.cardSub, isDark && styles.textMutedDark]}>
            Coba tekan tombol Home / pindah ke WhatsApp lalu kembali ke KostFinder. Listener AppState akan mencatat transisi status di bawah:
          </Text>

          {lifecycleLogs.map((item) => (
            <View
              key={item.id}
              style={[styles.logItem, isDark && styles.logItemDark]}
            >
              <View style={styles.logTop}>
                <Text
                  style={[
                    styles.logBadge,
                    item.state === 'active'
                      ? styles.badgeActive
                      : item.state === 'background'
                      ? styles.badgeBg
                      : styles.badgeInactive,
                  ]}
                >
                  {item.state.toUpperCase()}
                </Text>
                <Text style={styles.logTime}>{item.time}</Text>
              </View>
              <Text style={[styles.logNote, isDark && styles.textLight]}>
                {item.note}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F8', paddingHorizontal: 16, paddingTop: 50 },
  containerDark: { backgroundColor: '#121826' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  backBtn: { backgroundColor: '#E9ECEF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  backBtnText: { fontWeight: 'bold', color: '#495057', fontSize: 12 },
  headerTitle: { fontSize: 17, fontWeight: 'bold', color: '#212529' },
  statePill: { backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8 },
  statePillText: { color: '#28A745', fontWeight: 'bold', fontSize: 11 },

  card: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  cardDark: { backgroundColor: '#1E293B', borderColor: '#334155' },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#212529', marginBottom: 6 },
  cardSub: { fontSize: 12, color: '#6C757D', lineHeight: 18, marginBottom: 14 },
  textLight: { color: '#F8FAFC' },
  textMutedDark: { color: '#94A3B8' },

  label: { fontSize: 12, fontWeight: 'bold', color: '#495057', marginBottom: 6 },
  input: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#212529',
    marginBottom: 12,
  },
  inputDark: { backgroundColor: '#0F172A', borderColor: '#334155', color: '#F8FAFC' },

  themeRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  themeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#DEE2E6',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  themeBtnActive: { borderColor: '#007AFF', backgroundColor: '#E3F2FD' },
  themeBtnText: { fontSize: 13, fontWeight: '600', color: '#495057' },
  themeBtnTextActive: { color: '#007AFF', fontWeight: 'bold' },

  saveBtn: { backgroundColor: '#007AFF', padding: 14, borderRadius: 10, alignItems: 'center', marginBottom: 8 },
  saveBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  resetBtn: { backgroundColor: '#FFE5E5', padding: 11, borderRadius: 10, alignItems: 'center' },
  resetBtnText: { color: '#D9534F', fontWeight: 'bold', fontSize: 12 },

  logItem: {
    backgroundColor: '#F8F9FA',
    padding: 10,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  logItemDark: { backgroundColor: '#0F172A', borderColor: '#334155' },
  logTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  logBadge: { fontSize: 10, fontWeight: 'bold', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
  badgeActive: { backgroundColor: '#E8F5E9', color: '#28A745' },
  badgeBg: { backgroundColor: '#FFF3E0', color: '#E65100' },
  badgeInactive: { backgroundColor: '#E3F2FD', color: '#007AFF' },
  logTime: { fontSize: 11, color: '#868E96' },
  logNote: { fontSize: 12, color: '#343A40' },
});