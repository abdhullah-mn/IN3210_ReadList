import { Feather } from '@react-native-vector-icons/feather/static';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { BookSummary } from '../features/books/types';
import { useAppTheme } from '../theme/ThemeProvider';
import {
  fontFamilies,
  layout,
  radii,
  spacing,
  typography,
  type ThemeColors,
} from '../theme/tokens';
import { useMemo } from 'react';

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
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme.colors), [theme]);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => setImageFailed(false), [book.coverUrl]);

  const authorText =
    book.authors.length > 0 ? book.authors.join(', ') : 'Unknown author';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title} by ${authorText}`}
      accessibilityHint="Opens book details"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {book.coverUrl && !imageFailed ? (
        <Image
          accessibilityLabel={`Cover of ${book.title}`}
          onError={() => setImageFailed(true)}
          resizeMode="cover"
          source={{ uri: book.coverUrl }}
          style={styles.cover}
        />
      ) : (
        <View style={[styles.cover, styles.placeholder]}>
          <Text style={styles.placeholderLetter}>
            {book.title.trim().charAt(0).toUpperCase() || 'R'}
          </Text>
          <Feather name="book-open" size={20} color={theme.colors.textMuted} />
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
          <Text style={styles.year}>
            First published {book.firstPublishYear}
          </Text>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isFavourite
            ? `Remove ${book.title} from favourites`
            : `Add ${book.title} to favourites`
        }
        accessibilityState={{ selected: isFavourite }}
        hitSlop={8}
        onPress={event => {
          event.stopPropagation();
          onToggleFavourite();
        }}
        style={({ pressed }) => [
          styles.favourite,
          isFavourite && styles.favouriteSelected,
          pressed && styles.pressed,
        ]}
      >
        <Feather
          name="heart"
          size={22}
          color={isFavourite ? theme.colors.onDanger : theme.colors.primary}
        />
      </Pressable>
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    card: {
      flex: 1,
      minWidth: 0,
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
      elevation: 2,
      shadowColor: colors.shadow,
      shadowOpacity: 0.12,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
    },
    pressed: { opacity: 0.74 },
    cover: {
      width: '100%',
      aspectRatio: 2 / 3,
      backgroundColor: colors.surfaceMuted,
    },
    placeholder: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
    },
    placeholderLetter: {
      color: colors.primary,
      fontFamily: fontFamilies.display,
      fontSize: 42,
    },
    content: { padding: spacing.md, gap: spacing.xs, minHeight: 104 },
    title: {
      color: colors.text,
      fontSize: typography.body,
      fontWeight: '800',
      fontFamily: fontFamilies.display,
    },
    meta: {
      color: colors.textMuted,
      fontSize: typography.small,
      lineHeight: 19,
    },
    year: { color: colors.textMuted, fontSize: typography.caption },
    favourite: {
      position: 'absolute',
      top: spacing.sm,
      right: spacing.sm,
      minWidth: layout.minTouchTarget,
      minHeight: layout.minTouchTarget,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radii.pill,
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
    },
    favouriteSelected: {
      backgroundColor: colors.danger,
      borderColor: colors.danger,
    },
  });
}
