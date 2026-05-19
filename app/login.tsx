import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, TouchableOpacity, Text, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState<'checking' | 'ok' | 'error' | 'idle'>('idle');
  const { login, distributor } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Debug: Monitor distributor changes
  useEffect(() => {
    if (distributor) {
      console.log('🔐 Distributor changed on login screen:', distributor.id);
    }
  }, [distributor]);

  const checkApiStatus = async () => {
    setApiStatus('checking');
    try {
      const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';
      console.log('🔍 Testing API connectivity to:', API_BASE_URL);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@test.com', password: 'test' }),
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      console.log('✅ API is reachable. Status:', response.status);
      setApiStatus('ok');
      Alert.alert('API Status', 'Server is reachable!');
    } catch (error) {
      console.error('❌ API check failed:', error);
      setApiStatus('error');
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      Alert.alert('API Error', `Cannot reach server: ${errorMsg}`);
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    setLoading(true);
    try {
      console.log('📧 Login attempt for email:', email);
      await login(email, password);
      console.log('✅ Login completed successfully, waiting for navigation...');
      // Don't reset loading here - let navigation happen
    } catch (error) {
      console.error('❌ Login failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Invalid credentials';
      console.log('📍 Showing error alert:', errorMessage);
      
      Alert.alert(
        'Login Failed',
        errorMessage,
        [
          {
            text: 'Try Again',
            onPress: () => {
              setLoading(false);
              // Keep email, clear password for security
              setPassword('');
            },
          },
        ],
        { cancelable: false }
      );
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <ThemedText style={styles.title}>Postmesh Distributor</ThemedText>
        <ThemedText style={styles.subtitle}>Sign In</ThemedText>

        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: isDark ? '#333' : '#f5f5f5',
              color: isDark ? '#fff' : '#000',
              borderColor: isDark ? '#555' : '#ddd',
            },
          ]}
          placeholder="Email"
          placeholderTextColor={isDark ? '#999' : '#666'}
          value={email}
          onChangeText={setEmail}
          editable={!loading}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: isDark ? '#333' : '#f5f5f5',
              color: isDark ? '#fff' : '#000',
              borderColor: isDark ? '#555' : '#ddd',
            },
          ]}
          placeholder="Password"
          placeholderTextColor={isDark ? '#999' : '#666'}
          value={password}
          onChangeText={setPassword}
          editable={!loading}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.loginButton, loading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>Sign In</Text>
          )}
        </TouchableOpacity>

        {loading && (
          <ThemedText style={styles.loadingText}>Authenticating...</ThemedText>
        )}

        {/* Debug info */}
        {/* <View style={{ marginTop: 32, padding: 12, backgroundColor: isDark ? '#222' : '#f0f0f0', borderRadius: 8 }}>
          <ThemedText style={{ fontSize: 12, opacity: 0.6, marginBottom: 8 }}>
            API: {process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000'}
          </ThemedText>
          <TouchableOpacity 
            style={{
              backgroundColor: apiStatus === 'ok' ? '#10b981' : apiStatus === 'error' ? '#ef4444' : '#6b7280',
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 6,
              alignItems: 'center',
            }}
            onPress={checkApiStatus}
            disabled={apiStatus === 'checking'}
          >
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>
              {apiStatus === 'checking' ? 'Testing...' : `API Status: ${apiStatus.toUpperCase()}`}
            </Text>
          </TouchableOpacity>
        </View> */}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    width: '100%',
    maxWidth: 400,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 32,
    textAlign: 'center',
    opacity: 0.7,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  loginButton: {
    backgroundColor: '#0891b2',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingText: {
    marginTop: 16,
    textAlign: 'center',
    opacity: 0.6,
  },
});
