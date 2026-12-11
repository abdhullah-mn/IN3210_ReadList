import {
  normalizeBookDetails,
  normalizeSearchResponse,
  normalizeWorkId,
} from '../src/features/books/bookNormalizers';

describe('Open Library normalizers', () => {
  test('normalizes both work key shapes and rejects invalid IDs', () => {
    expect(normalizeWorkId('/works/OL45804W')).toBe('OL45804W');
    expect(normalizeWorkId('ol123w')).toBe('OL123W');
    expect(normalizeWorkId('/books/OL1M')).toBeNull();
  });

  test('filters invalid and duplicate search documents', () => {
    const books = normalizeSearchResponse({
      docs: [
        {
          key: '/works/OL45804W',
          title: 'Fantastic Mr Fox',
          author_name: ['Roald Dahl'],
          cover_i: 123,
          first_publish_year: 1970,
          edition_count: 42,
        },
        {key: 'OL45804W', title: 'Duplicate'},
        {key: '/books/OL1M', title: 'Edition, not work'},
      ],
    });

    expect(books).toHaveLength(1);
    expect(books[0]).toMatchObject({
      id: 'OL45804W',
      title: 'Fantastic Mr Fox',
      authors: ['Roald Dahl'],
    });
  });

  test('supports object descriptions and missing optional fields', () => {
    expect(
      normalizeBookDetails(
        {
          key: '/works/OL45804W',
          title: 'Fantastic Mr Fox',
          description: {value: 'A clever fox story.'},
          subjects: ['Foxes'],
        },
        'OL45804W',
      ),
    ).toMatchObject({
      id: 'OL45804W',
      description: 'A clever fox story.',
      coverUrl: null,
      subjects: ['Foxes'],
    });
  });
});
