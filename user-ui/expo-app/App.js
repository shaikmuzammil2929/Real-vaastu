import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Image } from 'react-native';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Top App Header */}
      <View style={styles.header}>
        <Text style={styles.menuIcon}>☰</Text>
        <View style={styles.brandContainer}>
          <Text style={styles.brandReal}>Real<Text style={styles.brandVaastu}>Vaastu</Text></Text>
        </View>
        <Text style={styles.bellIcon}>🔔</Text>
      </View>

      {/* Screen Body */}
      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
        {activeTab === 'home' && (
          <View style={styles.screenContainer}>
            <Text style={styles.greetingTitle}>Hello, Learner 👋</Text>
            <Text style={styles.greetingSub}>Continue your learning journey in Astrology & Vasthu</Text>

            {/* Quick Action Tiles */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: '#5B21B6' }]}
                onPress={() => setActiveTab('classes')}
              >
                <Text style={styles.actionIcon}>🎓</Text>
                <Text style={styles.actionCardText}>Explore Classes</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: '#B45309' }]}
                onPress={() => setActiveTab('books')}
              >
                <Text style={styles.actionIcon}>📖</Text>
                <Text style={styles.actionCardText}>Browse Books</Text>
              </TouchableOpacity>
            </View>

            {/* My Learning */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>My Learning</Text>
            </View>

            {/* Enrolled Live Class Card */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.liveBadge}>
                  <Text style={styles.liveText}>● LIVE</Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>Vasthu Shastra Foundation</Text>
              <Text style={styles.cardSub}>Session 4: Directions & Energy Flow</Text>
              <Text style={styles.cardTime}>Today, 7:00 PM - 8:30 PM</Text>
              <TouchableOpacity
                style={styles.joinBtn}
                onPress={() => alert('Launching Live Class Meeting...')}
              >
                <Text style={styles.joinBtnText}>🎥 Join Class</Text>
              </TouchableOpacity>
            </View>

            {/* Purchased Book Card */}
            <TouchableOpacity
              style={styles.card}
              onPress={() => setActiveTab('reader')}
            >
              <Text style={styles.cardTitle}>Vasthu Shastra Essentials</Text>
              <Text style={styles.cardSub}>Dr. S. Raman • 128 Pages</Text>
              <Text style={styles.purchasedTag}>✔ Purchased • Read Now</Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'classes' && (
          <View style={styles.screenContainer}>
            <Text style={styles.screenHeader}>Explore Classes</Text>
            
            <View style={styles.classItem}>
              <Text style={styles.classTitle}>Fundamentals of Astrology</Text>
              <Text style={styles.classInfo}>Live Classes • 8 Sessions</Text>
              <Text style={styles.classPrice}>₹3,999</Text>
            </View>

            <View style={styles.classItem}>
              <Text style={styles.classTitle}>Vasthu Shastra Foundation</Text>
              <Text style={styles.classInfo}>Live Classes • 10 Sessions</Text>
              <Text style={styles.classPrice}>₹4,499</Text>
            </View>

            <View style={styles.classItem}>
              <Text style={styles.classTitle}>Advanced Astrology (Chart Analysis)</Text>
              <Text style={styles.classInfo}>Live Classes • 12 Sessions</Text>
              <Text style={styles.classPrice}>₹6,999</Text>
            </View>
          </View>
        )}

        {activeTab === 'books' && (
          <View style={styles.screenContainer}>
            <Text style={styles.screenHeader}>Book Store</Text>

            <View style={styles.bookItem}>
              <Text style={styles.bookTitle}>Vasthu Shastra Essentials</Text>
              <Text style={styles.bookAuthor}>By Dr. S. Raman</Text>
              <Text style={styles.bookPrice}>₹599</Text>
              <TouchableOpacity
                style={styles.readBtn}
                onPress={() => setActiveTab('reader')}
              >
                <Text style={styles.readBtnText}>Open In-App Reader</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.bookItem}>
              <Text style={styles.bookTitle}>Basics of Astrology</Text>
              <Text style={styles.bookAuthor}>By Prof. K. Narayan</Text>
              <Text style={styles.bookPrice}>₹699</Text>
            </View>
          </View>
        )}

        {activeTab === 'reader' && (
          <View style={styles.screenContainer}>
            <View style={styles.readerHeader}>
              <TouchableOpacity onPress={() => setActiveTab('books')}>
                <Text style={styles.backBtn}>← Back</Text>
              </TouchableOpacity>
              <Text style={styles.readerTitle}>My Book</Text>
              <Text>🔒</Text>
            </View>

            <View style={styles.readerBody}>
              <Text style={styles.bookHeading}>Vasthu Shastra Essentials</Text>
              <Text style={styles.chapterHeading}>Chapter 1: Introduction to Vasthu</Text>
              <Text style={styles.readerText}>
                Vasthu Shastra is an ancient Indian science of architecture and spatial harmony. It guides the planning and design of living and working spaces to ensure balance, positivity and well-being.
              </Text>
              <Text style={styles.drmNotice}>🔒 In-App Read Only • Downloading & Screenshots Restricted</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => setActiveTab('home')}
        >
          <Text style={[styles.navText, activeTab === 'home' && styles.activeNavText]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => setActiveTab('classes')}
        >
          <Text style={[styles.navText, activeTab === 'classes' && styles.activeNavText]}>Classes</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => setActiveTab('books')}
        >
          <Text style={[styles.navText, activeTab === 'books' && styles.activeNavText]}>Books</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => setActiveTab('home')}
        >
          <Text style={styles.navText}>My Learning</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => setActiveTab('home')}
        >
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  menuIcon: { fontSize: 20 },
  bellIcon: { fontSize: 20 },
  brandReal: { fontSize: 18, fontWeight: 'bold', color: '#047857' },
  brandVaastu: { color: '#1E3A8A' },
  body: { flex: 1 },
  bodyContent: { padding: 16 },
  screenContainer: { gap: 14 },
  greetingTitle: { fontSize: 20, fontWeight: 'bold', color: '#0F172A' },
  greetingSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  actionCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: { fontSize: 24, marginBottom: 4 },
  actionCardText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },
  sectionHeader: { marginTop: 12 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#0F172A' },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  liveBadge: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  liveText: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: '#0F172A' },
  cardSub: { fontSize: 12, color: '#64748B' },
  cardTime: { fontSize: 11, color: '#047857', fontWeight: '600' },
  purchasedTag: { fontSize: 11, color: '#047857', fontWeight: 'bold', marginTop: 4 },
  joinBtn: {
    backgroundColor: '#047857',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  joinBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },
  screenHeader: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
  classItem: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  classTitle: { fontSize: 14, fontWeight: 'bold', color: '#0F172A' },
  classInfo: { fontSize: 11, color: '#64748B', marginTop: 2 },
  classPrice: { fontSize: 14, fontWeight: 'bold', color: '#047857', marginTop: 4 },
  bookItem: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bookTitle: { fontSize: 14, fontWeight: 'bold', color: '#0F172A' },
  bookAuthor: { fontSize: 11, color: '#64748B', marginTop: 2 },
  bookPrice: { fontSize: 14, fontWeight: 'bold', color: '#0F172A', marginTop: 4 },
  readBtn: {
    backgroundColor: '#047857',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  readBtnText: { color: '#FFFFFF', fontSize: 11, fontWeight: 'bold' },
  readerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: { fontSize: 13, color: '#047857', fontWeight: 'bold' },
  readerTitle: { fontSize: 14, fontWeight: 'bold' },
  readerBody: { backgroundColor: '#FFFDF9', padding: 16, borderRadius: 12, marginTop: 8 },
  bookHeading: { fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginBottom: 4 },
  chapterHeading: { fontSize: 12, color: '#64748B', textAlign: 'center', marginBottom: 12 },
  readerText: { fontSize: 13, lineHeight: 20, color: '#1E293B' },
  drmNotice: { fontSize: 10, color: '#94A3B8', marginTop: 16, textAlign: 'center' },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 10,
    justifyContent: 'space-around',
  },
  navItem: { alignItems: 'center' },
  navText: { fontSize: 11, color: '#64748B', fontWeight: '500' },
  activeNavText: { color: '#047857', fontWeight: 'bold' },
});
