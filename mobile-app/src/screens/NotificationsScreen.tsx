import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, CheckCheck } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { BrandHeader } from '../components/BrandHeader';
import { COLORS } from '../theme/theme';
import { useApp } from '../context/AppContext';

export function NotificationsScreen() {
  const navigation = useNavigation<any>();
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    expoPushToken,
  } = useApp();

  const handleTap = async (item: any) => {
    if (item.unread) {
      await markNotificationRead(item.id);
    }
    if (item.screen) {
      navigation.navigate(item.screen, item.params || {});
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader title="Notifications" showBack showBell={false} />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <Text style={styles.countText}>
            {unreadCount > 0 ? `${unreadCount} Unread` : 'All caught up'}
          </Text>
          {unreadCount > 0 && (
            <Pressable onPress={markAllNotificationsRead} style={styles.markBtn}>
              <CheckCheck size={14} color={COLORS.forestGreen} />
              <Text style={styles.markBtnText}>Mark all as read</Text>
            </Pressable>
          )}
        </View>

        {notifications.length === 0 ? (
          <View style={styles.emptyCard}>
            <Bell size={28} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No notifications yet.</Text>
          </View>
        ) : (
          notifications.map((n) => (
            <Pressable
              key={n.id}
              onPress={() => handleTap(n)}
              style={[styles.card, n.unread && styles.cardUnread]}
            >
              <View style={styles.iconBox}>
                <Bell size={18} color={COLORS.forestGreen} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <Text style={styles.title}>{n.title}</Text>
                  {n.unread && <View style={styles.dot} />}
                </View>
                <Text style={styles.body}>{n.body}</Text>
                <Text style={styles.time}>{n.createdAt}</Text>
              </View>
            </Pressable>
          ))
        )}

        <View style={styles.pushStatus}>
          <Text style={styles.pushStatusText}>
            Push Status:{' '}
            {expoPushToken
              ? 'Registered for Expo Push Notifications'
              : 'In-App & Local Notifications Active (Use Development Build for Android Remote Push)'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgParchment },
  container: { padding: 16, paddingBottom: 32, gap: 10 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  countText: { fontSize: 13, fontWeight: '800', color: COLORS.forestDeep },
  markBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  markBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.forestGreen },
  card: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  cardUnread: { borderColor: COLORS.forestGreen, backgroundColor: '#F3FAF5' },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EEF7F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 13.5, fontWeight: '800', color: COLORS.textPrimary, flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.forestGreen, marginTop: 4 },
  body: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 17 },
  time: { fontSize: 10.5, color: COLORS.textMuted, marginTop: 2 },
  emptyCard: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 32,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { fontSize: 13, color: COLORS.textSecondary },
  pushStatus: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.bgCream,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pushStatusText: { fontSize: 11, color: COLORS.textSecondary, lineHeight: 16 },
});
