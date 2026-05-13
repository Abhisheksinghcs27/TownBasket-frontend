import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, SafeAreaView, Platform, StatusBar, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, FadeInRight, FadeInUp, withSpring, useAnimatedStyle, useSharedValue, withDelay, withTiming, withRepeat, Easing, Layout } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';

// Mock Data
const STATS = [
  { id: 1, title: 'Total Revenue', value: '$24,590', trend: '+12.5%', icon: 'wallet', color: '#6C5CE7' },
  { id: 2, title: 'Active Users', value: '8,432', trend: '+5.2%', icon: 'people', color: '#00CEC9' },
  { id: 3, title: 'New Orders', value: '1,245', trend: '-2.4%', icon: 'cart', color: '#FF7675' },
  { id: 4, title: 'Conversion', value: '4.8%', trend: '+1.1%', icon: 'stats-chart', color: '#FDCB6E' },
];

const RECENT_ACTIVITY = [
  { id: '1', title: 'Payment received', subtitle: 'From John Doe', amount: '+$120.00', time: '10 mins ago', type: 'positive' },
  { id: '2', title: 'Refund processed', subtitle: 'Order #3492', amount: '-$45.00', time: '1 hour ago', type: 'negative' },
  { id: '3', title: 'New Subscription', subtitle: 'Pro Plan', amount: '+$99.00', time: '2 hours ago', type: 'positive' },
  { id: '4', title: 'Server upgrade', subtitle: 'AWS Billing', amount: '-$250.00', time: '5 hours ago', type: 'negative' },
];

const CHART_DATA = [40, 60, 30, 80, 50, 90, 70];

const AnimatedBar = ({ value, index }: { value: number, index: number }) => {
  const height = useSharedValue(0);
  
  useEffect(() => {
    height.value = withDelay(index * 100 + 500, withSpring(value, { damping: 12, stiffness: 90 }));
  }, [index, value, height]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      height: `${height.value}%`,
    };
  });

  return (
    <View style={styles.barContainer}>
      <Animated.View style={[styles.bar, animatedStyle]} />
    </View>
  );
};

