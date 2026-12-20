import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Star, Users, Video, Calendar, Bookmark, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { BrandHeader } from '../components/BrandHeader';
import { COLORS } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { resolveAssetUrl } from '../services/api';

export function CourseDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { courses, enrolledCourseIds, purchaseItem } = useApp();
  const [busy, setBusy] = useState(false);

  const course = courses.find((c) => c.id === route.params?.courseId) || courses[0];
  if (!course) return null;
  const enrolled = enrolledCourseIds.includes(course.id);

  const handleEnroll = async () => {
    if (enrolled) {
      navigation.navigate('MyLearning');
      return;
    }
    setBusy(true);
    try {
      await purchaseItem('course', course.id);
      Alert.alert('Enrolled!', `You are now enrolled in ${course.title}.`);
      navigation.navigate('MyLearning');
    } catch (err: any) {
      Alert.alert('Enrollment Error', err?.message || 'Unable to enroll.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader title="Course Detail" showBack />
      <ScrollView contentContainerStyle={styles.container}>
        <Image
          source={{ uri: resolveAssetUrl(course.bannerImage || course.image) || undefined }}
          style={styles.heroImg}
        />

        <View style={styles.card}>
          <View style={styles.tagRow}>
            <View style={styles.pill}><Text style={styles.pillText}>{course.category}</Text></View>
            <View style={styles.metaRow}>
              <Star size={14} color="#F59E0B" fill="#F59E0B" />
              <Text style={styles.metaBold}>{course.rating || 4.9}</Text>
            </View>
            <View style={styles.metaRow}>
              <Users size={14} color={COLORS.textMuted} />
              <Text style={styles.metaText}>{course.enrolledCount || 200} learners</Text>
            </View>
          </View>

          <Text style={styles.title}>{course.title}</Text>
          <Text style={styles.sub}>{course.subtitle}</Text>

          <View style={styles.infoBox}>
            <View style={styles.metaRow}>
              <Video size={15} color={COLORS.forestGreen} />
              <Text style={styles.metaBold}>{course.sessions} • {course.type}</Text>
            </View>
            {course.schedule ? (
              <View style={styles.metaRow}>
                <Calendar size={15} color={COLORS.forestGreen} />
                <Text style={styles.metaText}>{course.schedule}</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.heading}>Overview</Text>
          <Text style={styles.body}>{course.overview || course.subtitle}</Text>

          {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
            <>
              <Text style={[styles.heading, { marginTop: 12 }]}>Syllabus</Text>
              {course.syllabus.map((s, idx) => (
                <View key={idx} style={styles.syllabusRow}>
                  <Text style={styles.syllabusSession}>{s.session}</Text>
                  <Text style={styles.syllabusTopic}>{s.topic}</Text>
                </View>
              ))}
            </>
          )}

          <View style={styles.footerRow}>
            <Text style={styles.price}>₹{Number(course.price).toLocaleString('en-IN')}</Text>
            <Pressable onPress={handleEnroll} disabled={busy} style={styles.ctaBtn}>
              <Text style={styles.ctaText}>
                {enrolled ? 'Go to My Learning' : busy ? 'Processing...' : 'Enroll Now'}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function BookDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { books, purchasedBookIds, purchaseItem } = useApp();
  const [busy, setBusy] = useState(false);

  const book = books.find((b) => b.id === route.params?.bookId) || books[0];
  if (!book) return null;
  const owned = purchasedBookIds.includes(book.id);

  const handleBuyOrRead = async () => {
    if (owned) {
      navigation.navigate('BookReader', { bookId: book.id });
      return;
    }
    setBusy(true);
    try {
      await purchaseItem('book', book.id);
      Alert.alert('Unlocked!', `${book.title} is now in your In-App Reader.`);
      navigation.navigate('BookReader', { bookId: book.id });
    } catch (err: any) {
      Alert.alert('Purchase Error', err?.message || 'Unable to complete purchase.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader title="Book Detail" showBack />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <View style={{ alignItems: 'center', paddingVertical: 8 }}>
            <Image
              source={{ uri: resolveAssetUrl(book.cover) || undefined }}
              style={styles.bookCover}
            />
          </View>
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.sub}>By {book.author} • {book.pages} Pages • {book.fileSize || 'PDF'}</Text>

          <Text style={[styles.heading, { marginTop: 10 }]}>Description</Text>
          <Text style={styles.body}>{book.description}</Text>

          <View style={styles.footerRow}>
            <Text style={styles.price}>
              {owned ? 'Owned' : `₹${Number(book.price).toLocaleString('en-IN')}`}
            </Text>
            <Pressable onPress={handleBuyOrRead} disabled={busy} style={styles.ctaBtn}>
              <Text style={styles.ctaText}>
                {owned ? 'Read Now' : busy ? 'Processing...' : 'Buy Book'}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function BookReaderScreen() {
  const route = useRoute<any>();
  const { books, readingProgress, bookmarkedPages, setReadingPage, toggleBookmark } = useApp();
  const book = books.find((b) => b.id === route.params?.bookId) || books[0];
  if (!book) return null;

  const currentPage = readingProgress[book.id] || 1;
  const totalPages = book.pages || 120;
  const isBookmarked = (bookmarkedPages[book.id] || []).includes(currentPage);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader title={book.title} showBack showBell={false} />
      <View style={{ flex: 1, padding: 16, justifyContent: 'space-between' }}>
        <View style={styles.readerBox}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.pillText}>Page {currentPage} of {totalPages}</Text>
            <Pressable onPress={() => toggleBookmark(book.id, currentPage)}>
              <Bookmark
                size={20}
                color={COLORS.forestGreen}
                fill={isBookmarked ? COLORS.forestGreen : 'transparent'}
              />
            </Pressable>
          </View>
          <Text style={styles.readerTitle}>{book.title} — Chapter {Math.ceil(currentPage / 10)}</Text>
          <Text style={styles.readerBody}>
            {book.description}{'\n\n'}
            Spatial harmony in Vasthu Shastra aligns the five cosmic elements (Earth, Water, Fire, Air, and Space) with cardinal directions to promote peace, clarity, and well-being.
          </Text>
        </View>

        <View style={styles.readerControls}>
          <Pressable
            onPress={() => setReadingPage(book.id, Math.max(1, currentPage - 1))}
            style={styles.navBtn}
          >
            <ChevronLeft size={18} color={COLORS.textPrimary} />
            <Text style={styles.navBtnText}>Previous</Text>
          </Pressable>
          <Pressable
            onPress={() => setReadingPage(book.id, Math.min(totalPages, currentPage + 1))}
            style={[styles.navBtn, { backgroundColor: COLORS.forestGreen }]}
          >
            <Text style={[styles.navBtnText, { color: '#FFFFFF' }]}>Next</Text>
            <ChevronRight size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgParchment },
  container: { padding: 16, paddingBottom: 32, gap: 14 },
  heroImg: { width: '100%', height: 210, borderRadius: 20, backgroundColor: COLORS.bgCream },
  bookCover: { width: 150, height: 210, borderRadius: 14, backgroundColor: '#1B3A26' },
  card: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 8,
  },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pill: { backgroundColor: '#EEF7F1', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  pillText: { fontSize: 11, fontWeight: '800', color: COLORS.forestGreen },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaBold: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  metaText: { fontSize: 12, color: COLORS.textSecondary },
  title: { fontSize: 20, fontWeight: '900', color: COLORS.textPrimary },
  sub: { fontSize: 13, color: COLORS.textSecondary },
  infoBox: {
    backgroundColor: COLORS.bgCream,
    borderRadius: 14,
    padding: 12,
    gap: 6,
    marginVertical: 4,
  },
  heading: { fontSize: 14, fontWeight: '800', color: COLORS.forestDeep },
  body: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20 },
  syllabusRow: { paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#F3EFE4' },
  syllabusSession: { fontSize: 11, fontWeight: '800', color: COLORS.forestGreen },
  syllabusTopic: { fontSize: 12.5, color: COLORS.textPrimary, fontWeight: '600' },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  price: { fontSize: 22, fontWeight: '900', color: COLORS.forestGreen },
  ctaBtn: { backgroundColor: COLORS.forestGreen, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 999 },
  ctaText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  readerBox: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    gap: 14,
    flex: 1,
    marginBottom: 14,
  },
  readerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  readerBody: { fontSize: 15, color: COLORS.textSecondary, lineHeight: 24 },
  readerControls: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  navBtn: {
    flex: 1,
    backgroundColor: COLORS.bgWhite,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  navBtnText: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary },
});
