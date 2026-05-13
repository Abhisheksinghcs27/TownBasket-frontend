import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AuthProvider>
      <CartProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
            <Stack.Screen name="auth/index" options={{ headerShown: false }} />
            <Stack.Screen name="seller/index" options={{ headerShown: false }} />
            <Stack.Screen name="seller/login" options={{ headerShown: false }} />
            <Stack.Screen name="seller/add-product" options={{ headerShown: false }} />
            <Stack.Screen name="seller/go-live" options={{ headerShown: false }} />
            <Stack.Screen name="tracking/index" options={{ headerShown: false }} />
            <Stack.Screen name="product/[id]" options={{ headerShown: false }} />
            <Stack.Screen name="checkout/index" options={{ headerShown: false }} />
            <Stack.Screen name="order-success/index" options={{ headerShown: false, gestureEnabled: false }} />
            <Stack.Screen name="ai-search/index" options={{ headerShown: false }} />
            <Stack.Screen name="image-search/index" options={{ headerShown: false }} />
            <Stack.Screen name="live/index" options={{ headerShown: false }} />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </CartProvider>
    </AuthProvider>
  );
}
