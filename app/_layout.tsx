import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect } from 'react';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ActivityIndicator, View } from 'react-native';

function RootLayoutContent() {
  const colorScheme = useColorScheme();
  const { isLoggedIn, isLoading, distributor } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    console.log('🔀 Navigation effect triggered - isLoggedIn:', isLoggedIn, 'distributor:', distributor?.id, 'segments:', segments);
  }, [isLoggedIn, distributor, segments]);

  // Handle navigation when auth state changes
  useEffect(() => {
    if (isLoading) {
      console.log('⏳ Still loading auth state');
      return;
    }

    console.log('🎯 Auth state ready - isLoggedIn:', isLoggedIn);

    if (isLoggedIn && distributor) {
      console.log('✅ User logged in, navigating to home');
      // Replace to clear the login screen from history
      router.replace('/(tabs)');
    } else if (!isLoggedIn) {
      console.log('🔓 User logged out, navigating to login');
      router.replace('/login');
    }
  }, [isLoggedIn, isLoading, distributor, router]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          animationEnabled: true,
          headerShown: false,
        }}
      >
        {isLoggedIn ? (
          <>
            <Stack.Screen 
              name="(tabs)" 
              options={{ 
                headerShown: false,
                title: '',
              }} 
            />
            <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          </>
        ) : (
          <Stack.Screen 
            name="login" 
            options={{ 
              headerShown: false,
              animationEnabled: false,
            }} 
          />
        )}
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutContent />
    </AuthProvider>
  );
}
