import type {BookDetails, BookId, BookSummary} from './types';

const WORK_ID_PATTERN = /^OL\d+W$/i;

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function stringArray(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

function optionalNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function normalizeWorkId(value: unknown): BookId | null {
  if (typeof value !== 'string') {
    return null;
  }
  const id = value.replace(/^\/works\//i, '').trim();
  return WORK_ID_PATTERN.test(id) ? id.toUpperCase() : null;
}

export function coverUrl(coverId: unknown, size: 'M' | 'L' = 'M') {
  const id = optionalNumber(coverId);
  return id === null
    ? null
    : `https://covers.openlibrary.org/b/id/${id}-${size}.jpg?default=false`;
}

export function normalizeSearchResponse(response: unknown): BookSummary[] {
  const record = asRecord(response);
  if (!record || !Array.isArray(record.docs)) {
    return [];
  }

  const seen = new Set<BookId>();
  const books: BookSummary[] = [];

  for (const value of record.docs) {
    const doc = asRecord(value);
    const id = normalizeWorkId(doc?.key);
    if (!doc || !id || seen.has(id) || typeof doc.title !== 'string') {
      continue;
    }
    seen.add(id);
    books.push({
      id,
      title: doc.title.trim() || 'Untitled book',
      authors: stringArray(doc.author_name),
      coverUrl: coverUrl(doc.cover_i),
      firstPublishYear: optionalNumber(doc.first_publish_year),
      editionCount: optionalNumber(doc.edition_count),
    });
  }

  return books;
}

function descriptionFrom(value: unknown) {
  if (typeof value === 'string') {
    return value.trim() || null;
  }
  const record = asRecord(value);
  return record && typeof record.value === 'string'
    ? record.value.trim() || null
    : null;
}

export function normalizeBookDetails(response: unknown, requestedId: BookId): BookDetails {
  const work = asRecord(response) ?? {};
  const covers = Array.isArray(work.covers) ? work.covers : [];
  const validCover = covers.find(item => typeof item === 'number' && item > 0);

  return {
    id: normalizeWorkId(work.key) ?? requestedId,
    title:
      typeof work.title === 'string' && work.title.trim()
        ? work.title.trim()
        : 'Untitled book',
    description: descriptionFrom(work.description),
    coverUrl: coverUrl(validCover, 'L'),
    subjects: stringArray(work.subjects).slice(0, 12),
    firstPublishDate:
      typeof work.first_publish_date === 'string' ? work.first_publish_date : null,
  };
}
