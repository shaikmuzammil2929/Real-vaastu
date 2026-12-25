import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Play,
  ListChecks,
  ArrowRight,
} from 'lucide-react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { BrandHeader } from '../components/BrandHeader';
import { ParchmentBackdrop } from '../components/ParchmentBackdrop';
import { COLORS } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { resolveAssetUrl } from '../services/api';

const COMPLETED = [
  {
    id: 'comp-1',
    title: 'Vedic Panchanga & Muhurta Basics',
    sessions: '6 Sessions',
    completedDate: 'Completed 12 Nov 2026',
  },
  {
    id: 'comp-2',
    title: 'Residential Vasthu Orientation',
    sessions: '8 Sessions',
    completedDate: 'Completed 28 Oct 2026',
  },
  {
    id: 'comp-3',
    title: 'Nakshatra Foundations Workshop',
    sessions: '4 Sessions',
    completedDate: 'Completed 10 Oct 2026',
  },
];

export function MyLearningScreen() {
  const navigation = useNavigation<any>();
  const {
    courses,
    books,
    enrolledCourseIds,
    courseProgress,
    purchasedBookIds,
    loading,
    refreshAll,
  } = useApp();

  const [tab, setTab] = useState<'classes' | 'books' | 'completed'>('classes');

  useFocusEffect(
    useCallback(() => {
      refreshAll();
    }, [refreshAll])
  );

  const enrolled = courses.filter((c) => enrolledCourseIds.includes(c.id));
  const ownedBooks = books.filter((b) => purchasedBookIds.includes(b.id));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ParchmentBackdrop />
      <BrandHeader showBell={false} />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refreshAll}
            tintColor={COLORS.forestGreen}
          />
        }
      >
        <View style={styles.heroRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>My Learning</Text>
            <Text style={styles.heroSub}>
              Track your enrolled classes, progress and access class sessions or books.
            </Text>
          </View>
          <Image
            source={require('../../assets/temple_gopuram.png')}
            style={styles.temple}
            resizeMode="contain"
          />
        </View>

        {/* Fixed Unmovable 3-Column Tab Bar */}
        <View style={styles.tabGrid}>
          {[
            { key: 'classes' as const, label: `My Classes (${enrolled.length})` },
            { key: 'books' as const, label: `My Books (${ownedBooks.length})` },
            { key: 'completed' as const, label: `Completed (${COMPLETED.length})` },
          ].map((item) => {
            const active = tab === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setTab(item.key)}
                style={[styles.tabPill, active && styles.tabPillActive]}
              >
                <Text
                  style={[styles.tabText, active && { color: '#FFFFFF' }]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {tab === 'classes' &&
          (enrolled.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No enrolled classes yet.</Text>
              <Pressable onPress={() => navigation.navigate('Classes')}>
                <Text style={styles.link}>Explore Classes →</Text>
              </Pressable>
            </View>
          ) : (
            enrolled.map((c) => {
              const prog = courseProgress[c.id] ?? 60;
              const startsText = c.schedule
                ? c.schedule.split('|')[0].trim()
                : 'Starts on: 15 Jan 2027';
              return (
                <View key={c.id} style={styles.courseCard}>
                  <View style={styles.courseTopRow}>
                    <Image
                      source={{ uri: resolveAssetUrl(c.image || c.bannerImage) || undefined }}
                      style={styles.courseThumb}
                    />
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={styles.enrolledPill}>
                        <CheckCircle2 size={11} color={COLORS.forestGreen} />
                        <Text style={styles.enrolledText}>Enrolled</Text>
                      </View>
                      <Text style={styles.courseTitle} numberOfLines={2}>
                        {c.title}
                      </Text>
                      <Text style={styles.authorText}>
                        By {c.instructor?.name || 'Dr. S. Raman'}
                      </Text>
                      <View style={styles.metaRow}>
                        <ListChecks size={12} color={COLORS.forestGreen} />
                        <Text style={styles.metaText}>{c.sessions || '8 Sessions'}</Text>
                        <Text style={{ color: COLORS.border }}>|</Text>
                        <Clock size={12} color={COLORS.forestGreen} />
                        <Text style={styles.metaText}>12 Hours</Text>
                      </View>
                      <View style={styles.progRow}>
                        <Text style={styles.progLabel}>Progress</Text>
                        <View style={styles.progTrack}>
                          <View style={[styles.progFill, { width: `${prog}%` }]} />
                        </View>
                        <Text style={styles.progPct}>{prog}%</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.courseBottomRow}>
                    <View style={styles.startPill}>
                      <Calendar size={12} color={COLORS.forestGreen} />
                      <Text style={styles.startText} numberOfLines={1}>
                        {startsText}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() =>
                        navigation.navigate('MyClassSessions', { courseId: c.id })
                      }
                      style={styles.viewClassesBtn}
                    >
                      <Play size={12} color="#FFFFFF" fill="#FFFFFF" />
                      <Text style={styles.viewClassesText}>View Classes</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          ))}

        {tab === 'books' &&
          (ownedBooks.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No purchased books yet.</Text>
              <Pressable onPress={() => navigation.navigate('Books')}>
                <Text style={styles.link}>Browse Books →</Text>
              </Pressable>
            </View>
          ) : (
            ownedBooks.map((b) => (
              <Pressable
                key={b.id}
                onPress={() => navigation.navigate('BookReader', { bookId: b.id })}
                style={styles.bookCard}
              >
                <Image
                  source={{ uri: resolveAssetUrl(b.cover) || undefined }}
                  style={styles.cover}
                />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.enrolledPill}>
                    <CheckCircle2 size={11} color={COLORS.forestGreen} />
                    <Text style={styles.enrolledText}>Owned</Text>
                  </View>
                  <Text style={styles.courseTitle}>{b.title}</Text>
                  <Text style={styles.authorText}>By {b.author}</Text>
                  <Text style={styles.metaText}>{b.pages || 128} pages</Text>
                  <View style={styles.readRow}>
                    <BookOpen size={13} color={COLORS.forestGreen} />
                    <Text style={styles.readText}>Read Now</Text>
                  </View>
                </View>
                <ArrowRight size={18} color={COLORS.forestGreen} />
              </Pressable>
            ))
          ))}

        {tab === 'completed' &&
          COMPLETED.map((item) => (
            <View key={item.id} style={styles.completedCard}>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={styles.courseTitle}>{item.title}</Text>
                <Text style={styles.authorText}>{item.sessions}</Text>
                <Text style={styles.metaText}>{item.completedDate}</Text>
              </View>
              <CheckCircle2 size={22} color={COLORS.forestGreen} />
            </View>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgParchment },
  container: { padding: 16, paddingBottom: 105, gap: 14 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroTitle: { fontSize: 23, fontWeight: '800', color: COLORS.forestDeep },
  heroSub: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2 },
  temple: { width: 96, height: 84 },
  tabGrid: { flexDirection: 'row', gap: 8 },
  tabPill: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPillActive: {
    backgroundColor: COLORS.forestGreen,
    borderColor: COLORS.forestGreen,
  },
  tabText: { fontSize: 11, fontWeight: '700', color: COLORS.textPrimary },
  courseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D4E8DA',
    padding: 14,
    gap: 12,
  },
  courseTopRow: { flexDirection: 'row', gap: 12 },
  courseThumb: { width: 88, height: 96, borderRadius: 14, backgroundColor: '#FAF5E8' },
  enrolledPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E8F3EC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  enrolledText: { fontSize: 10.5, fontWeight: '700', color: COLORS.forestGreen },
  courseTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary },
  authorText: { fontSize: 11.5, color: COLORS.textSecondary, fontWeight: '600' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flexWrap: 'wrap' },
  metaText: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary },
  progRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  progLabel: { fontSize: 10.5, color: COLORS.textSecondary, fontWeight: '600' },
  progTrack: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#E8E0D0',
    overflow: 'hidden',
  },
  progFill: { height: '100%', backgroundColor: COLORS.forestGreen, borderRadius: 4 },
  progPct: { fontSize: 10.5, fontWeight: '800', color: COLORS.forestGreen },
  courseBottomRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  startPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF7F0',
    borderWidth: 1,
    borderColor: '#DCE8DD',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
  },
  startText: { fontSize: 11, fontWeight: '700', color: COLORS.forestGreen, flex: 1 },
  viewClassesBtn: {
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  viewClassesText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  bookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D4E8DA',
    padding: 14,
  },
  cover: { width: 68, height: 92, borderRadius: 10, backgroundColor: '#FAF5E8' },
  readRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  readText: { fontSize: 12, fontWeight: '800', color: COLORS.forestGreen },
  completedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { fontSize: 13.5, fontWeight: '700', color: COLORS.textSecondary },
  link: { fontSize: 13, fontWeight: '800', color: COLORS.forestGreen },
});
