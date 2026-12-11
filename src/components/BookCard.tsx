import {Feather} from '@react-native-vector-icons/feather/static';
import {useEffect, useState} from 'react';
import {Image, Pressable, StyleSheet, Text, View} from 'react-native';
import type {BookSummary} from '../features/books/types';
import {colors, layout, radii, spacing, typography} from '../theme/tokens';

interface BookCardProps {
  book: BookSummary;
  isFavourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
}

export function BookCard({
  book,
  isFavourite,
  onPress,
  onToggleFavourite,
}: BookCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => setImageFailed(false), [book.coverUrl]);

  const authorText = book.authors.length > 0 ? book.authors.join(', ') : 'Unknown author';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title} by ${authorText}`}
      accessibilityHint="Opens book details"
      onPress={onPress}
      style={({pressed}) => [styles.card, pressed && styles.pressed]}>
      {book.coverUrl && !imageFailed ? (
        <Image
          accessibilityLabel={`Cover of ${book.title}`}
          onError={() => setImageFailed(true)}
          resizeMode="cover"
          source={{uri: book.coverUrl}}
          style={styles.cover}
        />
      ) : (
        <View style={[styles.cover, styles.placeholder]}>
          <Feather name="book-open" size={32} color={colors.textMuted} />
        </View>
      )}
      <View style={styles.content}>
        <Text numberOfLines={2} style={styles.title}>
          {book.title}
        </Text>
        <Text numberOfLines={2} style={styles.meta}>
          {authorText}
        </Text>
        {book.firstPublishYear ? (
          <Text style={styles.year}>First published {book.firstPublishYear}</Text>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isFavourite ? `Remove ${book.title} from favourites` : `Add ${book.title} to favourites`}
        accessibilityState={{selected: isFavourite}}
        hitSlop={8}
        onPress={event => {
          event.stopPropagation();
          onToggleFavourite();
        }}
        style={({pressed}) => [styles.favourite, pressed && styles.pressed]}>
        <Feather
          name="heart"
          size={22}
          color={isFavourite ? colors.danger : colors.primary}
        />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 156,
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  pressed: {opacity: 0.74},
  cover: {width: 104, minHeight: 156, backgroundColor: colors.surfaceMuted},
  placeholder: {alignItems: 'center', justifyContent: 'center'},
  content: {flex: 1, padding: spacing.md, gap: spacing.sm},
  title: {color: colors.text, fontSize: typography.body, fontWeight: '800'},
  meta: {color: colors.textMuted, fontSize: typography.small, lineHeight: 19},
  year: {color: colors.textMuted, fontSize: typography.caption},
  favourite: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
});
