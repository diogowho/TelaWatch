import { Button, Column, Host, Row, ScrollView, Spacer, Text, TextInput } from '@expo/ui';
import { useState } from 'react';
import { useColorScheme } from 'react-native';

import { MOCK_MEDIA, type MediaKind, type MediaItem } from '@/features/media/mock-media';
import { Colors } from '@/shared/theme';

import { MediaRow } from './media-row';

type Filter = 'all' | MediaKind;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'movie', label: 'Movies' },
  { key: 'show', label: 'Shows' },
];

export function HomeScreen() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [watchedIds, setWatchedIds] = useState(
    () => new Set(MOCK_MEDIA.filter((item) => item.watched).map((item) => item.id))
  );

  const visible = MOCK_MEDIA.filter((item) => {
    const matchesFilter = filter === 'all' || item.kind === filter;
    const matchesQuery = item.title.toLowerCase().includes(query.trim().toLowerCase());
    return matchesFilter && matchesQuery;
  });

  const toggleWatched = (id: string) => {
    setWatchedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <Host style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView showsIndicators={false}>
        <Column spacing={20} style={{ paddingHorizontal: 24, paddingVertical: 32 }}>
          <Column spacing={4}>
            <Text textStyle={{ fontSize: 34, fontWeight: 'bold', color: colors.text }}>
              TelaWatch
            </Text>
            <Text textStyle={{ fontSize: 15, color: colors.textSecondary }}>
              Movies and shows you track
            </Text>
          </Column>

          <TextInput
            placeholder="Search titles"
            placeholderTextColor={colors.textSecondary}
            onChangeText={setQuery}
            style={{
              backgroundColor: colors.card,
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 10,
            }}
            textStyle={{ fontSize: 15, color: colors.text }}
          />

          <Row spacing={8}>
            {FILTERS.map(({ key, label }) => (
              <Button
                key={key}
                label={label}
                variant={filter === key ? 'filled' : 'outlined'}
                onPress={() => setFilter(key)}
                style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 }}
              />
            ))}
          </Row>

          <Column spacing={10}>
            {visible.map((item) => (
              <MediaRow
                key={item.id}
                item={item}
                watched={watchedIds.has(item.id)}
                colors={colors}
                onPress={() => toggleWatched(item.id)}
              />
            ))}
            {visible.length === 0 && (
              <Text
                textStyle={{ fontSize: 15, color: colors.textSecondary, textAlign: 'center' }}>
                Nothing matches your search
              </Text>
            )}
          </Column>
        </Column>
      </ScrollView>
    </Host>
  );
}