export default function ModernDashboard() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWebLarge = Platform.OS === 'web' && width >= 768;

  // Floating animation for abstract circles
  const floatValue = useSharedValue(0);
  useEffect(() => {
    floatValue.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, []);

  const animatedCircle1 = useAnimatedStyle(() => ({
    transform: [{ translateY: floatValue.value * -15 }, { translateX: floatValue.value * 10 }],
  }));

  const animatedCircle2 = useAnimatedStyle(() => ({
    transform: [{ translateY: floatValue.value * 20 }, { translateX: floatValue.value * -15 }],
  }));

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(600).springify()} style={styles.header}>
          <View>
            <Text style={styles.headerGreeting}>Good Morning,</Text>
            <Text style={styles.headerTitle}>Alex Carter</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileBtn} 
            onPress={() => router.back()}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Go back from profile"
          >
            <Image 
              source={{ uri: 'https://i.pravatar.cc/150?img=11' }} 
              style={styles.profileImage} 
            />
            <View style={styles.onlineBadge} />
          </TouchableOpacity>
        </Animated.View>

        {/* Balance Card */}
        <Animated.View entering={FadeInDown.delay(200).duration(600).springify()} style={styles.balanceCard}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <TouchableOpacity 
              style={styles.moreBtn}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="More balance options"
            >
              <Ionicons name="ellipsis-horizontal" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.balanceAmount}>$48,294.00</Text>
          <View style={styles.balanceFooter}>
            <View style={styles.trendBadge}>
              <Ionicons name="arrow-up" size={14} color="#00CEC9" />
              <Text style={styles.trendText}>+14.5% this month</Text>
            </View>
          </View>
          
          {/* Abstract background elements */}
          <Animated.View style={[styles.circle1, animatedCircle1]} />
          <Animated.View style={[styles.circle2, animatedCircle2]} />
        </Animated.View>

        {/* Action Buttons */}
        <Animated.View entering={FadeInDown.delay(400).duration(600).springify()} style={styles.actionRow}>
          {['Send', 'Receive', 'Top Up', 'More'].map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.actionBtn}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={item}
            >
              <View style={styles.actionIconBox}>
                <Ionicons 
                  name={index === 0 ? 'send' : index === 1 ? 'download' : index === 2 ? 'add' : 'grid'} 
                  size={24} 
                  color="#2D3436" 
                />
              </View>
              <Text style={styles.actionText}>{item}</Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Stats Grid */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Overview</Text>
        </View>
        <View style={styles.statsGrid}>
          {STATS.map((stat, index) => (
            <Animated.View 
              key={stat.id} 
              entering={FadeInRight.delay(400 + index * 100).duration(500).springify()} 
              style={[styles.statCard, isWebLarge && { flexBasis: '23%' }]}
            >
              <View style={[styles.statIconBox, { backgroundColor: `${stat.color}15` }]}>
                <Ionicons name={stat.icon as any} size={22} color={stat.color} />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statTitle}>{stat.title}</Text>
              <View style={styles.statTrendRow}>
                <Ionicons name={stat.trend.startsWith('+') ? 'trending-up' : 'trending-down'} size={14} color={stat.trend.startsWith('+') ? '#00b894' : '#d63031'} />
                <Text style={[styles.statTrend, { color: stat.trend.startsWith('+') ? '#00b894' : '#d63031', marginLeft: 4 }]}>
                  {stat.trend}
                </Text>
              </View>
            </Animated.View>
          ))}
        </View>

        {/* Chart Section */}
        <Animated.View entering={FadeInUp.delay(800).duration(600).springify()} style={styles.chartSection}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartTitle}>Revenue Analytics</Text>
              <Text style={styles.chartSubtitle}>Last 7 Days</Text>
            </View>
            <TouchableOpacity 
              style={styles.chartPeriodBtn}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Change chart period"
            >
              <Text style={styles.chartPeriodText}>Weekly</Text>
              <Ionicons name="chevron-down" size={14} color="#64748B" />
            </TouchableOpacity>
          </View>
          <View style={styles.chart}>
            {CHART_DATA.map((value, index) => (
              <AnimatedBar key={index} value={value} index={index} />
            ))}
          </View>
          <View style={styles.chartLabels}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
              <Text key={i} style={styles.chartLabelText}>{day}</Text>
            ))}
          </View>
        </Animated.View>

        {/* Recent Activity */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <TouchableOpacity
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="See all recent activity"
          >
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        
        {RECENT_ACTIVITY.map((item, index) => (
          <Animated.View 
            key={item.id} 
            entering={FadeInUp.delay(1000 + index * 100).duration(500).springify()}
            layout={Layout.springify()}
            style={styles.activityItem}
          >
            <View style={[styles.activityIconBox, { backgroundColor: item.type === 'positive' ? '#E8F8F5' : '#FDEDEC' }]}>
              <Ionicons 
                name={item.type === 'positive' ? 'arrow-down' : 'arrow-up'} 
                size={20} 
                color={item.type === 'positive' ? '#1ABC9C' : '#E74C3C'} 
              />
            </View>
            <View style={styles.activityInfo}>
              <Text style={styles.activityTitle}>{item.title}</Text>
              <Text style={styles.activitySubtitle}>{item.time} • {item.subtitle}</Text>
            </View>
            <Text style={[styles.activityAmount, { color: item.type === 'positive' ? '#1ABC9C' : '#2D3436' }]}>
              {item.amount}
            </Text>
          </Animated.View>
        ))}

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  contentContainer: {
    padding: 24,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 20 : 20,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  headerGreeting: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 4,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  profileBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E2E8F0',
    borderWidth: 2,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 26,
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  balanceCard: {
    backgroundColor: '#0F172A',
    borderRadius: 32,
    padding: 28,
    marginBottom: 32,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 10,
    position: 'relative',
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    zIndex: 10,
  },
  balanceLabel: {
    color: '#94A3B8',
    fontSize: 15,
    fontWeight: '600',
  },
  moreBtn: {
    padding: 4,
  },
  balanceAmount: {
    color: '#FFF',
    fontSize: 42,
    fontWeight: '900',
    marginBottom: 20,
    zIndex: 10,
    letterSpacing: -1,
  },
  balanceFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 206, 201, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  trendText: {
    color: '#00CEC9',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  circle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    top: -60,
    right: -40,
  },
  circle2: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    bottom: -100,
    right: 60,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 36,
  },
  actionBtn: {
    alignItems: 'center',
  },
  actionIconBox: {
    width: 64,
    height: 64,
    borderRadius: 24,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  actionText: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
  },
  seeAllText: {
    color: '#4F46E5',
    fontSize: 14,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  statCard: {
    flexBasis: '48%',
    minWidth: 150,
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 6,
  },
  statTitle: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 10,
    fontWeight: '500',
  },
  statTrendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statTrend: {
    fontSize: 12,
    fontWeight: '700',
  },
  chartSection: {
    backgroundColor: '#FFF',
    borderRadius: 28,
    padding: 24,
    marginBottom: 36,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 3,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  chartPeriodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  chartPeriodText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginRight: 4,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 160,
    paddingHorizontal: 8,
  },
  barContainer: {
    flex: 1,
    marginHorizontal: 4,
    height: 160,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    overflow: 'hidden',
  },
  bar: {
    width: '100%',
    backgroundColor: '#4F46E5',
    borderRadius: 8,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingHorizontal: 8,
  },
  chartLabelText: {
    fontSize: 12,
    color: '#94A3B8',
    flex: 1,
    textAlign: 'center',
    fontWeight: '600',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#F8FAFC',
  },
  activityIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  activitySubtitle: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  activityAmount: {
    fontSize: 16,
    fontWeight: '800',
  },
});
