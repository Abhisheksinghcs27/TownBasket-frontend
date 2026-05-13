import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, Platform, StatusBar,
  ScrollView, TouchableOpacity, TextInput, Modal, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCart } from '../context/CartContext';
import Animated, { FadeInUp } from 'react-native-reanimated';

const ADDRESSES = [
  { id: '1', tag: 'Home', name: 'Rahul Sharma', line1: 'Plot 42, Sector 14', line2: 'Local Community, New Delhi - 110001', phone: '+91 98765 43210', default: true },
  { id: '2', tag: 'Work', name: 'Rahul Sharma', line1: '3rd Floor, Tech Park', line2: 'Cyber City, Gurugram - 122002', phone: '+91 98765 43210', default: false },
];

const PAYMENT_METHODS = [
  { id: 'upi', icon: 'phone-portrait-outline', label: 'UPI / Google Pay', sub: 'Pay via UPI apps', color: '#5C6BC0' },
  { id: 'card', icon: 'card-outline', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, Rupay', color: '#EF5350' },
  { id: 'cod', icon: 'cash-outline', label: 'Cash on Delivery', sub: 'Pay when you receive', color: '#43A047' },
  { id: 'wallet', icon: 'wallet-outline', label: 'TownBasket Wallet', sub: 'Balance: ₹500.00', color: '#FB8C00' },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const [selectedAddress, setSelectedAddress] = useState('1');
  const [selectedPayment, setSelectedPayment] = useState('upi');
  const [coupon, setCoupon] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [tip, setTip] = useState(20);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const deliveryFee = subtotal > 199 ? 0 : 29;
  const handlingFee = 5;
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal + deliveryFee + handlingFee + tip - discount;
  const addr = ADDRESSES.find(a => a.id === selectedAddress)!;

  const handleApplyCoupon = () => {
    if (coupon.toUpperCase() === 'LOCAL10') {
      setCouponApplied(true);
    } else {
      Alert.alert('Invalid Coupon', 'Please enter a valid coupon code. Try "LOCAL10"');
    }
  };

  const handlePlaceOrder = () => {
    setPlacingOrder(true);
    setTimeout(() => {
      setPlacingOrder(false);
      clearCart();
      router.replace('/order-success');
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.deliveryBadge}>
          <Ionicons name="flash" size={13} color="#FFF" />
          <Text style={styles.deliveryBadgeText}>10 min</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Delivery Address */}
        <Animated.View entering={FadeInUp.delay(50)} style={styles.card}>
          <View style={styles.cardTitleRow}>
            <View style={styles.cardTitleLeft}>
              <Ionicons name="location" size={18} color="#0C831F" />
              <Text style={styles.cardTitle}>Delivery Address</Text>
            </View>
            <TouchableOpacity onPress={() => setShowAddressModal(true)}>
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.addressCard}>
            <View style={styles.addressTagRow}>
              <View style={styles.addressTag}>
                <Ionicons name={addr.tag === 'Home' ? 'home' : 'briefcase'} size={12} color="#0C831F" />
                <Text style={styles.addressTagText}>{addr.tag}</Text>
              </View>
            </View>
            <Text style={styles.addressName}>{addr.name}</Text>
            <Text style={styles.addressLine}>{addr.line1}</Text>
            <Text style={styles.addressLine}>{addr.line2}</Text>
            <Text style={styles.addressPhone}>{addr.phone}</Text>
          </View>
          <TouchableOpacity style={styles.addNewBtn} onPress={() => setShowAddressModal(true)}>
            <Ionicons name="add-circle-outline" size={18} color="#0C831F" />
            <Text style={styles.addNewText}>Add new address</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Order Summary */}
        <Animated.View entering={FadeInUp.delay(100)} style={styles.card}>
          <View style={styles.cardTitleRow}>
            <View style={styles.cardTitleLeft}>
              <Ionicons name="receipt-outline" size={18} color="#0C831F" />
              <Text style={styles.cardTitle}>Order Summary ({items.length} items)</Text>
            </View>
          </View>
          {items.map(item => (
            <View key={item.product.id} style={styles.orderItem}>
              <View style={styles.orderItemQtyBadge}>
                <Text style={styles.orderItemQtyText}>{item.quantity}</Text>
              </View>
              <Text style={styles.orderItemName} numberOfLines={1}>{item.product.title}</Text>
              <Text style={styles.orderItemPrice}>
                ₹{((typeof item.product.price === 'number' ? item.product.price : parseFloat((item.product.price || '0').replace('$', ''))) * item.quantity * 83).toFixed(0)}
              </Text>
            </View>
          ))}
        </Animated.View>

        {/* Coupon */}
        <Animated.View entering={FadeInUp.delay(150)} style={styles.card}>
          <View style={styles.cardTitleRow}>
            <View style={styles.cardTitleLeft}>
              <Ionicons name="pricetag-outline" size={18} color="#0C831F" />
              <Text style={styles.cardTitle}>Apply Coupon</Text>
            </View>
          </View>
          {couponApplied ? (
            <View style={styles.couponAppliedRow}>
              <Ionicons name="checkmark-circle" size={20} color="#0C831F" />
              <Text style={styles.couponAppliedText}>"LOCAL10" applied — 10% off!</Text>
              <TouchableOpacity onPress={() => { setCouponApplied(false); setCoupon(''); }}>
                <Ionicons name="close-circle" size={20} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.couponRow}>
              <TextInput
                style={styles.couponInput}
                placeholder="Enter coupon code (try LOCAL10)"
                placeholderTextColor="#AAA"
                value={coupon}
                onChangeText={setCoupon}
                autoCapitalize="characters"
              />
              <TouchableOpacity style={styles.applyBtn} onPress={handleApplyCoupon} disabled={!coupon}>
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>

        {/* Tip */}
        <Animated.View entering={FadeInUp.delay(200)} style={styles.card}>
          <View style={styles.cardTitleRow}>
            <View style={styles.cardTitleLeft}>
              <Ionicons name="heart-outline" size={18} color="#0C831F" />
              <Text style={styles.cardTitle}>Tip your delivery partner</Text>
            </View>
          </View>
          <Text style={styles.tipSubtitle}>100% goes to the partner ❤️</Text>
          <View style={styles.tipRow}>
            {[0, 10, 20, 30, 50].map(amount => (
              <TouchableOpacity
                key={amount}
                style={[styles.tipBtn, tip === amount && styles.tipBtnActive]}
                onPress={() => setTip(amount)}
              >
                <Text style={[styles.tipBtnText, tip === amount && styles.tipBtnTextActive]}>
                  {amount === 0 ? 'None' : `₹${amount}`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Payment Method */}
        <Animated.View entering={FadeInUp.delay(250)} style={styles.card}>
          <View style={styles.cardTitleRow}>
            <View style={styles.cardTitleLeft}>
              <Ionicons name="card-outline" size={18} color="#0C831F" />
              <Text style={styles.cardTitle}>Payment Method</Text>
            </View>
          </View>
          {PAYMENT_METHODS.map(method => (
            <TouchableOpacity
              key={method.id}
              style={[styles.paymentRow, selectedPayment === method.id && styles.paymentRowActive]}
              onPress={() => setSelectedPayment(method.id)}
            >
              <View style={[styles.paymentIcon, { backgroundColor: method.color + '20' }]}>
                <Ionicons name={method.icon as any} size={22} color={method.color} />
              </View>
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentLabel}>{method.label}</Text>
                <Text style={styles.paymentSub}>{method.sub}</Text>
              </View>
              <View style={[styles.radioOuter, selectedPayment === method.id && styles.radioOuterActive]}>
                {selectedPayment === method.id && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Bill Details */}
        <Animated.View entering={FadeInUp.delay(300)} style={styles.card}>
          <View style={styles.cardTitleRow}>
            <View style={styles.cardTitleLeft}>
              <Ionicons name="document-text-outline" size={18} color="#0C831F" />
              <Text style={styles.cardTitle}>Bill Details</Text>
            </View>
          </View>
          {[
            { label: 'Item Total', value: `₹${(subtotal * 83).toFixed(0)}` },
            { label: 'Delivery Fee', value: deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`, green: deliveryFee === 0 },
            { label: 'Handling Fee', value: `₹${handlingFee}` },
            { label: 'Delivery Tip', value: `₹${tip}` },
            ...(couponApplied ? [{ label: 'Coupon Discount (LOCAL10)', value: `-₹${discount * 83}`, green: true }] : []),
          ].map((row, i) => (
            <View key={i} style={styles.billRow}>
              <Text style={styles.billLabel}>{row.label}</Text>
              <Text style={[styles.billValue, row.green && styles.billValueGreen]}>{row.value}</Text>
            </View>
          ))}
          <View style={styles.billDivider} />
          <View style={styles.billRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{(total * 83).toFixed(0)}</Text>
          </View>
          {deliveryFee === 0 && (
            <View style={styles.savingsBanner}>
              <Ionicons name="checkmark-circle" size={14} color="#0C831F" />
              <Text style={styles.savingsText}>You're saving ₹29 on delivery!</Text>
            </View>
          )}
        </Animated.View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Place Order Bar */}
      <View style={styles.orderBar}>
        <View style={styles.orderBarTotal}>
          <Text style={styles.orderBarAmount}>₹{(total * 83).toFixed(0)}</Text>
          <Text style={styles.orderBarLabel}>Total Payable</Text>
        </View>
        <TouchableOpacity
          style={[styles.placeOrderBtn, placingOrder && styles.placeOrderBtnLoading]}
          onPress={handlePlaceOrder}
          disabled={placingOrder}
        >
          {placingOrder ? (
            <Text style={styles.placeOrderText}>Placing Order...</Text>
          ) : (
            <>
              <Text style={styles.placeOrderText}>Place Order</Text>
              <Ionicons name="arrow-forward" size={20} color="#FFF" />
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Address Modal */}
      <Modal visible={showAddressModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Select Delivery Address</Text>
            {ADDRESSES.map(addr => (
              <TouchableOpacity
                key={addr.id}
                style={[styles.addressOption, selectedAddress === addr.id && styles.addressOptionActive]}
                onPress={() => { setSelectedAddress(addr.id); setShowAddressModal(false); }}
              >
                <View style={styles.addressOptionLeft}>
                  <Ionicons name={addr.tag === 'Home' ? 'home-outline' : 'briefcase-outline'} size={20} color="#0C831F" />
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <Text style={styles.addressOptionTag}>{addr.tag}</Text>
                    <Text style={styles.addressOptionLine} numberOfLines={2}>{addr.line1}, {addr.line2}</Text>
                  </View>
                </View>
                {selectedAddress === addr.id && <Ionicons name="checkmark-circle" size={22} color="#0C831F" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalAddBtn} onPress={() => setShowAddressModal(false)}>
              <Ionicons name="add" size={20} color="#0C831F" />
              <Text style={styles.modalAddText}>Add New Address</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalClose} onPress={() => setShowAddressModal(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2F5', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E0E0E0' },
  backBtn: { marginRight: 12 },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '800', color: '#1A1A1A' },
  deliveryBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#0C831F', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  deliveryBadgeText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  scroll: { padding: 12, gap: 12 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16 },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardTitleLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#1A1A1A' },
  changeLink: { color: '#0C831F', fontWeight: '700', fontSize: 14 },
  addressCard: { backgroundColor: '#F5FAF5', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#D0EDD0', marginBottom: 12 },
  addressTagRow: { flexDirection: 'row', marginBottom: 6 },
  addressTag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E5F6EB', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  addressTagText: { fontSize: 11, fontWeight: '700', color: '#0C831F' },
  addressName: { fontSize: 15, fontWeight: '700', color: '#222', marginBottom: 3 },
  addressLine: { fontSize: 13, color: '#555', lineHeight: 18 },
  addressPhone: { fontSize: 13, color: '#888', marginTop: 4 },
  addNewBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 },
  addNewText: { color: '#0C831F', fontWeight: '600', fontSize: 14 },
  orderItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  orderItemQtyBadge: { width: 24, height: 24, borderRadius: 6, backgroundColor: '#0C831F', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  orderItemQtyText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  orderItemName: { flex: 1, fontSize: 13, color: '#333' },
  orderItemPrice: { fontSize: 14, fontWeight: '700', color: '#222' },
  couponRow: { flexDirection: 'row', gap: 10 },
  couponInput: { flex: 1, borderWidth: 1.5, borderColor: '#E0E0E0', borderRadius: 12, paddingHorizontal: 14, height: 48, fontSize: 14, color: '#222', backgroundColor: '#FAFAFA' },
  applyBtn: { backgroundColor: '#0C831F', borderRadius: 12, paddingHorizontal: 18, justifyContent: 'center' },
  applyBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
  couponAppliedRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#E5F6EB', padding: 12, borderRadius: 10 },
  couponAppliedText: { flex: 1, color: '#0C831F', fontWeight: '600', fontSize: 14 },
  tipSubtitle: { fontSize: 12, color: '#888', marginBottom: 12 },
  tipRow: { flexDirection: 'row', gap: 8 },
  tipBtn: { flex: 1, borderWidth: 1.5, borderColor: '#E0E0E0', borderRadius: 20, paddingVertical: 9, alignItems: 'center' },
  tipBtnActive: { borderColor: '#0C831F', backgroundColor: '#E5F6EB' },
  tipBtnText: { fontSize: 12, color: '#666', fontWeight: '600' },
  tipBtnTextActive: { color: '#0C831F', fontWeight: '700' },
  paymentRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: '#E0E0E0', marginBottom: 10 },
  paymentRowActive: { borderColor: '#0C831F', backgroundColor: '#F5FAF5' },
  paymentIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  paymentInfo: { flex: 1 },
  paymentLabel: { fontSize: 14, fontWeight: '700', color: '#222', marginBottom: 2 },
  paymentSub: { fontSize: 12, color: '#888' },
  radioOuter: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#CCC', justifyContent: 'center', alignItems: 'center' },
  radioOuterActive: { borderColor: '#0C831F' },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#0C831F' },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  billLabel: { fontSize: 13, color: '#555' },
  billValue: { fontSize: 13, color: '#333', fontWeight: '500' },
  billValueGreen: { color: '#0C831F', fontWeight: '700' },
  billDivider: { height: 1, backgroundColor: '#E0E0E0', marginVertical: 10 },
  totalLabel: { fontSize: 16, fontWeight: '800', color: '#1A1A1A' },
  totalValue: { fontSize: 16, fontWeight: '800', color: '#1A1A1A' },
  savingsBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E5F6EB', padding: 10, borderRadius: 8, marginTop: 10 },
  savingsText: { fontSize: 12, color: '#0C831F', fontWeight: '600' },
  orderBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFF', flexDirection: 'row', padding: 16, paddingBottom: Platform.OS === 'ios' ? 34 : 16, borderTopWidth: 1, borderTopColor: '#E0E0E0', alignItems: 'center', gap: 16 },
  orderBarTotal: {},
  orderBarAmount: { fontSize: 20, fontWeight: '900', color: '#1A1A1A' },
  orderBarLabel: { fontSize: 11, color: '#888', fontWeight: '600' },
  placeOrderBtn: { flex: 1, backgroundColor: '#0C831F', borderRadius: 14, height: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#0C831F', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  placeOrderBtnLoading: { backgroundColor: '#5AAA6F' },
  placeOrderText: { color: '#FFF', fontSize: 17, fontWeight: '800' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHandle: { width: 40, height: 4, backgroundColor: '#E0E0E0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#1A1A1A', marginBottom: 16 },
  addressOption: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: '#E0E0E0', marginBottom: 10 },
  addressOptionActive: { borderColor: '#0C831F', backgroundColor: '#F5FAF5' },
  addressOptionLeft: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  addressOptionTag: { fontSize: 14, fontWeight: '700', color: '#222', marginBottom: 2 },
  addressOptionLine: { fontSize: 12, color: '#666' },
  modalAddBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, borderRadius: 12, borderWidth: 1.5, borderColor: '#0C831F', borderStyle: 'dashed', marginBottom: 12 },
  modalAddText: { color: '#0C831F', fontWeight: '700', fontSize: 14 },
  modalClose: { backgroundColor: '#F0F2F5', borderRadius: 12, padding: 14, alignItems: 'center' },
  modalCloseText: { color: '#555', fontWeight: '700', fontSize: 15 },
});
