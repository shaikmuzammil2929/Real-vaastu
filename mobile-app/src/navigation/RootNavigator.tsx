import React, { useEffect, useRef } from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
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

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.forestGreen,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.bgWhite,
          borderTopColor: COLORS.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 10.5,
          fontWeight: '700',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color, size }) => <Home size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Classes"
        component={ClassesScreen}
        options={{ tabBarIcon: ({ color, size }) => <GraduationCap size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Books"
        component={BooksScreen}
        options={{ tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} /> }}
      />
      <Tab.Screen
        name="MyLearning"
        component={MyLearningScreen}
        options={{
          title: 'My Learning',
          tabBarIcon: ({ color, size }) => <MonitorPlay size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Consultation"
        component={ConsultationScreen}
        options={{ tabBarIcon: ({ color, size }) => <Headphones size={size} color={color} /> }}
      />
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
