export type BookId = string;

export interface BookSummary {
  id: BookId;
  title: string;
  authors: string[];
  coverUrl: string | null;
  firstPublishYear: number | null;
  editionCount: number | null;
}

export interface BookDetails {
  id: BookId;
  title: string;
  description: string | null;
  coverUrl: string | null;
  subjects: string[];
  firstPublishDate: string | null;
}

export interface FavouriteBook extends BookSummary {
  favouritedAt: string;
}

export interface CachedBookDetails {
  book: BookDetails;
  cachedAt: string;
}
