import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Dimensions, FlatList, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useCart } from '../context/CartContext';
import { PRODUCTS } from '../data/dummy';

const { width, height } = Dimensions.get('window');

const FEED_DATA = [
  {
    id: 'f1',
    videoUrl: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4',
    sellerName: 'Fresh Daily Mart',
    sellerAvatar: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=200',
    description: 'Fresh farm tomatoes just arrived! Buy now for 10 min delivery 🍅',
    likes: 1240,
    comments: 84,
    product: PRODUCTS[0], // Tomatoes
  },
  {
    id: 'f2',
    videoUrl: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4',
    sellerName: 'Sharma General Store',
    sellerAvatar: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?q=80&w=200',
    description: 'Amul Milk stock updated. Grab yours before it runs out!',
    likes: 856,
    comments: 21,
    product: PRODUCTS[1], // Milk
  }
];

export default function SocialFeedScreen() {
  const [activeVideo, setActiveVideo] = useState(0);
  const { addToCart } = useCart();

  const handleScroll = (e: any) => {
    const contentOffsetY = e.nativeEvent.contentOffset.y;
    // Calculate the active index based on scroll position (assuming fullscreen items)
    const index = Math.round(contentOffsetY / (height - (Platform.OS === 'android' ? 60 : 80)));
    setActiveVideo(index);
  };

  const renderFeedItem = ({ item, index }: any) => {
    const isActive = index === activeVideo;

    return (
      <View style={styles.feedItem}>
        {/* Fullscreen Video */}
        <Video
          source={{ uri: item.videoUrl }}
          style={styles.video}
          shouldPlay={isActive}
          isLooping
          resizeMode={ResizeMode.COVER}
        />
        
        <View style={styles.overlay} />

        {/* Right Action Bar */}
        <View style={styles.actionSidebar}>
          <TouchableOpacity style={styles.actionBtn}>
            <Ionicons name="heart" size={32} color="#FFF" />
            <Text style={styles.actionText}>{item.likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn}>
            <Ionicons name="chatbubble-ellipses" size={32} color="#FFF" />
            <Text style={styles.actionText}>{item.comments}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn}>
            <Ionicons name="share-social" size={32} color="#FFF" />
            <Text style={styles.actionText}>Share</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Details & Product Card */}
        <View style={styles.bottomSection}>
          <View style={styles.sellerInfo}>
            <Image source={{ uri: item.sellerAvatar }} style={styles.avatar} />
            <Text style={styles.sellerName}>{item.sellerName}</Text>
          </View>
          <Text style={styles.description}>{item.description}</Text>

          {/* Social Commerce Product Card */}
          <View style={styles.productCard}>
            <Image source={{ uri: item.product.image }} style={styles.productImg} />
            <View style={styles.productInfo}>
              <Text style={styles.productTitle}>{item.product.title}</Text>
              <Text style={styles.productPrice}>{typeof item.product.price === 'number' ? `$${item.product.price.toFixed(2)}` : item.product.price}</Text>
            </View>
            <TouchableOpacity style={styles.buyBtn} onPress={() => addToCart(item.product)}>
              <Text style={styles.buyBtnText}>ADD TO CART</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={FEED_DATA}
        renderItem={renderFeedItem}
        keyExtractor={item => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        snapToInterval={height - (Platform.OS === 'android' ? 60 : 80)} // Approximate height for tabs
        decelerationRate="fast"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  feedItem: {
    width: width,
    height: height - (Platform.OS === 'android' ? 60 : 80),
    position: 'relative',
  },
  video: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  actionSidebar: {
    position: 'absolute',
    right: 16,
    bottom: 140,
    alignItems: 'center',
  },
  actionBtn: {
    alignItems: 'center',
    marginBottom: 20,
  },
  actionText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  bottomSection: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 70, // Leave space for sidebar
  },
  sellerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#FFF',
    marginRight: 10,
  },
  sellerName: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  description: {
    color: '#FFF',
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    padding: 8,
    borderRadius: 12,
  },
  productImg: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
  },
  productInfo: {
    flex: 1,
    marginLeft: 10,
  },
  productTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
  },
  productPrice: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0C831F',
  },
  buyBtn: {
    backgroundColor: '#0C831F',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buyBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
