import {useEffect, useRef} from 'react';
import {StatusBar} from 'react-native';
import {Provider} from 'react-redux';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {RootNavigator} from '../navigation/RootNavigator';
import {ConnectivityManager} from '../features/connectivity/ConnectivityManager';
import {bootstrapApp} from './bootstrap';
import {store} from './store';

function AppBootstrapper() {
  const started = useRef(false);

  useEffect(() => {
    if (!started.current) {
      started.current = true;
      bootstrapApp(store.dispatch);
    }
  }, []);

  return (
    <>
      <StatusBar barStyle="dark-content" />
      <ConnectivityManager />
      <RootNavigator />
    </>
  );
}

export function AppProviders() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AppBootstrapper />
      </SafeAreaProvider>
    </Provider>
  );
}
