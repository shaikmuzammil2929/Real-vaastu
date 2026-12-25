import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Star, ShoppingCart, Bookmark } from 'lucide-react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { BrandHeader } from '../components/BrandHeader';
import { ParchmentBackdrop } from '../components/ParchmentBackdrop';
import { CategoryGrid } from '../components/CategoryGrid';
import { COLORS, CATEGORIES } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { resolveAssetUrl } from '../services/api';

const BOOK_CATS = CATEGORIES.filter((c) => c.id !== 'books' && c.id !== 'career');

export function BooksScreen() {
  const navigation = useNavigation<any>();
  const { books, purchasedBookIds, loading, refreshAll } = useApp();
  const [activeCat, setActiveCat] = useState('All');
  const [search, setSearch] = useState('');

  useFocusEffect(
    useCallback(() => {
      refreshAll();
    }, [refreshAll])
  );

  const q = search.trim().toLowerCase();
  const filtered = books.filter((b) => {
    const matchesCat =
      activeCat === 'All' ||
      b.category.toLowerCase() === activeCat.toLowerCase() ||
      b.title.toLowerCase().includes(activeCat.toLowerCase());
    const matchesQ =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ParchmentBackdrop />
      <BrandHeader showBell={false} />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refreshAll} tintColor={COLORS.forestGreen} />}
      >
        <View style={styles.heroRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Explore Books</Text>
            <Text style={styles.sub}>Knowledge-rich books to guide and transform your life</Text>
          </View>
          <Image
            source={require('../../assets/temple_gopuram.png')}
            style={styles.temple}
            resizeMode="contain"
          />
        </View>

        <View style={styles.searchWrap}>
          <Search size={17} color={COLORS.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search books..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
        </View>

        <CategoryGrid
          items={BOOK_CATS}
          activeKey={activeCat}
          columns={5}
          onSelect={(cat) => setActiveCat(cat.filterKey)}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Books</Text>
          {activeCat !== 'All' && (
            <Pressable onPress={() => setActiveCat('All')}>
              <Text style={styles.viewAll}>View All →</Text>
            </Pressable>
          )}
        </View>

        {filtered.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No books found in {activeCat}.</Text>
            <Pressable onPress={() => setActiveCat('All')}>
              <Text style={styles.emptyLink}>Show all books</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {filtered.map((book) => {
              const owned = purchasedBookIds.includes(book.id);
              return (
                <Pressable
                  key={book.id}
                  onPress={() => navigation.navigate('BookDetail', { bookId: book.id })}
                  style={styles.card}
                >
                  <Image
                    source={{ uri: resolveAssetUrl(book.cover) || undefined }}
                    style={styles.cover}
                  />
                  <View style={styles.info}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 6 }}>
                      <Text style={styles.cardTitle} numberOfLines={2}>{book.title}</Text>
                      <Bookmark size={16} color={COLORS.textMuted} />
                    </View>
                    <Text style={styles.author}>By {book.author}</Text>
                    <View style={styles.ratingRow}>
                      <Star size={13} color="#F59E0B" fill="#F59E0B" />
                      <Text style={styles.ratingText}>4.8 (1,240 Reviews)</Text>
                    </View>
                    <View style={styles.bottomRow}>
                      <Text style={styles.price}>
                        {owned ? 'Owned • Read Now' : `₹${Number(book.price).toLocaleString('en-IN')}`}
                      </Text>
                      <Pressable
                        onPress={() =>
                          navigation.navigate(owned ? 'BookReader' : 'BookDetail', { bookId: book.id })
                        }
                        style={styles.buyBtn}
                      >
                        <ShoppingCart size={14} color="#FFFFFF" />
                        <Text style={styles.buyBtnText}>{owned ? 'Read' : 'Buy'}</Text>
                      </Pressable>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgParchment },
  container: { padding: 16, paddingBottom: 105, gap: 14 },
  heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 24, fontWeight: '800', color: COLORS.forestDeep },
  sub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  temple: { width: 100, height: 84 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgWhite,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: COLORS.textPrimary },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.forestDeep },
  viewAll: { fontSize: 12.5, fontWeight: '700', color: COLORS.forestGreen },
  card: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  cover: { width: 74, height: 100, borderRadius: 10, backgroundColor: '#1B3A26' },
  info: { flex: 1, gap: 4 },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary, flex: 1 },
  author: { fontSize: 12, color: COLORS.textSecondary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '600' },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  price: { fontSize: 16, fontWeight: '900', color: COLORS.forestGreen },
  buyBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.forestGreen,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  buyBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  emptyBox: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.textPrimary },
  emptyLink: { fontSize: 12.5, fontWeight: '800', color: COLORS.forestGreen },
});
