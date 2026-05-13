import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, Platform,
  StatusBar, TouchableOpacity, Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withRepeat,
  withSequence, Easing, FadeInUp
} from 'react-native-reanimated';
import TrackingMap from '../../components/TrackingMap';

const { width } = Dimensions.get('window');
const MAP_H = 320;

// Fake coordinates for the dijkstra nodes to map them to real world coords
// Sector 14 Gurugram roughly 28.4595° N, 77.0266° E
const STORE_COORD = { latitude: 28.4595, longitude: 77.0266 };
const HOME_COORD = { latitude: 28.4515, longitude: 77.0166 };

// Generate fake path based on the dijkstra steps
const PATH_COORDS = [
  STORE_COORD,
  { latitude: 28.4580, longitude: 77.0250 },
  { latitude: 28.4560, longitude: 77.0220 },
  { latitude: 28.4530, longitude: 77.0200 },
  HOME_COORD,
];

const TOTAL_MS = 18000;
const SEG_MS = TOTAL_MS / (PATH_COORDS.length - 1);

const STATUS_STEPS = [
  { icon: 'checkmark-circle', label: 'Confirmed' },
  { icon: 'storefront',       label: 'Packing'   },
  { icon: 'bicycle',          label: 'On the way' },
  { icon: 'home',             label: 'Delivered'  },
];

