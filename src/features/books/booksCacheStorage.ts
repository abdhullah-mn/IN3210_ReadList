import AsyncStorage from '@react-native-async-storage/async-storage';
import type {BooksCacheState} from './booksCacheSlice';
import type {BookDetails, BookSummary, CachedBookDetails} from './types';

export const BOOK_LIST_KEY = '@readlist/v1/books:last-list';
export const BOOK_DETAILS_KEY = '@readlist/v1/books:details';

function isSummary(value: unknown): value is BookSummary {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const book = value as Partial<BookSummary>;
  return (
    typeof book.id === 'string' &&
    typeof book.title === 'string' &&
    Array.isArray(book.authors) &&
    book.authors.every(author => typeof author === 'string')
  );
}

function isDetails(value: unknown): value is BookDetails {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const book = value as Partial<BookDetails>;
  return (
    typeof book.id === 'string' &&
    typeof book.title === 'string' &&
    Array.isArray(book.subjects)
  );
}

function parseList(raw: string | null) {
  if (!raw) {
    return {books: [] as BookSummary[], cachedAt: null as string | null};
  }
  try {
    const value = JSON.parse(raw) as {books?: unknown; cachedAt?: unknown};
    return {
      books: Array.isArray(value.books) ? value.books.filter(isSummary) : [],
      cachedAt: typeof value.cachedAt === 'string' ? value.cachedAt : null,
    };
  } catch {
    return {books: [], cachedAt: null};
  }
}

function parseDetails(raw: string | null) {
  if (!raw) {
    return {} as Record<string, CachedBookDetails>;
  }
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    const entries = Object.entries(value).filter(
      (entry): entry is [string, CachedBookDetails] => {
        const candidate = entry[1] as Partial<CachedBookDetails> | null;
        return Boolean(
          candidate &&
            typeof candidate.cachedAt === 'string' &&
            isDetails(candidate.book),
        );
      },
    );
    return Object.fromEntries(entries);
  } catch {
    return {};
  }
}

export async function loadBooksCache(): Promise<BooksCacheState> {
  const values = await AsyncStorage.getMany([
    BOOK_LIST_KEY,
    BOOK_DETAILS_KEY,
  ]);
  const listRaw = values[BOOK_LIST_KEY];
  const detailsRaw = values[BOOK_DETAILS_KEY];
  const list = parseList(listRaw);
  return {
    list: list.books,
    listCachedAt: list.cachedAt,
    details: parseDetails(detailsRaw),
  };
}

export async function saveBookList(books: BookSummary[], cachedAt: string | null) {
  await AsyncStorage.setItem(
    BOOK_LIST_KEY,
    JSON.stringify({version: 1, books, cachedAt}),
  );
}

export async function saveBookDetails(details: Record<string, CachedBookDetails>) {
  await AsyncStorage.setItem(BOOK_DETAILS_KEY, JSON.stringify(details));
}
