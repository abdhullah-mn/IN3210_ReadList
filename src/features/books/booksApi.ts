import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import {normalizeBookDetails, normalizeSearchResponse} from './bookNormalizers';
import type {BookDetails, BookId, BookSummary} from './types';

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({baseUrl: 'https://openlibrary.org', timeout: 12_000}),
  tagTypes: ['Books'],
  endpoints: builder => ({
    getBooks: builder.query<BookSummary[], void>({
      query: () => ({
        url: '/search.json',
        params: {
          q: 'subject:fiction',
          fields: 'key,title,author_name,cover_i,first_publish_year,edition_count',
          limit: 20,
        },
      }),
      transformResponse: normalizeSearchResponse,
      providesTags: result => [
        {type: 'Books', id: 'LIST'},
        ...(result ?? []).map(book => ({type: 'Books' as const, id: book.id})),
      ],
    }),
    getBookDetails: builder.query<BookDetails, BookId>({
      query: bookId => `/works/${encodeURIComponent(bookId)}.json`,
      transformResponse: (response: unknown, _meta, bookId) =>
        normalizeBookDetails(response, bookId),
      providesTags: (_result, _error, bookId) => [{type: 'Books', id: bookId}],
    }),
  }),
});

export const {useGetBooksQuery, useGetBookDetailsQuery} = booksApi;
