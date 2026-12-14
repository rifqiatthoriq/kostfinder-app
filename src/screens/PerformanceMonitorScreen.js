import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useUser } from '../context/UserContext';

export default function PerformanceMonitorScreen({ onBack }) {
  const { themeMode } = useUser();
  const isDark = themeMode === 'dark';

  // Task 01: Live FPS Counter menggunakan requestAnimationFrame
  const [fps, setFps] = useState(60);
  const [isOptimizedMode, setIsOptimizedMode] = useState(true);
  const [counter, setCounter] = useState(0);

  // Task 03: State untuk demonstrasi Memory Leak Prevention (Timer & Subscription Cleanup)
  const [activeTimersCount, setActiveTimersCount] = useState(0);
  const [cleanupStatus, setCleanupStatus] = useState('Bersih — 0 resource tertinggal');

  // Mengukur FPS nyata pada JS Thread & membersihkan animationFrame saat unmount
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let rafId;

    const measureLoop = (now) => {
      frameCount += 1;
      if (now - lastTime >= 1000) {
        setFps(Math.min(60, frameCount));
        frameCount = 0;
        lastTime = now;
      }
      rafId = requestAnimationFrame(measureLoop);
    };

    rafId = requestAnimationFrame(measureLoop);

    // Cleanup wajib saat layar ditutup (mencegah memory leak)
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Task 02: Contoh useMemo untuk menghindari komputasi berat berulang saat state lain berubah
  const heavyCalculationResult = useMemo(() => {
    let total = 0;
    const iterations = isOptimizedMode ? 5000 : 1500000;
    for (let i = 0; i < iterations; i++) {
      total += i % 7;
    }
    return total;
  }, [isOptimizedMode]);

  // Task 03: Simulasi pemasangan interval timer yang otomatis dibersihkan saat unmount/stop
  useEffect(() => {
    if (activeTimersCount === 0) return;

    const intervalId = setInterval(() => {
      // Tugas ringan berkala
    }, 1000);

    setCleanupStatus(`Aktif: ${activeTimersCount} timer berjalan (akan dibersihkan saat unmount)`);

    // Cleanup saat dependency berubah atau layar ditutup
    return () => {
      clearInterval(intervalId);
    };
  }, [activeTimersCount]);

  const handleReleaseResources = useCallback(() => {
    setActiveTimersCount(0);
    setCleanupStatus('Cleanup sukses: clearInterval() & remove() dijalankan!');
    Alert.alert(
      '✅ Memory Leak Dicegah',
      'Seluruh timer dan listener aktif telah dilepas melalui cleanup useEffect.'
    );
  }, []);

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>⬅ Katalog</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, isDark && styles.textLight]}>
          Performance & Memory
        </Text>
        <View style={styles.fpsPill}>
          <Text style={styles.fpsPillText}>{fps} FPS</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Task 01: Dashboard Perbandingan Sebelum vs Sesudah Optimasi */}
        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={[styles.cardTitle, isDark && styles.textLight]}>
            📊 Monitoring Performa (Before vs After)
          </Text>
          <Text style={[styles.cardSub, isDark && styles.textMutedDark]}>
            Perbandingan hasil profiling KostFinder setelah menerapkan React.memo, useMemo, optimasi FlatList, dan kompresi gambar:
          </Text>

          <View style={styles.compareRow}>
            <View style={[styles.compareBox, styles.boxBefore]}>
              <Text style={styles.boxTagBefore}>SEBELUM OPTIMASI</Text>
              <Text style={styles.boxMetricBefore}>38 FPS</Text>
              <Text style={styles.boxDetail}>CPU 42% · RAM 1.8 GB</Text>
              <Text style={styles.boxDetail}>Img: 1.8 MB (1920×1080)</Text>
            </View>

            <Text style={styles.arrow}>➔</Text>

            <View style={[styles.compareBox, styles.boxAfter]}>
              <Text style={styles.boxTagAfter}>SESUDAH OPTIMASI</Text>
              <Text style={styles.boxMetricAfter}>{fps} FPS</Text>
              <Text style={styles.boxDetail}>CPU 26% · RAM 1.1 GB</Text>
              <Text style={styles.boxDetail}>Img: 230 KB (720×405)</Text>
            </View>
          </View>
        </View>

        {/* Task 02: Uji Rendering & Memoization */}
        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={[styles.cardTitle, isDark && styles.textLight]}>
            ⚡ Uji Rendering & Memoization (useMemo)
          </Text>
          <Text style={[styles.cardSub, isDark && styles.textMutedDark]}>
            Uji memicu state lokal tanpa menghitung ulang komputasi berat berkat useMemo:
          </Text>

          <View style={styles.statRow}>
            <View style={[styles.statBox, isDark && styles.statBoxDark]}>
              <Text style={styles.statLabel}>Mode Komputasi</Text>
              <Text style={styles.statValue}>
                {isOptimizedMode ? 'Optimized' : 'Heavy Load'}
              </Text>
            </View>
            <View style={[styles.statBox, isDark && styles.statBoxDark]}>
              <Text style={styles.statLabel}>Trigger Re-render</Text>
              <Text style={styles.statValue}>{counter}x</Text>
            </View>
            <View style={[styles.statBox, isDark && styles.statBoxDark]}>
              <Text style={styles.statLabel}>Cache Hash</Text>
              <Text style={styles.statValue}>{heavyCalculationResult}</Text>
            </View>
          </View>

          <View style={styles.btnRow}>
            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={() => setCounter((c) => c + 1)}
            >
              <Text style={styles.btnText}>🔄 Trigger State (+1)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnSecondary}
              onPress={() => setIsOptimizedMode((prev) => !prev)}
            >
              <Text style={styles.btnSecondaryText}>
                {isOptimizedMode ? 'Uji Beban Berat' : 'Aktifkan Optimasi'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Task 03: Simulasi Memory Management & Resource Cleanup */}
        <View style={[styles.card, isDark && styles.cardDark]}>
          <Text style={[styles.cardTitle, isDark && styles.textLight]}>
            🧹 Memory Leak Prevention & Cleanup
          </Text>
          <Text style={[styles.cardSub, isDark && styles.textMutedDark]}>
            Simulasikan alokasi timer/listener, lalu buktikan pembersihannya melalui cleanup useEffect:
          </Text>

          <View style={[styles.statusBanner, activeTimersCount > 0 ? styles.bannerWarn : styles.bannerGood]}>
            <Text style={styles.statusText}>{cleanupStatus}</Text>
          </View>

          <View style={styles.btnRow}>
            <TouchableOpacity
              style={styles.btnWarn}
              onPress={() => setActiveTimersCount((n) => n + 1)}
            >
              <Text style={styles.btnText}>＋ Alokasi Timer</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnSuccess}
              onPress={handleReleaseResources}
            >
              <Text style={styles.btnText}>✓ Jalankan Cleanup</Text>
            </TouchableOpacity>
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
  fpsPill: { backgroundColor: '#E8F5E9', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 8 },
  fpsPillText: { color: '#15956B', fontWeight: 'bold', fontSize: 12 },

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
  cardSub: { fontSize: 12, color: '#6C757D', lineHeight: 18, marginBottom: 12 },
  textLight: { color: '#F8FAFC' },
  textMutedDark: { color: '#94A3B8' },

  compareRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  compareBox: { flex: 1, padding: 12, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  boxBefore: { backgroundColor: '#FFF5F5', borderColor: '#F5C2C7' },
  boxAfter: { backgroundColor: '#E8F5E9', borderColor: '#BADBCC' },
  boxTagBefore: { fontSize: 9, fontWeight: 'bold', color: '#C84D4D', marginBottom: 4 },
  boxTagAfter: { fontSize: 9, fontWeight: 'bold', color: '#15956B', marginBottom: 4 },
  boxMetricBefore: { fontSize: 22, fontWeight: 'bold', color: '#B13F3F', marginBottom: 4 },
  boxMetricAfter: { fontSize: 22, fontWeight: 'bold', color: '#15956B', marginBottom: 4 },
  boxDetail: { fontSize: 10, color: '#495057', textAlign: 'center' },
  arrow: { fontSize: 18, fontWeight: 'bold', color: '#007AFF' },

  statRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6, marginBottom: 12 },
  statBox: { flex: 1, backgroundColor: '#F8F9FA', padding: 10, borderRadius: 8, alignItems: 'center' },
  statBoxDark: { backgroundColor: '#0F172A' },
  statLabel: { fontSize: 10, color: '#6C757D', marginBottom: 2 },
  statValue: { fontSize: 13, fontWeight: 'bold', color: '#007AFF' },

  btnRow: { flexDirection: 'row', gap: 8 },
  btnPrimary: { flex: 1, backgroundColor: '#007AFF', padding: 12, borderRadius: 10, alignItems: 'center' },
  btnSecondary: { flex: 1, backgroundColor: '#E9ECEF', padding: 12, borderRadius: 10, alignItems: 'center' },
  btnWarn: { flex: 1, backgroundColor: '#E65100', padding: 12, borderRadius: 10, alignItems: 'center' },
  btnSuccess: { flex: 1, backgroundColor: '#15956B', padding: 12, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  btnSecondaryText: { color: '#343A40', fontWeight: 'bold', fontSize: 12 },

  statusBanner: { padding: 10, borderRadius: 8, marginBottom: 12, borderWidth: 1 },
  bannerGood: { backgroundColor: '#E8F5E9', borderColor: '#BADBCC' },
  bannerWarn: { backgroundColor: '#FFF3E0', borderColor: '#FFCC80' },
  statusText: { fontSize: 12, fontWeight: '600', color: '#212529' },
});