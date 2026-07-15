import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { ToastProvider } from './src/components/Toast';
import NetworkStatusBar from './src/components/NetworkStatusBar';
import HomeScreen from './src/screens/HomeScreen';
import AddScreen from './src/screens/AddScreen';
import EditScreen from './src/screens/EditScreen';

const Stack = createNativeStackNavigator();

function AppContent() {
  const { colors: c, isDark, borderRadius: br } = useTheme();

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: c.background,
      card: c.surface,
      text: c.text.primary,
      border: c.divider,
      primary: c.primary,
    },
  };

  return (
    <ToastProvider>
      <NavigationContainer theme={navTheme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <NetworkStatusBar />
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: c.surface },
            headerTintColor: c.text.primary,
            headerTitleStyle: { fontWeight: '700', fontSize: 17 },
            headerBackTitleVisible: false,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: c.background },
            headerBackTitle: 'Kembali',
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen
            name="HomeScreen"
            component={HomeScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddScreen"
            component={AddScreen}
            options={{
              title: 'Tambah Mahasiswa',
              headerStyle: { backgroundColor: c.surface },
              headerTintColor: c.text.primary,
            }}
          />
          <Stack.Screen
            name="EditScreen"
            component={EditScreen}
            options={{
              title: 'Edit Mahasiswa',
              headerStyle: { backgroundColor: c.surface },
              headerTintColor: c.text.primary,
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </ToastProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
