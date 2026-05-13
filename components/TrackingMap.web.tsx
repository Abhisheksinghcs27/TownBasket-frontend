import React from 'react';
import { View } from 'react-native';

export default function TrackingMapWeb() {
  return (
    <View style={{ flex: 1, backgroundColor: '#EBEBEB' }}>
      <iframe 
        width="100%" 
        height="100%" 
        style={{ border: 0 }} 
        loading="lazy" 
        allowFullScreen 
        referrerPolicy="no-referrer-when-downgrade" 
        src="https://maps.google.com/maps?q=Sector+14,+Gurugram&t=&z=14&ie=UTF8&iwloc=&output=embed"
      />
    </View>
  );
}
