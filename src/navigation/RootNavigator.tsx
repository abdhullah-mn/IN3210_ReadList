import { Feather } from '@react-native-vector-icons/feather/static';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppSelector } from '../app/hooks';
import { OfflineBanner } from '../components/OfflineBanner';
import { ScreenState } from '../components/ScreenState';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { RegisterScreen } from '../features/auth/screens/RegisterScreen';
import { BookDetailsScreen } from '../features/books/screens/BookDetailsScreen';
import { HomeScreen } from '../features/books/screens/HomeScreen';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { useAppTheme } from '../theme/ThemeProvider';
import { fontFamilies, spacing } from '../theme/tokens';
import type {
  AppStackParamList,
  AuthStackParamList,
  MainTabParamList,
} from './navigationTypes';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

interface TabIconProps {
  color: string;
  size: number;
}

function HomeTabIcon({ color, size }: TabIconProps) {
  return <Feather name="home" size={size} color={color} />;
}

function FavouritesTabIcon({ color, size }: TabIconProps) {
  return <Feather name="heart" size={size} color={color} />;
}

function ProfileTabIcon({ color, size }: TabIconProps) {
  return <Feather name="user" size={size} color={color} />;
}

function AuthNavigator() {
  const { theme } = useAppTheme();

  return (
    <AuthStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerShadowVisible: false,
        headerTitleStyle: { fontFamily: fontFamilies.display },
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <AuthStack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <AuthStack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: 'Create account' }}
      />
    </AuthStack.Navigator>
  );
}

function MainTabs() {
  const { theme } = useAppTheme();

  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarLabelStyle: { fontWeight: '700' },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          paddingTop: spacing.xs,
        },
      }}
    >
      <Tabs.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Discover', tabBarIcon: HomeTabIcon }}
      />
      <Tabs.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ tabBarIcon: FavouritesTabIcon }}
      />
      <Tabs.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ProfileTabIcon }}
      />
    </Tabs.Navigator>
  );
}

function AuthenticatedNavigator() {
  const { theme } = useAppTheme();

  return (
    <View style={styles.authenticated}>
      <OfflineBanner />
      <AppStack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.text,
          headerShadowVisible: false,
          headerTitleStyle: { fontFamily: fontFamilies.display },
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <AppStack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <AppStack.Screen
          name="BookDetails"
          component={BookDetailsScreen}
          options={{ title: 'Book details' }}
        />
      </AppStack.Navigator>
    </View>
  );
}

export function RootNavigator() {
  const status = useAppSelector(state => state.auth.status);
  const { theme } = useAppTheme();
  const navigationTheme = useMemo(() => {
    const baseTheme = theme.dark ? DarkTheme : DefaultTheme;
    return {
      ...baseTheme,
      colors: {
        ...baseTheme.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
        notification: theme.colors.danger,
      },
    };
  }, [theme]);

  if (status === 'restoring') {
    return (
      <ScreenState
        title="Restoring ReadList"
        message="Loading saved books and session…"
        loading
      />
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {status === 'authenticated' ? (
        <AuthenticatedNavigator />
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({ authenticated: { flex: 1 } });
