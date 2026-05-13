import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Platform, StatusBar, ScrollView, TouchableOpacity, Switch, Alert, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp, Layout, useSharedValue, useAnimatedStyle, withSpring, withTiming, withRepeat, withDelay } from 'react-native-reanimated';
import { useAuth } from '../context/AuthContext';
import { Image } from 'expo-image';
import { getSellerOrders, updateOrderStatus as updateOrderApi, getSellerAnalytics } from '../services/orderService';

const { width } = Dimensions.get('window');

// Initial default data
const DEFAULT_WEEKLY_DATA = [
  { day: 'Mon', value: 0 },
  { day: 'Tue', value: 0 },
  { day: 'Wed', value: 0 },
  { day: 'Thu', value: 0 },
  { day: 'Fri', value: 0 },
  { day: 'Sat', value: 0 },
  { day: 'Sun', value: 0 },
];

const AnimatedBar = ({ value, max, index }: { value: number, max: number, index: number }) => {
  const height = useSharedValue(0);
  
  useEffect(() => {
    const percentage = (value / max) * 100;
    height.value = withDelay(index * 100 + 500, withSpring(percentage, { damping: 14, stiffness: 90 }));
  }, [value, max, index]);

  const rStyle = useAnimatedStyle(() => {
    return {
      height: `${height.value}%`,
    };
  });

  return (
    <View style={styles.chartBarCol}>
      <View style={styles.chartBarTrack}>
        <Animated.View style={[styles.chartBarFill, rStyle]} />
      </View>
    </View>
  );
};

