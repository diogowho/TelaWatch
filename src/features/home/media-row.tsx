import { Column, Row, Spacer, Text } from '@expo/ui';

import type { MediaItem } from '@/features/media/mock-media';
import type { Colors } from '@/shared/theme';

export function MediaRow({
  item,
  watched,
  colors,
  onPress,
}: {
  item: MediaItem;
  watched: boolean;
  colors: (typeof Colors)[keyof typeof Colors];
  onPress: () => void;
}) {
  return (
    <Row
      alignment="center"
      spacing={14}
      onPress={onPress}
      style={{
        backgroundColor: colors.card,
        borderRadius: 14,
        padding: 12,
      }}>
      <Row
        alignment="center"
        style={{
          width: 46,
          height: 62,
          borderRadius: 8,
          backgroundColor: item.posterColor,
        }}>
        <Text textStyle={{ fontSize: 20, fontWeight: 'bold', color: '#ffffff' }}>
          {item.title.charAt(0)}
        </Text>
      </Row>

      <Column spacing={2}>
        <Text
          numberOfLines={1}
          textStyle={{ fontSize: 16, fontWeight: '600', color: colors.text }}>
          {item.title}
        </Text>
        <Text textStyle={{ fontSize: 13, color: colors.textSecondary }}>
          {`${item.year} · ${item.kind === 'movie' ? 'Movie' : 'Show'} · ${item.genre}`}
        </Text>
      </Column>

      <Spacer flexible />

      <Column alignment="end" spacing={2}>
        <Text textStyle={{ fontSize: 15, fontWeight: '700', color: colors.text }}>
          {item.rating.toFixed(1)}
        </Text>
        <Text
          textStyle={{
            fontSize: 12,
            fontWeight: watched ? '600' : '400',
            color: watched ? colors.accent : colors.textSecondary,
          }}>
          {watched ? 'Watched' : 'Not watched'}
        </Text>
      </Column>
    </Row>
  );
}
