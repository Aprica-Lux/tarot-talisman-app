import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';

import { AppScreen } from '@/components/AppScreen';
import { EmptyArchiveState } from '@/components/EmptyArchiveState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TalismanListItem } from '@/components/TalismanListItem';
import { cardAssets } from '@/assets/cardAssets';
import { fontFamilies, palette, radii, spacing } from '@/constants/design';
import { talismanRepository } from '@/repositories';
import { deleteTalismansAndInternalImages } from '@/services/talismanDeletionService';
import type { TalismanRecord, TalismanStatus } from '@/utils/serialization';

type Filter = 'all' | TalismanStatus;

export default function ArchiveScreen() {
  const [items, setItems] = useState<TalismanRecord[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      talismanRepository.getAllTalismans().then((value) => { if (active) setItems(value); }).catch(() => { if (active) setItems([]); });
      return () => { active = false; };
    }, []),
  );

  const visible = useMemo(() => filter === 'all' ? items : items.filter((item) => item.status === filter), [filter, items]);
  const allVisibleSelected = visible.length > 0 && visible.every((item) => selectedIds.has(item.id));

  const cancelSelection = () => {
    setSelectedIds(new Set());
    setSelectionMode(false);
  };

  const changeFilter = (nextFilter: Filter) => {
    setSelectedIds(new Set());
    setFilter(nextFilter);
  };

  const toggleSelection = (id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllVisible = () => {
    if (visible.length === 0) return;
    setSelectedIds(allVisibleSelected ? new Set() : new Set(visible.map((item) => item.id)));
  };

  const deleteSelected = async (ids: string[]) => {
    if (ids.length === 0 || deleting) return;
    setDeleting(true);
    try {
      const result = await deleteTalismansAndInternalImages(ids);
      setItems(await talismanRepository.getAllTalismans());
      setSelectedIds(new Set());
      setSelectionMode(false);
      if (result.failedIds.length > 0) {
        Alert.alert('일부 부적을 삭제하지 못했어요', '삭제되지 않은 부적은 목록에 그대로 남아 있어요.');
      }
    } catch (reason) {
      console.error('[TalismanDeletion] archive-refresh', reason);
      Alert.alert('삭제할 수 없어요', '선택한 부적을 삭제하지 못했어요. 다시 시도해주세요.');
    } finally {
      setDeleting(false);
    }
  };

  const confirmSelectedDeletion = () => {
    const ids = [...selectedIds];
    if (ids.length === 0) return;
    Alert.alert(
      '선택한 부적을 삭제할까요?',
      `선택한 ${ids.length}개의 부적이 삭제되며 복구할 수 없어요.`,
      [
        { text: '취소', style: 'cancel' },
        { text: '삭제', style: 'destructive', onPress: () => void deleteSelected(ids) },
      ],
    );
  };

  return (
    <AppScreen
      footer={selectionMode ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`선택한 부적 ${selectedIds.size}개 삭제`}
          disabled={selectedIds.size === 0 || deleting}
          onPress={confirmSelectedDeletion}
          style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed, (selectedIds.size === 0 || deleting) && styles.deleteButtonDisabled]}
        >
          <Text style={styles.deleteButtonText}>선택한 부적 삭제 ({selectedIds.size})</Text>
        </Pressable>
      ) : undefined}
    >
      <View style={styles.headerWrap}>
        <ScreenHeader title="내 부적함" subtitle="당신의 소원은 어디까지 이뤄졌나요?" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={selectionMode ? '부적 선택 취소' : '부적 선택'}
          disabled={items.length === 0 || deleting}
          hitSlop={8}
          onPress={selectionMode ? cancelSelection : () => setSelectionMode(true)}
          style={[styles.selectionAction, items.length === 0 && styles.selectionActionDisabled]}
        >
          <Text style={styles.selectionActionText}>{selectionMode ? '취소' : '선택'}</Text>
        </Pressable>
      </View>
      {items.length === 0 ? (
        <EmptyArchiveState onCreate={() => router.push('/create/theme')} />
      ) : (
        <>
          <View accessibilityRole="tablist" style={styles.filters}>
            <FilterButton label="전체" active={filter === 'all'} onPress={() => changeFilter('all')} />
            <FilterButton label="진행 중" active={filter === 'active'} onPress={() => changeFilter('active')} />
            <FilterButton label="이뤄짐" active={filter === 'achieved'} onPress={() => changeFilter('achieved')} />
          </View>
          {selectionMode ? (
            <View style={styles.selectionBar}>
              <Text style={styles.selectionCount}>{selectedIds.size}개 선택됨</Text>
              <Pressable
                accessibilityRole="button"
                disabled={visible.length === 0}
                onPress={toggleAllVisible}
                style={[styles.selectAllButton, visible.length === 0 && styles.selectionActionDisabled]}
              >
                <Text style={styles.selectAllText}>{allVisibleSelected ? '전체 선택 해제' : '전체 선택'}</Text>
              </Pressable>
            </View>
          ) : null}
          <View style={styles.list}>
            {visible.map((item) => (
              <TalismanListItem
                key={item.id}
                talisman={item}
                fallbackImage={cardAssets[item.cardId as keyof typeof cardAssets]}
                selectionMode={selectionMode}
                selected={selectedIds.has(item.id)}
                onPress={selectionMode ? () => toggleSelection(item.id) : () => router.push(`/archive/${item.id}`)}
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
  headerWrap: { position: 'relative' },
  selectionAction: { pointerEvents: 'box-only', position: 'absolute', right: 0, top: 0, zIndex: 1, elevation: 1, minWidth: 48, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  selectionActionDisabled: { opacity: 0.4 },
  selectionActionText: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 14 },
  filters: { flexDirection: 'row', backgroundColor: '#F3E8D5', borderRadius: radii.md, padding: 4, marginBottom: spacing.lg },
  filter: { pointerEvents: 'box-only', flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: radii.sm },
  filterActive: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border },
  filterText: { color: palette.muted, fontFamily: fontFamilies.ui, fontSize: 12, fontWeight: '700' },
  filterTextActive: { color: palette.ink },
  selectionBar: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: -spacing.sm, marginBottom: spacing.md },
  selectionCount: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 13 },
  selectAllText: { color: palette.ink, fontFamily: fontFamilies.serifMedium, fontSize: 13 },
  selectAllButton: { pointerEvents: 'box-only' },
  list: { gap: spacing.md },
  noResults: { color: palette.muted, fontFamily: fontFamilies.serif, fontSize: 14, textAlign: 'center', marginTop: spacing.xl },
  deleteButton: { pointerEvents: 'box-only', minHeight: 52, borderRadius: radii.pill, borderWidth: 1, borderColor: palette.danger, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  deleteButtonPressed: { opacity: 0.82 },
  deleteButtonDisabled: { opacity: 0.45 },
  deleteButtonText: { color: palette.danger, fontFamily: fontFamilies.serifMedium, fontSize: 16 },
});
