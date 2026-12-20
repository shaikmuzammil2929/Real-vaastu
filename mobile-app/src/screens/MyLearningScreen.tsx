import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  Linking,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Video, BookOpen, Calendar, MonitorPlay } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { BrandHeader } from '../components/BrandHeader';
import { COLORS } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { resolveAssetUrl } from '../services/api';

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

  const [tab, setTab] = useState<'live' | 'completed' | 'books'>('live');

  const enrolled = courses.filter((c) => enrolledCourseIds.includes(c.id));
  const ownedBooks = books.filter((b) => purchasedBookIds.includes(b.id));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader showBell={false} />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refreshAll} tintColor={COLORS.forestGreen} />}
      >
        <View style={styles.heroRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>My Learning</Text>
            <Text style={styles.heroSub}>Your enrolled classes and purchased books</Text>
          </View>
          <Image
            source={require('../../assets/temple_gopuram.png')}
            style={styles.temple}
            resizeMode="contain"
          />
        </View>

        {/* Filter Pills matching image copy 25 */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Pressable
            onPress={() => setTab('live')}
            style={[styles.pill, tab === 'live' && styles.pillActive]}
          >
            <Text style={[styles.pillText, tab === 'live' && { color: '#FFFFFF' }]}>
              Live Classes ({enrolled.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('completed')}
            style={[styles.pill, tab === 'completed' && styles.pillActive]}
          >
            <Text style={[styles.pillText, tab === 'completed' && { color: '#FFFFFF' }]}>
              Completed (3)
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('books')}
            style={[styles.pill, tab === 'books' && styles.pillActive]}
          >
            <Text style={[styles.pillText, tab === 'books' && { color: '#FFFFFF' }]}>
              My Books ({ownedBooks.length})
            </Text>
          </Pressable>
        </ScrollView>

        {tab === 'books' ? (
          ownedBooks.length === 0 ? (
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
                <Image source={{ uri: resolveAssetUrl(b.cover) || undefined }} style={styles.cover} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.title}>{b.title}</Text>
                  <Text style={styles.sub}>By {b.author} • {b.pages} Pages</Text>
                  <View style={styles.smallBtn}>
                    <BookOpen size={13} color="#FFFFFF" />
                    <Text style={styles.primaryBtnText}>Open Reader</Text>
                  </View>
                </View>
              </Pressable>
            ))
          )
        ) : enrolled.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No enrolled classes yet.</Text>
            <Pressable onPress={() => navigation.navigate('Classes')}>
              <Text style={styles.link}>Explore Classes →</Text>
            </Pressable>
          </View>
        ) : (
          enrolled.map((c) => {
            const pct = courseProgress[c.id] || 60;
            return (
              <View key={c.id} style={styles.courseCard}>
                <View style={{ position: 'relative' }}>
                  <Image
                    source={{ uri: resolveAssetUrl(c.bannerImage || c.image) || undefined }}
                    style={styles.bannerImg}
                  />
                  <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveText}>LIVE</Text>
                  </View>
                </View>
                <View style={styles.courseBody}>
                  <Text style={styles.title}>{c.title}</Text>
                  <View style={styles.metaRow}>
                    <MonitorPlay size={13} color={COLORS.forestGreen} />
                    <Text style={styles.sub}>{c.sessions} • {c.type}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Calendar size={13} color={COLORS.forestGreen} />
                    <Text style={styles.sub}>{c.schedule || 'Today, 7:00 PM - 8:30 PM'}</Text>
                  </View>

                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                    <Text style={styles.sub}>Progress</Text>
                    <Text style={[styles.sub, { fontWeight: '800', color: COLORS.forestGreen }]}>{pct}%</Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${pct}%` }]} />
                  </View>

                  <Pressable
                    onPress={() =>
                      c.meetingLink
                        ? Linking.openURL(c.meetingLink)
                        : navigation.navigate('CourseDetail', { courseId: c.id })
                    }
                    style={styles.fullBtn}
                  >
                    <Video size={15} color="#FFFFFF" />
                    <Text style={styles.primaryBtnText}>Join Class</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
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
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.bgWhite,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
  },
  pillActive: { backgroundColor: COLORS.forestGreen, borderColor: COLORS.forestGreen },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  courseCard: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  bannerImg: { width: '100%', height: 150, backgroundColor: COLORS.bgCream },
  liveBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#DC2626',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF' },
  liveText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
  courseBody: { padding: 14, gap: 6 },
  bookCard: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  cover: { width: 66, height: 90, borderRadius: 10, backgroundColor: '#1B3A26' },
  title: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  sub: { fontSize: 12, color: COLORS.textSecondary },
  progressTrack: { height: 7, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.forestGreen },
  fullBtn: {
    marginTop: 6,
    backgroundColor: COLORS.forestGreen,
    paddingVertical: 11,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  smallBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  emptyCard: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
    gap: 6,
  },
  emptyText: { fontSize: 13, color: COLORS.textSecondary },
  link: { fontSize: 12.5, fontWeight: '800', color: COLORS.forestGreen },
});
