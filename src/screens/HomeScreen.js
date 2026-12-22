import React, { useEffect, useState, useCallback } from 'react';
import { 
  View, Text, FlatList, Image, ActivityIndicator, 
  TouchableOpacity, StyleSheet, Modal, ScrollView, Alert, Vibration 
} from 'react-native';
import { Accelerometer } from 'expo-sensors';
import * as Notifications from 'expo-notifications';
import { fetchKostCatalog } from '../services/kostService';
import { removeSecureData } from '../utils/storage';
import { useUser } from '../context/UserContext';
import KostCardItem from '../components/KostCardItem';
import TodoSurveyScreen from './TodoSurveyScreen';
import LocationMapScreen from './LocationMapScreen';
import NotificationCenterScreen from './NotificationCenterScreen';
import ProfileLifecycleScreen from './ProfileLifecycleScreen';
import PerformanceMonitorScreen from './PerformanceMonitorScreen';
import ReleaseReadinessScreen from './ReleaseReadinessScreen';

export default function HomeScreen({ token, onLogout }) {
  // Task 01 & 02 (Week 12): Konsumsi Global State & Persisted Theme dari Context
  const { userName, campusTarget, themeMode } = useUser();
  const isDark = themeMode === 'dark';

  const [kostList, setKostList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorType, setErrorType] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  // State Sensor Accelerometer (Week 7)
  const [sensorData, setSensorData] = useState({ x: 0, y: 0, z: 0 });
  const [isShaking, setIsShaking] = useState(false);

  // State Modal Detail & Navigasi Halaman
  const [selectedKost, setSelectedKost] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [showTodoScreen, setShowTodoScreen] = useState(false);
  const [showMapScreen, setShowMapScreen] = useState(false);
  const [showNotifScreen, setShowNotifScreen] = useState(false);
  const [showProfileScreen, setShowProfileScreen] = useState(false);
  const [showPerfScreen, setShowPerfScreen] = useState(false);
  const [showReleaseScreen, setShowReleaseScreen] = useState(false);

  // Task 03 (Week 11): Menangani Interaksi Saat Pengguna Mengetuk Notifikasi (Deep Linking)
  useEffect(() => {
    const responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
      const targetScreen = response.notification.request.content.data?.screen;

      setShowNotifScreen(false);
      setShowProfileScreen(false);
      setShowPerfScreen(false);
      setShowReleaseScreen(false);
      if (targetScreen === 'survey') {
        setShowMapScreen(false);
        setShowTodoScreen(true);
      } else if (targetScreen === 'map') {
        setShowTodoScreen(false);
        setShowMapScreen(true);
      }
    });

    return () => {
      responseListener.remove();
    };
  }, []);

  useEffect(() => {
    loadData();

    let subscription;
    const subscribeSensor = async () => {
      Accelerometer.setUpdateInterval(150);

      subscription = Accelerometer.addListener((data) => {
        setSensorData(data);

        const { x, y, z } = data;
        const magnitude = Math.sqrt(x * x + y * y + z * z);
        const threshold = 1.8;

        if (magnitude > threshold) {
          setIsShaking(true);
          Vibration.vibrate(400);
          setTimeout(() => setIsShaking(false), 1500);
        }
      });
    };

    subscribeSensor();

    // Cleanup wajib saat unmount (Week 13 Task 03)
    return () => {
      if (subscription) subscription.remove();
    };
  }, []);

  const loadData = async (options = {}) => {
    setLoading(true);
    setErrorType(null);
    setErrorMessage('');

    try {
      const data = await fetchKostCatalog(token, options);
      setKostList(data);
    } catch (err) {
      if (err.message === 'OFFLINE_ERROR') {
        setErrorType('OFFLINE');
        setErrorMessage('Tidak ada koneksi internet.\nPeriksa koneksi Anda dan coba lagi.');
      } else if (err.message === 'TIMEOUT_ERROR') {
        setErrorType('TIMEOUT');
        setErrorMessage('Waktu koneksi habis.\nServer terlalu lama merespons.');
      } else {
        setErrorType('HTTP_ERROR');
        setErrorMessage(err.message || 'Gagal memuat data dari server.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Task 02 (Week 13): Stabilkan referensi fungsi dengan useCallback agar React.memo bekerja optimal
  const handleSelectKost = useCallback((item) => {
    setSelectedKost(item);
    setModalVisible(true);
  }, []);

  const renderKostItem = useCallback(
    ({ item }) => (
      <KostCardItem
        item={item}
        isDark={isDark}
        onSelectKost={handleSelectKost}
      />
    ),
    [isDark, handleSelectKost]
  );

  const handleLogout = async () => {
    await removeSecureData('user_token');
    onLogout();
  };

  if (showTodoScreen) {
    return <TodoSurveyScreen onBack={() => setShowTodoScreen(false)} />;
  }

  if (showMapScreen) {
    return <LocationMapScreen onBack={() => setShowMapScreen(false)} />;
  }

  if (showNotifScreen) {
    return <NotificationCenterScreen onBack={() => setShowNotifScreen(false)} />;
  }

  if (showProfileScreen) {
    return <ProfileLifecycleScreen onBack={() => setShowProfileScreen(false)} />;
  }

  if (showPerfScreen) {
    return <PerformanceMonitorScreen onBack={() => setShowPerfScreen(false)} />;
  }

  if (showReleaseScreen) {
    return <ReleaseReadinessScreen onBack={() => setShowReleaseScreen(false)} />;
  }

  if (loading) {
    return (
      <View style={[styles.centerContainer, isDark && styles.containerDark]}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={[styles.stateTitle, isDark && styles.textLight]}>Memuat data...</Text>
        <Text style={[styles.stateSubtitle, isDark && styles.textMutedDark]}>Mohon tunggu sebentar.</Text>
      </View>
    );
  }

  if (errorType) {
    return (
      <View style={[styles.centerContainer, isDark && styles.containerDark]}>
        <Text style={styles.iconText}>
          {errorType === 'OFFLINE' ? '📡' : errorType === 'TIMEOUT' ? '⏰' : '⚠️'}
        </Text>
        <Text style={[styles.stateTitle, isDark && styles.textLight]}>
          {errorType === 'OFFLINE' 
            ? 'Tidak Ada Koneksi Internet' 
            : errorType === 'TIMEOUT' 
            ? 'Waktu Habis' 
            : 'Gagal Memuat Data'}
        </Text>
        <Text style={[styles.stateSubtitle, isDark && styles.textMutedDark]}>{errorMessage}</Text>

        <TouchableOpacity style={styles.retryButton} onPress={() => loadData()}>
          <Text style={styles.retryButtonText}>🔄 Coba Lagi</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      {/* Header Tersinkronisasi dengan Global State */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.greeting, isDark && styles.textLight]}>
            Halo, {userName}!
          </Text>
          <Text style={[styles.location, isDark && styles.textMutedDark]}>
            📍 {campusTarget}
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Bar Navigasi Fitur Praktikum (Week 8 - Week 14) */}
      <View style={styles.navBar}>
        <TouchableOpacity 
          style={[styles.navPill, { backgroundColor: '#F3E5F5' }]} 
          onPress={() => setShowProfileScreen(true)}
        >
          <Text style={[styles.navPillText, { color: '#7B1FA2' }]}>👤 Profil</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.navPill, { backgroundColor: '#E8F5E9' }]} 
          onPress={() => setShowMapScreen(true)}
        >
          <Text style={[styles.navPillText, { color: '#28A745' }]}>📍 Peta</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.navPill, { backgroundColor: '#E3F2FD' }]} 
          onPress={() => setShowTodoScreen(true)}
        >
          <Text style={[styles.navPillText, { color: '#007AFF' }]}>📝 Survey</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.navPill, { backgroundColor: '#FFF3CD' }]} 
          onPress={() => setShowNotifScreen(true)}
        >
          <Text style={[styles.navPillText, { color: '#856404' }]}>🔔 Notif</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.navPill, { backgroundColor: '#E0F7FA' }]} 
          onPress={() => setShowPerfScreen(true)}
        >
          <Text style={[styles.navPillText, { color: '#00838F' }]}>⚡ Perf</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.navPill, { backgroundColor: '#FFF3CD' }]} 
          onPress={() => setShowReleaseScreen(true)}
        >
          <Text style={[styles.navPillText, { color: '#765C00' }]}>🚀 RC</Text>
        </TouchableOpacity>
      </View>

      {/* Panel Monitoring Sensor Accelerometer */}
      <View style={[styles.sensorCard, isDark && styles.cardDark, isShaking && styles.sensorCardActive]}>
        <View style={styles.sensorHeader}>
          <Text style={[styles.sensorTitle, isDark && styles.textLight]}>📱 Live Accelerometer Sensor</Text>
          <Text style={[styles.sensorBadge, isShaking && styles.sensorBadgeActive]}>
            {isShaking ? '🔔 GOYANG TERDETEKSI!' : '🟢 Sensor Aktif'}
          </Text>
        </View>

        <View style={styles.sensorDataRow}>
          <View style={[styles.sensorBox, isDark && styles.sensorBoxDark]}>
            <Text style={styles.sensorAxis}>X (Kiri/Kanan)</Text>
            <Text style={styles.sensorValue}>{sensorData.x.toFixed(2)}</Text>
          </View>
          <View style={[styles.sensorBox, isDark && styles.sensorBoxDark]}>
            <Text style={styles.sensorAxis}>Y (Atas/Bawah)</Text>
            <Text style={styles.sensorValue}>{sensorData.y.toFixed(2)}</Text>
          </View>
          <View style={[styles.sensorBox, isDark && styles.sensorBoxDark]}>
            <Text style={styles.sensorAxis}>Z (Depan/Belakang)</Text>
            <Text style={styles.sensorValue}>{sensorData.z.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      <Text style={[styles.sectionTitle, isDark && styles.textLight]}>Katalog Kos Terdekat</Text>

      {/* Task 02 (Week 13): FlatList Optimization (Pagination / Windowing / Memoized Items) */}
      <FlatList
        data={kostList}
        keyExtractor={(item) => item.id}
        renderItem={renderKostItem}
        showsVerticalScrollIndicator={false}
        initialNumToRender={4}
        maxToRenderPerBatch={4}
        windowSize={5}
        removeClippedSubviews={true}
      />

      {/* MODAL DETAIL KOS */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDark && styles.cardDark]}>
            {selectedKost && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Image source={{ uri: selectedKost.image }} style={styles.modalImage} />
                <View style={{ padding: 16 }}>
                  <Text style={[styles.modalTitle, isDark && styles.textLight]}>{selectedKost.name}</Text>
                  <Text style={styles.modalPrice}>{selectedKost.price}</Text>
                  <Text style={[styles.modalLocation, isDark && styles.textMutedDark]}>{selectedKost.location}</Text>

                  <View style={styles.divider} />

                  <Text style={[styles.subHeading, isDark && styles.textLight]}>Deskripsi</Text>
                  <Text style={[styles.descText, isDark && styles.textMutedDark]}>{selectedKost.description}</Text>

                  <Text style={[styles.subHeading, isDark && styles.textLight]}>Fasilitas</Text>
                  <View style={styles.facilityContainer}>
                    {selectedKost.facilities.map((fac, idx) => (
                      <Text key={idx} style={styles.facilityBadge}>✓ {fac}</Text>
                    ))}
                  </View>

                  <TouchableOpacity 
                    style={styles.chatButton}
                    onPress={() => Alert.alert("Hubungi Pemilik", `Menghubungi nomor: ${selectedKost.ownerContact}`)}
                  >
                    <Text style={styles.chatButtonText}>Hubungi Pemilik Kos</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.closeButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.closeButtonText}>Tutup</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F8', paddingHorizontal: 16, paddingTop: 50 },
  containerDark: { backgroundColor: '#121826' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#F4F6F8' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  greeting: { fontSize: 19, fontWeight: 'bold', color: '#212529' },
  location: { color: '#6C757D', fontSize: 12 },
  textLight: { color: '#F8FAFC' },
  textMutedDark: { color: '#94A3B8' },
  logoutBtn: { backgroundColor: '#FFE5E5', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  logoutText: { color: '#D9534F', fontWeight: 'bold', fontSize: 12 },
  
  navBar: { flexDirection: 'row', gap: 5, marginBottom: 12 },
  navPill: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  navPillText: { fontWeight: 'bold', fontSize: 10 },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, color: '#212529' },
  
  iconText: { fontSize: 48, marginBottom: 12 },
  stateTitle: { fontSize: 20, fontWeight: 'bold', color: '#212529', textAlign: 'center', marginBottom: 6 },
  stateSubtitle: { fontSize: 14, color: '#6C757D', textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  retryButton: { backgroundColor: '#007AFF', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  retryButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  
  sensorCard: { backgroundColor: '#FFF', padding: 14, borderRadius: 12, marginBottom: 16, borderWidth: 1, borderColor: '#E9ECEF' },
  cardDark: { backgroundColor: '#1E293B', borderColor: '#334155' },
  sensorCardActive: { borderColor: '#DC3545', backgroundColor: '#FFF5F5' },
  sensorHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sensorTitle: { fontSize: 14, fontWeight: 'bold', color: '#343A40' },
  sensorBadge: { fontSize: 11, color: '#28A745', fontWeight: 'bold', backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  sensorBadgeActive: { color: '#DC3545', backgroundColor: '#FFE5E5' },
  sensorDataRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sensorBox: { flex: 1, alignItems: 'center', backgroundColor: '#F8F9FA', paddingVertical: 8, borderRadius: 8, marginHorizontal: 2 },
  sensorBoxDark: { backgroundColor: '#0F172A' },
  sensorAxis: { fontSize: 10, color: '#6C757D', fontWeight: '600' },
  sensorValue: { fontSize: 15, fontWeight: 'bold', color: '#007AFF', marginTop: 2 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '85%' },
  modalImage: { width: '100%', height: 220, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 4, color: '#212529' },
  modalPrice: { fontSize: 18, color: '#28A745', fontWeight: 'bold', marginBottom: 4 },
  modalLocation: { color: '#6C757D', fontSize: 13 },
  divider: { height: 1, backgroundColor: '#E9ECEF', marginVertical: 12 },
  subHeading: { fontSize: 15, fontWeight: 'bold', marginTop: 8, marginBottom: 6, color: '#212529' },
  descText: { color: '#495057', lineHeight: 20, fontSize: 13 },
  facilityContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 8 },
  facilityBadge: { backgroundColor: '#E8F5E9', color: '#2E7D32', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, fontSize: 12 },
  chatButton: { backgroundColor: '#28A745', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 16 },
  chatButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  closeButton: { backgroundColor: '#E9ECEF', padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  closeButtonText: { color: '#495057', fontWeight: 'bold' }
});