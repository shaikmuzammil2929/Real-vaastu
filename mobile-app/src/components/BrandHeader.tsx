import React from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Bell, ArrowLeft, ShoppingCart } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../theme/theme';
import { useApp } from '../context/AppContext';

export function BrandHeader({
  title,
  showBack = false,
  showBell = true,
}: {
  title?: string;
  showBack?: boolean;
  showBell?: boolean;
}) {
  const navigation = useNavigation<any>();
  const { profile, unreadCount, cartItems } = useApp();

  if (title) {
    return (
      <View style={styles.greenBar}>
        <View style={styles.greenLeft}>
          {showBack && (
            <Pressable
              onPress={() => navigation.goBack()}
              style={styles.iconBtn}
              accessibilityLabel="Go back"
            >
              <ArrowLeft size={20} color="#FFFFFF" />
            </Pressable>
          )}
          <Text style={styles.greenTitle} numberOfLines={1}>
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
              <Bell size={20} color="#FFFFFF" />
              {unreadCount > 0 && <View style={styles.badgeDot} />}
            </Pressable>
          )}
          <Pressable
            onPress={() => navigation.navigate('Checkout')}
            style={styles.iconBtn}
            accessibilityLabel="Cart"
          >
            <ShoppingCart size={20} color="#FFFFFF" />
            {cartItems.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartItems.length}</Text>
              </View>
            )}
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Profile')}
            style={styles.avatarLight}
          >
            <Text style={styles.avatarLightText}>{profile.initials || 'RK'}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.brandBar}>
      <View style={styles.brandLeft} />
      <View style={styles.brandCenter}>
        <Image
          source={require('../../assets/logo_emblem.png')}
          style={styles.logoImg}
          resizeMode="contain"
        />
        <Text style={styles.brandWordmark}>
          <Text style={{ color: '#0F3F8C' }}>Real</Text>
          <Text style={{ color: '#116930' }}>Vaastu</Text>
        </Text>
      </View>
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
  );
}

const styles = StyleSheet.create({
  brandBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.bgParchment,
  },
  brandLeft: { width: 64 },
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
  greenLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  greenTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', flex: 1 },
  rightRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: { padding: 6, position: 'relative' },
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
    top: 4,
    right: 4,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#E1221C',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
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
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLightText: { color: COLORS.forestGreen, fontSize: 11, fontWeight: '800' },
});
