import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import {
  Home,
  GraduationCap,
  BookOpen,
  MonitorPlay,
  Headphones,
} from 'lucide-react-native';

import { COLORS } from '../theme/theme';
import { HomeScreen } from '../screens/HomeScreen';
import { ClassesScreen } from '../screens/ClassesScreen';
import { BooksScreen } from '../screens/BooksScreen';
import { MyLearningScreen } from '../screens/MyLearningScreen';
import { ConsultationScreen } from '../screens/ConsultationScreen';
import {
  CourseDetailScreen,
  BookDetailScreen,
  BookReaderScreen,
} from '../screens/DetailAndReaderScreens';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { MyClassSessionsScreen } from '../screens/MyClassSessionsScreen';
import { LoginScreen, RegisterScreen, ForgotPasswordScreen } from '../screens/AuthScreens';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TAB_ICONS: Record<string, any> = {
  Home,
  Classes: GraduationCap,
  Books: BookOpen,
  MyLearning: MonitorPlay,
  Consultation: Headphones,
};

function FloatingPillTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.tabBarOuter,
        { paddingBottom: Math.max(8, insets.bottom) },
      ]}
    >
      <View style={styles.tabPillContainer}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.title !== undefined ? options.title : route.name;
          const isFocused = state.index === index;
          const Icon = TAB_ICONS[route.name] || Home;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={[styles.tabItem, isFocused && styles.tabItemActive]}
            >
              <Icon
                size={19}
                color={isFocused ? '#FFFFFF' : '#1F2937'}
                strokeWidth={isFocused ? 2.2 : 1.7}
              />
              <Text
                numberOfLines={1}
                style={[styles.tabLabel, isFocused && styles.tabLabelActive]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.bottomAccentBar} />
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingPillTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Classes" component={ClassesScreen} />
      <Tab.Screen name="Books" component={BooksScreen} />
      <Tab.Screen
        name="MyLearning"
        component={MyLearningScreen}
        options={{ title: 'My Learning' }}
      />
      <Tab.Screen name="Consultation" component={ConsultationScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const navRef = useRef<NavigationContainerRef<any>>(null);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as any;
      if (data?.screen && navRef.current) {
        navRef.current.navigate(data.screen, data.params || {});
      }
    });
    return () => sub.remove();
  }, []);

  return (
    <NavigationContainer ref={navRef}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="CourseDetail" component={CourseDetailScreen} />
        <Stack.Screen name="BookDetail" component={BookDetailScreen} />
        <Stack.Screen name="BookReader" component={BookReaderScreen} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} />
        <Stack.Screen name="MyClassSessions" component={MyClassSessionsScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBarOuter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
    paddingTop: 4,
    alignItems: 'center',
  },
  tabPillContainer: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#EBE3D2',
    paddingHorizontal: 6,
    paddingVertical: 6,
    shadowColor: '#0F2314',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 999,
    gap: 2,
  },
  tabItemActive: {
    backgroundColor: COLORS.forestGreen,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#1F2937',
  },
  tabLabelActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  bottomAccentBar: {
    width: 110,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.forestGreen,
    marginTop: 6,
    opacity: 0.85,
  },
});
