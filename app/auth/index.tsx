import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator, useWindowDimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp, FadeInLeft, FadeInRight, useSharedValue, useAnimatedStyle, withTiming, withRepeat, Easing, Layout, withSpring } from 'react-native-reanimated';
import { useAuth } from '../context/AuthContext';

// A simple animated input to handle focus states cleanly
const AnimatedInput = ({ icon, placeholder, value, onChangeText, secureTextEntry = false, autoFocus = false, keyboardType = 'default' }: any) => {
  const [isFocused, setIsFocused] = useState(false);
  const scale = useSharedValue(1);
  
  const animatedStyle = useAnimatedStyle(() => {
    return {
      borderColor: withTiming(isFocused ? '#FF6B35' : 'rgba(255,255,255,0.1)', { duration: 200 }),
      transform: [{ scale: scale.value }],
      backgroundColor: withTiming(isFocused ? 'rgba(255, 107, 53, 0.05)' : 'rgba(15, 23, 42, 0.6)', { duration: 200 }),
    };
  });

  return (
    <Animated.View style={[styles.inputWrapper, animatedStyle]}>
      <Ionicons name={icon} size={20} color={isFocused ? '#FF6B35' : '#64748B'} style={{ marginRight: 12 }} />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#64748B"
        secureTextEntry={secureTextEntry}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => { setIsFocused(true); scale.value = withSpring(1.02); }}
        onBlur={() => { setIsFocused(false); scale.value = withSpring(1); }}
        autoFocus={autoFocus}
        keyboardType={keyboardType}
        autoCapitalize="none"
      />
    </Animated.View>
  );
};

