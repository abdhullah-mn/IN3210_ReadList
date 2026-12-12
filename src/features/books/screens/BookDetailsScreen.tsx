import { Feather } from '@react-native-vector-icons/feather/static';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton } from '../../../components/AppButton';
import { ScreenState } from '../../../components/ScreenState';
import type { AppStackParamList } from '../../../navigation/navigationTypes';
import { useAppTheme } from '../../../theme/ThemeProvider';
import {
  fontFamilies,
  layout,
  radii,
  spacing,
  typography,
  type ThemeColors,
} from '../../../theme/tokens';
import { toggleFavourite } from '../../favourites/favouritesSlice';
import { useGetBookDetailsQuery } from '../booksApi';
import type { BookSummary } from '../types';

type Props = NativeStackScreenProps<AppStackParamList, 'BookDetails'>;

export function BookDetailsScreen({ route }: Props) {
  const { bookId } = route.params;
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme.colors), [theme]);
  const isWide = width >= layout.tabletBreakpoint;
  const coverWidth = isWide ? 260 : Math.min(230, width - spacing.xxxl);
  const coverStyle = { width: coverWidth, height: coverWidth * 1.5 };
  const contentInsetStyle = { paddingBottom: spacing.xxxl + insets.bottom };
  const isOffline = useAppSelector(
    state => state.connectivity.status === 'offline',
  );
  const cachedDetails = useAppSelector(
    state => state.booksCache.details[bookId]?.book,
  );
  const listSummary = useAppSelector(state =>
    state.booksCache.list.find(book => book.id === bookId),
  );
  const favourite = useAppSelector(state => state.favourites.items[bookId]);
  const { data, error, isLoading, isFetching, refetch } =
    useGetBookDetailsQuery(bookId, {
      skip: isOffline,
    });
  const details = data ?? cachedDetails;
  const fallback = favourite ?? listSummary;
  const [imageFailed, setImageFailed] = useState(false);
  const cover = details?.coverUrl ?? fallback?.coverUrl ?? null;

  useEffect(() => setImageFailed(false), [cover]);

  const summary = useMemo<BookSummary | null>(() => {
    if (fallback) {
      return {
        ...fallback,
        title: details?.title ?? fallback.title,
        coverUrl: details?.coverUrl ?? fallback.coverUrl,
      };
    }
    if (!details) {
      return null;
    }
    return {
      id: details.id,
      title: details.title,
      authors: [],
      coverUrl: details.coverUrl,
      firstPublishYear: null,
      editionCount: null,
    };
  }, [details, fallback]);

  if (isLoading && !details && !fallback) {
    return <ScreenState title="Loading book details" loading />;
  }

  if (!details && !fallback) {
    return (
      <ScreenState
        title={
          isOffline
            ? 'Details are not saved'
            : 'Book details could not be loaded'
        }
        message={
          isOffline
            ? "Reconnect to download this book's full details."
            : 'Open Library did not return this work. Try again.'
        }
        icon={isOffline ? 'wifi-off' : 'alert-circle'}
        actionLabel={isOffline ? undefined : 'Retry'}
        onAction={isOffline ? undefined : () => refetch()}
      />
    );
  }

  const title = details?.title ?? fallback?.title ?? 'Book details';
  const authors = fallback?.authors.length
    ? fallback.authors.join(', ')
    : 'Unknown author';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, contentInsetStyle]}
    >
      {isFetching ? (
        <Text style={styles.refreshing}>Refreshing details…</Text>
      ) : null}
      {(error && (details || fallback)) || (!details && fallback) ? (
        <Text accessibilityRole="alert" style={styles.savedNotice}>
          {isOffline
            ? 'Full details are unavailable offline. Showing the saved summary.'
            : 'Showing saved details because the refresh failed.'}
        </Text>
      ) : null}

      <View style={[styles.hero, isWide && styles.heroWide]}>
        {cover && !imageFailed ? (
          <Image
            accessibilityLabel={`Cover of ${title}`}
            onError={() => setImageFailed(true)}
            resizeMode="cover"
            source={{ uri: cover }}
            style={[styles.cover, coverStyle]}
          />
        ) : (
          <View style={[styles.cover, styles.placeholder, coverStyle]}>
            <Text style={styles.placeholderLetter}>
              {title.trim().charAt(0).toUpperCase() || 'R'}
            </Text>
            <Feather
              name="book-open"
              size={38}
              color={theme.colors.textMuted}
            />
          </View>
        )}

        <View style={[styles.heroCopy, isWide && styles.heroCopyWide]}>
          <Text style={styles.eyebrow}>OPEN LIBRARY WORK</Text>
          <Text style={[styles.title, isWide && styles.titleWide]}>
            {title}
          </Text>
          <Text style={styles.authors}>by {authors}</Text>
          {details?.firstPublishDate || fallback?.firstPublishYear ? (
            <Text style={styles.meta}>
              First published{' '}
              {details?.firstPublishDate ?? fallback?.firstPublishYear}
            </Text>
          ) : null}

          {summary ? (
            <AppButton
              accessibilityHint="Updates your offline favourites shelf"
              label={favourite ? 'Remove from favourites' : 'Add to favourites'}
              icon="heart"
              variant={favourite ? 'danger' : 'primary'}
              onPress={() => dispatch(toggleFavourite(summary))}
            />
          ) : null}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About this book</Text>
        <Text style={styles.description}>
          {details?.description ?? 'No description is available for this work.'}
        </Text>
      </View>

      {details?.subjects.length ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Subjects</Text>
          <View style={styles.subjects}>
            {details.subjects.map(subject => (
              <View key={subject} style={styles.subjectChip}>
                <Text style={styles.subjectText}>{subject}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    content: {
      width: '100%',
      maxWidth: layout.maxContentWidth,
      alignSelf: 'center',
      padding: spacing.xl,
      gap: spacing.xl,
    },
    refreshing: {
      color: colors.primary,
      fontSize: typography.caption,
      textAlign: 'center',
    },
    savedNotice: {
      width: '100%',
      color: colors.warning,
      backgroundColor: colors.warningSurface,
      padding: spacing.md,
      borderRadius: radii.md,
      lineHeight: 20,
    },
    hero: { alignItems: 'center', gap: spacing.xl },
    heroWide: { flexDirection: 'row', alignItems: 'center' },
    cover: {
      borderRadius: radii.lg,
      backgroundColor: colors.surfaceMuted,
      elevation: 5,
      shadowColor: colors.shadow,
      shadowOpacity: 0.22,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
    },
    placeholder: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.md,
    },
    placeholderLetter: {
      color: colors.primary,
      fontFamily: fontFamilies.display,
      fontSize: 64,
      fontWeight: '700',
    },
    heroCopy: { width: '100%', alignItems: 'center', gap: spacing.md },
    heroCopyWide: { flex: 1, alignItems: 'flex-start' },
    eyebrow: {
      color: colors.accent,
      fontSize: typography.caption,
      fontWeight: '900',
      letterSpacing: 1.5,
    },
    title: {
      color: colors.text,
      fontFamily: fontFamilies.display,
      fontSize: typography.title,
      fontWeight: '800',
      lineHeight: 38,
      textAlign: 'center',
    },
    titleWide: {
      fontSize: typography.display,
      lineHeight: 44,
      textAlign: 'left',
    },
    authors: {
      color: colors.textMuted,
      fontSize: typography.body,
      textAlign: 'center',
    },
    meta: { color: colors.textMuted, fontSize: typography.small },
    section: {
      width: '100%',
      gap: spacing.md,
      padding: spacing.xl,
      borderRadius: radii.xl,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    sectionTitle: {
      color: colors.text,
      fontFamily: fontFamilies.display,
      fontSize: typography.heading,
      fontWeight: '800',
    },
    description: {
      color: colors.text,
      fontSize: typography.body,
      lineHeight: 26,
    },
    subjects: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    subjectChip: {
      backgroundColor: colors.surfaceMuted,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radii.pill,
      borderWidth: 1,
      borderColor: colors.border,
    },
    subjectText: { color: colors.text, fontSize: typography.small },
  });
}
