import { useEffect, useRef } from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '../navigation/RootNavigator';
import { ConnectivityManager } from '../features/connectivity/ConnectivityManager';
import { bootstrapApp } from './bootstrap';
import { store } from './store';
import { ThemeProvider, useAppTheme } from '../theme/ThemeProvider';

function AppBootstrapper() {
  const started = useRef(false);
  const { resolvedTheme } = useAppTheme();

  useEffect(() => {
    if (!started.current) {
      started.current = true;
      bootstrapApp(store.dispatch);
    }
  }, []);

  return (
    <>
      <StatusBar
        barStyle={resolvedTheme === 'dark' ? 'light-content' : 'dark-content'}
      />
      <ConnectivityManager />
      <RootNavigator />
    </>
  );
}

export function AppProviders() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppBootstrapper />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
