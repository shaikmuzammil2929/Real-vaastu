import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { apiRequest } from '../services/api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function setupAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'RealVaastu Alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#115B2E',
    });
  }
}

/**
 * Registers for Expo Push Notifications and saves the token on the shared backend.
 * Safely handles Expo Go SDK 53+ limitations without crashing.
 */
export async function registerForPushNotificationsAsync(userId: string): Promise<string | null> {
  try {
    await setupAndroidNotificationChannel();

    if (!Device.isDevice) {
      return null;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return null;
    }

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId || Constants.easConfig?.projectId;

    const tokenRes = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined
    );
    const token = tokenRes.data;

    if (token) {
      await apiRequest('/api/notifications/push-token', {
        method: 'POST',
        body: {
          userId,
          expoPushToken: token,
          platform: Platform.OS,
        },
      });
    }
    return token;
  } catch {
    // Expected in Expo Go on Android SDK 53+ when remote push isn't available;
    // local & in-app notifications continue working seamlessly.
    return null;
  }
}

export async function scheduleLocalReminder(title: string, body: string): Promise<void> {
  try {
    await setupAndroidNotificationChannel();
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: 'default' },
      trigger: null,
    });
  } catch {
    // Ignore local notification errors
  }
}
