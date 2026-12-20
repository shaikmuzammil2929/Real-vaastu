import React from 'react';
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
import { Video, BookOpen } from 'lucide-react-native';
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

  const enrolled = courses.filter((c) => enrolledCourseIds.includes(c.id));
  const ownedBooks = books.filter((b) => purchasedBookIds.includes(b.id));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader title="My Learning" />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refreshAll} tintColor={COLORS.forestGreen} />}
      >
        <Text style={styles.sectionTitle}>Enrolled Classes ({enrolled.length})</Text>
        {enrolled.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No enrolled classes yet.</Text>
            <Pressable onPress={() => navigation.navigate('Classes')}>
              <Text style={styles.link}>Explore Classes →</Text>
            </Pressable>
          </View>
        ) : (
          enrolled.map((c) => {
            const pct = courseProgress[c.id] || 25;
            return (
              <View key={c.id} style={styles.card}>
                <Image source={{ uri: resolveAssetUrl(c.image) || undefined }} style={styles.thumb} />
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={styles.title}>{c.title}</Text>
                  <Text style={styles.sub}>{c.sessions} • {pct}% Completed</Text>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${pct}%` }]} />
                  </View>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
                    <Pressable
                      onPress={() =>
                        c.meetingLink
                          ? Linking.openURL(c.meetingLink)
                          : navigation.navigate('CourseDetail', { courseId: c.id })
                      }
                      style={styles.primaryBtn}
                    >
                      <Video size={13} color="#FFFFFF" />
                      <Text style={styles.primaryBtnText}>Join Live</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => navigation.navigate('CourseDetail', { courseId: c.id })}
                      style={styles.outlineBtn}
                    >
                      <Text style={styles.outlineBtnText}>Details</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })
        )}

        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Purchased Books ({ownedBooks.length})</Text>
        {ownedBooks.length === 0 ? (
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
              style={styles.card}
            >
              <Image source={{ uri: resolveAssetUrl(b.cover) || undefined }} style={styles.cover} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.title}>{b.title}</Text>
                <Text style={styles.sub}>By {b.author} • {b.pages} Pages</Text>
                <View style={styles.primaryBtn}>
                  <BookOpen size={13} color="#FFFFFF" />
                  <Text style={styles.primaryBtnText}>Open Reader</Text>
                </View>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgParchment },
  container: { padding: 16, paddingBottom: 32, gap: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.forestDeep },
  card: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  thumb: { width: 88, height: 74, borderRadius: 12, backgroundColor: COLORS.bgCream },
  cover: { width: 66, height: 90, borderRadius: 10, backgroundColor: '#1B3A26' },
  title: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  sub: { fontSize: 11.5, color: COLORS.textSecondary },
  progressTrack: { height: 6, backgroundColor: '#E5E7EB', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.forestGreen },
  primaryBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' },
  outlineBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  outlineBtnText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textPrimary },
  emptyCard: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  emptyText: { fontSize: 13, color: COLORS.textSecondary },
  link: { fontSize: 12.5, fontWeight: '800', color: COLORS.forestGreen },
});
