import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Image,
  Pressable,
  Modal,
  Linking,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Search,
  Video,
  Phone,
  MessageSquare,
  Calendar,
  ShieldCheck,
  Star,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  X,
  MessageCircle,
} from 'lucide-react-native';
import { BrandHeader } from '../components/BrandHeader';
import { ParchmentBackdrop } from '../components/ParchmentBackdrop';
import { COLORS } from '../theme/theme';
import { useApp } from '../context/AppContext';
import type { Consultant } from '../types/models';

const MODES = [
  { label: 'Video\nConsult', icon: Video },
  { label: 'Audio\nConsult', icon: Phone },
  { label: 'Chat\nConsult', icon: MessageSquare },
  { label: 'Flexible\nSlots', icon: Calendar },
  { label: 'Verified\nExperts', icon: ShieldCheck },
];

const CATS = ['All', 'Astrology', 'Vaastu', 'Numerology', 'Spirituality'];
const SLOTS = ['10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '06:30 PM'];

export function ConsultationScreen() {
  const { consultants, loading, refreshAll, purchaseItem } = useApp();
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('All');
  const [selected, setSelected] = useState<Consultant | null>(null);
  const [scheduleMode, setScheduleMode] = useState(false);
  const [selectedOption, setSelectedOption] = useState('Video Consultation');
  const [selectedSlot, setSelectedSlot] = useState('11:30 AM');
  const [confirmed, setConfirmed] = useState(false);

  const q = search.trim().toLowerCase();
  const filtered = consultants.filter((c) => {
    const matchCat =
      activeCat === 'All' ||
      c.category.toLowerCase() === activeCat.toLowerCase() ||
      c.designation.toLowerCase().includes(activeCat.toLowerCase());
    const matchQ =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.designation.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const openModal = (c: Consultant, schedule = false) => {
    setSelected(c);
    setScheduleMode(schedule);
    setConfirmed(false);
    setSelectedOption(c.options?.[0] || 'Video Consultation');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ParchmentBackdrop />
      <BrandHeader />
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refreshAll} tintColor={COLORS.forestGreen} />}
      >
        {/* Banner */}
        <View style={styles.banner}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80' }}
            style={styles.bannerAvatar}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>
              <Text style={{ color: '#FFFFFF' }}>Expert{'\n'}</Text>
              <Text style={{ color: COLORS.goldBright }}>Consultation</Text>
            </Text>
            <Text style={styles.bannerSub}>
              Get Personal Guidance on Astrology, Vaastu, Numerology &amp; More
            </Text>
          </View>
        </View>

        {/* 5 Modes */}
        <View style={styles.modesCard}>
          {MODES.map((m) => {
            const Icon = m.icon;
            return (
              <View key={m.label} style={styles.modeItem}>
                <View style={styles.modeIcon}>
                  <Icon size={17} color={COLORS.forestGreen} />
                </View>
                <Text style={styles.modeLabel}>{m.label}</Text>
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Find Your Consultant</Text>

        <View style={styles.searchWrap}>
          <Search size={17} color={COLORS.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name, expertise..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {CATS.map((cat) => {
            const active = activeCat === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setActiveCat(cat)}
                style={[styles.catPill, active && styles.catPillActive]}
              >
                <Text style={[styles.catPillText, active && { color: '#FFFFFF' }]}>{cat}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ gap: 12 }}>
          {filtered.map((c) => (
            <Pressable key={c.id} onPress={() => openModal(c, false)} style={styles.card}>
              <View style={styles.cardLeft}>
                <View style={{ position: 'relative' }}>
                  <Image source={{ uri: c.image }} style={styles.avatar} />
                  {c.online && (
                    <View style={styles.onlinePill}>
                      <View style={styles.onlineDot} />
                      <Text style={styles.onlineText}>Online</Text>
                    </View>
                  )}
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Text style={styles.name} numberOfLines={1}>{c.name}</Text>
                    <CheckCircle2 size={14} color="#16A34A" />
                  </View>
                  <Text style={styles.designation} numberOfLines={1}>{c.designation}</Text>
                  <View style={styles.metaRow}>
                    <Briefcase size={11} color={COLORS.forestGreen} />
                    <Text style={styles.metaText} numberOfLines={1}>{c.experience}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <GraduationCap size={11} color={COLORS.forestGreen} />
                    <Text style={styles.metaText} numberOfLines={1}>{c.qualifications}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Star size={12} color="#F59E0B" fill="#F59E0B" />
                    <Text style={styles.ratingText}>
                      {c.rating} ({c.reviewsCount} Reviews)
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.cardRight}>
                <Text style={styles.price}>
                  ₹{Number(c.pricePerHour).toLocaleString('en-IN')}
                  <Text style={styles.perHr}>/hr</Text>
                </Text>
                <Pressable onPress={() => openModal(c, true)} style={styles.bookBtn}>
                  <Calendar size={12} color="#FFFFFF" />
                  <Text style={styles.bookBtnText}>Book Now</Text>
                </Pressable>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Consultant Profile & Schedule Modal */}
      <Modal visible={Boolean(selected)} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            {selected && (
              <ScrollView contentContainerStyle={{ gap: 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flexDirection: 'row', gap: 12, flex: 1 }}>
                    <Image source={{ uri: selected.image }} style={{ width: 64, height: 64, borderRadius: 16 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.modalName}>{selected.name}</Text>
                      <Text style={styles.modalDesig}>{selected.designation}</Text>
                      <Text style={styles.metaText}>{selected.experience} • {selected.qualifications}</Text>
                    </View>
                  </View>
                  <Pressable onPress={() => setSelected(null)} style={{ padding: 4 }}>
                    <X size={20} color={COLORS.textSecondary} />
                  </Pressable>
                </View>

                {!scheduleMode ? (
                  <>
                    <View style={styles.bioBox}>
                      <Text style={styles.bioHeading}>About Consultant</Text>
                      <Text style={styles.bioBody}>{selected.biography}</Text>
                      <Text style={[styles.bioHeading, { marginTop: 10 }]}>Specializations</Text>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                        {(selected.specializations || []).map((sp) => (
                          <View key={sp} style={styles.specPill}>
                            <Text style={styles.specText}>{sp}</Text>
                          </View>
                        ))}
                      </View>
                      <Text style={[styles.bioHeading, { marginTop: 10 }]}>Consultation Details</Text>
                      <Text style={styles.bioBody}>{selected.consultationDescription}</Text>
                    </View>

                    <Pressable onPress={() => setScheduleMode(true)} style={styles.primaryFullBtn}>
                      <Calendar size={16} color="#FFFFFF" />
                      <Text style={styles.primaryFullBtnText}>Schedule Consultation</Text>
                    </Pressable>
                  </>
                ) : confirmed ? (
                  <View style={styles.bioBox}>
                    <Text style={[styles.modalName, { textAlign: 'center', color: COLORS.forestGreen }]}>
                      Consultation Booked!
                    </Text>
                    <Text style={[styles.bioBody, { textAlign: 'center', marginTop: 6 }]}>
                      {selectedOption} with {selected.name} at {selectedSlot}.
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                      <Pressable
                        onPress={() =>
                          Linking.openURL(
                            `https://wa.me/${selected.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${selected.name}, I booked a ${selectedOption} consultation at ${selectedSlot}.`)}`
                          )
                        }
                        style={[styles.halfBtn, { backgroundColor: COLORS.whatsapp }]}
                      >
                        <MessageCircle size={16} color="#FFFFFF" />
                        <Text style={styles.halfBtnText}>WhatsApp</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => Linking.openURL(`tel:${selected.callNumber}`)}
                        style={[styles.halfBtn, { backgroundColor: COLORS.bgWhite, borderWidth: 1, borderColor: COLORS.border }]}
                      >
                        <Phone size={16} color={COLORS.forestGreen} />
                        <Text style={[styles.halfBtnText, { color: COLORS.textPrimary }]}>Direct Call</Text>
                      </Pressable>
                    </View>
                    <Pressable
                      onPress={() => setSelected(null)}
                      style={[styles.primaryFullBtn, { marginTop: 10 }]}
                    >
                      <Text style={styles.primaryFullBtnText}>Done</Text>
                    </Pressable>
                  </View>
                ) : (
                  <View style={styles.bioBox}>
                    <Text style={styles.bioHeading}>Select Consultation Option</Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                      {(selected.options || ['Video', 'Audio', 'Chat']).map((opt) => (
                        <Pressable
                          key={opt}
                          onPress={() => setSelectedOption(opt)}
                          style={[
                            styles.slotPill,
                            selectedOption === opt && { backgroundColor: COLORS.forestGreen, borderColor: COLORS.forestGreen },
                          ]}
                        >
                          <Text style={[styles.slotText, selectedOption === opt && { color: '#FFFFFF' }]}>
                            {opt.replace(' Consultation', '')}
                          </Text>
                        </Pressable>
                      ))}
                    </View>

                    <Text style={[styles.bioHeading, { marginTop: 12 }]}>Select Time Slot</Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                      {SLOTS.map((slot) => (
                        <Pressable
                          key={slot}
                          onPress={() => setSelectedSlot(slot)}
                          style={[
                            styles.slotPill,
                            selectedSlot === slot && { backgroundColor: COLORS.forestGreen, borderColor: COLORS.forestGreen },
                          ]}
                        >
                          <Text style={[styles.slotText, selectedSlot === slot && { color: '#FFFFFF' }]}>
                            {slot}
                          </Text>
                        </Pressable>
                      ))}
                    </View>

                    <Pressable
                      onPress={async () => {
                        try {
                          await purchaseItem('consultation', selected.id);
                          setConfirmed(true);
                        } catch {
                          // Payment cancelled
                        }
                      }}
                      style={[styles.primaryFullBtn, { marginTop: 14 }]}
                    >
                      <Text style={styles.primaryFullBtnText}>
                        Pay &amp; Confirm • ₹{Number(selected.pricePerHour).toLocaleString('en-IN')}
                      </Text>
                    </Pressable>
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bgParchment },
  container: { padding: 16, paddingBottom: 105, gap: 14 },
  banner: {
    borderRadius: 22,
    backgroundColor: '#0D562C',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bannerAvatar: { width: 78, height: 96, borderRadius: 14, borderWidth: 1.5, borderColor: 'rgba(253,224,71,0.5)' },
  bannerTitle: { fontSize: 22, fontWeight: '900', lineHeight: 25 },
  bannerSub: { fontSize: 11.5, color: '#D1FAE5', marginTop: 4 },
  modesCard: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modeItem: { alignItems: 'center', flex: 1, gap: 4 },
  modeIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EEF7F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeLabel: { fontSize: 9.5, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.forestDeep },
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
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.bgWhite,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
  },
  catPillActive: { backgroundColor: COLORS.forestGreen, borderColor: COLORS.forestGreen },
  catPillText: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  card: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  cardLeft: { flexDirection: 'row', gap: 10, flex: 1, alignItems: 'center' },
  avatar: { width: 72, height: 86, borderRadius: 14, backgroundColor: COLORS.bgCream },
  onlinePill: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981' },
  onlineText: { fontSize: 9, fontWeight: '800', color: COLORS.forestGreen },
  name: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary },
  designation: { fontSize: 11.5, color: COLORS.textSecondary, fontWeight: '600' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: COLORS.textMuted },
  ratingText: { fontSize: 11, fontWeight: '700', color: COLORS.textPrimary },
  cardRight: { alignItems: 'flex-end', gap: 8 },
  price: { fontSize: 15, fontWeight: '900', color: COLORS.forestGreen },
  perHr: { fontSize: 10.5, fontWeight: '600', color: COLORS.textMuted },
  bookBtn: {
    backgroundColor: COLORS.forestGreen,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  bookBtnText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: COLORS.bgParchment,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '88%',
  },
  modalName: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  modalDesig: { fontSize: 12.5, fontWeight: '700', color: COLORS.forestGreen },
  bioBox: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  bioHeading: { fontSize: 12.5, fontWeight: '800', color: COLORS.textPrimary },
  bioBody: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, lineHeight: 18 },
  specPill: { backgroundColor: '#EEF7F1', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  specText: { fontSize: 11, fontWeight: '700', color: COLORS.forestGreen },
  primaryFullBtn: {
    backgroundColor: COLORS.forestGreen,
    borderRadius: 999,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryFullBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  halfBtn: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  halfBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  slotPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.borderInput,
    backgroundColor: COLORS.bgWhite,
  },
  slotText: { fontSize: 11.5, fontWeight: '700', color: COLORS.textPrimary },
});