export default function SellerDashboard() {
  const router = useRouter();
  const { logout, storeName, token } = useAuth();
  const [isOnline, setIsOnline] = useState(true);

  // Online Pulse Animation
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.5);

  useEffect(() => {
    if (isOnline) {
      pulseScale.value = withRepeat(withTiming(1.5, { duration: 1500 }), -1, false);
      pulseOpacity.value = withRepeat(withTiming(0, { duration: 1500 }), -1, false);
    } else {
      pulseScale.value = 1;
      pulseOpacity.value = 0;
    }
  }, [isOnline, pulseScale, pulseOpacity]);

  const pulseStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulseScale.value }],
      opacity: pulseOpacity.value,
    };
  });

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Exit seller dashboard?')) {
        logout();
        router.replace('/seller/login');
      }
    } else {
      Alert.alert('Logout', 'Exit seller dashboard?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => {
          logout();
          router.replace('/seller/login');
        }},
      ]);
    }
  };

  const [orders, setOrders] = useState<any[]>([]);
  const [weeklyData, setWeeklyData] = useState(DEFAULT_WEEKLY_DATA);
  const [todayRevenue, setTodayRevenue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchOrdersAndAnalytics();
  }, []);

  const fetchOrdersAndAnalytics = async () => {
    try {
      const [ordersRes, analyticsRes] = await Promise.all([
        getSellerOrders(token),
        getSellerAnalytics(token)
      ]);
      
      if (ordersRes.success) {
        setOrders(ordersRes.data);
      }
      
      if (analyticsRes.success) {
        setTodayRevenue(analyticsRes.data.todayRevenue);
        setWeeklyData(analyticsRes.data.weeklyData);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateOrderStatus = async (id: string, newStatus: string) => {
    try {
      const response = await updateOrderApi(id, newStatus, token);
      if (response.success) {
        setOrders(orders.map(o => o._id === id ? { ...o, status: newStatus } : o));
      }
    } catch (error) {
      if (Platform.OS === 'web') {
        window.alert('Failed to update order status');
      } else {
        Alert.alert('Error', 'Failed to update order status');
      }
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const maxChartValue = Math.max(...weeklyData.map(d => d.value), 10);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header Profile Section */}
      <Animated.View entering={FadeInDown.duration(600).springify()} style={styles.header}>
        <View style={styles.headerProfile}>
          <Image source={{ uri: 'https://i.pravatar.cc/150?img=68' }} style={styles.profileAvatar} />
          <View>
            <Text style={styles.greetingText}>Welcome back,</Text>
            <Text style={styles.storeNameText}>{storeName || 'TownBasket Seller'}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.headerActionBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color="#64748B" />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Status / Hero Card */}
        <Animated.View entering={FadeInDown.delay(100).duration(600).springify()} style={[styles.heroCard, isOnline ? styles.heroCardOnline : styles.heroCardOffline]}>
          <View style={styles.heroCardContent}>
            <View>
              <Text style={styles.heroSubText}>Today's Revenue</Text>
              <Text style={styles.heroMainText}>${todayRevenue.toFixed(2)}</Text>
              <View style={styles.trendContainer}>
                <Ionicons name="trending-up" size={16} color="#10B981" />
                <Text style={styles.trendText}>+12.5% from yesterday</Text>
              </View>
            </View>
            <View style={styles.statusToggleContainer}>
              <View style={styles.statusDotWrapper}>
                <Animated.View style={[styles.statusPulse, { backgroundColor: isOnline ? '#10B981' : '#94A3B8' }, pulseStyle]} />
                <View style={[styles.statusDot, { backgroundColor: isOnline ? '#10B981' : '#94A3B8' }]} />
              </View>
              <Text style={[styles.statusToggleText, { color: isOnline ? '#10B981' : '#64748B' }]}>
                {isOnline ? 'ONLINE' : 'OFFLINE'}
              </Text>
              <Switch
                value={isOnline}
                onValueChange={setIsOnline}
                trackColor={{ false: '#E2E8F0', true: '#A7F3D0' }}
                thumbColor={isOnline ? '#10B981' : '#F8FAFC'}
                style={{ transform: [{ scale: 0.9 }], marginLeft: 8 }}
              />
            </View>
          </View>
          {/* Abstract Decorations */}
          <View style={styles.abstractCircle1} />
          <View style={styles.abstractCircle2} />
        </Animated.View>

        {/* Quick Tools Grid */}
        <Animated.View entering={FadeInUp.delay(200).duration(600).springify()} style={styles.toolsGrid}>
          <TouchableOpacity style={styles.toolItem} onPress={() => router.push('/seller/add-product')}>
            <View style={[styles.toolIconBox, { backgroundColor: '#FFF0E8' }]}>
              <Ionicons name="add-circle" size={26} color="#FF6B35" />
            </View>
            <Text style={styles.toolLabel}>Add Item</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.toolItem} onPress={() => router.push('/seller/inventory')}>
            <View style={[styles.toolIconBox, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="cube" size={26} color="#F59E0B" />
            </View>
            <Text style={styles.toolLabel}>Inventory</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.toolItem} onPress={() => router.push('/seller/go-live')}>
            <View style={[styles.toolIconBox, { backgroundColor: '#FCE7F3' }]}>
              <Ionicons name="radio" size={26} color="#EC4899" />
            </View>
            <Text style={styles.toolLabel}>Broadcast</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.toolItem} onPress={() => router.push('/seller/analytics')}>
            <View style={[styles.toolIconBox, { backgroundColor: '#E0F2FE' }]}>
              <Ionicons name="bar-chart" size={26} color="#0EA5E9" />
            </View>
            <Text style={styles.toolLabel}>Analytics</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Weekly Chart */}
        <Animated.View entering={FadeInUp.delay(300).duration(600).springify()} style={styles.chartContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Weekly Sales</Text>
            <TouchableOpacity onPress={() => router.push('/seller/analytics')}><Text style={styles.seeAllBtn}>Details</Text></TouchableOpacity>
          </View>
          <View style={styles.chartInner}>
            {weeklyData.map((data, index) => (
              <View key={index} style={styles.chartCol}>
                <AnimatedBar value={data.value} max={maxChartValue} index={index} />
                <Text style={styles.chartDayText}>{data.day}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Active Orders */}
        <View style={styles.sectionHeaderMargin}>
          <Text style={styles.sectionTitle}>Live Orders</Text>
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>{orders.filter(o=>o.status !== 'READY').length} Active</Text>
          </View>
        </View>

        {!isOnline && (
          <Animated.View entering={FadeInUp} style={styles.offlineWarning}>
            <Ionicons name="moon" size={20} color="#FF6B35" />
            <Text style={styles.offlineWarningText}>You are offline. Toggle status to receive new orders.</Text>
          </Animated.View>
        )}

        {orders.map((order, index) => (
          <Animated.View 
            key={order._id} 
            entering={FadeInUp.delay(400 + index * 100).duration(500).springify()}
            layout={Layout.springify()}
            style={styles.orderCard}
          >
            <View style={styles.orderHeader}>
              <View style={styles.orderCustomerInfo}>
                <Image source={{ uri: order.user?.avatar || 'https://i.pravatar.cc/150?img=1' }} style={styles.customerAvatar} />
                <View>
                  <Text style={styles.customerName}>{order.user?.name || 'Customer'}</Text>
                  <Text style={styles.orderMetaText}>#{order._id.substring(0, 8)} • {formatTime(order.createdAt)}</Text>
                </View>
              </View>
              <View style={[styles.statusPill, 
                order.status === 'NEW' ? styles.statusPillNew : 
                order.status === 'PACKING' ? styles.statusPillPacking : styles.statusPillReady
              ]}>
                <Text style={[styles.statusPillText,
                  order.status === 'NEW' ? styles.statusTextNew : 
                  order.status === 'PACKING' ? styles.statusTextPacking : styles.statusTextReady
                ]}>{order.status}</Text>
              </View>
            </View>
            
            <View style={styles.orderDivider} />
            
            <View style={styles.orderDetailsRow}>
              <View>
                <Text style={styles.detailLabel}>Items</Text>
                <Text style={styles.detailValue}>{order.items?.length || 0}x</Text>
              </View>
              <View>
                <Text style={styles.detailLabel}>Total</Text>
                <Text style={styles.detailValueHighlight}>${order.totalAmount}</Text>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.orderActions}>
              {order.status === 'NEW' && (
                <>
                  <TouchableOpacity style={[styles.actionBtn, styles.actionBtnOutline]} onPress={() => updateOrderStatus(order._id, 'CANCELLED')}>
                    <Text style={styles.actionBtnOutlineText}>Decline</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, styles.actionBtnPrimary]} onPress={() => updateOrderStatus(order._id, 'PACKING')}>
                    <Ionicons name="checkmark-circle" size={18} color="#FFF" style={{marginRight: 6}} />
                    <Text style={styles.actionBtnPrimaryText}>Accept Order</Text>
                  </TouchableOpacity>
                </>
              )}
              {order.status === 'PACKING' && (
                <TouchableOpacity style={[styles.actionBtn, styles.actionBtnSecondary]} onPress={() => updateOrderStatus(order._id, 'READY')}>
                  <Ionicons name="cube" size={18} color="#FFF" style={{marginRight: 6}} />
                  <Text style={styles.actionBtnPrimaryText}>Mark Ready</Text>
                </TouchableOpacity>
              )}
              {order.status === 'READY' && (
                <View style={styles.readyStatusContainer}>
                  <Ionicons name="bicycle" size={20} color="#10B981" />
                  <Text style={styles.readyStatusText}>Waiting for Delivery Partner</Text>
                </View>
              )}
            </View>
          </Animated.View>
        ))}

        <View style={{height: 40}} />
      </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#F8FAFC',
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
  },
  headerProfile: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 14,
    borderWidth: 2,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  greetingText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 2,
  },
  storeNameText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 60,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
  },
  heroCard: {
    borderRadius: 28,
    padding: 24,
    marginBottom: 28,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#0C831F',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  heroCardOnline: {
    backgroundColor: '#0C831F', // TownBasket Green
  },
  heroCardOffline: {
    backgroundColor: '#334155', // Slate
    shadowColor: '#000',
    shadowOpacity: 0.1,
  },
  heroCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    zIndex: 10,
  },
  heroSubText: {
    color: '#A5B4FC',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  heroMainText: {
    color: '#FFF',
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  trendText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },
  statusToggleContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 12,
    borderRadius: 20,
    backdropFilter: 'blur(10px)',
  },
  statusDotWrapper: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusPulse: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusToggleText: {
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  abstractCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
    top: -50,
    right: -50,
  },
  abstractCircle2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(236, 72, 153, 0.1)',
    bottom: -40,
    left: 40,
  },
  toolsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  toolItem: {
    alignItems: 'center',
    width: '22%',
  },
  toolIconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  toolLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  chartContainer: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 24,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.03,
    shadowRadius: 16,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  sectionHeaderMargin: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  seeAllBtn: {
    color: '#FF6B35',
    fontWeight: '700',
    fontSize: 14,
  },
  badgeContainer: {
    backgroundColor: '#FFF0E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FF6B35',
    fontWeight: '800',
    fontSize: 12,
  },
  chartInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 160,
  },
  chartCol: {
    alignItems: 'center',
    flex: 1,
  },
  chartBarTrack: {
    width: 12,
    height: 120,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  chartBarFill: {
    width: '100%',
    backgroundColor: '#FF6B35',
    borderRadius: 6,
  },
  chartBarCol: {
    height: 120,
    justifyContent: 'flex-end',
    marginBottom: 12,
  },
  chartDayText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  offlineWarning: {
    flexDirection: 'row',
    backgroundColor: '#FFF0E8',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FFD1C1',
  },
  offlineWarningText: {
    color: '#FF6B35',
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  orderCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F8FAFC',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderCustomerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: '#F1F5F9',
  },
  customerName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  orderMetaText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  statusPillNew: { backgroundColor: '#FEF2F2' },
  statusPillPacking: { backgroundColor: '#EFF6FF' },
  statusPillReady: { backgroundColor: '#ECFDF5' },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statusTextNew: { color: '#EF4444' },
  statusTextPacking: { color: '#3B82F6' },
  statusTextReady: { color: '#10B981' },
  orderDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16,
  },
  orderDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  detailLabel: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  detailValueHighlight: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FF6B35',
  },
  orderActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  actionBtnOutline: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 12,
  },
  actionBtnOutlineText: {
    color: '#64748B',
    fontWeight: '700',
    fontSize: 14,
  },
  actionBtnPrimary: {
    backgroundColor: '#FF6B35',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  actionBtnSecondary: {
    backgroundColor: '#0EA5E9',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  actionBtnPrimaryText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  readyStatusContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECFDF5',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  readyStatusText: {
    color: '#059669',
    fontWeight: '700',
    fontSize: 14,
    marginLeft: 8,
  },
});
