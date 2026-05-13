import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, Platform, StatusBar,
  TouchableOpacity, ScrollView, Animated as RNAnimated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const ORDER_ID = '#LK' + Math.floor(100000 + Math.random() * 900000);

export default function OrderSuccessScreen() {
  const router = useRouter();
  const scaleAnim = useRef(new RNAnimated.Value(0)).current;
  const fadeAnim = useRef(new RNAnimated.Value(0)).current;

  useEffect(() => {
    RNAnimated.sequence([
      RNAnimated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 5 }),
      RNAnimated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const steps = [
    { icon: 'checkmark-circle', label: 'Order Placed', done: true },
    { icon: 'storefront', label: 'Accepted by Store', done: true },
    { icon: 'bicycle', label: 'Out for Delivery', done: false },
    { icon: 'home', label: 'Delivered', done: false },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Success Animation */}
        <View style={styles.successSection}>
          <RNAnimated.View style={[styles.outerRing, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.innerRing}>
              <Ionicons name="checkmark" size={56} color="#FFF" />
            </View>
          </RNAnimated.View>

          <RNAnimated.View style={{ opacity: fadeAnim, alignItems: 'center' }}>
            <Text style={styles.successTitle}>Order Placed! 🎉</Text>
            <Text style={styles.successSubtitle}>
              Your order will arrive in approximately
            </Text>
            <View style={styles.etaBadge}>
              <Ionicons name="flash" size={18} color="#FFF" />
              <Text style={styles.etaText}>10 - 15 minutes</Text>
            </View>
          </RNAnimated.View>
        </View>

        {/* Order Info Card */}
        <View style={styles.card}>
          <View style={styles.orderIdRow}>
            <Text style={styles.orderIdLabel}>Order ID</Text>
            <Text style={styles.orderId}>{ORDER_ID}</Text>
          </View>
          <View style={styles.divider} />
          {[
            { icon: 'location-outline', label: 'Deliver to', value: 'Home — Sector 14, Local Community' },
            { icon: 'card-outline', label: 'Payment', value: 'UPI / Google Pay' },
            { icon: 'time-outline', label: 'Estimated', value: '10-15 minutes' },
          ].map((row, i) => (
            <View key={i} style={styles.infoRow}>
              <View style={styles.infoRowLeft}>
                <Ionicons name={row.icon as any} size={18} color="#0C831F" />
                <Text style={styles.infoLabel}>{row.label}</Text>
              </View>
              <Text style={styles.infoValue} numberOfLines={1}>{row.value}</Text>
            </View>
          ))}
        </View>

        {/* Tracking Steps */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Live Order Status</Text>
          <View style={styles.stepsContainer}>
            {steps.map((step, index) => (
              <View key={index} style={styles.stepRow}>
                <View style={styles.stepLeft}>
                  <View style={[styles.stepIcon, step.done ? styles.stepIconDone : styles.stepIconPending]}>
                    <Ionicons name={step.icon as any} size={16} color={step.done ? '#FFF' : '#CCC'} />
                  </View>
                  {index < steps.length - 1 && (
                    <View style={[styles.stepLine, step.done && styles.stepLineDone]} />
                  )}
                </View>
                <Text style={[styles.stepLabel, step.done && styles.stepLabelDone]}>{step.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Delivery Partner */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Delivery Partner</Text>
          <View style={styles.partnerRow}>
            <View style={styles.partnerAvatar}>
              <Ionicons name="person" size={28} color="#0C831F" />
            </View>
            <View style={styles.partnerInfo}>
              <Text style={styles.partnerName}>Ramesh Kumar</Text>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={12} color="#FFD700" />
                <Text style={styles.ratingText}>4.9 · 1200+ deliveries</Text>
              </View>
            </View>
            <View style={styles.partnerActions}>
              <TouchableOpacity style={styles.partnerBtn}>
                <Ionicons name="call-outline" size={20} color="#0C831F" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.partnerBtn}>
                <Ionicons name="chatbubble-outline" size={20} color="#0C831F" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Actions */}
        <TouchableOpacity style={styles.trackBtn} onPress={() => router.push('/tracking')}>
          <Ionicons name="navigate-outline" size={20} color="#FFF" />
          <Text style={styles.trackBtnText}>Track on Live Map</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.homeBtn} onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.homeBtnText}>Continue Shopping</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2F5', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  scroll: { padding: 16, gap: 14, paddingBottom: 40 },
  successSection: { alignItems: 'center', paddingVertical: 32 },
  outerRing: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#C8E6C9', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  innerRing: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#0C831F', justifyContent: 'center', alignItems: 'center' },
  successTitle: { fontSize: 28, fontWeight: '900', color: '#1A1A1A', marginBottom: 8 },
  successSubtitle: { fontSize: 15, color: '#666', marginBottom: 14 },
  etaBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#0C831F', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 24 },
  etaText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 18 },
  orderIdRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  orderIdLabel: { fontSize: 14, color: '#888' },
  orderId: { fontSize: 14, fontWeight: '800', color: '#0C831F' },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginBottom: 14 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  infoRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoLabel: { fontSize: 13, color: '#555' },
  infoValue: { fontSize: 13, fontWeight: '600', color: '#222', maxWidth: '55%', textAlign: 'right' },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#1A1A1A', marginBottom: 16 },
  stepsContainer: {},
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 },
  stepLeft: { alignItems: 'center', marginRight: 16, width: 32 },
  stepIcon: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  stepIconDone: { backgroundColor: '#0C831F' },
  stepIconPending: { backgroundColor: '#F0F0F0' },
  stepLine: { width: 2, height: 24, backgroundColor: '#E0E0E0', marginVertical: 2 },
  stepLineDone: { backgroundColor: '#0C831F' },
  stepLabel: { fontSize: 14, color: '#AAA', paddingTop: 6 },
  stepLabelDone: { color: '#1A1A1A', fontWeight: '600' },
  partnerRow: { flexDirection: 'row', alignItems: 'center' },
  partnerAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#E5F6EB', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  partnerInfo: { flex: 1 },
  partnerName: { fontSize: 16, fontWeight: '700', color: '#1A1A1A', marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 12, color: '#888' },
  partnerActions: { flexDirection: 'row', gap: 10 },
  partnerBtn: { width: 42, height: 42, borderRadius: 21, borderWidth: 1.5, borderColor: '#0C831F', justifyContent: 'center', alignItems: 'center' },
  trackBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#0C831F', borderRadius: 14, height: 54, shadowColor: '#0C831F', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  trackBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  homeBtn: { borderRadius: 14, height: 50, borderWidth: 1.5, borderColor: '#0C831F', justifyContent: 'center', alignItems: 'center' },
  homeBtnText: { color: '#0C831F', fontSize: 16, fontWeight: '700' },
});
