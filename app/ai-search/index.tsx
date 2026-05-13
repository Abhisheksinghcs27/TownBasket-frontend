import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, ScrollView, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { PRODUCTS as DUMMY_PRODUCTS } from '../data/dummy';
import { Image } from 'expo-image';
import { useCart } from '../context/CartContext';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';
import { productService } from '../services/productService';

// A simulated AI engine that maps user intents to product keywords
const simulateAISearch = (query: string, allProducts: any[]) => {
  const q = query.toLowerCase();
  
  const intentMap: Record<string, string[]> = {
    'bake': ['milk', 'egg', 'flour', 'sugar', 'butter', 'cake', 'oven', 'appliances'],
    'cake': ['milk', 'egg', 'flour', 'sugar', 'butter', 'appliances'],
    'smoothie': ['blender', 'milk', 'fruit', 'apple', 'banana', 'appliances'],
    'run': ['shoes', 'watch', 'earbuds', 'water', 'clothing', 'sports', 'run'],
    'running': ['shoes', 'watch', 'earbuds', 'water', 'clothing', 'sports', 'run'],
    'workout': ['shoes', 'watch', 'earbuds', 'water', 'clothing', 'sports', 'power'],
    'cold': ['hoodie', 'sweater', 'winter', 'kettle', 'tea', 'coffee', 'clothing', 'warm'],
    'sick': ['pharmacy', 'medicine', 'pill', 'soup', 'health'],
    'breakfast': ['milk', 'bread', 'egg', 'kettle', 'tea', 'coffee', 'food'],
    'music': ['earbuds', 'headphones', 'speaker', 'electronics'],
    'travel': ['power bank', 'earbuds', 'bag', 'electronics', 'charge'],
    'healthy': ['tomatoes', 'milk', 'blender', 'food', 'fresh'],
    'party': ['chips', 'coke', 'drink', 'speaker', 'music', 'food'],
  };

  const words = q.split(/\s+/).map(w => w.replace(/[^a-z]/g, ''));
  
  let expandedKeywords = [...words];
  words.forEach(w => {
    if (intentMap[w]) {
      expandedKeywords = [...expandedKeywords, ...intentMap[w]];
    }
  });

  const scoredProducts = allProducts.map(product => {
    let score = 0;
    const title = (product.title || product.name || '').toLowerCase();
    const desc = (product.description || '').toLowerCase();
    const category = (product.category || '').toLowerCase();

    expandedKeywords.forEach(kw => {
      if (!kw || kw.length <= 2) return; // ignore short words
      if (title.includes(kw)) score += 5;
      if (desc.includes(kw)) score += 2;
      if (category.includes(kw)) score += 3;
    });

    return { ...product, score };
  });

  return scoredProducts
    .filter(p => p.score > 0)
    .sort((a, b) => b.score - a.score);
};

