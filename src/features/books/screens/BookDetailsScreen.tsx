import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Feather} from '@react-native-vector-icons/feather/static';
import {useEffect, useMemo, useState} from 'react';
import {Image, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useAppDispatch, useAppSelector} from '../../../app/hooks';
import {AppButton} from '../../../components/AppButton';
import {ScreenState} from '../../../components/ScreenState';
import type {AppStackParamList} from '../../../navigation/navigationTypes';
import {colors, radii, spacing, typography} from '../../../theme/tokens';
import {toggleFavourite} from '../../favourites/favouritesSlice';
import {useGetBookDetailsQuery} from '../booksApi';
import type {BookSummary} from '../types';

type Props = NativeStackScreenProps<AppStackParamList, 'BookDetails'>;

export function BookDetailsScreen({route}: Props) {
  const {bookId} = route.params;
  const dispatch = useAppDispatch();
  const isOffline = useAppSelector(state => state.connectivity.status === 'offline');
  const cachedDetails = useAppSelector(state => state.booksCache.details[bookId]?.book);
  const listSummary = useAppSelector(state =>
    state.booksCache.list.find(book => book.id === bookId),
  );
  const favourite = useAppSelector(state => state.favourites.items[bookId]);
  const {data, error, isLoading, isFetching, refetch} = useGetBookDetailsQuery(bookId, {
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
        title={isOffline ? 'Details are not saved' : 'Book details could not be loaded'}
        message={
          isOffline
            ? 'Reconnect to download this book’s full details.'
            : 'Open Library did not return this work. Try again.'
        }
        icon={isOffline ? 'wifi-off' : 'alert-circle'}
        actionLabel={isOffline ? undefined : 'Retry'}
        onAction={isOffline ? undefined : () => refetch()}
      />
    );
  }

  const title = details?.title ?? fallback?.title ?? 'Book details';
  const authors = fallback?.authors.length ? fallback.authors.join(', ') : 'Unknown author';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {isFetching ? <Text style={styles.refreshing}>Refreshing details…</Text> : null}
      {(error && (details || fallback)) || (!details && fallback) ? (
        <Text accessibilityRole="alert" style={styles.savedNotice}>
          {isOffline
            ? 'Full details are unavailable offline. Showing the saved summary.'
            : 'Showing saved details because the refresh failed.'}
        </Text>
      ) : null}

      {cover && !imageFailed ? (
        <Image
          accessibilityLabel={`Cover of ${title}`}
          onError={() => setImageFailed(true)}
          resizeMode="cover"
          source={{uri: cover}}
          style={styles.cover}
        />
      ) : (
        <View style={[styles.cover, styles.placeholder]}>
          <Feather name="book-open" size={56} color={colors.textMuted} />
        </View>
      )}

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.authors}>{authors}</Text>
      {details?.firstPublishDate || fallback?.firstPublishYear ? (
        <Text style={styles.meta}>
          First published {details?.firstPublishDate ?? fallback?.firstPublishYear}
        </Text>
      ) : null}

      {summary ? (
        <AppButton
          label={favourite ? 'Remove from favourites' : 'Add to favourites'}
          icon="heart"
          variant={favourite ? 'danger' : 'primary'}
          onPress={() => dispatch(toggleFavourite(summary))}
        />
      ) : null}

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

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.background},
  content: {alignItems: 'center', padding: spacing.xl, gap: spacing.md},
  refreshing: {color: colors.primary, fontSize: typography.caption},
  savedNotice: {
    width: '100%',
    color: colors.warning,
    backgroundColor: colors.warningSurface,
    padding: spacing.md,
    borderRadius: radii.md,
  },
  cover: {
    width: 210,
    height: 315,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceMuted,
  },
  placeholder: {alignItems: 'center', justifyContent: 'center'},
  title: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: '900',
    textAlign: 'center',
  },
  authors: {color: colors.textMuted, fontSize: typography.body, textAlign: 'center'},
  meta: {color: colors.textMuted, fontSize: typography.small},
  section: {width: '100%', maxWidth: 720, gap: spacing.sm, marginTop: spacing.lg},
  sectionTitle: {color: colors.text, fontSize: typography.heading, fontWeight: '900'},
  description: {color: colors.text, fontSize: typography.body, lineHeight: 25},
  subjects: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm},
  subjectChip: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
  },
  subjectText: {color: colors.text, fontSize: typography.small},
});
