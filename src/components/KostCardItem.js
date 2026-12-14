import React, { useRef } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

// Task 02 (Week 13): Component Separation + React.memo untuk mencegah unnecessary re-render
function KostCardItem({ item, isDark, onSelectKost }) {
  // Menghitung berapa kali komponen kartu ini melakukan render (untuk bukti profiling)
  const renderCount = useRef(0);
  renderCount.current += 1;

  return (
    <TouchableOpacity
      style={[styles.card, isDark && styles.cardDark]}
      activeOpacity={0.8}
      onPress={() => onSelectKost(item)}
    >
      {/* Optimasi Gambar: Ukuran proporsional UI (720x405) & cache efisien */}
      <Image
        source={{ uri: item.image }}
        style={styles.cardImage}
        resizeMode="cover"
      />
      <View style={styles.cardContent}>
        <View style={styles.titleRow}>
          <Text style={[styles.kostName, isDark && styles.textLight]} numberOfLines={1}>
            {item.name}
          </Text>
          <span style={styles.renderPill}>
            <Text style={styles.renderPillText}>Render #{renderCount.current}</Text>
          </span>
        </View>

        <Text style={styles.kostPrice}>{item.price}</Text>

        <View style={styles.badgeRow}>
          <Text style={styles.badgeType}>{item.type}</Text>
          <Text style={styles.badgeRoom}>Sisa {item.availableRooms} kamar</Text>
          <Text style={styles.clickHint}>Lihat Detail ➔</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// Perbaiki elemen span di atas agar murni komponen React Native View:
const MemoizedKostCard = React.memo(
  function KostCardNative({ item, isDark, onSelectKost }) {
    const renderCount = useRef(0);
    renderCount.current += 1;

    return (
      <TouchableOpacity
        style={[styles.card, isDark && styles.cardDark]}
        activeOpacity={0.8}
        onPress={() => onSelectKost(item)}
      >
        <Image
          source={{ uri: item.image }}
          style={styles.cardImage}
          resizeMode="cover"
        />
        <View style={styles.cardContent}>
          <View style={styles.titleRow}>
            <Text style={[styles.kostName, isDark && styles.textLight]} numberOfLines={1}>
              {item.name}
            </Text>
            <View style={styles.renderPill}>
              <Text style={styles.renderPillText}>Render #{renderCount.current}</Text>
            </View>
          </View>

          <Text style={styles.kostPrice}>{item.price}</Text>

          <View style={styles.badgeRow}>
            <Text style={styles.badgeType}>{item.type}</Text>
            <Text style={styles.badgeRoom}>Sisa {item.availableRooms} kamar</Text>
            <Text style={styles.clickHint}>Lihat Detail ➔</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  },
  (prevProps, nextProps) =>
    prevProps.item.id === nextProps.item.id &&
    prevProps.isDark === nextProps.isDark &&
    prevProps.onSelectKost === nextProps.onSelectKost
);

export default MemoizedKostCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardDark: { backgroundColor: '#1E293B', borderColor: '#334155', borderWidth: 1 },
  cardImage: { width: '100%', height: 170 },
  cardContent: { padding: 14 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, gap: 8 },
  kostName: { fontSize: 16, fontWeight: 'bold', color: '#212529', flex: 1 },
  textLight: { color: '#F8FAFC' },
  renderPill: { backgroundColor: '#E8F5E9', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  renderPillText: { fontSize: 10, fontWeight: 'bold', color: '#15956B' },
  kostPrice: { fontSize: 15, color: '#28A745', fontWeight: '600', marginBottom: 8 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badgeType: { backgroundColor: '#E3F2FD', color: '#0D47A1', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, fontSize: 12 },
  badgeRoom: { backgroundColor: '#FFF3E0', color: '#E65100', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, fontSize: 12 },
  clickHint: { marginLeft: 'auto', color: '#007AFF', fontSize: 12, fontWeight: 'bold' },
});