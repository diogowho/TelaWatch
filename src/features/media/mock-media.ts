export type MediaKind = 'movie' | 'show';

export type MediaItem = {
  id: string;
  title: string;
  year: number;
  kind: MediaKind;
  genre: string;
  rating: number;
  watched: boolean;
  posterColor: string;
};

export const MOCK_MEDIA: MediaItem[] = [
  { id: '1', title: 'Interstellar', year: 2014, kind: 'movie', genre: 'Sci-Fi', rating: 8.7, watched: true, posterColor: '#1B2A4A' },
  { id: '2', title: 'Severance', year: 2022, kind: 'show', genre: 'Thriller', rating: 8.9, watched: true, posterColor: '#3A3F4B' },
  { id: '3', title: 'Dune: Part Two', year: 2024, kind: 'movie', genre: 'Sci-Fi', rating: 8.5, watched: false, posterColor: '#8A6D3B' },
  { id: '4', title: 'The Bear', year: 2022, kind: 'show', genre: 'Drama', rating: 8.6, watched: false, posterColor: '#7A2E2E' },
  { id: '5', title: 'Everything Everywhere All at Once', year: 2022, kind: 'movie', genre: 'Comedy', rating: 7.8, watched: true, posterColor: '#5B3A8A' },
  { id: '6', title: 'The Last of Us', year: 2023, kind: 'show', genre: 'Drama', rating: 8.8, watched: false, posterColor: '#2E5B3A' },
  { id: '7', title: 'Oppenheimer', year: 2023, kind: 'movie', genre: 'Drama', rating: 8.3, watched: false, posterColor: '#B0562A' },
  { id: '8', title: 'Slow Horses', year: 2022, kind: 'show', genre: 'Spy', rating: 8.4, watched: true, posterColor: '#33415C' },
];
