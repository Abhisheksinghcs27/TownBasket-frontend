import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Platform, StatusBar, ScrollView, TouchableOpacity, ActivityIndicator, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInUp, Layout, useSharedValue, useAnimatedStyle, withSpring, withDelay } from 'react-native-reanimated';
import { useAuth } from '../context/AuthContext';
import { getSellerAnalytics, getSellerOrders } from '../services/orderService';

const AnimatedBar = ({ value, max, index, label }: { value: number, max: number, index: number, label: string }) => {
  const height = useSharedValue(0);
  
  useEffect(() => {
    const percentage = max > 0 ? (value / max) * 100 : 0;
    height.value = withDelay(index * 100 + 300, withSpring(percentage, { damping: 14, stiffness: 90 }));
  }, [value, max, index]);

  const rStyle = useAnimatedStyle(() => {
    return {
      height: `${height.value}%`,
    };
  });

  return (
    <View style={styles.chartCol}>
      <Text style={styles.chartBarValue}>${value.toFixed(0)}</Text>
      <View style={styles.chartBarTrack}>
        <Animated.View style={[styles.chartBarFill, rStyle]} />
      </View>
      <Text style={styles.chartDayText}>{label}</Text>
    </View>
  );
};

export default function AnalyticsScreen() {
  const router = useRouter();
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const { width } = useWindowDimensions();
  const isWebLarge = Platform.OS === 'web' && width >= 768;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [analyticsRes, ordersRes] = await Promise.all([
        getSellerAnalytics(token),
        getSellerOrders(token)
      ]);
      if (analyticsRes.success) setAnalytics(analyticsRes.data);
      if (ordersRes.success) setOrders(ordersRes.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const maxChartValue = analytics?.weeklyData ? Math.max(...analytics.weeklyData.map((d: any) => d.value), 10) : 10;
  
  const completedOrders = orders.filter(o => o.status === 'COMPLETED').length;
  const cancelledOrders = orders.filter(o => o.status === 'CANCELLED').length;
  const activeOrders = orders.filter(o => !['COMPLETED', 'CANCELLED'].includes(o.status)).length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Store Analytics</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FF6B35" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* Revenue Overview */}
          <Animated.View entering={FadeInUp.duration(600).springify()} style={styles.revenueCard}>
            <View style={styles.revenueHeader}>
              <Text style={styles.revenueTitle}>Total Revenue</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>This Week</Text>
              </View>
            </View>
            <Text style={styles.revenueAmount}>
              ${analytics?.weeklyData?.reduce((sum: number, day: any) => sum + day.value, 0).toFixed(2) || '0.00'}
            </Text>
            <View style={styles.trendRow}>
              <Ionicons name="trending-up" size={16} color="#10B981" />
              <Text style={styles.trendText}>+15.3% vs last week</Text>
            </View>
          </Animated.View>

          {/* Stats Grid */}
          <Animated.View entering={FadeInUp.delay(100).duration(600).springify()} style={styles.statsGrid}>
            <View style={[styles.statBox, isWebLarge && { width: '23%' }]}>
              <View style={[styles.statIconBox, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="cart" size={20} color="#3B82F6" />
              </View>
              <Text style={styles.statValue}>{orders.length}</Text>
              <Text style={styles.statLabel}>Total Orders</Text>
            </View>
            <View style={[styles.statBox, isWebLarge && { width: '23%' }]}>
              <View style={[styles.statIconBox, { backgroundColor: '#ECFDF5' }]}>
                <Ionicons name="checkmark-done-circle" size={20} color="#10B981" />
              </View>
              <Text style={styles.statValue}>{completedOrders}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={[styles.statBox, isWebLarge && { width: '23%' }]}>
              <View style={[styles.statIconBox, { backgroundColor: '#FFF0E8' }]}>
                <Ionicons name="bicycle" size={20} color="#FF6B35" />
              </View>
              <Text style={styles.statValue}>{activeOrders}</Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
            <View style={[styles.statBox, isWebLarge && { width: '23%' }]}>
              <View style={[styles.statIconBox, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="close-circle" size={20} color="#EF4444" />
              </View>
              <Text style={styles.statValue}>{cancelledOrders}</Text>
              <Text style={styles.statLabel}>Cancelled</Text>
            </View>
          </Animated.View>

          {/* Detailed Chart */}
          <Animated.View entering={FadeInUp.delay(200).duration(600).springify()} style={styles.chartContainer}>
            <Text style={styles.sectionTitle}>Daily Performance</Text>
            <View style={styles.chartInner}>
              {analytics?.weeklyData?.map((data: any, index: number) => (
                <AnimatedBar key={index} value={data.value} max={maxChartValue} index={index} label={data.day} />
              ))}
            </View>
          </Animated.View>

          {/* Recent Activity */}
          <Animated.View entering={FadeInUp.delay(300).duration(600).springify()} style={styles.activityContainer}>
            <Text style={styles.sectionTitle}>Insights & Tips</Text>
            <View style={styles.insightCard}>
              <View style={styles.insightIconBox}>
                <Ionicons name="bulb" size={24} color="#F59E0B" />
              </View>
              <View style={styles.insightContent}>
                <Text style={styles.insightTitle}>Peak Hours Detected</Text>
                <Text style={styles.insightDesc}>Most of your orders come between 6 PM and 8 PM. Consider running a quick-sale then!</Text>
              </View>
            </View>
            <View style={styles.insightCard}>
              <View style={[styles.insightIconBox, { backgroundColor: '#F0FDF4' }]}>
                <Ionicons name="star" size={24} color="#10B981" />
              </View>
              <View style={styles.insightContent}>
                <Text style={styles.insightTitle}>Top Selling Category</Text>
                <Text style={styles.insightDesc}>Your fresh produce is performing 20% better than average this week.</Text>
              </View>
            </View>
          </Animated.View>
          
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backBtn: {
    padding: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
  },
  revenueCard: {
    backgroundColor: '#0F172A',
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  revenueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  revenueTitle: {
    color: '#94A3B8',
    fontSize: 15,
    fontWeight: '600',
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '600',
  },
  revenueAmount: {
    color: '#FFF',
    fontSize: 40,
    fontWeight: '900',
    marginBottom: 8,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  trendText: {
    color: '#10B981',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statBox: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  statIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  chartContainer: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.03,
    shadowRadius: 16,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 24,
  },
  chartInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 180,
  },
  chartCol: {
    alignItems: 'center',
    flex: 1,
  },
  chartBarTrack: {
    width: 24,
    height: 120,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  chartBarFill: {
    width: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 12,
  },
  chartBarValue: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
  },
  chartDayText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  activityContainer: {
    marginBottom: 20,
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    alignItems: 'center',
  },
  insightIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  insightDesc: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
});
