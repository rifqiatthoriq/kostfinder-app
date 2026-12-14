import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import { getSecureData } from './src/utils/storage';
import { UserProvider } from './src/context/UserContext';

export default function App() {
  const [userToken, setUserToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      const savedToken = await getSecureData('user_token');
      if (savedToken) {
        setUserToken(savedToken);
      }
      setIsLoading(false);
    };
    checkSession();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <UserProvider>
      {userToken ? (
        <HomeScreen token={userToken} onLogout={() => setUserToken(null)} />
      ) : (
        <LoginScreen onLoginSuccess={(token) => setUserToken(token)} />
      )}
    </UserProvider>
  );
}