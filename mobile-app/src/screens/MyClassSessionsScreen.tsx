import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  Linking,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GraduationCap, Calendar, Clock, Play, Lock } from 'lucide-react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { BrandHeader } from '../components/BrandHeader';
import { COLORS } from '../theme/theme';
import { useApp } from '../context/AppContext';
import { resolveAssetUrl } from '../services/api';

export function MyClassSessionsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { courses } = useApp();

  const course = courses.find((c) => c.id === route.params?.courseId) || courses[0];
  if (!course) return null;

  const syllabus =
    Array.isArray(course.syllabus) && course.syllabus.length > 0
      ? course.syllabus
      : [
          { session: '15 Jan 2027', topic: 'Introduction & Foundations' },
          { session: '17 Jan 2027', topic: 'Core Concepts & Principles' },
          { session: '19 Jan 2027', topic: 'Practical Applications' },
          { session: '22 Jan 2027', topic: 'Case Studies & Q&A' },
        ];

  const handleJoin = (topic: string) => {
    const link = String(course.meetingLink || '').trim();
    if (link.startsWith('http') && !link.includes('meet.realvaastu.in')) {
      Linking.openURL(link);
    } else {
      Alert.alert(
        course.title,
        `Session: ${topic}\n\nYour live classroom link will open here once the instructor starts the Zoom session.`
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <BrandHeader title={course.title} showBack showBell={false} />

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.summaryCard}>
          <Image
            source={{ uri: resolveAssetUrl(course.image || course.bannerImage) || undefined }}
            style={styles.thumb}
          />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.title}>{course.title}</Text>
            <Text style={styles.author}>By {course.instructor?.name || 'Dr. S. Raman'}</Text>
            <View style={styles.metaRow}>
              <GraduationCap size={14} color={COLORS.forestGreen} />
              <Text style={styles.metaText}>{course.sessions || `${syllabus.length} Sessions`}</Text>
              <Text style={styles.metaSep}>|</Text>
              <Clock size={14} color={COLORS.forestGreen} />
              <Text style={styles.metaText}>12 Hours</Text>
            </View>
          </View>
        </View>

        <View style={styles.headingRow}>
          <Calendar size={18} color={COLORS.forestGreen} />
          <Text style={styles.heading}>Class Sessions ({syllabus.length})</Text>
        </View>

        <View style={styles.listBox}>
          {syllabus.map((item: any, idx: number) => {
            const unlocked = idx < 3;
            return (
              <View
                key={idx}
                style={[styles.sessionRow, idx > 0 && styles.sessionBorder]}
              >
                <View style={styles.codePill}>
                  <Text style={styles.codeText}>S{idx + 1}</Text>
                </View>

                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={styles.topicText}>{item.topic}</Text>
                  <View style={styles.sessionMeta}>
                    <Clock size={11} color={COLORS.forestGreen} />
                    <Text style={styles.sessionMetaText}>1.5 Hours</Text>
                    <Calendar size={11} color={COLORS.forestGreen} />
                    <Text style={styles.sessionMetaText}>
                      {item.date || item.session || 'Upcoming'}
                    </Text>
                  </View>
                </View>

                {unlocked ? (
                  <Pressable
                    onPress={() => handleJoin(item.topic)}
                    style={styles.joinBtn}
                  >
                    <Play size={12} color="#FFFFFF" fill="#FFFFFF" />
                    <Text style={styles.joinText}>Join Class</Text>
                  </Pressable>
                ) : (
                  <View style={styles.upcomingBtn}>
                    <Lock size={12} color="#FFFFFF" />
                    <Text style={styles.joinText}>Upcoming</Text>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        <Pressable
          onPress={() => navigation.navigate('CourseDetail', { courseId: course.id })}
          style={styles.detailsLink}
        >
          <Text style={styles.detailsLinkText}>View Full Course Details →</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgParchment },
  container: { padding: 16, paddingBottom: 32, gap: 14 },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#D4E8DA',
    padding: 12,
  },
  thumb: { width: 78, height: 78, borderRadius: 14, backgroundColor: '#FAF5E8' },
  title: { fontSize: 15.5, fontWeight: '800', color: COLORS.textPrimary },
  author: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  metaText: { fontSize: 11.5, fontWeight: '600', color: COLORS.textPrimary },
  metaSep: { color: COLORS.border },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  heading: { fontSize: 15.5, fontWeight: '800', color: COLORS.textPrimary },
  listBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
  },
  sessionBorder: { borderTopWidth: 1, borderTopColor: '#F1EBE0' },
  codePill: {
    backgroundColor: '#E8F3EC',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  codeText: { fontSize: 11.5, fontWeight: '800', color: COLORS.forestGreen },
  topicText: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary },
  sessionMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  sessionMetaText: { fontSize: 10.5, color: COLORS.textSecondary, marginRight: 4 },
  joinBtn: {
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  upcomingBtn: {
    backgroundColor: '#8A948D',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  joinText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  detailsLink: { alignItems: 'center', paddingVertical: 6 },
  detailsLinkText: { fontSize: 12.5, fontWeight: '700', color: COLORS.forestGreen },
});
