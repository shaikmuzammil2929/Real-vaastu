import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Switch,
  Image,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LogOut, Bell, Mail, Phone, MapPin } from 'lucide-react-native';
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
    userId,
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
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader showBell={false} />
      <ScrollView contentContainerStyle={styles.container}>
        {/* Hero Header */}
        <View style={styles.heroRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>My Profile</Text>
            <Text style={styles.heroSub}>Manage your account &amp; preferences</Text>
          </View>
          <Image
            source={require('../../assets/temple_gopuram.png')}
            style={styles.temple}
            resizeMode="contain"
          />
        </View>

        {/* Profile Summary Card */}
        {!isAuthenticated && (
          <View style={styles.card}>
            <Text style={[styles.name, { fontSize: 14 }]}>Sign in to sync your account</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={() => navigation.navigate('Login')}
                style={[styles.primaryBtn, { flex: 1 }]}
              >
                <Text style={styles.primaryBtnText}>Login</Text>
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate('Register')}
                style={[styles.editPill, { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 12 }]}
              >
                <Text style={styles.editPillText}>Create Account</Text>
              </Pressable>
            </View>
          </View>
        )}

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.initials || 'RK'}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.name} numberOfLines={1}>{profile.name}</Text>
            <Text style={styles.sub} numberOfLines={1}>{profile.email}</Text>
            <Text style={styles.sub} numberOfLines={1}>{profile.city}</Text>
          </View>
          <Pressable onPress={() => setEditing((v) => !v)} style={styles.editPill}>
            <Text style={styles.editPillText}>{editing ? 'Cancel' : 'Edit'}</Text>
          </Pressable>
        </View>

        {editing && (
          <View style={styles.card}>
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
        )}

        {/* 3-Col Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statCol}>
            <Text style={styles.statVal}>{enrolledCourseIds.length}</Text>
            <Text style={styles.statLabel}>Classes Enrolled</Text>
          </View>
          <View style={styles.statCol}>
            <Text style={styles.statVal}>{purchasedBookIds.length}</Text>
            <Text style={styles.statLabel}>Books Owned</Text>
          </View>
          <View style={styles.statCol}>
            <Text style={styles.statVal}>3</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        {/* Account Details Card */}
        <View style={styles.listCard}>
          <Text style={styles.sectionCap}>ACCOUNT</Text>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={styles.iconCircle}><Mail size={15} color={COLORS.forestGreen} /></View>
              <View>
                <Text style={styles.rowLabel}>Email</Text>
                <Text style={styles.rowSub}>{profile.email}</Text>
              </View>
            </View>
          </View>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={styles.iconCircle}><Phone size={15} color={COLORS.forestGreen} /></View>
              <View>
                <Text style={styles.rowLabel}>Phone</Text>
                <Text style={styles.rowSub}>{profile.phone || '+91 98450 12345'}</Text>
              </View>
            </View>
          </View>
          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <View style={styles.rowLeft}>
              <View style={styles.iconCircle}><MapPin size={15} color={COLORS.forestGreen} /></View>
              <View>
                <Text style={styles.rowLabel}>Location</Text>
                <Text style={styles.rowSub}>{profile.city}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Preferences Card */}
        <View style={styles.listCard}>
          <Text style={styles.sectionCap}>PREFERENCES</Text>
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
          <Pressable onPress={() => navigation.navigate('Notifications')} style={[styles.row, { borderBottomWidth: 0 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Bell size={16} color={COLORS.forestGreen} />
              <Text style={styles.rowLabel}>Notification Centre</Text>
            </View>
            <Text style={{ color: COLORS.forestGreen, fontWeight: '700' }}>Open →</Text>
          </Pressable>
        </View>

        {/* Always show Sign Out when userId is present, plus Login button if signed out */}
        {userId ? (
          <Pressable onPress={handleSignOut} style={styles.logoutBtn}>
            <LogOut size={16} color={COLORS.danger} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </Pressable>
        ) : (
          <Pressable onPress={() => navigation.navigate('Login')} style={styles.primaryBtn}>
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
  heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroTitle: { fontSize: 24, fontWeight: '800', color: COLORS.forestDeep },
  heroSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  temple: { width: 96, height: 82 },
  profileCard: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' },
  name: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  sub: { fontSize: 11.5, color: COLORS.textSecondary },
  editPill: {
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  editPillText: { fontSize: 12, fontWeight: '800', color: COLORS.forestGreen },
  card: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 10,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  statsCard: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    flexDirection: 'row',
  },
  statCol: { flex: 1, alignItems: 'center', gap: 2 },
  statVal: { fontSize: 20, fontWeight: '900', color: COLORS.forestGreen },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  listCard: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  sectionCap: { fontSize: 11, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.8, marginBottom: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3EFE4',
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EEF7F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { fontSize: 13.5, fontWeight: '700', color: COLORS.textPrimary },
  rowSub: { fontSize: 11.5, color: COLORS.textSecondary },
  primaryBtn: {
    backgroundColor: COLORS.forestGreen,
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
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
