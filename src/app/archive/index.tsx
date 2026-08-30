import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { AppScreen } from '@/components/AppScreen';
import { EmptyArchiveState } from '@/components/EmptyArchiveState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TalismanListItem } from '@/components/TalismanListItem';
import { cardAssets } from '@/assets/cardAssets';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';
import { talismanRepository } from '@/repositories';
import type { TalismanRecord, TalismanStatus } from '@/utils/serialization';

type Filter = 'all' | TalismanStatus;

export default function ArchiveScreen() {
  const [items, setItems] = useState<TalismanRecord[]>([]);
  const [filter, setFilter] = useState<Filter>('all');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      talismanRepository.getAllTalismans().then((value) => { if (active) setItems(value); }).catch(() => { if (active) setItems([]); });
      return () => { active = false; };
    }, []),
  );

  const visible = useMemo(() => filter === 'all' ? items : items.filter((item) => item.status === filter), [filter, items]);

  return (
    <AppScreen>
      <ScreenHeader title="내 부적함" subtitle="지금까지 담아둔 마음을 다시 바라보세요." />
      {items.length === 0 ? (
        <EmptyArchiveState onCreate={() => router.push('/create/theme')} />
      ) : (
        <>
          <View accessibilityRole="tablist" style={styles.filters}>
            <FilterButton label="전체" active={filter === 'all'} onPress={() => setFilter('all')} />
            <FilterButton label="Active" active={filter === 'active'} onPress={() => setFilter('active')} />
            <FilterButton label="Achieved" active={filter === 'achieved'} onPress={() => setFilter('achieved')} />
          </View>
          <View style={styles.list}>
            {visible.map((item) => (
              <TalismanListItem
                key={item.id}
                talisman={item}
                fallbackImage={cardAssets[item.cardId as keyof typeof cardAssets]}
                onPress={() => router.push(`/archive/${item.id}`)}
              />
            ))}
            {visible.length === 0 ? <Text style={styles.noResults}>이 상태의 부적은 아직 없어요.</Text> : null}
          </View>
        </>
      )}
    </AppScreen>
  );
}

function FilterButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={onPress} style={[styles.filter, active && styles.filterActive]}>
      <Text style={[styles.filterText, active && styles.filterTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', backgroundColor: '#F3E8D5', borderRadius: radii.md, padding: 4, marginBottom: spacing.lg },
  filter: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radii.sm },
  filterActive: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border },
  filterText: { color: palette.muted, fontFamily: fontFamilies.ui, fontSize: 12, fontWeight: '700' },
  filterTextActive: { color: palette.ink },
  list: { gap: spacing.md },
  noResults: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 14, textAlign: 'center', marginTop: spacing.xl },
});
