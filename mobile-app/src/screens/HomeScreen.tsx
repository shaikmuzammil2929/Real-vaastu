import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GraduationCap, BookOpen, Video, ArrowRight, Calendar } from 'lucide-react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { BrandHeader } from '../components/BrandHeader';
import { ParchmentBackdrop } from '../components/ParchmentBackdrop';
import { CategoryGrid } from '../components/CategoryGrid';
import { COLORS, CATEGORIES } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { resolveAssetUrl } from '../services/api';

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const {
    courses,
    books,
    enrolledCourseIds,
    courseProgress,
    purchasedBookIds,
    profile,
    loading,
    refreshAll,
  } = useApp();

  const enrolledCourses = courses.filter((c) => enrolledCourseIds.includes(c.id));
  const liveCourse = enrolledCourses[0] || courses[0];
  const purchasedBooks = books.filter((b) => purchasedBookIds.includes(b.id));
  const featuredBook = purchasedBooks[0] || books[0];
  const recommended = courses.filter((c) => !enrolledCourseIds.includes(c.id));

  useFocusEffect(
    useCallback(() => {
      refreshAll();
    }, [refreshAll])
  );

  const greetingName =
    !profile.name || profile.name === 'Rajesh Kumar'
      ? 'Learner'
      : profile.name.split(/\s+/)[0];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ParchmentBackdrop />
      <BrandHeader />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refreshAll} tintColor={COLORS.forestGreen} />}
      >
        {/* Hero Greeting + Temple Gopuram */}
        <View style={styles.heroRow}>
          <View style={styles.heroText}>
            <Text style={styles.heroTitle}>Hello, {greetingName} 👋</Text>
            <Text style={styles.heroSub}>
              Continue your learning journey in Astrology &amp; Vasthu
            </Text>
          </View>
          <Image
            source={require('../../assets/temple_gopuram.png')}
            style={styles.templeImg}
            resizeMode="contain"
          />
        </View>

        {/* Two Pill Action Buttons */}
        <View style={styles.pillRow}>
          <Pressable
            onPress={() => navigation.navigate('Classes')}
            style={[styles.pillBtn, { backgroundColor: COLORS.forestGreen }]}
          >
            <GraduationCap size={24} color="#FFFFFF" />
            <Text style={styles.pillText}>Explore{'\n'}Classes</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Books')}
            style={[styles.pillBtn, { backgroundColor: COLORS.gold }]}
          >
            <BookOpen size={24} color="#FFFFFF" />
            <Text style={styles.pillText}>Browse{'\n'}Books</Text>
          </Pressable>
        </View>

        {/* Book a Consultation Banner */}
        <Pressable
          onPress={() => navigation.navigate('Consultation')}
          style={styles.consultBanner}
        >
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=180&auto=format&fit=crop&q=80' }}
            style={styles.consultAvatar}
          />
          <View style={styles.consultContent}>
            <Text style={styles.consultHeading}>
              <Text style={{ color: '#FFFFFF' }}>Book a </Text>
              <Text style={{ color: COLORS.goldBright }}>Consultation</Text>
            </Text>
            <Text style={styles.consultSub} numberOfLines={2}>
              Get Personal Guidance on Astrology, Vaastu, Numerology &amp; More
            </Text>
            <View style={styles.consultCta}>
              <Text style={styles.consultCtaText}>Book Consultation →</Text>
            </View>
          </View>
        </Pressable>

        {/* Explore Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Explore Categories</Text>
            <Pressable onPress={() => navigation.navigate('Classes')}>
              <Text style={styles.viewAll}>View All →</Text>
            </Pressable>
          </View>
          <CategoryGrid
            items={CATEGORIES.slice(1, 11)}
            activeKey=""
            columns={5}
            onSelect={(cat) => {
              if (cat.filterKey === 'Books') {
                navigation.navigate('Books');
              } else {
                navigation.navigate('Classes', { category: cat.filterKey });
              }
            }}
          />
        </View>

        {/* My Learning */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Learning</Text>
            <Pressable onPress={() => navigation.navigate('MyLearning')}>
              <Text style={styles.viewAll}>View All →</Text>
            </Pressable>
          </View>

          {liveCourse && (
            <Pressable
              onPress={() => navigation.navigate('CourseDetail', { courseId: liveCourse.id })}
              style={styles.learningCard}
            >
              <View style={{ position: 'relative' }}>
                <Image
                  source={{ uri: resolveAssetUrl(liveCourse.image) || undefined }}
                  style={styles.thumb}
                />
                <View style={styles.liveBadge}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE</Text>
                </View>
              </View>
              <View style={styles.learningInfo}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {liveCourse.title}
                </Text>
                <View style={styles.metaRow}>
                  <Calendar size={12} color={COLORS.forestGreen} />
                  <Text style={styles.metaText} numberOfLines={1}>
                    Next Class: Today, 7:00 PM
                  </Text>
                </View>
                <View style={styles.progRow}>
                  <View style={styles.progTrack}>
                    <View style={[styles.progFill, { width: `${courseProgress[liveCourse.id] || 60}%` }]} />
                  </View>
                  <Text style={styles.progPct}>{courseProgress[liveCourse.id] || 60}%</Text>
                </View>
                <Pressable
                  onPress={() =>
                    liveCourse.meetingLink
                      ? Linking.openURL(liveCourse.meetingLink)
                      : navigation.navigate('CourseDetail', { courseId: liveCourse.id })
                  }
                  style={styles.joinBtnFull}
                >
                  <Video size={14} color="#FFFFFF" />
                  <Text style={styles.joinBtnText}>Join Class</Text>
                </Pressable>
              </View>
            </Pressable>
          )}

          {featuredBook && (
            <Pressable
              onPress={() => navigation.navigate('BookReader', { bookId: featuredBook.id })}
              style={styles.learningCard}
            >
              <Image
                source={{ uri: resolveAssetUrl(featuredBook.cover) || undefined }}
                style={styles.bookThumb}
              />
              <View style={styles.learningInfo}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {featuredBook.title}
                </Text>
                <Text style={styles.metaText}>
                  By {featuredBook.author} • {featuredBook.pages} Pages
                </Text>
                <Text style={styles.readNow}>📖 Read Now →</Text>
              </View>
            </Pressable>
          )}
        </View>

        {/* Recommended Next */}
        {recommended.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recommended Next</Text>
              <Pressable onPress={() => navigation.navigate('Classes')}>
                <Text style={styles.viewAll}>Explore →</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              {recommended.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => navigation.navigate('CourseDetail', { courseId: c.id })}
                  style={styles.recCard}
                >
                  <Image
                    source={{ uri: resolveAssetUrl(c.image) || undefined }}
                    style={styles.recImg}
                  />
                  <View style={styles.recBody}>
                    <Text style={styles.recTitle} numberOfLines={2}>{c.title}</Text>
                    <Text style={styles.recPrice}>₹{Number(c.price).toLocaleString('en-IN')}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgParchment },
  container: { padding: 16, paddingBottom: 105, gap: 16 },
  heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heroText: { flex: 1, paddingRight: 8 },
  heroTitle: { fontSize: 23, fontWeight: '800', color: COLORS.textPrimary },
  heroSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, lineHeight: 18 },
  templeImg: { width: 112, height: 96 },
  pillRow: { flexDirection: 'row', gap: 12 },
  pillBtn: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    elevation: 3,
  },
  pillText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', lineHeight: 17 },
  consultBanner: {
    borderRadius: 22,
    backgroundColor: '#0D562C',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    elevation: 3,
  },
  consultAvatar: {
    width: 68,
    height: 82,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(253,224,71,0.5)',
  },
  consultContent: { flex: 1, gap: 4 },
  consultHeading: { fontSize: 18, fontWeight: '800' },
  consultSub: { fontSize: 11.5, color: '#D1FAE5', lineHeight: 16 },
  consultCta: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 4,
  },
  consultCtaText: { color: COLORS.forestGreen, fontSize: 11.5, fontWeight: '800' },
  section: { gap: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.forestDeep },
  viewAll: { fontSize: 12.5, fontWeight: '700', color: COLORS.forestGreen },
  learningCard: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  thumb: { width: 92, height: 74, borderRadius: 12, backgroundColor: COLORS.bgCream },
  bookThumb: { width: 66, height: 88, borderRadius: 10, backgroundColor: '#1B3A26' },
  learningInfo: { flex: 1, gap: 5 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 11.5, color: COLORS.textSecondary },
  joinBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  joinBtnFull: {
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  liveBadge: {
    position: 'absolute',
    top: 5,
    left: 5,
    backgroundColor: '#DC2626',
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  liveDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#FFFFFF' },
  liveText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900' },
  progRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progTrack: { flex: 1, height: 6, backgroundColor: '#E5E7EB', borderRadius: 3, overflow: 'hidden' },
  progFill: { height: '100%', backgroundColor: COLORS.forestGreen },
  progPct: { fontSize: 11, fontWeight: '800', color: COLORS.textPrimary },
  joinBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  readNow: { fontSize: 12, fontWeight: '800', color: COLORS.forestGreen, marginTop: 2 },
  recCard: {
    width: 176,
    backgroundColor: COLORS.bgWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  recImg: { width: '100%', height: 102, backgroundColor: COLORS.bgCream },
  recBody: { padding: 10, gap: 4 },
  recTitle: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary },
  recPrice: { fontSize: 14, fontWeight: '900', color: COLORS.forestGreen },
});
