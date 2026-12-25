import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ShoppingCart,
  Trash2,
  Zap,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { BrandHeader } from '../components/BrandHeader';
import { ParchmentBackdrop } from '../components/ParchmentBackdrop';
import { COLORS } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { resolveAssetUrl } from '../services/api';

export function CheckoutScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { cartItems, removeFromCart, clearCart, purchaseItem } = useApp();
  const [loading, setLoading] = useState(false);

  const directItem = route.params?.item || null;
  const items = directItem ? [directItem] : cartItems;
  const activeItem = items[0] || null;

  const subtotal = items.reduce(
    (sum, i) => sum + Number(i.price || 0) * Number(i.quantity || 1),
    0
  );
  const mrpTotal = Math.round(subtotal * 1.3);
  const discount = Math.max(0, mrpTotal - subtotal);

  const handlePay = async () => {
    if (!activeItem) return;
    setLoading(true);
    try {
      await purchaseItem(activeItem.itemType, activeItem.id);
      Alert.alert(
        'Payment Successful!',
        `${activeItem.title} has been unlocked in your account.`,
        [
          {
            text: 'Continue',
            onPress: () => {
              if (activeItem.itemType === 'course') {
                navigation.navigate('MainTabs', { screen: 'MyLearning' });
              } else {
                navigation.navigate('BookReader', { bookId: activeItem.id });
              }
            },
          },
        ]
      );
    } catch (err: any) {
      Alert.alert(
        'Payment Cancelled',
        err?.message || 'Razorpay payment was cancelled or failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ParchmentBackdrop />
      <BrandHeader title="Checkout" showBack showBell={false} tone="light" />

      <ScrollView contentContainerStyle={styles.container}>
        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <ShoppingCart size={44} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
            <Text style={styles.emptySub}>
              Add classes or books to your cart to proceed with Razorpay checkout.
            </Text>
            <View style={styles.emptyBtns}>
              <Pressable
                onPress={() => navigation.navigate('MainTabs', { screen: 'Classes' })}
                style={styles.primaryPill}
              >
                <Text style={styles.primaryPillText}>Explore Classes</Text>
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate('MainTabs', { screen: 'Books' })}
                style={styles.outlinePill}
              >
                <Text style={styles.outlinePillText}>Explore Books</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Order Summary ({items.length})</Text>
              {!directItem && items.length > 1 && (
                <Pressable onPress={clearCart}>
                  <Text style={styles.clearText}>Clear All</Text>
                </Pressable>
              )}
            </View>

            <View style={{ gap: 10 }}>
              {items.map((item) => {
                const imgUri = resolveAssetUrl(item.image || item.cover);
                return (
                  <View key={`${item.itemType}-${item.id}`} style={styles.card}>
                    {imgUri ? (
                      <Image source={{ uri: imgUri }} style={styles.itemImg} resizeMode="cover" />
                    ) : (
                      <View style={[styles.itemImg, styles.imgFallback]} />
                    )}
                    <View style={styles.itemInfo}>
                      <Text style={styles.typeBadge}>
                        {item.itemType === 'course' ? 'LIVE CLASS' : 'DIGITAL BOOK'}
                      </Text>
                      <Text style={styles.itemTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                      <Text style={styles.itemSub} numberOfLines={1}>
                        {item.subtitle || 'Instant Access'}
                      </Text>
                      <Text style={styles.itemPrice}>
                        ₹{Number(item.price || 0).toLocaleString('en-IN')}
                      </Text>
                    </View>
                    {!directItem && (
                      <Pressable
                        onPress={() => removeFromCart(item.id, item.itemType)}
                        style={styles.trashBtn}
                        accessibilityLabel="Remove item"
                      >
                        <Trash2 size={17} color="#DC2626" />
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </View>

            <View style={styles.summaryBox}>
              <Text style={styles.summaryTitle}>Price Breakdown</Text>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>MRP Total</Text>
                <Text style={styles.rowVal}>₹{mrpTotal.toLocaleString('en-IN')}</Text>
              </View>
              <View style={styles.row}>
                <Text style={[styles.rowLabel, { color: COLORS.forestGreen }]}>Offer Discount</Text>
                <Text style={[styles.rowVal, { color: COLORS.forestGreen, fontWeight: '700' }]}>
                  -₹{discount.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.row}>
                <Text style={styles.totalLabel}>Total Payable</Text>
                <Text style={styles.totalVal}>
                  ₹{Number(activeItem?.price || 0).toLocaleString('en-IN')}
                </Text>
              </View>
            </View>

            <View style={styles.rzpBox}>
              <CheckCircle2 size={16} color={COLORS.forestGreen} />
              <Text style={styles.rzpText}>
                Supports UPI / QR, Cards, NetBanking &amp; Wallets via Razorpay
              </Text>
            </View>
          </>
        )}
      </ScrollView>

      {items.length > 0 && activeItem && (
        <View style={styles.footer}>
          <Pressable
            onPress={handlePay}
            disabled={loading}
            style={[styles.payBtn, loading && { opacity: 0.7 }]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Zap size={17} color="#FFFFFF" />
                <Text style={styles.payBtnText}>
                  Pay ₹{Number(activeItem.price || 0).toLocaleString('en-IN')} with Razorpay
                </Text>
              </>
            )}
          </Pressable>
          <View style={styles.sslRow}>
            <ShieldCheck size={14} color={COLORS.forestGreen} />
            <Text style={styles.sslText}>256-bit SSL Encrypted • Powered by Razorpay</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgParchment },
  container: { padding: 16, paddingBottom: 32, gap: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  clearText: { fontSize: 12, fontWeight: '700', color: '#DC2626' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 12,
  },
  itemImg: { width: 72, height: 72, borderRadius: 12, backgroundColor: '#FAF5E8' },
  imgFallback: { borderWidth: 1, borderColor: COLORS.border },
  itemInfo: { flex: 1, gap: 2 },
  typeBadge: { fontSize: 10, fontWeight: '800', color: COLORS.forestGreen },
  itemTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  itemSub: { fontSize: 11.5, color: COLORS.textSecondary },
  itemPrice: { fontSize: 15, fontWeight: '800', color: COLORS.forestGreen, marginTop: 2 },
  trashBtn: { padding: 6 },
  summaryBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 8,
  },
  summaryTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { fontSize: 12.5, color: COLORS.textSecondary },
  rowVal: { fontSize: 12.5, color: COLORS.textPrimary, fontWeight: '600' },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  totalLabel: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  totalVal: { fontSize: 18, fontWeight: '900', color: COLORS.forestGreen },
  rzpBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF7F0',
    borderWidth: 1,
    borderColor: '#D4E8DA',
    borderRadius: 14,
    padding: 12,
  },
  rzpText: { flex: 1, fontSize: 11.5, fontWeight: '700', color: COLORS.forestGreen },
  footer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: 14,
    gap: 8,
  },
  payBtn: {
    backgroundColor: COLORS.forestGreen,
    borderRadius: 999,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  payBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '800' },
  sslRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  sslText: { fontSize: 11, color: COLORS.textMuted },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  emptySub: { fontSize: 12.5, color: COLORS.textSecondary, textAlign: 'center' },
  emptyBtns: { flexDirection: 'row', gap: 10, marginTop: 6 },
  primaryPill: {
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  primaryPillText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  outlinePill: {
    borderWidth: 1.5,
    borderColor: COLORS.forestGreen,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  outlinePillText: { color: COLORS.forestGreen, fontSize: 12.5, fontWeight: '700' },
});
