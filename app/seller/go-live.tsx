import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { productService } from '../services/productService';

export default function GoLiveScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState('back');
  const [pinnedProduct, setPinnedProduct] = useState<any>(null);
  const [isLive, setIsLive] = useState(false);

  React.useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await productService.getAllProducts();
        if (response.data && response.data.length > 0) {
          setPinnedProduct(response.data[0]);
        }
      } catch (error) {
        console.error('Failed to fetch product for go live:', error);
      }
    };
    fetchProducts();
  }, []);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <TouchableOpacity 
          style={styles.permissionBtn} 
          onPress={requestPermission}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Grant camera permission"
        >
          <Text style={styles.permissionBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const handleGoLive = () => {
    setIsLive(!isLive);
    // In a real app, this would initiate the RTMP stream to node-media-server
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing as any}>
        <SafeAreaView style={styles.safeArea}>
          
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.iconBtn} 
              onPress={() => router.back()}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Close camera view"
            >
              <Ionicons name="close" size={28} color="#FFF" />
            </TouchableOpacity>
            
            {isLive ? (
              <View style={styles.liveBadge}>
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            ) : null}

            <TouchableOpacity 
              style={styles.iconBtn} 
              onPress={toggleCameraFacing}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Toggle camera facing"
            >
              <Ionicons name="camera-reverse-outline" size={28} color="#FFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.bottomSection}>
            {/* Tagged Product Panel */}
            <View style={styles.taggedProductPanel}>
              <View style={styles.taggedHeader}>
                <Text style={styles.taggedTitle}>Pinned Product</Text>
                <TouchableOpacity
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Change pinned product"
                >
                  <Text style={styles.changeText}>Change</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.productRow}>
                {pinnedProduct ? (
                  <>
                    <Image source={{ uri: pinnedProduct.image }} style={styles.productImg} contentFit="contain" />
                    <View style={styles.productDetails}>
                      <Text style={styles.productName} numberOfLines={1}>{pinnedProduct.title || pinnedProduct.name}</Text>
                      <Text style={styles.productPrice}>{typeof pinnedProduct.price === 'number' ? `$${pinnedProduct.price.toFixed(2)}` : pinnedProduct.price}</Text>
                    </View>
                  </>
                ) : (
                  <Text style={{ color: '#666', padding: 8 }}>Loading pinned product...</Text>
                )}
              </View>
            </View>

            {/* Go Live Button */}
            <TouchableOpacity 
              style={[styles.goLiveBtn, isLive ? styles.endLiveBtn : null]} 
              onPress={handleGoLive}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={isLive ? "End live stream" : "Start live stream"}
            >
              <Ionicons name={isLive ? "stop" : "radio"} size={24} color="#FFF" style={{marginRight: 8}} />
              <Text style={styles.goLiveText}>{isLive ? "END STREAM" : "GO LIVE"}</Text>
            </TouchableOpacity>
          </View>

        </SafeAreaView>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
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
  camera: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    alignItems: 'center',
  },
  iconBtn: {
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: 10,
    borderRadius: 24,
  },
  liveBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  liveText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  bottomSection: {
    padding: 16,
    paddingBottom: 40,
  },
  taggedProductPanel: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  taggedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  taggedTitle: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  changeText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 8,
  },
  productImg: {
    width: 40,
    height: 40,
    backgroundColor: '#F0F0F0',
    borderRadius: 6,
  },
  productDetails: {
    marginLeft: 10,
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  productPrice: {
    fontSize: 14,
    color: '#0C831F',
    fontWeight: 'bold',
  },
  goLiveBtn: {
    backgroundColor: '#FF3269',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 30,
  },
  endLiveBtn: {
    backgroundColor: '#333',
  },
  goLiveText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
