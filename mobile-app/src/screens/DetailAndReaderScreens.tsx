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
import {
  Star,
  Video,
  Calendar,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Award,
  BarChart3,
  Clock,
  ShoppingCart,
  Zap,
  Check,
  CheckCircle2,
  Layers,
  Globe,
  User,
} from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { BrandHeader } from '../components/BrandHeader';
import { COLORS } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { resolveAssetUrl } from '../services/api';

export function CourseDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { courses, enrolledCourseIds, addToCart, isInCart } = useApp();

  const course = courses.find((c) => c.id === route.params?.courseId) || courses[0];
  if (!course) return null;
  const enrolled = enrolledCourseIds.includes(course.id);
  const inCart = isInCart(course.id, 'course');
  const mrp = Math.round(Number(course.price) * 1.5);
  const discountPct = Math.max(10, Math.round(((mrp - Number(course.price)) / mrp) * 100));

  const handleBuyNow = () => {
    if (enrolled) {
      navigation.navigate('MainTabs', { screen: 'MyLearning' });
      return;
    }
    navigation.navigate('Checkout', {
      item: {
        id: course.id,
        itemType: 'course',
        title: course.title,
        price: Number(course.price || 0),
        image: course.image || course.bannerImage || '',
        subtitle: `${course.sessions || '8 Sessions'} • ${course.type || 'Live Classes'}`,
        quantity: 1,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader title="Course Details" showBack />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.bannerWrap}>
          <Image
            source={{ uri: resolveAssetUrl(course.bannerImage || course.image) || undefined }}
            style={styles.heroImg}
          />
          <View style={styles.bannerOverlay}>
            <Text style={styles.bannerTitle}>{course.title}</Text>
            <Text style={styles.bannerSub} numberOfLines={2}>{course.subtitle}</Text>
          </View>
        </View>

        {/* 4 Full-Label Feature Pills (2x2 grid, no truncation) */}
        <View style={styles.pillsGrid}>
          {[
            { icon: Video, label: course.type || 'Live Classes' },
            { icon: BookOpen, label: course.sessions || '8 Sessions' },
            { icon: BarChart3, label: 'Beginner Friendly' },
            { icon: Award, label: 'Certificate' },
          ].map((p) => {
            const Icon = p.icon;
            return (
              <View key={p.label} style={styles.featurePill}>
                <Icon size={14} color={COLORS.forestGreen} />
                <Text style={styles.featurePillText}>{p.label}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Course Overview</Text>
          <Text style={styles.body}>{course.overview || course.subtitle}</Text>

          <View style={styles.infoStrip}>
            <View style={styles.infoCell}>
              <Calendar size={15} color={COLORS.forestGreen} />
              <Text style={styles.infoBold}>{course.sessions || '8 Sessions'}</Text>
              <Text style={styles.infoSub}>Live Classes</Text>
            </View>
            <View style={[styles.infoCell, styles.infoDivider]}>
              <Clock size={15} color={COLORS.forestGreen} />
              <Text style={styles.infoBold}>1.5 Hours</Text>
              <Text style={styles.infoSub}>Per Session</Text>
            </View>
            <View style={styles.infoCell}>
              <BarChart3 size={15} color={COLORS.forestGreen} />
              <Text style={styles.infoBold}>Beginner to</Text>
              <Text style={styles.infoSub}>Intermediate</Text>
            </View>
          </View>

          {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
            <>
              <Text style={[styles.heading, { marginTop: 10 }]}>Session Schedule</Text>
              {course.syllabus.map((s: any, idx: number) => (
                <View key={idx} style={styles.syllabusRow}>
                  <View style={styles.sBadge}>
                    <Text style={styles.sBadgeText}>S{idx + 1}</Text>
                  </View>
                  <Text style={styles.syllabusTopic}>{s.topic}</Text>
                  <Text style={styles.syllabusSession}>{s.date || s.session}</Text>
                </View>
              ))}
            </>
          )}

          <View style={styles.priceStrip}>
            <Text style={styles.price}>₹{Number(course.price).toLocaleString('en-IN')}</Text>
            <Text style={styles.mrpText}>₹{mrp.toLocaleString('en-IN')}</Text>
            <View style={styles.offPill}>
              <Text style={styles.offText}>{discountPct}% OFF</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.stickyBar}>
        {!enrolled && (
          <Pressable
            onPress={() => !inCart && addToCart(course, 'course')}
            style={styles.cartOutlineBtn}
          >
            {inCart ? <Check size={16} color={COLORS.forestGreen} /> : <ShoppingCart size={16} color={COLORS.forestGreen} />}
            <Text style={styles.cartOutlineText}>{inCart ? 'In Cart' : 'Add to Cart'}</Text>
          </Pressable>
        )}
        <Pressable onPress={handleBuyNow} style={styles.buySolidBtn}>
          {enrolled ? <CheckCircle2 size={16} color="#FFFFFF" /> : <Zap size={16} color="#FFFFFF" />}
          <Text style={styles.buySolidText}>{enrolled ? 'Go to My Learning' : 'Buy Now'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

export function BookDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { books, purchasedBookIds, addToCart, isInCart } = useApp();

  const book = books.find((b) => b.id === route.params?.bookId) || books[0];
  if (!book) return null;
  const owned = purchasedBookIds.includes(book.id);
  const inCart = isInCart(book.id, 'book');
  const mrp = Math.round(Number(book.price) * 1.28);
  const discountPct = Math.max(10, Math.round(((mrp - Number(book.price)) / mrp) * 100));

  const handleBuyOrRead = () => {
    if (owned) {
      navigation.navigate('BookReader', { bookId: book.id });
      return;
    }
    navigation.navigate('Checkout', {
      item: {
        id: book.id,
        itemType: 'book',
        title: book.title,
        price: Number(book.price || 0),
        image: book.cover || '',
        subtitle: `By ${book.author}`,
        quantity: 1,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader title="Book Details" showBack />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <View style={styles.bookTopRow}>
            <Image
              source={{ uri: resolveAssetUrl(book.cover) || undefined }}
              style={styles.bookCover}
            />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={styles.title}>{book.title}</Text>
              <View style={styles.metaRow}>
                <User size={13} color={COLORS.forestGreen} />
                <Text style={styles.sub}>By {book.author}</Text>
              </View>
              <View style={styles.metaRow}>
                <Star size={14} color="#F59E0B" fill="#F59E0B" />
                <Text style={styles.metaBold}>4.8</Text>
                <Text style={styles.metaText}>(1,240 Reviews)</Text>
              </View>
              <View style={styles.specRow}>
                <View style={styles.specCard}>
                  <BookOpen size={14} color={COLORS.forestGreen} />
                  <Text style={styles.specLabel}>Paperback</Text>
                </View>
                <View style={styles.specCard}>
                  <Layers size={14} color={COLORS.forestGreen} />
                  <Text style={styles.specLabel}>{book.pages || 128} Pages</Text>
                </View>
                <View style={styles.specCard}>
                  <Globe size={14} color={COLORS.forestGreen} />
                  <Text style={styles.specLabel}>English</Text>
                </View>
              </View>
            </View>
          </View>

          {!owned && (
            <View style={styles.priceStrip}>
              <Text style={styles.price}>₹{Number(book.price).toLocaleString('en-IN')}</Text>
              <Text style={styles.mrpText}>₹{mrp.toLocaleString('en-IN')}</Text>
              <View style={styles.offPill}>
                <Text style={styles.offText}>{discountPct}% OFF</Text>
              </View>
            </View>
          )}

          <Text style={[styles.heading, { marginTop: 8 }]}>About This Book</Text>
          <Text style={styles.body}>{book.description}</Text>

          <Text style={[styles.heading, { marginTop: 8 }]}>Key Highlights</Text>
          {[
            'Basics and principles of Vasthu & Astrology',
            'Room-wise & practical guidelines',
            'Common defects and easy non-structural remedies',
          ].map((hl) => (
            <View key={hl} style={styles.hlRow}>
              <Check size={14} color={COLORS.forestGreen} />
              <Text style={styles.body}>{hl}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.stickyBar}>
        {!owned && (
          <Pressable
            onPress={() => !inCart && addToCart(book, 'book')}
            style={styles.cartOutlineBtn}
          >
            {inCart ? <Check size={16} color={COLORS.forestGreen} /> : <ShoppingCart size={16} color={COLORS.forestGreen} />}
            <Text style={styles.cartOutlineText}>{inCart ? 'In Cart' : 'Add to Cart'}</Text>
          </Pressable>
        )}
        <Pressable onPress={handleBuyOrRead} style={styles.buySolidBtn}>
          {owned ? <BookOpen size={16} color="#FFFFFF" /> : <Zap size={16} color="#FFFFFF" />}
          <Text style={styles.buySolidText}>{owned ? 'Read Now' : 'Buy Now'}</Text>
        </Pressable>
      </View>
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
  bannerWrap: { position: 'relative', borderRadius: 20, overflow: 'hidden', backgroundColor: '#0D1E2E' },
  heroImg: { width: '100%', height: 195 },
  bannerOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(2, 6, 23, 0.58)',
    justifyContent: 'center',
    padding: 16,
    gap: 6,
  },
  bannerTitle: { fontSize: 20, fontWeight: '900', color: '#FDE68A' },
  bannerSub: { fontSize: 12, color: '#E2E8F0', lineHeight: 17, maxWidth: '80%' },
  pillsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  featurePill: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  featurePillText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textPrimary },
  infoStrip: {
    flexDirection: 'row',
    backgroundColor: '#EEF6F0',
    borderWidth: 1,
    borderColor: '#D4E8DA',
    borderRadius: 14,
    padding: 10,
    marginVertical: 4,
  },
  infoCell: { flex: 1, alignItems: 'center', gap: 2 },
  infoDivider: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#D4E8DA' },
  infoBold: { fontSize: 11.5, fontWeight: '800', color: COLORS.textPrimary },
  infoSub: { fontSize: 10, color: COLORS.textSecondary },
  bookTopRow: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  bookCover: { width: 112, height: 156, borderRadius: 14, backgroundColor: '#1B3A26' },
  specRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  specCard: {
    flex: 1,
    backgroundColor: '#FAF5E8',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 7,
    alignItems: 'center',
    gap: 3,
  },
  specLabel: { fontSize: 10.5, fontWeight: '700', color: COLORS.textPrimary },
  priceStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EEF6F0',
    borderWidth: 1,
    borderColor: '#D4E8DA',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 6,
  },
  mrpText: { fontSize: 13.5, color: COLORS.textMuted, textDecorationLine: 'line-through', fontWeight: '600' },
  offPill: { backgroundColor: '#D1FAE5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  offText: { fontSize: 10.5, fontWeight: '800', color: '#065F46' },
  hlRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 },
  stickyBar: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  cartOutlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: COLORS.forestGreen,
    borderRadius: 999,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  cartOutlineText: { fontSize: 13, fontWeight: '800', color: COLORS.forestGreen },
  buySolidBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    paddingVertical: 12,
    backgroundColor: COLORS.forestGreen,
  },
  buySolidText: { fontSize: 13, fontWeight: '800', color: '#FFFFFF' },
  card: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 8,
  },
  pillText: { fontSize: 11, fontWeight: '800', color: COLORS.forestGreen },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaBold: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  metaText: { fontSize: 12, color: COLORS.textSecondary },
  title: { fontSize: 18, fontWeight: '900', color: COLORS.textPrimary },
  sub: { fontSize: 12.5, color: COLORS.textSecondary },
  heading: { fontSize: 14.5, fontWeight: '800', color: COLORS.forestDeep },
  body: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20, flex: 1 },
  syllabusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3EFE4',
  },
  sBadge: { backgroundColor: '#E8F3EC', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6 },
  sBadgeText: { fontSize: 11, fontWeight: '800', color: COLORS.forestGreen },
  syllabusSession: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  syllabusTopic: { flex: 1, fontSize: 12.5, color: COLORS.textPrimary, fontWeight: '700' },
  price: { fontSize: 21, fontWeight: '900', color: COLORS.forestGreen },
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
