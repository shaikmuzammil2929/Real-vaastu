import React, { useState } from 'react';
import { View, Text, Image, Pressable, Modal, StyleSheet } from 'react-native';
import {
  Bell,
  ArrowLeft,
  ShoppingCart,
  Menu,
  X,
  Home,
  GraduationCap,
  BookOpen,
  MonitorPlay,
  Headphones,
  User,
} from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { COLORS } from '../theme/theme';
import { useApp } from '../context/AppContext';

const DRAWER_ITEMS = [
  { key: 'Home', label: 'Home', icon: Home, route: 'Home' },
  { key: 'Classes', label: 'Classes', icon: GraduationCap, route: 'Classes' },
  { key: 'Books', label: 'Books', icon: BookOpen, route: 'Books' },
  { key: 'MyLearning', label: 'My Learning', icon: MonitorPlay, route: 'MyLearning' },
  { key: 'Consultation', label: 'Consultation', icon: Headphones, route: 'Consultation' },
];

export function BrandHeader({
  title,
  showBack = false,
  showBell = true,
  tone = 'dark',
}: {
  title?: string;
  showBack?: boolean;
  showBell?: boolean;
  tone?: 'dark' | 'light';
}) {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { profile, unreadCount, cartItems, isAuthenticated } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navigateTab = (tabName: string) => {
    setDrawerOpen(false);
    navigation.navigate('MainTabs', { screen: tabName });
  };

  if (title) {
    const isLight = tone === 'light';
    const iconColor = isLight ? COLORS.textPrimary : '#FFFFFF';
    return (
      <View style={[styles.greenBar, isLight && styles.lightBar]}>
        <View style={styles.greenLeft}>
          {showBack && (
            <Pressable
              onPress={() => navigation.goBack()}
              style={styles.iconBtn}
              accessibilityLabel="Go back"
            >
              <ArrowLeft size={20} color={iconColor} />
            </Pressable>
          )}
          <Text style={[styles.greenTitle, isLight && styles.lightTitle]} numberOfLines={1}>
            {title}
          </Text>
        </View>
        <View style={styles.rightRow}>
          {showBell && (
            <Pressable
              onPress={() => navigation.navigate('Notifications')}
              style={styles.iconBtn}
              accessibilityLabel="Notifications"
            >
              <Bell size={20} color={iconColor} />
              {unreadCount > 0 && <View style={styles.badgeDot} />}
            </Pressable>
          )}
          <Pressable
            onPress={() => navigation.navigate('Checkout')}
            style={styles.iconBtn}
            accessibilityLabel="Cart"
          >
            <ShoppingCart size={20} color={iconColor} />
            {cartItems.length > 0 && (
              <View style={[styles.cartBadge, isLight && { backgroundColor: COLORS.forestGreen }]}>
                <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
              </View>
            )}
          </Pressable>
          {!isLight && (
            <Pressable
              onPress={() => navigation.navigate('Profile')}
              style={styles.avatarLight}
            >
              <Text style={styles.avatarLightText}>{profile.initials || 'RK'}</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  }

  return (
    <>
      <View style={styles.brandBar}>
        <View style={styles.brandLeft}>
          <Pressable
            onPress={() => setDrawerOpen(true)}
            style={styles.menuBtn}
            accessibilityLabel="Open navigation menu"
          >
            <Menu size={22} color={COLORS.forestDeep} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => navigateTab('Home')}
          style={styles.brandCenter}
        >
          <Image
            source={require('../../assets/logo_emblem.png')}
            style={styles.logoImg}
            resizeMode="contain"
          />
          <Text style={styles.brandWordmark}>
            <Text style={{ color: '#0F3F8C' }}>Real</Text>
            <Text style={{ color: '#116930' }}>Vaastu</Text>
          </Text>
        </Pressable>

        <View style={styles.rightRow}>
          {showBell && (
            <Pressable
              onPress={() => navigation.navigate('Notifications')}
              style={styles.iconBtn}
              accessibilityLabel="Notifications"
            >
              <Bell size={20} color={COLORS.textPrimary} />
              {unreadCount > 0 && <View style={styles.badgeDot} />}
            </Pressable>
          )}
          <Pressable
            onPress={() => navigation.navigate('Checkout')}
            style={styles.iconBtn}
            accessibilityLabel="Cart"
          >
            <ShoppingCart size={20} color={COLORS.textPrimary} />
            {cartItems.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
              </View>
            )}
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Profile')}
            style={styles.avatarGreen}
          >
            <Text style={styles.avatarGreenText}>{profile.initials || 'RK'}</Text>
          </Pressable>
        </View>
      </View>

      {/* Slide-over Navigation Drawer matching image copy 40 */}
      <Modal
        visible={drawerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDrawerOpen(false)}
      >
        <View style={styles.drawerOverlay}>
          <View style={styles.drawerSheet}>
            <View style={{ gap: 18 }}>
              {/* Top Brand + Close */}
              <View style={styles.drawerHeader}>
                <View style={styles.drawerBrand}>
                  <Image
                    source={require('../../assets/logo_emblem.png')}
                    style={{ width: 42, height: 28 }}
                    resizeMode="contain"
                  />
                  <Text style={styles.drawerWordmark}>
                    <Text style={{ color: '#0F3F8C' }}>Real</Text>
                    <Text style={{ color: '#116930' }}>Vaastu</Text>
                  </Text>
                </View>
                <Pressable
                  onPress={() => setDrawerOpen(false)}
                  style={styles.closeBtn}
                  accessibilityLabel="Close menu"
                >
                  <X size={20} color={COLORS.forestDeep} />
                </Pressable>
              </View>

              {/* User Summary Card */}
              <Pressable
                onPress={() => {
                  setDrawerOpen(false);
                  navigation.navigate('Profile');
                }}
                style={styles.drawerUserCard}
              >
                <View style={styles.drawerAvatar}>
                  <Text style={styles.drawerAvatarText}>{profile.initials || 'RK'}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.drawerUserName} numberOfLines={1}>
                    {profile.name}
                  </Text>
                  <Text style={styles.drawerUserCity} numberOfLines={1}>
                    {profile.city}
                  </Text>
                </View>
              </Pressable>

              {/* Drawer Nav Items */}
              <View style={{ gap: 4 }}>
                {DRAWER_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = route.name === item.route;
                  return (
                    <Pressable
                      key={item.key}
                      onPress={() => navigateTab(item.route)}
                      style={[styles.drawerNavItem, active && styles.drawerNavItemActive]}
                    >
                      <Icon
                        size={18}
                        color={active ? '#FFFFFF' : COLORS.textPrimary}
                      />
                      <Text
                        style={[
                          styles.drawerNavText,
                          active && styles.drawerNavTextActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}

                <Pressable
                  onPress={() => {
                    setDrawerOpen(false);
                    navigation.navigate(isAuthenticated ? 'Profile' : 'Login');
                  }}
                  style={styles.drawerNavItem}
                >
                  <User size={18} color={COLORS.forestGreen} />
                  <Text style={[styles.drawerNavText, { color: COLORS.forestGreen }]}>
                    {isAuthenticated ? 'Account & Profile' : 'Login / Account'}
                  </Text>
                </Pressable>
              </View>
            </View>

            <Text style={styles.drawerFooter}>Balance Your Space • Enhance Life</Text>
          </View>
          <Pressable style={styles.drawerBackdrop} onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  brandBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: 'transparent',
  },
  brandLeft: { width: 76, alignItems: 'flex-start' },
  menuBtn: { padding: 6, borderRadius: 10 },
  brandCenter: { alignItems: 'center' },
  logoImg: { width: 54, height: 36 },
  brandWordmark: { fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
  greenBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.forestGreen,
  },
  lightBar: {
    backgroundColor: COLORS.bgParchment,
    borderBottomWidth: 1,
    borderBottomColor: '#EAE1CC',
  },
  greenLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  greenTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', flex: 1 },
  lightTitle: { color: COLORS.textPrimary },
  rightRow: { width: 76, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  iconBtn: { padding: 5, position: 'relative' },
  cartBadge: {
    position: 'absolute',
    top: 1,
    right: 1,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    backgroundColor: '#E1221C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: { color: '#FFFFFF', fontSize: 9.5, fontWeight: '800' },
  badgeDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D92D20',
  },
  avatarGreen: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarGreenText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  avatarLight: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLightText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' },
  drawerOverlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.38)',
  },
  drawerSheet: {
    width: '76%',
    maxWidth: 300,
    backgroundColor: COLORS.bgParchment,
    paddingHorizontal: 18,
    paddingTop: 46,
    paddingBottom: 24,
    justifyContent: 'space-between',
    borderRightWidth: 1,
    borderRightColor: '#EAE1CC',
  },
  drawerBackdrop: { flex: 1 },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  drawerBrand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  drawerWordmark: { fontSize: 18, fontWeight: '800' },
  closeBtn: { padding: 6, borderRadius: 10 },
  drawerUserCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAE1CC',
    borderRadius: 16,
    padding: 12,
  },
  drawerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerAvatarText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  drawerUserName: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  drawerUserCity: { fontSize: 11.5, color: COLORS.textSecondary, marginTop: 1 },
  drawerNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
  },
  drawerNavItemActive: {
    backgroundColor: COLORS.forestGreen,
  },
  drawerNavText: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  drawerNavTextActive: { color: '#FFFFFF' },
  drawerFooter: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    fontWeight: '600',
  },
});
