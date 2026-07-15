import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  RefreshControl,
  Platform,
  Dimensions,
  LayoutAnimation,
  UIManager,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';
import ActionSheet from '../components/ActionSheet';
import SwipeableCard from '../components/SwipeableCard';
import { ShimmerCard } from '../components/Shimmer';
import { getMahasiswa, deleteMahasiswa } from '../services/api';
import { animation } from '../theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const HEADER_MAX = 140;
const HEADER_MIN = 70;
const SCROLL_DISTANCE = HEADER_MAX - HEADER_MIN;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const getIpkColor = (ipk) => {
  const num = parseFloat(ipk);
  if (num >= 3.5) return { color: '#10B981', bg: '#ECFDF5', label: 'Cumlaude' };
  if (num >= 3.0) return { color: '#3B82F6', bg: '#EFF6FF', label: 'Baik' };
  if (num >= 2.5) return { color: '#F59E0B', bg: '#FFFBEB', label: 'Cukup' };
  return { color: '#EF4444', bg: '#FEF2F2', label: 'Kurang' };
};

const getInitials = (name) => {
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
};

const getAvatarColor = (name) => {
  const colors = [
    '#6366F1', '#8B5CF6', '#EC4899', '#EF4444', '#F59E0B',
    '#10B981', '#06B6D4', '#8B5CF6', '#F97316', '#14B8A6',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

function useCountUp(target, duration = 800) {
  const [display, setDisplay] = useState('0');
  const animRef = useRef(new Animated.Value(0)).current;
  const prevTarget = useRef(0);

  useEffect(() => {
    const val = parseFloat(target) || 0;
    if (val === prevTarget.current) return;
    prevTarget.current = val;
    animRef.setValue(0);
    const listener = animRef.addListener(({ value }) => {
      const current = value * val;
      setDisplay(val % 1 === 0 ? Math.round(current).toString() : current.toFixed(2));
    });
    Animated.timing(animRef, { toValue: 1, duration, useNativeDriver: false }).start();
    return () => animRef.removeListener(listener);
  }, [target, duration]);

  return display;
}

const AnimatedStatCard = ({ label, value, icon, color, delay }) => {
  const { colors: c, borderRadius: br, shadows: sh } = useTheme();
  const displayValue = useCountUp(value, 1000);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (!hasAnimated) {
      Animated.spring(scaleAnim, {
        toValue: 1, damping: 12, stiffness: 120, delay, useNativeDriver: false,
      }).start(() => setHasAnimated(true));
    }
  }, []);

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, styles.statCard, { backgroundColor: c.surface, borderRadius: br.lg, ...sh.sm }]}>
      <View style={[styles.statIconBox, { backgroundColor: `${color}14` }]}>
        <Text style={[styles.statIcon, { color }]}>{icon}</Text>
      </View>
      <Text style={[styles.statValue, { color }]}>{displayValue}</Text>
      <Text style={[styles.statLabel, { color: c.text.muted }]}>{label}</Text>
    </Animated.View>
  );
};

