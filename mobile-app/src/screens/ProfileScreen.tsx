import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Switch,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LogOut, Bell, User } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { BrandHeader } from '../components/BrandHeader';
import { COLORS } from '../theme/theme';
import { useApp } from '../context/AppContext';

export function ProfileScreen() {
  const navigation = useNavigation<any>();
  const {
    profile,
    updateProfile,
    enrolledCourseIds,
    purchasedBookIds,
    isAuthenticated,
    logout,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [city, setCity] = useState(profile.city);

  const handleSave = async () => {
    try {
      await updateProfile({ name: name.trim() || profile.name, city: city.trim() || profile.city });
      setEditing(false);
      Alert.alert('Saved', 'Profile updated and synced with the website.');
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to update profile.');
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader title="Profile" showBack />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.initials || 'RK'}</Text>
          </View>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.sub}>{profile.email} • {profile.city}</Text>

          {editing ? (
            <View style={{ width: '100%', gap: 10, marginTop: 10 }}>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Full Name"
                style={styles.input}
              />
              <TextInput
                value={city}
                onChangeText={setCity}
                placeholder="City"
                style={styles.input}
              />
              <Pressable onPress={handleSave} style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>Save Profile</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => setEditing(true)} style={styles.outlineBtn}>
              <Text style={styles.outlineBtnText}>Edit Profile</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>{enrolledCourseIds.length}</Text>
            <Text style={styles.statLabel}>Enrolled Classes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>{purchasedBookIds.length}</Text>
            <Text style={styles.statLabel}>Purchased Books</Text>
          </View>
        </View>

        <View style={styles.listCard}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Live Class Reminders</Text>
            <Switch
              value={profile.liveReminders}
              onValueChange={(v) => updateProfile({ liveReminders: v })}
              trackColor={{ true: COLORS.forestGreen }}
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Email Updates</Text>
            <Switch
              value={profile.emailUpdates}
              onValueChange={(v) => updateProfile({ emailUpdates: v })}
              trackColor={{ true: COLORS.forestGreen }}
            />
          </View>
          <Pressable onPress={() => navigation.navigate('Notifications')} style={styles.row}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Bell size={16} color={COLORS.forestGreen} />
              <Text style={styles.rowLabel}>Notification Centre</Text>
            </View>
            <Text style={{ color: COLORS.forestGreen, fontWeight: '700' }}>Open →</Text>
          </Pressable>
        </View>

        {isAuthenticated ? (
          <Pressable onPress={handleSignOut} style={styles.logoutBtn}>
            <LogOut size={16} color={COLORS.danger} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </Pressable>
        ) : (
          <Pressable onPress={() => navigation.navigate('Login')} style={styles.primaryBtn}>
            <User size={16} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Login / Create Account</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgParchment },
  container: { padding: 16, paddingBottom: 32, gap: 14 },
  card: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  name: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  sub: { fontSize: 12, color: COLORS.textSecondary },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  outlineBtn: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: COLORS.forestGreen,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 7,
  },
  outlineBtnText: { fontSize: 12, fontWeight: '800', color: COLORS.forestGreen },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.bgWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    alignItems: 'center',
  },
  statVal: { fontSize: 22, fontWeight: '900', color: COLORS.forestGreen },
  statLabel: { fontSize: 11.5, color: COLORS.textSecondary, fontWeight: '600' },
  listCard: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3EFE4',
  },
  rowLabel: { fontSize: 13.5, fontWeight: '700', color: COLORS.textPrimary },
  primaryBtn: {
    backgroundColor: COLORS.forestGreen,
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  logoutBtn: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: { color: COLORS.danger, fontSize: 13.5, fontWeight: '800' },
});
