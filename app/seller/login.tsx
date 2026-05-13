import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator, useWindowDimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp, FadeInLeft, FadeInRight, useSharedValue, useAnimatedStyle, withTiming, Layout, withRepeat, Easing, withSpring } from 'react-native-reanimated';

const OTP_LENGTH = 6;

const SELLER_PERKS = [
  { icon: 'storefront', label: 'Your own digital store' },
  { icon: 'flash', label: '10-min delivery network' },
  { icon: 'trending-up', label: 'Live sales & analytics' },
  { icon: 'cash', label: 'Daily payouts' },
];

const AnimatedInput = ({ icon, placeholder, value, onChangeText, autoFocus = false, keyboardType = 'default', maxLength }: any) => {
  const [isFocused, setIsFocused] = useState(false);
  const scale = useSharedValue(1);
  
  const animatedStyle = useAnimatedStyle(() => {
    return {
      borderColor: withTiming(isFocused ? '#10B981' : 'rgba(255,255,255,0.1)', { duration: 200 }),
      transform: [{ scale: scale.value }],
      backgroundColor: withTiming(isFocused ? 'rgba(16, 185, 129, 0.05)' : 'rgba(15, 23, 42, 0.6)', { duration: 200 }),
    };
  });

  return (
    <Animated.View style={[styles.inputWrapper, animatedStyle]}>
      {icon && <Ionicons name={icon} size={20} color={isFocused ? '#10B981' : '#64748B'} style={{ marginRight: 12 }} />}
      {keyboardType === 'phone-pad' && (
        <>
          <Text style={styles.flag}>🇮🇳</Text>
          <Text style={styles.countryCode}>+91</Text>
          <View style={styles.codeDivider} />
        </>
      )}
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#64748B"
        value={value}
        onChangeText={onChangeText}
        onFocus={() => { setIsFocused(true); scale.value = withSpring(1.02); }}
        onBlur={() => { setIsFocused(false); scale.value = withSpring(1); }}
        autoFocus={autoFocus}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoCapitalize="words"
      />
    </Animated.View>
  );
};

