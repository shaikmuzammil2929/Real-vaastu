import React, { useState, useEffect, useCallback } from 'react';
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
import { Search, ShoppingCart, MonitorPlay, CheckCircle2 } from 'lucide-react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { BrandHeader } from '../components/BrandHeader';
import { ParchmentBackdrop } from '../components/ParchmentBackdrop';
import { CategoryGrid } from '../components/CategoryGrid';
import { COLORS, CATEGORIES } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { resolveAssetUrl } from '../services/api';

export function ClassesScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { courses, enrolledCourseIds, loading, refreshAll } = useApp();
  const [category, setCategory] = useState<string>(route.params?.category || 'All');
  const [search, setSearch] = useState('');

  useFocusEffect(
    useCallback(() => {
      refreshAll();
    }, [refreshAll])
  );

  useEffect(() => {
    if (route.params?.category) {
      setCategory(route.params.category);
    }
  }, [route.params?.category]);

  const q = search.trim().toLowerCase();
  const filtered = courses.filter((c) => {
    const matchesCat =
      category === 'All' ||
      c.category.toLowerCase() === category.toLowerCase() ||
      c.title.toLowerCase().includes(category.toLowerCase());
    const matchesQ =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.subtitle.toLowerCase().includes(q);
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
            <Text style={styles.title}>Explore Classes</Text>
            <Text style={styles.sub}>Learn from experts and transform your life</Text>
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
            placeholder="Search classes..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
        </View>

        <CategoryGrid
          items={CATEGORIES}
          activeKey={category}
          columns={4}
          onSelect={(cat) => {
            if (cat.filterKey === 'Books') {
              navigation.navigate('Books');
            } else {
              setCategory(cat.filterKey);
            }
          }}
        />

        {filtered.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No classes found in {category} yet.</Text>
            <Pressable onPress={() => setCategory('All')}>
              <Text style={styles.emptyLink}>Show all classes</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {filtered.map((course) => (
              <Pressable
                key={course.id}
                onPress={() => navigation.navigate('CourseDetail', { courseId: course.id })}
                style={styles.card}
              >
                <Image
                  source={{ uri: resolveAssetUrl(course.image) || undefined }}
                  style={styles.thumb}
                />
                <View style={styles.info}>
                  <Text style={styles.cardTitle} numberOfLines={2}>{course.title}</Text>
                  <View style={styles.metaRow}>
                    <MonitorPlay size={13} color={COLORS.forestGreen} />
                    <Text style={styles.metaText}>{course.sessions} • {course.type}</Text>
                  </View>
                  <Text style={styles.price}>₹{Number(course.price).toLocaleString('en-IN')}</Text>
                </View>
                <Pressable
                  onPress={() =>
                    enrolledCourseIds.includes(course.id)
                      ? navigation.navigate('MyLearning')
                      : navigation.navigate('CourseDetail', { courseId: course.id })
                  }
                  style={styles.buyBtn}
                >
                  {enrolledCourseIds.includes(course.id) ? (
                    <>
                      <CheckCircle2 size={14} color="#FFFFFF" />
                      <Text style={styles.buyBtnText}>Joined</Text>
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={14} color="#FFFFFF" />
                      <Text style={styles.buyBtnText}>Buy</Text>
                    </>
                  )}
                </Pressable>
              </Pressable>
            ))}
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
  card: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  thumb: { width: 100, height: 74, borderRadius: 12, backgroundColor: COLORS.bgCream },
  info: { flex: 1, gap: 4 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 11.5, color: COLORS.textSecondary },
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