const MahasiswaCardContent = ({ item, ipkInfo, avatarColor, initials, onDeletePress, onPress }) => {
  const { colors: c, borderRadius: br, typography: typo } = useTheme();
  return (
    <TouchableOpacity
      activeOpacity={0.95}
      onPress={onPress}
    >
      <View style={[styles.card, { backgroundColor: c.surface, borderRadius: br.lg, borderColor: c.cardBorder }]}>
        <View style={styles.cardTopSection}>
          <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={[styles.cardNim, { color: c.primary }]}>{item.nim}</Text>
            <Text style={[styles.cardNama, { color: c.text.primary }]} numberOfLines={1}>{item.nama}</Text>
          </View>
          <TouchableOpacity
            style={[styles.cardDeleteBtn, { backgroundColor: c.status.errorBg }]}
            onPress={() => onDeletePress(item)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={[styles.cardDeleteIcon, { color: c.status.error }]}>×</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.cardDivider, { backgroundColor: c.divider }]} />
        <View style={styles.cardDetailRow}>
          <View style={styles.detailItem}>
            <Text style={[styles.detailLabel, { color: c.text.muted }]}>Program Studi</Text>
            <Text style={[styles.detailValue, { color: c.text.secondary }]} numberOfLines={1}>{item.program_studi}</Text>
          </View>
          <View style={styles.detailSplit}>
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, { color: c.text.muted }]}>Semester</Text>
              <Text style={[styles.detailValue, { color: c.text.secondary }]}>{item.semester}</Text>
            </View>
            <View style={[styles.ipkBadge, { backgroundColor: ipkInfo.bg }]}>
              <Text style={[styles.ipkText, { color: ipkInfo.color }]}>
                {parseFloat(item.ipk).toFixed(2)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function HomeScreen({ navigation }) {
  const { colors: c, isDark, toggleMode, borderRadius: br, spacing: sp, shadows: sh, typography: typo } = useTheme();
  const { showToast } = useToast();
  const [data, setData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [actionSheetVisible, setActionSheetVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const scrollY = useRef(new Animated.Value(0)).current;
  const fabAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const listRef = useRef(null);

  const headerHeight = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE],
    outputRange: [HEADER_MAX, HEADER_MIN],
    extrapolate: 'clamp',
  });
  const headerTitleScale = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE],
    outputRange: [1, 0.85],
    extrapolate: 'clamp',
  });
  const headerTitleY = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE],
    outputRange: [0, -8],
    extrapolate: 'clamp',
  });
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE * 0.6, SCROLL_DISTANCE],
    outputRange: [1, 0.8, 0],
    extrapolate: 'clamp',
  });
  const statsOpacity = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE * 0.3, SCROLL_DISTANCE * 0.7],
    outputRange: [1, 0.5, 0],
    extrapolate: 'clamp',
  });
  const statsTranslateY = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE],
    outputRange: [0, -30],
    extrapolate: 'clamp',
  });

  useEffect(() => {
    Animated.spring(fabAnim, { toValue: 1, damping: 14, stiffness: 110, useNativeDriver: false, delay: 500 }).start();

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.spring(pulseAnim, { toValue: 1.08, damping: 8, stiffness: 60, useNativeDriver: false }),
        Animated.spring(pulseAnim, { toValue: 1, damping: 8, stiffness: 60, useNativeDriver: false }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const fetchData = useCallback(async (query = '') => {
    try {
      const result = await getMahasiswa(query);
      if (result.status === 'success') {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setData(result.data);
      }
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showToast]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchData(searchQuery);
    }, [fetchData, searchQuery])
  );

  const handleSearch = (text) => {
    setSearchQuery(text);
    setLoading(true);
    fetchData(text);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData(searchQuery);
  };

  const handleDeletePress = (item) => {
    setDeleteTarget(item);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      const result = await deleteMahasiswa(deleteTarget.id);
      if (result.status === 'success') {
        showToast(result.message, 'success');
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setData((prev) => prev.filter((d) => d.id !== deleteTarget.id));
        fetchData(searchQuery);
      }
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleLongPress = (item) => {
    setSelectedItem(item);
    setActionSheetVisible(true);
  };

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      listener: (event) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        setShowScrollTop(offsetY > SCREEN_HEIGHT * 0.5);
      },
      useNativeDriver: false,
    }
  );

  const scrollToTop = () => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const totalMahasiswa = data.length;
  const avgIpk = data.length > 0
    ? (data.reduce((sum, d) => sum + parseFloat(d.ipk), 0) / data.length).toFixed(2)
    : '0.00';

  const actionSheetOptions = useMemo(() => [
    {
      label: 'Edit Mahasiswa',
      icon: '✎',
      onPress: () => selectedItem && navigation.navigate('EditScreen', { mahasiswa: selectedItem }),
    },
    {
      label: 'Hapus Mahasiswa',
      icon: '×',
      destructive: true,
      bold: true,
      onPress: () => selectedItem && setDeleteTarget(selectedItem),
    },
  ], [selectedItem, navigation]);

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: c.background }]}>
        <View style={[styles.headerGradient, { backgroundColor: c.headerBg, height: HEADER_MAX }]}>
          <View style={styles.headerContent}>
            <View style={styles.headerTopRow}>
              <View>
                <View style={{ height: 14, width: 100, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 7, marginBottom: 8 }} />
                <View style={{ height: 24, width: 200, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12 }} />
              </View>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)' }} />
            </View>
          </View>
        </View>
        <View style={[styles.statsRow, { marginTop: -14 }]}>
          {[0, 1].map((i) => (
            <View key={i} style={[styles.statCard, { backgroundColor: c.surface, borderRadius: br.lg, ...sh.sm }]}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c.skeleton, marginBottom: 10 }} />
              <View style={{ width: 50, height: 26, borderRadius: 13, backgroundColor: c.skeleton, marginBottom: 4 }} />
              <View style={{ width: 80, height: 11, borderRadius: 5.5, backgroundColor: c.skeleton }} />
            </View>
          ))}
        </View>
        <View style={styles.listContainer}>
          {[1, 2, 3, 4].map((i) => <ShimmerCard key={i} colors={c} />)}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: c.background }]}>
      <Animated.View style={[
        styles.headerGradient,
        { backgroundColor: c.headerBg, height: headerHeight },
      ]}>
        <View style={styles.headerContent}>
          <View style={styles.headerTopRow}>
            <Animated.View style={{ transform: [{ scale: headerTitleScale }, { translateY: headerTitleY }] }}>
              <Text style={[styles.headerGreeting, { color: 'rgba(255,255,255,0.7)' }]}>Selamat Datang</Text>
              <Text style={[styles.headerTitle, { color: c.text.inverse }]}>Manajemen Mahasiswa</Text>
            </Animated.View>
            <TouchableOpacity
              style={[styles.headerAvatar, { borderColor: 'rgba(255,255,255,0.3)' }]}
              onPress={toggleMode}
              activeOpacity={0.8}
            >
              <Text style={[styles.headerAvatarText, { color: c.text.inverse }]}>
                {isDark ? '☾' : '☀'}
              </Text>
            </TouchableOpacity>
          </View>
          <Animated.Text style={[
            styles.headerSubtitle,
            { color: 'rgba(255,255,255,0.65)', opacity: headerOpacity },
          ]}>
            Universitas Nusantara Digital
          </Animated.Text>
        </View>
      </Animated.View>

      <Animated.View style={[
        styles.statsRow,
        { opacity: statsOpacity, transform: [{ translateY: statsTranslateY }], marginTop: -14 },
      ]}>
        <AnimatedStatCard
          label="Total Mahasiswa"
          value={totalMahasiswa.toString()}
          icon="Σ"
          color={c.primary}
          delay={100}
        />
        <AnimatedStatCard
          label="Rata-rata IPK"
          value={avgIpk}
          icon="μ"
          color={c.status.success}
          delay={200}
        />
      </Animated.View>

      <View style={[styles.searchContainer]}>
        <View style={[styles.searchBar, { backgroundColor: c.surface, borderColor: c.divider, borderRadius: br.md }]}>
          <Text style={[styles.searchIcon, { color: c.text.muted }]}>⌕</Text>
          <TextInput
            style={[styles.searchInput, { color: c.text.primary }]}
            placeholder="Cari NIM atau Nama..."
            placeholderTextColor={c.text.muted}
            value={searchQuery}
            onChangeText={handleSearch}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {searchQuery !== '' && (
            <TouchableOpacity style={[styles.searchClear, { backgroundColor: c.divider }]} onPress={() => handleSearch('')}>
              <Text style={[styles.searchClearText, { color: c.text.muted }]}>×</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={data}
        renderItem={({ item }) => {
          const ipkInfo = getIpkColor(item.ipk);
          const initials = getInitials(item.nama);
          const avatarColor = getAvatarColor(item.nama);
          return (
            <SwipeableCard
              onDelete={() => handleDeletePress(item)}
              onPress={() => navigation.navigate('EditScreen', { mahasiswa: item })}
            >
              <MahasiswaCardContent
                item={item}
                ipkInfo={ipkInfo}
                avatarColor={avatarColor}
                initials={initials}
                onDeletePress={handleDeletePress}
                onPress={() => navigation.navigate('EditScreen', { mahasiswa: item })}
              />
            </SwipeableCard>
          );
        }}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={data.length === 0 ? styles.emptyList : styles.listContainer}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[c.primary]}
            tintColor={c.primary}
            progressViewOffset={10}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIconCircle, { backgroundColor: c.surface, borderColor: c.divider, ...sh.sm }]}>
              <Text style={styles.emptyIcon}>{searchQuery ? '⌕' : '📋'}</Text>
            </View>
            <Text style={[styles.emptyTitle, { color: c.text.primary }]}>
              {searchQuery ? 'Data Tidak Ditemukan' : 'Belum Ada Data Mahasiswa'}
            </Text>
            <Text style={[styles.emptySubtitle, { color: c.text.muted }]}>
              {searchQuery
                ? 'Coba gunakan kata kunci lain'
                : 'Tekan tombol + untuk menambah data mahasiswa'}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {showScrollTop && (
        <Animated.View style={[styles.scrollTopBtn, { backgroundColor: c.surface, ...sh.lg }]}>
          <TouchableOpacity onPress={scrollToTop} activeOpacity={0.8} style={styles.scrollTopTouch}>
            <Text style={[styles.scrollTopIcon, { color: c.primary }]}>↑</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      <Animated.View style={[styles.fab, { transform: [{ scale: fabAnim }] }]}>
        <TouchableOpacity
          style={[styles.fabBtn, { backgroundColor: c.primary, ...sh.xl }]}
          onPress={() => navigation.navigate('AddScreen')}
          activeOpacity={0.85}
        >
          <Animated.Text style={[styles.fabIcon, { color: c.text.inverse, transform: [{ scale: pulseAnim }] }]}>
            +
          </Animated.Text>
        </TouchableOpacity>
      </Animated.View>

      <ConfirmModal
        visible={deleteTarget !== null}
        title="Hapus Mahasiswa"
        message={`Apakah Anda yakin ingin menghapus ${deleteTarget?.nama} (${deleteTarget?.nim})? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus"
        cancelText="Batal"
        destructive
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <ActionSheet
        visible={actionSheetVisible}
        onClose={() => setActionSheetVisible(false)}
        title="Aksi"
        options={actionSheetOptions}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? 50 : 12,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  headerContent: { paddingHorizontal: 20, flex: 1, justifyContent: 'flex-end' },
  headerTopRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  headerGreeting: { fontSize: 13, fontWeight: '500', letterSpacing: 0.3, marginBottom: 2 },
  headerTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.3 },
  headerSubtitle: { fontSize: 13, marginTop: 6, letterSpacing: 0.2 },
  headerAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2,
  },
  headerAvatarText: { fontSize: 16, fontWeight: '700' },
  statsRow: {
    flexDirection: 'row', paddingHorizontal: 16, gap: 12,
  },
  statCard: {
    flex: 1, padding: 18, alignItems: 'center',
  },
  statIconBox: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statIcon: { fontSize: 18, fontWeight: '700' },
  statValue: { fontSize: 26, fontWeight: '800', marginBottom: 2, letterSpacing: -0.5 },
  statLabel: { fontSize: 11, fontWeight: '600', textAlign: 'center', letterSpacing: 0.2 },
  searchContainer: { paddingHorizontal: 16, paddingVertical: 12 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, height: 44,
    borderWidth: 1,
  },
  searchIcon: { fontSize: 18, marginRight: 10 },
  searchInput: { flex: 1, fontSize: 15, height: 44 },
  searchClear: { width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center' },
  searchClearText: { fontSize: 14, fontWeight: '600', marginTop: -1 },
  listContainer: { paddingHorizontal: 16, paddingBottom: 100 },
  emptyList: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    padding: 16, borderWidth: 1,
  },
  cardTopSection: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  cardInfo: { flex: 1 },
  cardNim: { fontSize: 11, fontWeight: '600', letterSpacing: 0.3, marginBottom: 2 },
  cardNama: { fontSize: 16, fontWeight: '700' },
  cardDivider: { height: 1, marginVertical: 12 },
  cardDetailRow: { gap: 8 },
  detailItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailSplit: { flexDirection: 'row', gap: 16 },
  detailLabel: { fontSize: 13, fontWeight: '500' },
  detailValue: { fontSize: 14, fontWeight: '600', flexShrink: 1 },
  ipkBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  ipkText: { fontSize: 12, fontWeight: '700' },
  cardDeleteBtn: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
  cardDeleteIcon: { fontSize: 18, fontWeight: '700', marginTop: -1 },
  emptyContainer: { alignItems: 'center', padding: 40 },
  emptyIconCircle: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 2 },
  emptyIcon: { fontSize: 32 },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  fab: { position: 'absolute', right: 20, bottom: 28 },
  fabBtn: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  fabIcon: { fontSize: 28, fontWeight: '400', marginTop: -2 },
  scrollTopBtn: {
    position: 'absolute', right: 20, bottom: 96,
    borderRadius: 22, ...Platform.select({ web: { cursor: 'pointer' } }),
  },
  scrollTopTouch: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  scrollTopIcon: { fontSize: 22, fontWeight: '700' },
});
