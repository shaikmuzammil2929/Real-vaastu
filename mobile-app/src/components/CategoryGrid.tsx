import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import {
  LayoutGrid,
  Sparkles,
  Home,
  BookOpen,
  Lightbulb,
  Sprout,
  Flower2,
  User,
  Waves,
  TrendingUp,
} from 'lucide-react-native';
import { COLORS } from '../theme/theme';

export interface CategoryItem {
  id: string;
  label: string;
  filterKey: string;
  color: string;
}

function renderCategoryIcon(item: CategoryItem) {
  switch (item.id) {
    case 'all':
      return <LayoutGrid size={22} color={item.color} />;
    case 'astrology':
      return <Sparkles size={22} color={item.color} />;
    case 'vaastu':
      return <Home size={22} color={item.color} />;
    case 'books':
      return <BookOpen size={22} color={item.color} />;
    case 'numerology':
      return (
        <Text style={{ fontSize: 9, fontWeight: '900', color: item.color, textAlign: 'center' }}>
          1234{'\n'}6789
        </Text>
      );
    case 'vastutips':
      return <Lightbulb size={22} color={item.color} />;
    case 'remedies':
      return <Sprout size={22} color={item.color} />;
    case 'spirituality':
      return <Flower2 size={22} color={item.color} />;
    case 'meditation':
      return <User size={22} color={item.color} />;
    case 'healing':
      return <Waves size={22} color={item.color} />;
    case 'career':
      return <TrendingUp size={22} color={item.color} />;
    default:
      return <Sparkles size={22} color={item.color} />;
  }
}

export function CategoryGrid({
  items,
  activeKey,
  onSelect,
  columns = 4,
}: {
  items: CategoryItem[];
  activeKey: string;
  onSelect: (cat: CategoryItem) => void;
  columns?: 4 | 5;
}) {
  const widthPct = columns === 5 ? '18.4%' : '23.2%';

  return (
    <View style={styles.grid}>
      {items.map((cat) => {
        const isActive = activeKey === cat.filterKey;
        return (
          <Pressable
            key={cat.id}
            onPress={() => onSelect(cat)}
            style={[
              styles.card,
              { width: widthPct },
              isActive && styles.cardActive,
            ]}
          >
            <View style={styles.iconWrap}>{renderCategoryIcon(cat)}</View>
            <Text style={styles.label} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8}>
              {cat.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  card: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  cardActive: {
    borderColor: COLORS.forestGreen,
    borderWidth: 1.5,
    backgroundColor: '#EEF7F1',
  },
  iconWrap: {
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 12,
  },
});
