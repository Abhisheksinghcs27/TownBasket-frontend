import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { PRODUCTS } from '../data/dummy';
import { useCart } from '../context/CartContext';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';

export default function ImageSearchScreen() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<any>(null);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>We need camera access to scan products.</Text>
        <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
          <Text style={styles.permissionBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleScan = () => {
    setIsScanning(true);
    setResult(null);

    // Mock an AI image processing delay
    setTimeout(() => {
      // Return a random product or the first one as a mock result
      setResult(PRODUCTS[0]);
      setIsScanning(false);
    }, 2000);
  };

  const handleAddToCart = () => {
    if (result) {
      addToCart(result);
      router.push('/cart');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Scan Product</Text>
        <View style={{ width: 48 }} />
      </View>

      <View style={styles.cameraContainer}>
        <CameraView style={styles.camera} facing="back">
          {/* Scanning Overlay UI */}
          <View style={styles.overlay}>
            <View style={styles.scanTarget}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
              
              {isScanning && (
                <View style={styles.scanningLine} />
              )}
            </View>
            <Text style={styles.instructionText}>
              {isScanning ? "Analyzing product..." : "Point at any product to search"}
            </Text>
          </View>
        </CameraView>
      </View>

      <View style={styles.bottomSection}>
        {!result && !isScanning && (
          <TouchableOpacity style={styles.captureBtn} onPress={handleScan}>
            <View style={styles.captureBtnInner} />
          </TouchableOpacity>
        )}

        {isScanning && (
          <View style={styles.loadingState}>
            <Ionicons name="scan" size={32} color="#0C831F" />
            <Text style={styles.loadingText}>Searching our catalog...</Text>
          </View>
        )}

        {result && !isScanning && (
          <Animated.View entering={FadeInUp} layout={Layout.springify()} style={styles.resultCard}>
            <Text style={styles.resultMatchText}>Match Found!</Text>
            <View style={styles.productRow}>
              <Image source={{ uri: result.image }} style={styles.productImg} />
              <View style={styles.productInfo}>
                <Text style={styles.productTitle} numberOfLines={2}>{result.title}</Text>
                <Text style={styles.productPrice}>{result.price}</Text>
                <Text style={styles.productStore}>{result.store}</Text>
              </View>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.retryBtn} onPress={() => setResult(null)}>
                <Text style={styles.retryBtnText}>Scan Again</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addBtn} onPress={handleAddToCart}>
                <Text style={styles.addBtnText}>Add to Cart</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 20,
    fontSize: 16,
    color: '#333',
  },
  permissionBtn: {
    backgroundColor: '#0C831F',
    padding: 12,
    borderRadius: 8,
  },
  permissionBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    zIndex: 10,
    position: 'absolute',
    top: Platform.OS === 'android' ? StatusBar.currentHeight : 40,
    left: 0,
    right: 0,
  },
  iconBtn: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cameraContainer: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 30,
    margin: 16,
    marginTop: 100,
    marginBottom: 0,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanTarget: {
    width: 250,
    height: 250,
    position: 'relative',
    marginBottom: 40,
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#FFF',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  scanningLine: {
    position: 'absolute',
    width: '100%',
    height: 2,
    backgroundColor: '#0C831F',
    top: '50%',
    shadowColor: '#0C831F',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 5,
  },
  instructionText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  bottomSection: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  captureBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureBtnInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFF',
  },
  loadingState: {
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFF',
    marginTop: 12,
    fontWeight: 'bold',
    fontSize: 16,
  },
  resultCard: {
    backgroundColor: '#FFF',
    width: '100%',
    borderRadius: 16,
    padding: 16,
  },
  resultMatchText: {
    color: '#0C831F',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 12,
  },
  productRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  productImg: {
    width: 60,
    height: 60,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
  },
  productInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  productTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  productStore: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  retryBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    marginRight: 8,
  },
  retryBtnText: {
    color: '#333',
    fontWeight: 'bold',
  },
  addBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#0C831F',
    borderRadius: 8,
    marginLeft: 8,
  },
  addBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
});
