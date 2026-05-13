import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Platform, StatusBar, ScrollView, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCart } from '../context/CartContext';
import Animated, { FadeInUp, Layout, SlideOutRight } from 'react-native-reanimated';

export default function CartScreen() {
  const router = useRouter();
  const { items: cartItems, updateQuantity, subtotal } = useCart();
  const [tipAmount, setTipAmount] = useState(20); 

  const handlingFee = 0.50; 
  const deliveryFee = subtotal > 5 || subtotal === 0 ? 0 : 1.00; 
  const total = subtotal + handlingFee + deliveryFee + (tipAmount / 100);

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Image source={require('@/assets/images/partial-react-logo.png')} style={{width: 100, height: 100, opacity: 0.3, marginBottom: 20}} />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>Add items to start a cart</Text>
          <TouchableOpacity style={styles.shopButton} onPress={() => router.back()}>
            <Text style={styles.shopButtonText}>Browse Products</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.deliveryTimeBadge}>
          <Ionicons name="flash" size={14} color="#FFF" />
          <Text style={styles.deliveryTimeText}>10 mins</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Delivery Address Banner */}
        <View style={styles.deliveryBanner}>
          <View style={styles.deliveryBannerIcon}>
            <Ionicons name="location" size={24} color="#0C831F" />
          </View>
          <View style={styles.deliveryBannerText}>
            <Text style={styles.deliveryBannerTitle}>Delivering to Home</Text>
            <Text style={styles.deliveryBannerSubtitle} numberOfLines={1}>Sector 14, Local Community, Plot 42</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.changeText}>Change</Text>
          </TouchableOpacity>
        </View>

        {/* Cart Items */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="time-outline" size={18} color="#333" />
            <Text style={styles.cardHeaderTitle}>Delivery in 10 minutes</Text>
          </View>
          <Text style={styles.itemCountText}>{cartItems.length} items</Text>

          {cartItems.map((item, index) => (
            <Animated.View 
              key={item.product.id} 
              entering={FadeInUp.delay(index * 100)} 
              exiting={SlideOutRight} 
              layout={Layout.springify()} 
              style={styles.cartItem}
            >
              <View style={styles.itemImageContainer}>
                 <Image source={{ uri: item.product.image }} style={styles.itemImage} contentFit="contain" />
              </View>
              <View style={styles.itemDetails}>
                <Text style={styles.itemTitle} numberOfLines={2}>{item.product.title}</Text>
                <Text style={styles.itemWeight}>{item.product.weight}</Text>
                <Text style={styles.itemPrice}>{typeof item.product.price === 'number' ? `$${item.product.price.toFixed(2)}` : item.product.price}</Text>
              </View>
              <View style={styles.quantityContainer}>
                <TouchableOpacity onPress={() => updateQuantity(item.product.id, -1)} style={styles.quantityBtn}>
                  <Ionicons name="remove" size={18} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.quantityText}>{item.quantity}</Text>
                <TouchableOpacity onPress={() => updateQuantity(item.product.id, 1)} style={styles.quantityBtn}>
                  <Ionicons name="add" size={18} color="#FFF" />
                </TouchableOpacity>
              </View>
            </Animated.View>
          ))}
        </View>

        {/* Tip section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Tip your delivery partner</Text>
          <Text style={styles.sectionSubtitle}>100% of the tip goes to the partner</Text>
          <View style={styles.tipRow}>
            {[10, 20, 30, 50].map((amount) => (
              <TouchableOpacity 
                key={amount} 
                style={[styles.tipButton, tipAmount === amount && styles.tipButtonActive]}
                onPress={() => setTipAmount(amount)}
              >
                <Text style={[styles.tipButtonText, tipAmount === amount && styles.tipButtonTextActive]}>
                  ${(amount/100).toFixed(2)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bill Details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Bill Details</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Total</Text>
            <Text style={styles.billValue}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={styles.billValue}>{deliveryFee === 0 ? <Text style={styles.freeText}>FREE</Text> : `$${deliveryFee.toFixed(2)}`}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Handling Fee</Text>
            <Text style={styles.billValue}>${handlingFee.toFixed(2)}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Partner Tip</Text>
            <Text style={styles.billValue}>${(tipAmount / 100).toFixed(2)}</Text>
          </View>
          <View style={[styles.billRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>To Pay</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>

      </ScrollView>

      {/* Quick Checkout Bar */}
      <View style={styles.checkoutBar}>
        <View style={styles.checkoutBarInfo}>
          <Text style={styles.checkoutTotal}>${total.toFixed(2)}</Text>
          <Text style={styles.checkoutTotalLabel}>TOTAL</Text>
        </View>
        <TouchableOpacity style={styles.checkoutButton} onPress={() => router.push('/checkout')}>
          <Text style={styles.checkoutButtonText}>Place Order</Text>
          <Ionicons name="chevron-forward" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F2F5',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  deliveryTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0C831F',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  deliveryTimeText: {
    color: '#FFF',
    fontWeight: 'bold',
    marginLeft: 4,
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  shopButton: {
    backgroundColor: '#0C831F',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 12,
    paddingBottom: 100,
  },
  deliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  deliveryBannerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5F6EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  deliveryBannerText: {
    flex: 1,
  },
  deliveryBannerTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  deliveryBannerSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  changeText: {
    color: '#0C831F',
    fontWeight: 'bold',
    fontSize: 14,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardHeaderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  itemCountText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 16,
    marginLeft: 26,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  itemImageContainer: {
    width: 60,
    height: 60,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 4,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
  },
  itemTitle: {
    fontSize: 13,
    color: '#333',
    marginBottom: 4,
  },
  itemWeight: {
    fontSize: 11,
    color: '#888',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0C831F',
    borderRadius: 8,
    padding: 4,
  },
  quantityBtn: {
    padding: 4,
  },
  quantityText: {
    color: '#FFF',
    fontWeight: 'bold',
    marginHorizontal: 8,
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 16,
  },
  tipRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tipButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 20,
    paddingVertical: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  tipButtonActive: {
    borderColor: '#0C831F',
    backgroundColor: '#E5F6EB',
  },
  tipButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  tipButtonTextActive: {
    color: '#0C831F',
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  billLabel: {
    fontSize: 13,
    color: '#555',
  },
  billValue: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
  freeText: {
    color: '#0C831F',
    fontWeight: 'bold',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  checkoutBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checkoutBarInfo: {
    justifyContent: 'center',
  },
  checkoutTotal: {
    fontSize: 18,
    fontWeight: '900',
    color: '#333',
  },
  checkoutTotalLabel: {
    fontSize: 10,
    color: '#0C831F',
    fontWeight: 'bold',
    marginTop: 2,
  },
  checkoutButton: {
    backgroundColor: '#0C831F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  checkoutButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 4,
  },
});
