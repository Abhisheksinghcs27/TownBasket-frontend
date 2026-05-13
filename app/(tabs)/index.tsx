import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Dimensions, SafeAreaView, Platform, StatusBar, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInUp, FadeInRight, useSharedValue, useAnimatedStyle, withRepeat, withTiming, Layout } from 'react-native-reanimated';
import { CATEGORIES, BANNERS, PRODUCTS as DUMMY_PRODUCTS, STORES as DUMMY_STORES } from '../data/dummy';
import { useCart } from '../context/CartContext';
import { productService } from '../services/productService';
import { shopService } from '../services/shopService';

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [products, setProducts] = useState(DUMMY_PRODUCTS);
  const [stores, setStores] = useState(DUMMY_STORES);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { addToCart } = useCart();
  const { width } = useWindowDimensions();
  const isWebLarge = Platform.OS === 'web' && width >= 768;

  const pulseValue = useSharedValue(1);

  React.useEffect(() => {
    pulseValue.value = withRepeat(withTiming(1.1, { duration: 800 }), -1, true);
    
    const fetchData = async () => {
      try {
        const [productsRes, shopsRes] = await Promise.all([
          productService.getAllProducts().catch(() => null),
          shopService.getAllShops().catch(() => null)
        ]);
        if (productsRes?.data) setProducts(productsRes.data);
        if (shopsRes?.data) setStores(shopsRes.data);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseValue.value }]
  }));

  const renderProduct = ({ item, index }: any) => (
    <Animated.View entering={FadeInUp.delay(index * 100).springify().damping(14)} layout={Layout.springify()} key={item.id} style={[styles.productCardWrapper, isWebLarge && { flexBasis: '23%' }]}>
      <TouchableOpacity 
        style={styles.productCard}
        onPress={() => router.push(`/product/${item.id}`)}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`View details for ${item.title || item.name}`}
      >
        <View style={styles.imageContainer}>
          <Image source={{ uri: item.image || item.imageUrl }} style={styles.productImage} contentFit="contain" transition={300} />
          {item.weight && (
            <View style={styles.weightBadge}>
              <Text style={styles.weightText}>{item.weight}</Text>
            </View>
          )}
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productTitle} numberOfLines={2}>{item.title || item.name}</Text>
          <View style={styles.storeTag}>
            <Ionicons name="storefront" size={12} color="#64748B" />
            <Text style={styles.storeText} numberOfLines={1}>{item.store || item.shopId?.name || 'Local Store'}</Text>
          </View>
          <View style={styles.priceAddRow}>
            <View>
              <Text style={styles.productPrice}>{typeof item.price === 'number' ? `$${item.price.toFixed(2)}` : item.price}</Text>
              {item.originalPrice && <Text style={styles.originalPrice}>{item.originalPrice}</Text>}
            </View>
            <TouchableOpacity 
              style={styles.quickAddButton} 
              onPress={() => addToCart(item)}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={`Add ${item.title || item.name} to cart`}
            >
              <Ionicons name="add" size={18} color="#FFF" />
              <Text style={styles.quickAddText}>ADD</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderStore = (store: any, index: number) => (
    <Animated.View entering={FadeInRight.delay(index * 100).springify()} key={store.id}>
      <TouchableOpacity 
        style={styles.storeCard} 
        onPress={() => router.push('/categories')}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`Shop from ${store.name}`}
      >
        <View style={styles.storeIconContainer}>
          <Ionicons name="storefront" size={24} color="#FF6B35" />
        </View>
        <View style={styles.storeInfo}>
          <Text style={styles.storeName} numberOfLines={1}>{store.name}</Text>
          <View style={styles.storeMeta}>
            <View style={styles.metaBadge}>
              <Ionicons name="time" size={12} color="#059669" />
              <Text style={styles.storeTime}>{store.time}</Text>
            </View>
            <Text style={styles.storeDistance}>• {store.distance}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  const filteredProducts = products.filter((p: any) => {
    const titleMatch = (p.title || p.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    let categoryMatch = activeCategory === 'All';
    if (!categoryMatch) {
      if (activeCategory === 'Food & Grocery' && p.category === 'Food') categoryMatch = true;
      else if (activeCategory === 'Electronics & Gadgets' && p.category === 'Electronics') categoryMatch = true;
      else if (activeCategory === 'Home Appliances' && p.category === 'Appliances') categoryMatch = true;
      else if (activeCategory === 'Clothing & Apparel' && p.category === 'Clothing') categoryMatch = true;
      else if (p.category === activeCategory) categoryMatch = true;
    }
    
    return titleMatch && categoryMatch;
  });

  const suggestions = React.useMemo(() => {
    if (!searchQuery) return [];
    const uniqueTitles = Array.from(new Set(filteredProducts.map((p: any) => p.title || p.name)));
    return uniqueTitles.slice(0, 5);
  }, [searchQuery, filteredProducts]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      {/* Premium Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.locationHeader}>
            <View>
              <View style={styles.deliveryTimeRow}>
                <Text style={styles.deliveryTimeTitle}>Delivery in 10 mins</Text>
                <Ionicons name="chevron-down" size={18} color="#0F172A" style={{marginLeft: 4, marginTop: 2}} />
              </View>
              <Text style={styles.locationSubtitle}>Sector 14, Local Community...</Text>
            </View>
            <TouchableOpacity 
              style={styles.profileIcon} 
              onPress={() => router.push('/profile')}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="View profile"
            >
              <Image source={{ uri: 'https://i.pravatar.cc/150?img=68' }} style={styles.profileImage} />
            </TouchableOpacity>
          </View>

          <View style={{ position: 'relative', zIndex: 50 }}>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#94A3B8" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search 'milk', 'bread', 'vegetables'"
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => {
                  // Small delay to allow tap on suggestion
                  setTimeout(() => setShowSuggestions(false), 200);
                }}
                accessible={true}
                accessibilityLabel="Search products"
                accessibilityHint="Enter product name to search"
              />
              <View style={styles.searchActions}>
                <TouchableOpacity 
                  onPress={() => router.push('/ai-search')} 
                  style={styles.searchActionBtnAI}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="AI Search Assistant"
                >
                  <Ionicons name="sparkles" size={16} color="#FFF" />
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => router.push('/image-search')} 
                  style={styles.searchActionBtnScan}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Image Search"
                >
                  <Ionicons name="scan" size={18} color="#0F172A" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <View style={styles.suggestionsContainer}>
                {suggestions.map((suggestion: any, index: number) => (
                  <TouchableOpacity 
                    key={index} 
                    style={styles.suggestionItem}
                    onPress={() => {
                      setSearchQuery(suggestion);
                      setShowSuggestions(false);
                    }}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel={`Search for ${suggestion}`}
                  >
                    <Ionicons name="search-outline" size={16} color="#94A3B8" style={{marginRight: 10}} />
                    <Text style={styles.suggestionText}>{suggestion}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Banner Carousel */}
        <ScrollView 
          horizontal 
          pagingEnabled 
          showsHorizontalScrollIndicator={false} 
          style={styles.bannerContainer}
        >
          {BANNERS.map((banner, index) => (
            <Image 
              key={index}
              source={{ uri: banner }} 
              style={styles.bannerImage} 
              contentFit="cover"
            />
          ))}
        </ScrollView>

        {/* Live Selling Entry Point (Pulsing) */}
        <TouchableOpacity 
          style={styles.liveBanner} 
          onPress={() => router.push('/live')}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="View Live Selling"
        >
          <View style={styles.liveBannerContent}>
            <View style={styles.liveIndicator}>
              <Animated.View style={[styles.liveDot, pulseStyle]} />
              <Text style={styles.liveIndicatorText}>LIVE NOW</Text>
            </View>
            <Text style={styles.liveBannerTitle}>Fresh Daily Mart</Text>
            <Text style={styles.liveBannerSubtitle}>Selling farm-fresh tomatoes directly from the farm!</Text>
          </View>
          <View style={styles.playIconBox}>
            <Ionicons name="play" size={24} color="#FF3B30" />
          </View>
        </TouchableOpacity>

        {/* Categories (Modern Glassy Capsules) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Shop by Category</Text>
            <TouchableOpacity onPress={() => router.push('/categories')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category.name;
              return (
                <TouchableOpacity 
                  key={category.id} 
                  style={styles.categoryItem} 
                  onPress={() => setActiveCategory(isActive ? 'All' : category.name)}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={`Category: ${category.name}`}
                  accessibilityState={{ selected: isActive }}
                >
                  <View style={[styles.categoryIconContainer, isActive && { borderColor: '#FF6B35', borderWidth: 2 }]}>
                    <Image source={{ uri: category.image }} style={styles.categoryIconImage} contentFit="cover" />
                    <View style={[styles.categoryOverlay, isActive && { backgroundColor: 'rgba(255, 107, 53, 0.2)' }]} />
                  </View>
                  <Text style={[styles.categoryName, isActive && { color: '#FF6B35', fontWeight: '800' }]} numberOfLines={2}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Nearby Stores Slider */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Nearby Local Sellers</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.storesScroll}>
            {stores.map((store: any, index: number) => renderStore(store, index))}
          </ScrollView>
        </View>

        {/* Featured Products Grid */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>
            {searchQuery ? 'Search Results' : (activeCategory === 'All' ? 'Trending in your area' : `${activeCategory}`)}
          </Text>
          <View style={styles.productsGrid}>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((item: any, index: number) => renderProduct({ item, index }))
            ) : (
              <Text style={{ color: '#64748B', marginTop: 20 }}>No products found.</Text>
            )}
          </View>
        </View>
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
    backgroundColor: 'rgba(255,255,255,0.95)',
    ...Platform.select({ web: { backdropFilter: 'blur(10px)' } as any, default: {} }),
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    zIndex: 10,
  },
  headerContent: {
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  deliveryTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deliveryTimeTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  locationSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  profileIcon: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  profileImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500',
    ...Platform.select({ web: { outlineStyle: 'none' } as any, default: {} }),
  },
  searchActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchActionBtnAI: {
    padding: 6,
    backgroundColor: '#FF6B35',
    borderRadius: 10,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  searchActionBtnScan: {
    padding: 6,
    backgroundColor: '#FFF',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    borderRadius: 16,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  suggestionText: {
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500',
  },
  scrollContent: { 
    paddingBottom: 40,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
  },
  bannerContainer: {
    height: 180,
    marginTop: 16,
  },
  bannerImage: {
    width: Platform.OS === 'web' ? 768 : Dimensions.get('window').width - 32,
    height: 180,
    marginHorizontal: 16,
    borderRadius: 20,
  },
  liveBanner: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  liveBannerContent: {
    flex: 1,
    marginRight: 16,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
    marginRight: 6,
  },
  liveIndicatorText: {
    color: '#EF4444',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  liveBannerTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
  },
  liveBannerSubtitle: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
  },
  playIconBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionContainer: {
    marginTop: 28,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  seeAllText: {
    color: '#FF6B35',
    fontWeight: '700',
    fontSize: 14,
  },
  storesScroll: {
    paddingBottom: 8,
  },
  storeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 16,
    marginRight: 16,
    width: 220,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  storeIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFF0E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  storeInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  storeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  storeTime: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '700',
    marginLeft: 4,
  },
  storeDistance: {
    fontSize: 11,
    color: '#64748B',
    marginLeft: 6,
    fontWeight: '500',
  },
  categoriesScroll: {
    paddingBottom: 8,
  },
  categoryItem: {
    alignItems: 'center',
    marginRight: 16,
    width: 80,
  },
  categoryIconContainer: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryIconImage: {
    width: '100%',
    height: '100%',
  },
  categoryOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  categoryName: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 16,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productCardWrapper: {
    flexBasis: '48%',
    minWidth: 150,
    marginBottom: 16,
  },
  productCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 140,
    backgroundColor: '#F8FAFC',
    padding: 16,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  weightBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  weightText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0F172A',
  },
  productInfo: {
    padding: 14,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
    height: 38,
    lineHeight: 18,
  },
  storeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  storeText: {
    fontSize: 11,
    color: '#64748B',
    marginLeft: 4,
    fontWeight: '500',
  },
  priceAddRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0F172A',
  },
  originalPrice: {
    fontSize: 12,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
    marginTop: 2,
  },
  quickAddButton: {
    backgroundColor: '#0C831F',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#0C831F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  quickAddText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 12,
    marginLeft: 4,
  },
});
