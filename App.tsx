import { useCallback, useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { SplashIntro } from './src/components/SplashIntro';
import { useAndroidBack } from './src/hooks/useAndroidBack';
import { useAuth } from './src/hooks/useAuth';
import { usePendingUploadNotifications } from './src/hooks/usePendingUploadNotifications';
import {
  ensureNotificationPermissions,
  requestNotificationPermissionOnFirstLaunch,
  subscribePendingNotificationResponse,
} from './src/services/pendingNotifications';
import { ActasListScreen } from './src/screens/ActasListScreen';
import { HogaresFormScreen } from './src/screens/HogaresFormScreen';
import { PacFormScreen } from './src/screens/PacFormScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';

type AppView = 'home' | 'profile' | 'hogares' | 'pac' | 'pending' | 'synced';

export default function App() {
  const {
    user,
    loading,
    authenticating,
    error,
    isAuthenticated,
    login,
    logout,
    clearError,
    updateUser,
  } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const [appView, setAppView] = useState<AppView>('home');

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
    setAppView('home');
  }, [logout]);

  const goHome = useCallback(() => {
    setAppView('home');
  }, []);

  const openPending = useCallback(() => {
    setAppView('pending');
  }, []);

  const handleAppBack = useCallback(() => {
    if (appView === 'home') return true;
    setAppView('home');
    return true;
  }, [appView]);

  usePendingUploadNotifications({
    enabled: Boolean(isAuthenticated && user),
    onOpenPending: openPending,
  });

  // Pedir permiso de bandeja al abrir la app (primera vez); el SO lo recuerda.
  useEffect(() => {
    if (showSplash || loading) return;
    void requestNotificationPermissionOnFirstLaunch();
  }, [showSplash, loading]);

  useEffect(() => {
    if (!isAuthenticated) return;
    void ensureNotificationPermissions();
  }, [isAuthenticated]);

  useEffect(() => {
    let remove = () => undefined;
    void subscribePendingNotificationResponse(openPending).then((unsub) => {
      remove = unsub;
    });
    return () => remove();
  }, [openPending]);

  // Atrás global: subpantallas → Inicio; en Inicio pide confirmación para salir.
  // Hogares/PAC registran su propio handler (pasos) con prioridad.
  useAndroidBack({
    enabled: Boolean(isAuthenticated && !showSplash && !loading),
    confirmExit: appView === 'home',
    onBack: handleAppBack,
  });

  const ready = !loading && !showSplash;

  if (showSplash) {
    return (
      <SafeAreaProvider>
        <View style={styles.root}>
          <StatusBar style="light" />
          <SplashIntro onFinish={handleSplashFinish} />
        </View>
      </SafeAreaProvider>
    );
  }

  const renderAuthenticated = () => {
    if (!user) return null;

    if (appView === 'profile') {
      return (
        <ProfileScreen
          user={user}
          onBack={goHome}
          onLogout={handleLogout}
          onUserUpdated={updateUser}
          onAuthExpired={handleLogout}
        />
      );
    }

    if (appView === 'hogares') {
      return (
        <HogaresFormScreen
          user={user}
          onBack={goHome}
          onSaved={goHome}
          onAuthExpired={handleLogout}
        />
      );
    }

    if (appView === 'pac') {
      return (
        <PacFormScreen
          user={user}
          onBack={goHome}
          onSaved={goHome}
          onAuthExpired={handleLogout}
        />
      );
    }

    if (appView === 'pending') {
      return (
        <ActasListScreen
          mode="pending"
          onBack={goHome}
          onAuthExpired={handleLogout}
        />
      );
    }

    if (appView === 'synced') {
      return (
        <ActasListScreen
          mode="synced"
          onBack={goHome}
          onAuthExpired={handleLogout}
        />
      );
    }

    return (
      <HomeScreen
        user={user}
        onOpenProfile={() => setAppView('profile')}
        onOpenHogares={() => setAppView('hogares')}
        onOpenPac={() => setAppView('pac')}
        onOpenPending={() => setAppView('pending')}
        onOpenSynced={() => setAppView('synced')}
      />
    );
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[
          styles.safeArea,
          { backgroundColor: isAuthenticated ? '#EEF3F6' : '#07324F' },
        ]}
        edges={['top', 'bottom']}
      >
        <StatusBar style={isAuthenticated ? 'dark' : 'light'} />

        {ready && isAuthenticated && user ? (
          renderAuthenticated()
        ) : ready ? (
          <LoginScreen
            loading={authenticating}
            error={error}
            onClearError={clearError}
            onSubmit={async (email, password) => {
              await login({ email, password });
            }}
          />
        ) : (
          <View style={styles.boot} />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07324F',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#07324F',
  },
  boot: {
    flex: 1,
    backgroundColor: '#07324F',
  },
});