export default function AISearchScreen() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [allProducts, setAllProducts] = useState<any[]>(DUMMY_PRODUCTS);

  useEffect(() => {
    // Fetch real products from backend to use in AI search
    const fetchProducts = async () => {
      try {
        const res = await productService.getAllProducts();
        if (res?.data && res.data.length > 0) {
          setAllProducts(res.data);
        }
      } catch (err) {
        console.log('Using dummy products for AI search fallback.');
      }
    };
    fetchProducts();
  }, []);

  const handleSearch = () => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    setResults([]);
    setHasSearched(false);
    
    // Simulate AI processing delay
    setTimeout(() => {
      const aiResults = simulateAISearch(query, allProducts);
      setResults(aiResults);
      setIsSearching(false);
      setHasSearched(true);
    }, 1500);
  };

  const handleAddAll = () => {
    results.forEach(product => addToCart(product));
    router.push('/cart');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={styles.backButton}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Shopping Assistant</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        
        <View style={styles.heroSection}>
          <View style={styles.sparkleIcon}>
            <Ionicons name="sparkles" size={40} color="#FF6B35" />
          </View>
          <Text style={styles.heroTitle}>What's on your mind?</Text>
          <Text style={styles.heroSubtitle}>Describe your recipe, activity, or craving, and our AI will curate the perfect products for you.</Text>
        </View>

        <View style={styles.searchBox}>
          <TextInput
            style={styles.input}
            placeholder="e.g., I want to bake a cake or I am going for a run..."
            placeholderTextColor="#888"
            multiline
            value={query}
            onChangeText={setQuery}
            accessible={true}
            accessibilityLabel="AI Search Input"
            accessibilityHint="Describe what you are looking for"
          />
          <TouchableOpacity 
            style={[styles.sendBtn, !query.trim() && { opacity: 0.5 }]} 
            onPress={handleSearch}
            disabled={!query.trim() || isSearching}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Submit search"
            accessibilityState={{ disabled: !query.trim() || isSearching }}
          >
            <Ionicons name={isSearching ? "hourglass-outline" : "arrow-up"} size={20} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Suggestion Chips */}
        {!isSearching && !hasSearched && (
           <View style={styles.suggestionsWrapper}>
             <Text style={styles.suggestionsTitle}>Try asking:</Text>
             <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsContainer}>
               {['I want to make a healthy smoothie', 'Going for a run', 'I need something for the cold'].map((item, index) => (
                 <TouchableOpacity 
                   key={index} 
                   style={styles.chip}
                   onPress={() => {
                     setQuery(item);
                   }}
                   accessible={true}
                   accessibilityRole="button"
                   accessibilityLabel={`Try asking: ${item}`}
                 >
                   <Text style={styles.chipText}>{item}</Text>
                 </TouchableOpacity>
               ))}
             </ScrollView>
           </View>
        )}

        {isSearching && (
          <View style={styles.loadingContainer}>
            <Animated.View style={styles.pulsingCircle} entering={FadeInUp.duration(600)}>
               <Ionicons name="sparkles" size={24} color="#FF6B35" />
            </Animated.View>
            <Text style={styles.loadingText}>Analyzing your request & curating items...</Text>
          </View>
        )}

        {hasSearched && results.length === 0 && !isSearching && (
          <Animated.View entering={FadeInUp.springify()} style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No matching items found</Text>
            <Text style={styles.emptySubtitle}>Try describing your needs differently or check our regular catalog.</Text>
          </Animated.View>
        )}

        {results.length > 0 && !isSearching && (
          <Animated.View entering={FadeInUp.springify()} layout={Layout.springify()}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>Curated for you ({results.length})</Text>
              <TouchableOpacity 
                onPress={handleAddAll} 
                style={styles.addAllBtn}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Add all items to cart"
              >
                <Text style={styles.addAllText}>Add All</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.grid}>
              {results.map((product, index) => (
                <View key={product.id || index.toString()} style={styles.productCard}>
                  <Image source={{ uri: product.image || product.imageUrl }} style={styles.productImg} />
                  <Text style={styles.productTitle} numberOfLines={2}>{product.title || product.name}</Text>
                  <Text style={styles.productPrice}>{typeof product.price === 'number' ? `$${product.price.toFixed(2)}` : product.price}</Text>
                  <TouchableOpacity 
                    style={styles.addBtn} 
                    onPress={() => addToCart(product)}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel={`Add ${product.title || product.name} to cart`}
                  >
                    <Text style={styles.addBtnText}>ADD</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  sparkleIcon: {
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    padding: 16,
    borderRadius: 30,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 20,
    padding: 8,
    paddingHorizontal: 16,
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    fontSize: 16,
    color: '#0F172A',
    paddingTop: 12,
    paddingBottom: 12,
    ...Platform.select({ web: { outlineStyle: 'none' } as any, default: {} }),
  },
  sendBtn: {
    backgroundColor: '#FF6B35',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
    marginLeft: 8,
  },
  suggestionsWrapper: {
    marginTop: 24,
  },
  suggestionsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 12,
  },
  chipsContainer: {
    gap: 8,
    paddingBottom: 8,
  },
  chip: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginRight: 8,
  },
  chipText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
  },
  pulsingCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  loadingText: {
    color: '#FF6B35',
    fontWeight: '700',
    fontSize: 15,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 16,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  addAllBtn: {
    backgroundColor: '#059669',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  addAllText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productCard: {
    width: '48%',
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  productImg: {
    width: '100%',
    height: 120,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 12,
  },
  productTitle: {
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '700',
    marginBottom: 4,
    height: 38,
    lineHeight: 18,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 12,
  },
  addBtn: {
    backgroundColor: '#0C831F',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  addBtnText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 12,
  },
});

