import {Feather} from '@react-native-vector-icons/feather/static';
import {
  createBottomTabNavigator,
  type BottomTabNavigationOptions,
} from '@react-navigation/bottom-tabs';
import {DefaultTheme, NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {StyleSheet, View} from 'react-native';
import {useAppSelector} from '../app/hooks';
import {OfflineBanner} from '../components/OfflineBanner';
import {ScreenState} from '../components/ScreenState';
import {LoginScreen} from '../features/auth/screens/LoginScreen';
import {RegisterScreen} from '../features/auth/screens/RegisterScreen';
import {BookDetailsScreen} from '../features/books/screens/BookDetailsScreen';
import {HomeScreen} from '../features/books/screens/HomeScreen';
import {FavouritesScreen} from '../features/favourites/FavouritesScreen';
import {colors} from '../theme/tokens';
import type {
  AppStackParamList,
  AuthStackParamList,
  MainTabParamList,
} from './navigationTypes';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerStyle: {backgroundColor: colors.surface},
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}>
      <AuthStack.Screen name="Login" component={LoginScreen} options={{headerShown: false}} />
      <AuthStack.Screen
        name="Register"
        component={RegisterScreen}
        options={{title: 'Registration'}}
      />
    </AuthStack.Navigator>
  );
}

function tabOptions(routeName: keyof MainTabParamList): BottomTabNavigationOptions {
  return {
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.textMuted,
    tabBarStyle: {backgroundColor: colors.surface, borderTopColor: colors.border},
    tabBarIcon: ({color, size}) => (
      <Feather name={routeName === 'Home' ? 'home' : 'heart'} size={size} color={color} />
    ),
  };
}

function MainTabs() {
  return (
    <Tabs.Navigator screenOptions={({route}) => tabOptions(route.name)}>
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Favourites" component={FavouritesScreen} />
    </Tabs.Navigator>
  );
}

function AuthenticatedNavigator() {
  return (
    <View style={styles.authenticated}>
      <OfflineBanner />
      <AppStack.Navigator
        screenOptions={{
          headerStyle: {backgroundColor: colors.surface},
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: {backgroundColor: colors.background},
        }}>
        <AppStack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{headerShown: false}}
        />
        <AppStack.Screen
          name="BookDetails"
          component={BookDetailsScreen}
          options={{title: 'Book details'}}
        />
      </AppStack.Navigator>
    </View>
  );
}

export function RootNavigator() {
  const status = useAppSelector(state => state.auth.status);

  if (status === 'restoring') {
    return <ScreenState title="Restoring ReadList" message="Loading saved books and session…" loading />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {status === 'authenticated' ? <AuthenticatedNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({authenticated: {flex: 1}});