export default function SellerLoginScreen() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1=intro, 2=phone, 3=otp
  const [isRegistering, setIsRegistering] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [storeName, setStoreName] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState(false);
  const [loading, setLoading] = useState(false);
  const otpRefs = useRef<(TextInput | null)[]>([]);
  const { width } = useWindowDimensions();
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

  const handleSendOtp = () => {
    if (phone.length < 10 || (isRegistering && (!storeName || !fullName))) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep(3); }, 1500);
  };

  const handleOtpChange = (value: string, index: number) => {
    if (otpError) setOtpError(false);
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < OTP_LENGTH - 1) otpRefs.current[index + 1]?.focus();
    if (newOtp.every(d => d !== '')) handleVerify(newOtp.join(''));
  };

  const handleOtpKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) otpRefs.current[index - 1]?.focus();
  };

  const handleVerify = (code?: string) => {
    const final = code || otp.join('');
    if (final.length < OTP_LENGTH) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // Mock validation logic
      if (final !== '123456') {
        setOtpError(true);
        // Clear inputs on error
        setOtp(['', '', '', '', '', '']);
        otpRefs.current[0]?.focus();
      } else {
        router.replace('/seller');
      }
    }, 1500);
  };

  const LeftHeroPanel = () => (
    <Animated.View entering={FadeInLeft.duration(800).springify()} style={isLargeScreen ? styles.largeHero : styles.heroSection}>
      <Animated.View style={[styles.heroIconBox, floatingStyle1]}>
        <Ionicons name="storefront" size={48} color="#FFF" />
      </Animated.View>
      <Text style={[styles.heroTitle, isLargeScreen && { fontSize: 48, textAlign: 'left' }]}>Sell on TownBasket</Text>
      <Text style={[styles.heroSubtitle, isLargeScreen && { textAlign: 'left', maxWidth: 350, fontSize: 18 }]}>
        Join 10,000+ local sellers and grow your business with instant 10-minute delivery in your neighborhood.
      </Text>

      {isLargeScreen && (
         <View style={styles.perkGrid}>
          {SELLER_PERKS.map((perk, i) => (
            <Animated.View key={i} entering={FadeInLeft.delay(200 + i * 100).springify()} style={styles.perkCard}>
              <View style={styles.perkIconLarge}>
                <Ionicons name={perk.icon as any} size={24} color="#10B981" />
              </View>
              <Text style={styles.perkLabelLarge}>{perk.label}</Text>
            </Animated.View>
          ))}
         </View>
      )}
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Glows (Green theme for Sellers) */}
      <Animated.View style={[styles.glow1, floatingStyle1]} />
      <Animated.View style={[styles.glow2, floatingStyle2]} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          
          <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => step === 1 ? router.back() : setStep(s => (s - 1) as any)}>
              <Ionicons name="arrow-back" size={20} color="#10B981" />
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
          </View>

          <View style={isLargeScreen ? styles.splitLayout : styles.mobileLayout}>
            {/* Hero Section */}
            {step === 1 && <LeftHeroPanel />}

            {/* Action Card */}
            <Animated.View 
              entering={isLargeScreen ? FadeInRight.duration(800).springify() : FadeInUp.delay(300).springify()} 
              style={[styles.card, isLargeScreen && { marginLeft: 60 }]}
            >
              {/* Step 1 — Intro */}
              {step === 1 && (
                <Animated.View layout={Layout.springify()}>
                  {!isLargeScreen && (
                    <>
                      <Text style={styles.mobileSectionTitle}>Why sell with us?</Text>
                      {SELLER_PERKS.map((perk, i) => (
                        <View key={i} style={styles.perkRow}>
                          <View style={styles.perkIcon}>
                            <Ionicons name={perk.icon as any} size={18} color="#10B981" />
                          </View>
                          <Text style={styles.perkLabel}>{perk.label}</Text>
                          <Ionicons name="checkmark-circle" size={18} color="#0C831F" />
                        </View>
                      ))}
                    </>
                  )}

                  <View style={styles.statsRow}>
                    {[
                      { val: '10K+', label: 'Active Sellers' },
                      { val: '₹50K', label: 'Avg Earnings' },
                      { val: '4.8★', label: 'Seller Rating' },
                    ].map((s, i) => (
                      <View key={i} style={styles.statBox}>
                        <Text style={styles.statVal}>{s.val}</Text>
                        <Text style={styles.statLabel}>{s.label}</Text>
                      </View>
                    ))}
                  </View>

                  <TouchableOpacity style={styles.ctaBtn} onPress={() => { setIsRegistering(true); setStep(2); }}>
                    <Text style={styles.ctaBtnText}>Start Selling Now</Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFF" />
                  </TouchableOpacity>

                  <Text style={styles.existingText}>
                    Already a seller?{' '}
                    <Text style={styles.existingLink} onPress={() => { setIsRegistering(false); setStep(2); }}>Login to Dashboard</Text>
                  </Text>
                </Animated.View>
              )}

              {/* Step 2 — Details */}
              {step === 2 && (
                <Animated.View entering={FadeInRight.springify().damping(14)} layout={Layout.springify()}>
                  <View style={styles.stepHeader}>
                    <View style={styles.stepIconBox}>
                      <Ionicons name={isRegistering ? "business" : "log-in"} size={32} color="#FFF" />
                    </View>
                    <Text style={styles.stepTitle}>{isRegistering ? 'Register Store' : 'Login to Dashboard'}</Text>
                    <Text style={styles.stepSubtitle}>{isRegistering ? 'Enter your business info to get started' : 'Enter your registered mobile number'}</Text>
                  </View>

                  {isRegistering && (
                    <Animated.View layout={Layout.springify()} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Full Name</Text>
                      <AnimatedInput icon="person-outline" placeholder="e.g. Rahul Sharma" value={fullName} onChangeText={setFullName} />
                    </Animated.View>
                  )}

                  {isRegistering && (
                    <Animated.View layout={Layout.springify()} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Store / Business Name</Text>
                      <AnimatedInput icon="storefront-outline" placeholder="e.g. TownBasket Seller" value={storeName} onChangeText={setStoreName} />
                    </Animated.View>
                  )}

                  {isRegistering && (
                    <Animated.View layout={Layout.springify()} style={styles.inputGroup}>
                      <Text style={styles.inputLabel}>Email Address</Text>
                      <AnimatedInput icon="mail-outline" placeholder="e.g. store@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" />
                    </Animated.View>
                  )}

                  <Animated.View layout={Layout.springify()} style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Registered Mobile Number</Text>
                    <AnimatedInput placeholder="10-digit number" keyboardType="phone-pad" maxLength={10} value={phone} onChangeText={setPhone} />
                  </Animated.View>

                  {isRegistering && (
                    <Animated.View layout={Layout.springify()} style={styles.noteBox}>
                      <Ionicons name="information-circle-outline" size={16} color="#10B981" />
                      <Text style={styles.noteText}>GST registration is optional for sellers below ₹40L turnover</Text>
                    </Animated.View>
                  )}

                  <Animated.View layout={Layout.springify()} style={{ marginTop: 10 }}>
                    <TouchableOpacity
                      style={[styles.ctaBtn, ((isRegistering && (!storeName || !fullName)) || phone.length < 10) && styles.ctaBtnDisabled]}
                      onPress={handleSendOtp}
                      disabled={(isRegistering && (!storeName || !fullName)) || phone.length < 10 || loading}
                    >
                      {loading ? <ActivityIndicator color="#FFF" /> : (
                        <>
                          <Text style={styles.ctaBtnText}>Send OTP</Text>
                          <Ionicons name="arrow-forward-circle" size={20} color="#FFF" />
                        </>
                      )}
                    </TouchableOpacity>
                  </Animated.View>
                </Animated.View>
              )}

              {/* Step 3 — OTP */}
              {step === 3 && (
                <Animated.View entering={FadeInRight.springify().damping(14)} layout={Layout.springify()}>
                  <View style={styles.stepHeader}>
                    <View style={styles.stepIconBox}>
                      <Ionicons name="chatbubble-ellipses" size={32} color="#FFF" />
                    </View>
                    <Text style={styles.stepTitle}>Verify Number</Text>
                    <Text style={styles.stepSubtitle}>
                      OTP sent to <Text style={{ color: '#10B981', fontWeight: '800' }}>+91 {phone}</Text>
                    </Text>
                  </View>

                  <Text style={styles.inputLabel}>Enter 6-digit OTP</Text>
                  <View style={styles.otpRow}>
                    {otp.map((digit, i) => (
                      <TextInput
                        key={i}
                        ref={ref => { otpRefs.current[i] = ref; }}
                        style={[
                          styles.otpBox, 
                          digit ? styles.otpBoxFilled : null,
                          otpError ? styles.otpBoxError : null
                        ]}
                        value={digit}
                        onChangeText={v => handleOtpChange(v.slice(-1), i)}
                        onKeyPress={({ nativeEvent }) => handleOtpKeyPress(nativeEvent.key, i)}
                        keyboardType="number-pad"
                        maxLength={1}
                        textAlign="center"
                        autoFocus={i === 0}
                      />
                    ))}
                  </View>

                  {otpError && (
                    <Animated.Text entering={FadeInDown.duration(300)} style={styles.errorText}>
                      Invalid OTP. Please try again.
                    </Animated.Text>
                  )}

                  <Animated.View layout={Layout.springify()} style={{ marginTop: 20 }}>
                    <TouchableOpacity
                      style={[styles.ctaBtn, otp.join('').length < OTP_LENGTH && styles.ctaBtnDisabled]}
                      onPress={() => handleVerify()}
                      disabled={otp.join('').length < OTP_LENGTH || loading}
                    >
                      {loading ? <ActivityIndicator color="#FFF" /> : (
                        <>
                          <Text style={styles.ctaBtnText}>Verify & Open Dashboard</Text>
                          <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                        </>
                      )}
                    </TouchableOpacity>
                  </Animated.View>

                  <View style={styles.resendRow}>
                    <Text style={styles.resendText}>Didn't receive OTP? </Text>
                    <TouchableOpacity onPress={() => setOtp(['', '', '', '', '', ''])}>
                      <Text style={styles.resendLink}>Resend OTP</Text>
                    </TouchableOpacity>
                  </View>
                </Animated.View>
              )}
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
    backgroundColor: '#050B14'
  },
  glow1: {
    position: 'absolute',
    width: 400,
    height: 400,
    backgroundColor: 'rgba(16, 185, 129, 0.15)', // Green tone
    borderRadius: 200,
    top: -100,
    left: -100,
    ...Platform.select({ web: { filter: 'blur(80px)' } as any, default: {} }),
  },
  glow2: {
    position: 'absolute',
    width: 350,
    height: 350,
    backgroundColor: 'rgba(255, 107, 53, 0.1)', // Orange tone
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
    width: '100%',
    maxWidth: 1200,
    position: 'absolute',
    top: Platform.OS === 'web' ? 20 : 40,
    zIndex: 10,
    left: 24,
  },
  backBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 6, 
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  backText: { color: '#10B981', fontWeight: '700', fontSize: 14 },
  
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
  
  // Hero
  heroSection: { alignItems: 'center', paddingVertical: 20, width: '100%', marginBottom: 20 },
  largeHero: { flex: 1, alignItems: 'flex-start', justifyContent: 'center', paddingRight: 40 },
  heroIconBox: { 
    width: 80, 
    height: 80, 
    borderRadius: 24, 
    backgroundColor: '#10B981', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 24,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  heroTitle: { fontSize: 36, fontWeight: '900', color: '#F8FAFC', letterSpacing: -1, marginBottom: 12, textAlign: 'center' },
  heroSubtitle: { fontSize: 16, color: '#94A3B8', textAlign: 'center', lineHeight: 24, paddingHorizontal: 10 },
  
  perkGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 40 },
  perkCard: { backgroundColor: 'rgba(30, 41, 59, 0.4)', padding: 16, borderRadius: 16, width: '45%', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  perkIconLarge: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(16, 185, 129, 0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  perkLabelLarge: { fontSize: 14, fontWeight: '700', color: '#E2E8F0', lineHeight: 20 },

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
  
  mobileSectionTitle: { fontSize: 18, fontWeight: '800', color: '#F8FAFC', marginBottom: 16 },
  perkRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  perkIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(16, 185, 129, 0.15)', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  perkLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: '#CBD5E1' },
  
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(15, 23, 42, 0.8)', borderRadius: 20, padding: 24, marginVertical: 28, justifyContent: 'space-between', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', width: '100%' },
  statBox: { alignItems: 'center', flex: 1 },
  statVal: { fontSize: 24, fontWeight: '900', color: '#10B981', marginBottom: 6 },
  statLabel: { fontSize: 12, color: '#64748B', textAlign: 'center', fontWeight: '700' },
  
  ctaBtn: { 
    backgroundColor: '#10B981', 
    borderRadius: 16, 
    height: 60, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 12, 
    shadowColor: '#10B981', 
    shadowOffset: { width: 0, height: 8 }, 
    shadowOpacity: 0.4, 
    shadowRadius: 20, 
    elevation: 8 
  },
  ctaBtnDisabled: { backgroundColor: 'rgba(16, 185, 129, 0.4)', shadowOpacity: 0, elevation: 0 },
  ctaBtnText: { color: '#FFF', fontSize: 16, fontWeight: '900', letterSpacing: 0.5 },
  
  existingText: { textAlign: 'center', fontSize: 14, color: '#94A3B8', marginTop: 24 },
  existingLink: { color: '#10B981', fontWeight: '800' },

  // Steps 2 & 3
  stepHeader: { alignItems: 'center', paddingVertical: 16, marginBottom: 24, width: '100%' },
  stepIconBox: { 
    width: 72, 
    height: 72, 
    borderRadius: 24, 
    backgroundColor: '#10B981', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 20,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  stepTitle: { fontSize: 28, fontWeight: '900', color: '#F8FAFC', marginBottom: 8, textAlign: 'center' },
  stepSubtitle: { fontSize: 15, color: '#94A3B8', textAlign: 'center', lineHeight: 22 },
  
  inputGroup: { marginBottom: 20 },
  inputLabel: { fontSize: 13, fontWeight: '700', color: '#CBD5E1', marginBottom: 10, marginLeft: 4 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 16, backgroundColor: 'rgba(15, 23, 42, 0.6)', height: 60, paddingHorizontal: 20 },
  input: { flex: 1, fontSize: 16, color: '#F8FAFC', fontWeight: '600', ...Platform.select({ web: { outlineStyle: 'none' } as any, default: {} }) },
  
  flag: { fontSize: 20, marginRight: 8 },
  countryCode: { fontSize: 16, fontWeight: '800', color: '#F8FAFC', marginRight: 12 },
  codeDivider: { width: 1.5, height: 24, backgroundColor: 'rgba(255,255,255,0.1)', marginRight: 12 },
  
  noteBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: 16, borderRadius: 16, marginBottom: 24, borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.2)' },
  noteText: { flex: 1, fontSize: 13, color: '#34D399', lineHeight: 20, fontWeight: '500' },
  
  otpRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 32, marginTop: 12 },
  otpBox: { 
    flex: 1, 
    height: 60, 
    maxWidth: 60,
    marginHorizontal: 4,
    borderWidth: 1.5, 
    borderColor: 'rgba(255,255,255,0.1)', 
    borderRadius: 16, 
    fontSize: 24, 
    fontWeight: '900', 
    color: '#F8FAFC', 
    backgroundColor: 'rgba(15, 23, 42, 0.6)', 
    padding: 0,
    ...Platform.select({ web: { outlineStyle: 'none' } as any, default: {} }) 
  },
  otpBoxFilled: { borderColor: '#10B981', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#F8FAFC' },
  otpBoxError: { borderColor: '#EF4444', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444' },
  errorText: { color: '#EF4444', fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: -16, marginBottom: 16 },
  
  resendRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
  resendText: { fontSize: 15, color: '#94A3B8', fontWeight: '500' },
  resendLink: { fontSize: 15, color: '#10B981', fontWeight: '800' },
});
