import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useUser } from '../context/UserContext';
import { APP_CONFIG } from '../config/env';

const ERROR_SCENARIOS = {
  network: {
    label: 'NETWORK TIMEOUT',
    title: 'Koneksi Tidak Tersedia',
    message: 'Koneksi bermasalah. Periksa jaringan lalu coba lagi.',
    recovery: 'Tombol Coba Lagi (Retry) tersedia tanpa menghapus konteks layar.',
  },
  api: {
    label: 'API FAILURE (500)',
    title: 'Server Gagal Memproses',
    message: 'Layanan sedang bermasalah. Silakan coba kembali.',
    recovery: 'Detail internal/stack trace disembunyikan demi keamanan.',
  },
  invalid: {
    label: 'INVALID RESPONSE',
    title: 'Format Data Tidak Sesuai',
    message: 'Data belum dapat ditampilkan. Coba muat ulang.',
    recovery: 'Fallback UI ditampilkan agar aplikasi tidak crash.',
  },
  state: {
    label: 'UNEXPECTED STATE',
    title: 'Kondisi Di Luar Alur Normal',
    message: 'Terjadi kendala. Silakan kembali atau coba lagi.',
    recovery: 'UI dikembalikan ke state valid secara defensif.',
  },
};

export default function ReleaseReadinessScreen({ onBack }) {
  const { themeMode } = useUser();
  const isDark = themeMode === 'dark';

  const [selectedError, setSelectedError] = useState('network');
  const [simulatedErrorActive, setSimulatedErrorActive] = useState(false);

  const activeScenario = ERROR_SCENARIOS[selectedError];

  const handleTriggerError = () => {
    setSimulatedErrorActive(true);
    Alert.alert(
      `⚠️ ${activeScenario.label}`,
      `${activeScenario.message}\n\nRecovery: ${activeScenario.recovery}`,
      [
        {
          text: 'Coba Lagi (Recover)',
          onPress: () => setSimulatedErrorActive(false),
        },
      ]
    );
  };

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>⬅ Katalog</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDark && styles.textLight]}>
          Release Candidate
        </Text>
        <View style={styles.envPill}>
          <Text style={styles.envPillText}>
            {APP_CONFIG.environment.toUpperCase()}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* App Identity & Release Metadata */}
        <View style={styles.identityCard}>
          <View style={styles.appIcon}>
            <Text style={styles.appIconText}>K</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.appName}>{APP_CONFIG.appName}</Text>
            <Text style={styles.appMeta}>{APP_CONFIG.appId}</Text>
            <Text style={styles.appMeta}>
              Version {APP_CONFIG.version} · Build {APP_CONFIG.buildNumber}
            </Text>
          </View>
          <View style={styles.readyBadge}>
            <Text style={styles.readyBadgeText}>RC READY</Text>
          </View>
        </View>

        {/* Konfigurasi Environment & Security Audit */}
        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={[styles.cardTitle, isDark && styles.textLight]}>
            🔐 Environment & Security Audit
          </Text>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isDark && styles.textMutedDark]}>API Base URL (HTTPS)</Text>
            <Text style={styles.infoValue} numberOfLines={1}>{APP_CONFIG.apiBaseUrl}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isDark && styles.textMutedDark]}>Debug Mode</Text>
            <Text style={[styles.infoValue, { color: APP_CONFIG.debugMode ? '#E65100' : '#15956B' }]}>
              {APP_CONFIG.debugMode ? 'ON (Dev)' : 'OFF (Safe)'}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isDark && styles.textMutedDark]}>Secret di Source Code</Text>
            <Text style={[styles.infoValue, { color: '#15956B' }]}>Tidak Ada (Aman)</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isDark && styles.textMutedDark]}>Logging Terkontrol</Text>
            <Text style={[styles.infoValue, { color: '#15956B' }]}>Aktif (safeLog)</Text>
          </View>
        </View>

        {/* Demo Error Handling & Recovery (Slide 04) */}
        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={[styles.cardTitle, isDark && styles.textLight]}>
            🛡️ Simulasi Error Handling & Recovery
          </Text>
          <Text style={[styles.cardSub, isDark && styles.textMutedDark]}>
            Pilih skenario kegagalan untuk membuktikan pesan UI yang aman dan jalur pemulihan (recovery):
          </Text>

          <View style={styles.tabGrid}>
            {Object.keys(ERROR_SCENARIOS).map((key) => (
              <TouchableOpacity
                key={key}
                style={[
                  styles.tabBtn,
                  selectedError === key && styles.tabBtnActive,
                ]}
                onPress={() => {
                  setSelectedError(key);
                  setSimulatedErrorActive(false);
                }}
              >
                <Text
                  style={[
                    styles.tabBtnText,
                    selectedError === key && styles.tabBtnTextActive,
                  ]}
                >
                  {key.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.scenarioBox}>
            <Text style={styles.scenarioLabel}>{activeScenario.label}</Text>
            <Text style={styles.scenarioTitle}>{activeScenario.title}</Text>
            <Text style={styles.scenarioMsg}>"{activeScenario.message}"</Text>
            <Text style={styles.scenarioRecovery}>✓ {activeScenario.recovery}</Text>
          </View>

          <TouchableOpacity
            style={[styles.triggerBtn, simulatedErrorActive && styles.triggerBtnRecover]}
            onPress={handleTriggerError}
          >
            <Text style={styles.triggerBtnText}>
              {simulatedErrorActive ? '🔄 Pulihkan State Aplikasi' : '⚠️ Simulasikan Error & Recovery'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Perintah EAS Build */}
        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={[styles.cardTitle, isDark && styles.textLight]}>
            📦 Expo EAS Build Artifacts
          </Text>
          <View style={styles.codeBox}>
            <Text style={styles.codeText}>
              # APK untuk instalasi & demo langsung{'\n'}
              npx eas-cli build -p android --profile preview{'\n\n'}
              # AAB untuk distribusi Google Play{'\n'}
              npx eas-cli build -p android --profile production
            </Text>
          </View>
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
  envPill: { backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  envPillText: { color: '#15956B', fontWeight: 'bold', fontSize: 10 },

  identityCard: {
    backgroundColor: '#142653',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  appIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#92CAFF',
  },
  appIconText: { color: '#FFE45A', fontSize: 26, fontWeight: 'bold' },
  appName: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  appMeta: { color: '#C5D8F5', fontSize: 11, marginTop: 2 },
  readyBadge: { backgroundColor: '#F3C928', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  readyBadgeText: { color: '#14234D', fontWeight: 'bold', fontSize: 10 },

  card: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  cardDark: { backgroundColor: '#1E293B', borderColor: '#334155' },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#212529', marginBottom: 8 },
  cardSub: { fontSize: 12, color: '#6C757D', lineHeight: 18, marginBottom: 10 },
  textLight: { color: '#F8FAFC' },
  textMutedDark: { color: '#94A3B8' },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F3F5',
  },
  infoLabel: { fontSize: 12, color: '#6C757D' },
  infoValue: { fontSize: 12, fontWeight: 'bold', color: '#212529', maxWidth: '58%' },

  tabGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  tabBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F1F3F5',
    borderWidth: 1,
    borderColor: '#DEE2E6',
  },
  tabBtnActive: { backgroundColor: '#E3F2FD', borderColor: '#007AFF' },
  tabBtnText: { fontSize: 11, fontWeight: 'bold', color: '#495057' },
  tabBtnTextActive: { color: '#007AFF' },

  scenarioBox: {
    backgroundColor: '#142653',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  scenarioLabel: { color: '#A5C8FF', fontSize: 10, fontWeight: 'bold', marginBottom: 4 },
  scenarioTitle: { color: '#FFF', fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
  scenarioMsg: { color: '#E2ECFF', fontSize: 12, fontStyle: 'italic', marginBottom: 6 },
  scenarioRecovery: { color: '#7EE1B2', fontSize: 11, fontWeight: '600' },

  triggerBtn: { backgroundColor: '#C84D4D', padding: 12, borderRadius: 10, alignItems: 'center' },
  triggerBtnRecover: { backgroundColor: '#15956B' },
  triggerBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },

  codeBox: { backgroundColor: '#101D3A', borderRadius: 10, padding: 12 },
  codeText: { color: '#DCE8FB', fontSize: 11, fontFamily: 'monospace', lineHeight: 18 },
});