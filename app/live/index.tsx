import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Dimensions, TextInput, FlatList, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Video, ResizeMode } from 'expo-av';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { PRODUCTS } from '../data/dummy';
import { useCart } from '../context/CartContext';

const { width, height } = Dimensions.get('window');

// Mock data
const pinnedProduct = PRODUCTS[0];
const initialChat = [
  { id: '1', user: 'Rahul', message: 'Is this fresh today?' },
  { id: '2', user: 'Priya', message: 'I want 2 kgs!' },
  { id: '3', user: 'Amit', message: 'When will this be delivered?' },
];

export default function LiveStreamScreen() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState(initialChat);
  const [likes, setLikes] = useState(245);

  const sendMessage = () => {
    if (chatMessage.trim()) {
      setMessages([...messages, { id: Date.now().toString(), user: 'You', message: chatMessage }]);
      setChatMessage('');
    }
  };

  return (
    <View style={styles.container}>
      {/* Background Video Player (Mocking RTMP/HLS Live Stream) */}
      <Video
        source={{ uri: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4' }} // Placeholder for actual HLS stream
        style={styles.videoBackground}
        shouldPlay
        isLooping
        isMuted
        resizeMode={ResizeMode.COVER}
      />

      {/* Dark Overlay for better text visibility */}
      <View style={styles.overlay} />

      <SafeAreaView style={styles.safeArea}>
        
        {/* Header - Seller Info & Live Badge */}
        <View style={styles.header}>
          <View style={styles.sellerInfo}>
            <Image source={{ uri: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=200' }} style={styles.avatar} />
            <View>
              <Text style={styles.sellerName}>Fresh Daily Mart</Text>
              <Text style={styles.viewersCount}>👁️ 1.2K watching</Text>
            </View>
            <View style={styles.liveBadge}>
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.closeBtn} 
            onPress={() => router.back()}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Close live stream"
          >
            <Ionicons name="close" size={28} color="#FFF" />
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.contentContainer}
        >
          {/* Pinned Product Card (Social Commerce Integration) */}
          <Animated.View entering={FadeInDown.delay(500)} style={styles.pinnedProductContainer}>
            <View style={styles.pinnedBadge}>
              <Ionicons name="pin" size={12} color="#FFF" />
              <Text style={styles.pinnedText}>PINNED</Text>
            </View>
            <View style={styles.pinnedProduct}>
              <Image source={{ uri: pinnedProduct.image }} style={styles.productImg} contentFit="contain" />
              <View style={styles.productDetails}>
                <Text style={styles.productTitle} numberOfLines={1}>{pinnedProduct.title}</Text>
                <Text style={styles.productPrice}>{pinnedProduct.price}</Text>
              </View>
              <TouchableOpacity 
                style={styles.buyBtn} 
                onPress={() => addToCart(pinnedProduct)}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel={`Buy ${pinnedProduct.title}`}
              >
                <Text style={styles.buyBtnText}>BUY</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Chat List */}
          <View style={styles.chatSection}>
            <FlatList
              data={messages}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              inverted={false}
              renderItem={({ item }) => (
                <Animated.View entering={FadeInUp} style={styles.chatMessageRow}>
                  <Text style={styles.chatUser}>{item.user}: </Text>
                  <Text style={styles.chatText}>{item.message}</Text>
                </Animated.View>
              )}
            />
          </View>

          {/* Bottom Interaction Bar */}
          <View style={styles.interactionBar}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.chatInput}
                placeholder="Chat with seller..."
                placeholderTextColor="#DDD"
                value={chatMessage}
                onChangeText={setChatMessage}
                onSubmitEditing={sendMessage}
                accessible={true}
                accessibilityLabel="Chat input box"
                accessibilityHint="Type your message and press enter to send"
              />
              <TouchableOpacity 
                onPress={sendMessage} 
                style={styles.sendBtn}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Send chat message"
              >
                <Ionicons name="send" size={18} color="#FFF" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={styles.heartBtn} 
              onPress={() => setLikes(l => l + 1)}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Like stream"
            >
              <Ionicons name="heart" size={28} color="#FF3269" />
              <Text style={styles.likeCount}>{likes}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>

      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 10,
  },
  sellerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#0C831F',
    marginRight: 10,
  },
  sellerName: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  viewersCount: {
    color: '#EEE',
    fontSize: 12,
  },
  liveBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 10,
  },
  liveText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  closeBtn: {
    padding: 8,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  pinnedProductContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    padding: 8,
    flexDirection: 'column',
  },
  pinnedBadge: {
    position: 'absolute',
    top: -10,
    left: 10,
    backgroundColor: '#FF9500',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    zIndex: 10,
  },
  pinnedText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 2,
  },
  pinnedProduct: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  productImg: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
  },
  productDetails: {
    flex: 1,
    marginLeft: 10,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  productPrice: {
    fontSize: 14,
    color: '#0C831F',
    fontWeight: 'bold',
  },
  buyBtn: {
    backgroundColor: '#0C831F',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buyBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  chatSection: {
    height: 200,
    paddingHorizontal: 16,
  },
  chatMessageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chatUser: {
    color: '#AEEA00',
    fontWeight: 'bold',
    fontSize: 13,
  },
  chatText: {
    color: '#FFF',
    fontSize: 13,
  },
  interactionBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
  },
  inputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 24,
    paddingHorizontal: 16,
    marginRight: 16,
    height: 44,
  },
  chatInput: {
    flex: 1,
    color: '#FFF',
    fontSize: 14,
  },
  sendBtn: {
    padding: 4,
  },
  heartBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  likeCount: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: -4,
  },
});
