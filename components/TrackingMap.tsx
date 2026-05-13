import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

export default function TrackingMap({ 
  MAP_H, 
  PATH_COORDS, 
  STORE_COORD, 
  HOME_COORD, 
  currentCoord,
  bobStyle,
  pulseStyle 
}: any) {
  return (
    <MapView
      provider={PROVIDER_GOOGLE}
      style={StyleSheet.absoluteFillObject}
      initialRegion={{
        latitude: 28.4555,
        longitude: 77.0216,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }}
    >
      <Polyline 
        coordinates={PATH_COORDS}
        strokeColor="#4285F4" 
        strokeWidth={5}
      />
      <Marker coordinate={STORE_COORD}>
        <View style={styles.pinWrap}>
          <View style={[styles.pin, { backgroundColor: '#EA4335' }]}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#7B1FA2' }} />
          </View>
          <View style={[styles.pinTail, { borderTopColor: '#EA4335' }]} />
        </View>
      </Marker>
      <Marker coordinate={HOME_COORD}>
        <View style={[styles.pinWrap, { alignItems: 'center', justifyContent: 'center' }]}>
          <Animated.View style={[styles.pulseBg, pulseStyle, { backgroundColor: '#4285F4' }]} />
          <View style={[styles.pin, { backgroundColor: '#EA4335' }]}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFF' }} />
          </View>
          <View style={[styles.pinTail, { borderTopColor: '#EA4335' }]} />
        </View>
      </Marker>
      <Marker coordinate={currentCoord}>
        <Animated.View style={bobStyle}>
          <View style={styles.bikeMarker}>
            <Ionicons name="bicycle" size={18} color="#FFF" />
          </View>
        </Animated.View>
      </Marker>
    </MapView>
  );
}

const styles = StyleSheet.create({
  pinWrap: { alignItems: 'center' },
  pin: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#0C831F', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 6 },
  pinTail: { width: 0, height: 0, borderLeftWidth: 5, borderRightWidth: 5, borderTopWidth: 6, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#0C831F' },
  pulseBg: { position: 'absolute', width: 40, height: 40, borderRadius: 20, backgroundColor: '#2979FF', opacity: 0.3 },
  bikeMarker: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#0C831F', justifyContent: 'center', alignItems: 'center', borderWidth: 2.5, borderColor: '#FFF', shadowColor: '#0C831F', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 6, elevation: 10 },
});