export default function TrackingScreen() {
  const router = useRouter();
  const [elapsed, setElapsed] = useState(0);
  const [delivered, setDelivered] = useState(false);
  const [currentCoord, setCurrentCoord] = useState(PATH_COORDS[0]);

  const bob = useSharedValue(0);
  const pulse = useSharedValue(1);
  const blink = useSharedValue(1);

  // Animations
  useEffect(() => {
    bob.value   = withRepeat(withSequence(withTiming(-3,{duration:400}),withTiming(3,{duration:400})),-1,true);
    pulse.value = withRepeat(withSequence(withTiming(1.5,{duration:900}),withTiming(1,{duration:900})),-1,false);
    blink.value = withRepeat(withTiming(0,{duration:600}),-1,true);
  }, []);

  // Move bike along computed path (simulated for MapView)
  useEffect(() => {
    let currentIdx = 0;
    const interval = setInterval(() => {
      currentIdx++;
      if (currentIdx >= PATH_COORDS.length) {
        setDelivered(true);
        clearInterval(interval);
      } else {
        setCurrentCoord(PATH_COORDS[currentIdx]);
      }
    }, SEG_MS);
    return () => clearInterval(interval);
  }, []);

  // Countdown
  useEffect(() => {
    const t = setInterval(() => setElapsed(e => Math.min(e + 1, TOTAL_MS / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const pct = Math.min(100, Math.round((elapsed / (TOTAL_MS / 1000)) * 100));
  const etaMins = Math.max(0, Math.floor((TOTAL_MS / 1000 - elapsed) / 60));
  const etaSecs = Math.max(0, (TOTAL_MS / 1000 - elapsed) % 60);
  const activeStep = pct < 15 ? 0 : pct < 40 ? 1 : pct < 90 ? 2 : 3;

  const bobStyle  = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: 1.5 - pulse.value,
  }));
  const blinkStyle = useAnimatedStyle(() => ({ opacity: blink.value }));

  return (
    <View style={styles.root}>
      <SafeAreaView style={{ paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }}>

        {/* ── MAP ─────────────────────────────────────────── */}
        <View style={[styles.map, { height: MAP_H }]}>
          <TrackingMap 
            MAP_H={MAP_H}
            PATH_COORDS={PATH_COORDS}
            STORE_COORD={STORE_COORD}
            HOME_COORD={HOME_COORD}
            currentCoord={currentCoord}
            bobStyle={bobStyle}
            pulseStyle={pulseStyle}
          />

          {/* Header */}
          <View style={styles.mapHeader}>
            <TouchableOpacity 
              style={styles.mapBtn} 
              onPress={() => router.back()}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={20} color="#333" />
            </TouchableOpacity>
            <View style={styles.liveChip}>
              <Animated.View style={[styles.liveDot, blinkStyle]} />
              <Text style={styles.liveText}>Google Maps · Live</Text>
            </View>
            <TouchableOpacity 
              style={styles.mapBtn}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Map options menu"
            >
              <Ionicons name="ellipsis-vertical" size={20} color="#333" />
            </TouchableOpacity>
          </View>

          {/* ETA chip */}
          <View style={styles.etaChip}>
            <Ionicons name="flash" size={14} color="#00C853" />
            <Text style={styles.etaChipText}>
              {delivered ? 'Delivered! 🎉' : `${etaMins}m ${String(etaSecs).padStart(2, '0')}s`}
            </Text>
          </View>
        </View>
      </SafeAreaView>

      {/* ── BOTTOM SHEET ────────────────────────────────── */}
      <Animated.View entering={FadeInUp.delay(200).springify()} style={styles.sheet}>
        <View style={styles.handle} />

        {/* Status + badge */}
        <View style={styles.statusRow}>
          <View>
            <Text style={styles.statusTitle}>
              {delivered ? '🎉 Delivered!' : STATUS_STEPS[activeStep].label}
            </Text>
            <Text style={styles.statusSub}>
              Shortest path · {pct}% complete
            </Text>
          </View>
          <View style={[styles.etaBadge, delivered && { backgroundColor: '#0C831F' }]}>
            <Text style={[styles.etaBadgeText, delivered && { color: '#FFF' }]}>
              {delivered ? 'Done ✓' : `~${etaMins}m`}
            </Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={styles.progTrack}>
          <View style={[styles.progFill, { width: `${pct}%` }]} />
          <View style={[styles.progIcon, { left: `${Math.max(1, pct - 3)}%` as any }]}>
            <Ionicons name="bicycle" size={12} color="#0C831F" />
          </View>
        </View>

        {/* Step indicators */}
        <View style={styles.stepsRow}>
          {STATUS_STEPS.map((s, i) => (
            <View key={i} style={styles.stepCol}>
              <View style={[styles.stepDot, i <= activeStep && styles.stepDotDone]}>
                <Ionicons name={s.icon as any} size={12} color={i <= activeStep ? '#FFF' : '#CCC'} />
              </View>
              <Text style={[styles.stepLabel, i <= activeStep && styles.stepLabelDone]} numberOfLines={1}>
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.divider} />

        {/* Route info */}
        <View style={styles.routeInfo}>
          <Ionicons name="git-network-outline" size={16} color="#0C831F" />
          <Text style={styles.routeText}>
            Optimal path generated by Google Maps API.
          </Text>
        </View>

        <View style={styles.divider} />

        {/* Partner */}
        <View style={styles.partnerRow}>
          <View style={styles.partnerAvatar}>
            <Ionicons name="person" size={22} color="#FF9500" />
          </View>
          <View style={styles.partnerInfo}>
            <Text style={styles.partnerName}>Ramesh Kumar</Text>
            <Text style={styles.partnerSub}>⭐ 4.9 · 1,240 deliveries</Text>
          </View>
          <TouchableOpacity 
            style={styles.callBtn}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Call delivery partner"
          >
            <Ionicons name="call-outline" size={18} color="#0C831F" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.callBtn}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Message delivery partner"
          >
            <Ionicons name="chatbubble-outline" size={18} color="#0C831F" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF' },
  map: { width: '100%', overflow: 'hidden', position: 'relative' },
  mapHeader: { position: 'absolute', top: 14, left: 12, right: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  mapBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 4 },
  liveChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFF', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 4 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF3B30' },
  liveText: { fontSize: 12, fontWeight: '700', color: '#333' },
  etaChip: { position: 'absolute', bottom: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#FFF', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 4, elevation: 5 },
  etaChipText: { fontSize: 15, fontWeight: '900', color: '#00C853' },
  sheet: { flex: 1, backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 10, paddingBottom: Platform.OS === 'ios' ? 30 : 16 },
  handle: { width: 36, height: 4, backgroundColor: '#E0E0E0', borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statusTitle: { fontSize: 18, fontWeight: '800', color: '#1A1A1A', marginBottom: 2 },
  statusSub: { fontSize: 12, color: '#888' },
  etaBadge: { backgroundColor: '#E5F6EB', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  etaBadgeText: { color: '#0C831F', fontWeight: '800', fontSize: 13 },
  progTrack: { height: 8, backgroundColor: '#F0F0F0', borderRadius: 4, marginBottom: 14, overflow: 'visible' },
  progFill: { height: '100%', backgroundColor: '#00C853', borderRadius: 4 },
  progIcon: { position: 'absolute', top: -10 },
  stepsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  stepCol: { flex: 1, alignItems: 'center', gap: 4 },
  stepDot: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center' },
  stepDotDone: { backgroundColor: '#0C831F' },
  stepLabel: { fontSize: 10, color: '#AAA', textAlign: 'center' },
  stepLabelDone: { color: '#0C831F', fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 12 },
  routeInfo: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  routeText: { flex: 1, fontSize: 11, color: '#666', lineHeight: 16 },
  partnerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  partnerAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF0D5', justifyContent: 'center', alignItems: 'center' },
  partnerInfo: { flex: 1 },
  partnerName: { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
  partnerSub: { fontSize: 12, color: '#888', marginTop: 2 },
  callBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: '#0C831F', justifyContent: 'center', alignItems: 'center' },
});
