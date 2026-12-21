import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import * as moviesApi from '../api/moviesApi.js';

vi.mock('../api/moviesApi.js', async () => {
  const actual = await vi.importActual('../api/moviesApi.js');
  return {
    ...actual,
    fetchMovies: vi.fn(),
    fetchMovieById: vi.fn(),
    createMovie: vi.fn(),
    updateMovie: vi.fn(),
    deleteMovie: vi.fn(),
    fetchStatistics: vi.fn(),
  };
});

const SAMPLE_MOVIES = [
  {
    id: 'm1',
    title: 'Space Journey',
    releaseYear: 2024,
    genre: 'Sci-Fi',
    duration: 148,
    director: 'Elena Vance',
    posterUrl: '',
    description: 'Deep-space mission.',
    status: 'WATCHED',
    rating: 9,
    review: 'Visually extraordinary.',
    isFavorite: true,
    addedDate: '2026-10-12T18:30:00.000Z',
    watchedDate: '2026-10-15',
  },
  {
    id: 'm2',
    title: 'Signal Zero',
    releaseYear: 2026,
    genre: 'Mystery',
    duration: 112,
    director: 'Nadia Okafor',
    posterUrl: '',
    description: 'Arctic station mystery.',
    status: 'PLANNED',
    rating: null,
    review: '',
    isFavorite: false,
    addedDate: '2026-12-10T09:45:00.000Z',
    watchedDate: null,
  },
];

const SAMPLE_STATS = {
  totalMovies: 2,
  plannedCount: 1,
  watchingCount: 0,
  watchedCount: 1,
  watchlistCount: 1,
  favoritesCount: 1,
  ratedCount: 1,
  averageRating: 9,
  totalWatchTimeMinutes: 148,
  genreDistribution: [
    { genre: 'Sci-Fi', count: 1, watchedCount: 1 },
    { genre: 'Mystery', count: 1, watchedCount: 0 },
  ],
  statusBreakdown: [
    { status: 'PLANNED', count: 1 },
    { status: 'WATCHING', count: 0 },
    { status: 'WATCHED', count: 1 },
  ],
  ratingDistribution: Array.from({ length: 10 }, (_, idx) => ({
    rating: idx + 1,
    label: String(idx + 1),
    count: idx + 1 === 9 ? 1 : 0,
  })),
  viewingActivity: [{ month: '2026-10', count: 1, watchTimeMinutes: 148 }],
};

describe('Flames Web App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    moviesApi.fetchMovies.mockResolvedValue(SAMPLE_MOVIES);
    moviesApi.fetchStatistics.mockResolvedValue(SAMPLE_STATS);
    moviesApi.fetchMovieById.mockResolvedValue(SAMPLE_MOVIES[0]);
    moviesApi.createMovie.mockImplementation(async (payload) => ({
      id: 'm3',
      addedDate: '2026-12-17T00:00:00.000Z',
      ...payload,
    }));
    moviesApi.updateMovie.mockImplementation(async (id, patch) => ({
      ...SAMPLE_MOVIES[0],
      ...patch,
      id,
    }));
    moviesApi.deleteMovie.mockResolvedValue({ message: 'Movie deleted successfully', id: 'm1' });
  });

  it('renders Flames dashboard with collection summary and recently added movies', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getAllByText('Flames').length).toBeGreaterThan(0);
    expect(await screen.findByText('Your movie collection')).toBeInTheDocument();
    expect(await screen.findByText('Space Journey')).toBeInTheDocument();
    expect(screen.getByText('Signal Zero')).toBeInTheDocument();
    expect(screen.getAllByText('9/10').length).toBeGreaterThan(0);
  });

  it('opens Add movie modal and creates a new movie record', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    await screen.findByText('Your movie collection');

    await user.click(screen.getByRole('button', { name: /add movie/i }));
    const dialog = await screen.findByRole('dialog');

    await user.type(within(dialog).getByLabelText(/title/i), 'Wild Horizon');
    await user.type(within(dialog).getByLabelText(/genre/i), 'Adventure');
    await user.click(within(dialog).getByRole('button', { name: /^add movie$/i }));

    await waitFor(() => {
      expect(moviesApi.createMovie).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Wild Horizon',
          genre: 'Adventure',
          status: 'PLANNED',
        })
      );
    });
  });

  it('displays movie details and saves personal rating and review', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/movies/m1']}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: 'Space Journey' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Rate 10 out of 10' }));
    const reviewBox = screen.getByLabelText(/personal review/i);
    await user.clear(reviewBox);
    await user.type(reviewBox, 'An all-time sci-fi classic.');
    await user.click(screen.getByRole('button', { name: /save rating & review/i }));

    await waitFor(() => {
      expect(moviesApi.updateMovie).toHaveBeenCalledWith(
        'm1',
        expect.objectContaining({
          rating: 10,
          review: 'An all-time sci-fi classic.',
        })
      );
    });
  });

  it('renders statistics page with watch time and chart headings', async () => {
    render(
      <MemoryRouter initialEntries={['/statistics']}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: 'Statistics' })).toBeInTheDocument();
    expect(await screen.findByText('2h 28m')).toBeInTheDocument();
    expect(screen.getByText('Genre distribution')).toBeInTheDocument();
    expect(screen.getByText('Viewing activity')).toBeInTheDocument();
    expect(screen.getByText('Rating distribution')).toBeInTheDocument();
  });

  it('shows clear error banner when API request fails', async () => {
    moviesApi.fetchMovies.mockRejectedValue(new Error('Network Error'));

    render(
      <MemoryRouter initialEntries={['/movies']}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});