export default function AuthScreen() {
  const router = useRouter();
  const { setAsBuyer } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const { authService } = require('../services/authService'); 
  const { width, height } = useWindowDimensions();
  const isLargeScreen = width >= 800;

  // Floating background animation
  const floatY = useSharedValue(0);
  useEffect(() => {
    floatY.value = withRepeat(
      withTiming(20, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, []);

  const floatingStyle1 = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }, { scale: 1 + floatY.value / 100 }],
  }));
  const floatingStyle2 = useAnimatedStyle(() => ({
    transform: [{ translateY: -floatY.value }, { scale: 1 - floatY.value / 100 }],
  }));

  const handleSubmit = async () => {
    if (!email || !password || (!isLogin && !name)) return;
    setLoading(true);
    try {
      if (isLogin) {
        const res = await authService.login({ email, password });
        if (res.data?.accessToken) {
          setAsBuyer(res.data.user?.name || 'User', res.data.user?.phone || '', res.data.accessToken);
          router.replace('/(tabs)');
        }
      } else {
        const res = await authService.register({ name, email, password, roleName: 'buyer' });
        if (res.data) {
          setIsLogin(true); 
        }
      }
    } catch (error: any) {
      alert(error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const BrandingContent = () => (
    <Animated.View entering={FadeInLeft.duration(800).springify()} style={isLargeScreen ? styles.largeBranding : styles.logoSection}>
      <Animated.View style={[styles.logoBox, floatingStyle1]}>
        <Ionicons name="basket" size={48} color="#FFF" />
      </Animated.View>
      <Text style={[styles.appName, isLargeScreen && { fontSize: 48 }]}>TownBasket</Text>
      <Text style={[styles.tagline, isLargeScreen && { fontSize: 18, maxWidth: 300, textAlign: 'left' }]}>
        Your neighborhood's freshest items, delivered in 10 minutes.
      </Text>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Dynamic Background Glows */}
      <Animated.View style={[styles.glow1, floatingStyle1]} />
      <Animated.View style={[styles.glow2, floatingStyle2]} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <View style={styles.header}>
            <TouchableOpacity style={styles.skipBtn} onPress={() => router.replace('/(tabs)')}>
              <Text style={styles.skipText}>Skip to Home</Text>
              <Ionicons name="arrow-forward" size={14} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <View style={isLargeScreen ? styles.splitLayout : styles.mobileLayout}>
            {/* Branding - Left Side on Web, Top on Mobile */}
            <BrandingContent />

            {/* Glassmorphic Form Card - Right Side on Web, Bottom on Mobile */}
            <Animated.View entering={isLargeScreen ? FadeInRight.duration(800).springify() : FadeInUp.delay(300).springify()} style={[styles.card, isLargeScreen && { marginLeft: 60 }]}>
              {/* Tab Switcher */}
              <View style={styles.tabRow}>
                {['Login', 'Sign Up'].map((tab, i) => {
                  const isActive = isLogin === (i === 0);
                  return (
                    <TouchableOpacity key={tab} style={styles.tab} onPress={() => setIsLogin(i === 0)}>
                      {isActive && <Animated.View layout={Layout.springify()} style={styles.activeTabIndicator} />}
                      <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.formTitle}>{isLogin ? 'Welcome back' : 'Create an account'}</Text>
              <Text style={styles.formSubtitle}>{isLogin ? 'Log in to access your saved addresses & orders' : 'Join TownBasket for the fastest local delivery'}</Text>

              <View style={styles.form}>
                {!isLogin && (
                  <Animated.View entering={FadeInDown.duration(300)} layout={Layout.springify()}>
                    <Text style={styles.inputLabel}>Full Name</Text>
                    <AnimatedInput icon="person-outline" placeholder="John Doe" value={name} onChangeText={setName} />
                  </Animated.View>
                )}

                <Animated.View layout={Layout.springify()}>
                  <Text style={styles.inputLabel}>Email Address</Text>
                  <AnimatedInput icon="mail-outline" placeholder="name@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" />
                </Animated.View>

                <Animated.View layout={Layout.springify()}>
                  <Text style={styles.inputLabel}>Password</Text>
                  <AnimatedInput icon="lock-closed-outline" placeholder="••••••••" value={password} onChangeText={setPassword} secureTextEntry />
                </Animated.View>

                {isLogin && (
                  <TouchableOpacity style={styles.forgotBtn}>
                    <Text style={styles.forgotText}>Forgot password?</Text>
                  </TouchableOpacity>
                )}

                <Animated.View layout={Layout.springify()} style={{ marginTop: 10 }}>
                  <TouchableOpacity 
                    style={[styles.ctaBtn, (!email || !password) && styles.ctaBtnDisabled]} 
                    onPress={handleSubmit} 
                    disabled={!email || !password || loading}
                  >
                    {loading ? <ActivityIndicator color="#FFF" /> : (
                      <>
                        <Text style={styles.ctaBtnText}>{isLogin ? 'Log In' : 'Sign Up'}</Text>
                        <Ionicons name="arrow-forward" size={18} color="#FFF" />
                      </>
                    )}
                  </TouchableOpacity>
                </Animated.View>
              </View>

              {/* Social Logins */}
              <Animated.View layout={Layout.springify()} style={styles.socialSection}>
                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
                  <View style={styles.dividerLine} />
                </View>

                <View style={styles.socialRow}>
                  <TouchableOpacity style={styles.socialBtn} onPress={() => router.replace('/(tabs)')}>
                    <Ionicons name="logo-google" size={20} color="#FFF" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.socialBtn} onPress={() => router.replace('/(tabs)')}>
                    <Ionicons name="logo-apple" size={20} color="#FFF" />
                  </TouchableOpacity>
                </View>
              </Animated.View>

              {/* Seller Link */}
              <Animated.View layout={Layout.springify()} style={styles.sellerLinkContainer}>
                <Text style={styles.sellerPrompt}>Are you a local store owner?</Text>
                <TouchableOpacity onPress={() => router.push('/seller/login')} style={styles.sellerBtn}>
                  <Text style={styles.sellerBtnText}>Become a Seller</Text>
                  <Ionicons name="chevron-forward" size={14} color="#FF6B35" />
                </TouchableOpacity>
              </Animated.View>

            </Animated.View>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#050B14' // Deep rich dark tone
  },
  glow1: {
    position: 'absolute',
    width: 400,
    height: 400,
    backgroundColor: 'rgba(255, 107, 53, 0.15)', // TownBasket Orange
    borderRadius: 200,
    top: -100,
    left: -100,
    ...Platform.select({ web: { filter: 'blur(80px)' } as any, default: {} }),
  },
  glow2: {
    position: 'absolute',
    width: 350,
    height: 350,
    backgroundColor: 'rgba(12, 131, 31, 0.15)', // TownBasket Green
    borderRadius: 175,
    bottom: -50,
    right: -100,
    ...Platform.select({ web: { filter: 'blur(80px)' } as any, default: {} }),
  },
  scroll: { 
    flexGrow: 1, 
    paddingHorizontal: 24, 
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingVertical: 16,
    width: '100%',
    maxWidth: 1200,
    position: 'absolute',
    top: Platform.OS === 'web' ? 20 : 40,
    zIndex: 10,
    right: 24,
  },
  skipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  skipText: { 
    color: '#94A3B8', 
    fontWeight: '600', 
    fontSize: 13 
  },
  splitLayout: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 1000,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 60,
  },
  mobileLayout: {
    flexDirection: 'column',
    width: '100%',
    alignItems: 'center',
    marginTop: 80,
  },
  logoSection: { 
    alignItems: 'center', 
    marginBottom: 40,
    width: '100%',
  },
  largeBranding: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingRight: 40,
  },
  logoBox: { 
    width: 80, 
    height: 80, 
    borderRadius: 24, 
    backgroundColor: '#FF6B35', 
    justifyContent: 'center', 
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  appName: { 
    fontSize: 36, 
    fontWeight: '900', 
    color: '#F8FAFC', 
    letterSpacing: -1,
    marginBottom: 12,
  },
  tagline: { 
    fontSize: 16, 
    color: '#94A3B8', 
    letterSpacing: 0.2,
    textAlign: 'center',
    lineHeight: 24,
  },
  card: { 
    backgroundColor: 'rgba(30, 41, 59, 0.6)', 
    borderRadius: 32, 
    padding: 32, 
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 10,
    width: '100%',
    maxWidth: 480,
    ...Platform.select({ web: { backdropFilter: 'blur(20px)' } as any, default: {} }),
  },
  tabRow: { 
    flexDirection: 'row', 
    backgroundColor: 'rgba(15, 23, 42, 0.8)', 
    borderRadius: 16, 
    padding: 6, 
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  tab: { 
    flex: 1, 
    paddingVertical: 14, 
    alignItems: 'center', 
    borderRadius: 12,
    position: 'relative',
    justifyContent: 'center',
  },
  activeTabIndicator: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(255, 107, 53, 0.15)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.3)',
  },
  tabText: { 
    fontSize: 14, 
    color: '#64748B', 
    fontWeight: '600',
    zIndex: 1,
  },
  tabTextActive: { 
    color: '#FF6B35', 
    fontWeight: '800' 
  },
  formTitle: { 
    fontSize: 26, 
    fontWeight: '800', 
    color: '#F8FAFC', 
    marginBottom: 8 
  },
  formSubtitle: { 
    fontSize: 14, 
    color: '#94A3B8', 
    marginBottom: 32, 
    lineHeight: 22 
  },
  form: {
    gap: 20,
  },
  inputLabel: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: '#CBD5E1', 
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1.5, 
    borderRadius: 16, 
    backgroundColor: 'rgba(15, 23, 42, 0.6)', 
    height: 60, 
    paddingHorizontal: 20,
  },
  input: { 
    flex: 1, 
    fontSize: 16, 
    color: '#F8FAFC', 
    fontWeight: '600',
    ...Platform.select({ web: { outlineStyle: 'none' } as any, default: {} })
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    paddingVertical: 4,
  },
  forgotText: {
    color: '#FF6B35',
    fontSize: 13,
    fontWeight: '700',
  },
  ctaBtn: { 
    backgroundColor: '#FF6B35', 
    borderRadius: 16, 
    height: 60, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 12, 
    shadowColor: '#FF6B35', 
    shadowOffset: { width: 0, height: 8 }, 
    shadowOpacity: 0.4, 
    shadowRadius: 20, 
    elevation: 8 
  },
  ctaBtnDisabled: { 
    backgroundColor: 'rgba(255, 107, 53, 0.4)', 
    shadowOpacity: 0, 
    elevation: 0 
  },
  ctaBtnText: { 
    color: '#FFF', 
    fontSize: 16, 
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  socialSection: {
    marginTop: 36,
  },
  dividerRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 28,
  },
  dividerLine: { 
    flex: 1, 
    height: 1, 
    backgroundColor: 'rgba(255,255,255,0.1)' 
  },
  dividerText: { 
    fontSize: 11, 
    fontWeight: '800',
    color: '#64748B', 
    marginHorizontal: 16,
    letterSpacing: 1.5,
  },
  socialRow: { 
    flexDirection: 'row', 
    gap: 16, 
  },
  socialBtn: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.1)', 
    borderRadius: 16, 
    height: 56, 
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  sellerLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
    gap: 8,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  sellerPrompt: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '500',
  },
  sellerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sellerBtnText: {
    color: '#FF6B35',
    fontWeight: '800',
    fontSize: 14,
  }
});
