import { useCallback, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import {
  createMovie,
  deleteMovie,
  extractErrorMessage,
  updateMovie,
} from './api/moviesApi';
import ConfirmDialog from './components/ConfirmDialog';
import ErrorBanner from './components/ErrorBanner';
import Layout from './components/Layout';
import MovieFormModal from './components/MovieFormModal';
import AllMoviesPage from './pages/AllMoviesPage';
import DashboardPage from './pages/DashboardPage';
import FavoritesPage from './pages/FavoritesPage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import StatisticsPage from './pages/StatisticsPage';
import WatchedPage from './pages/WatchedPage';
import WatchlistPage from './pages/WatchlistPage';

export default function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [afterDeleteCallback, setAfterDeleteCallback] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState('');

  const bumpRefresh = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  const handleOpenAddMovie = useCallback(() => {
    setEditingMovie(null);
    setFormModalOpen(true);
  }, []);

  const handleEditMovie = useCallback((movie) => {
    setEditingMovie(movie);
    setFormModalOpen(true);
  }, []);

  const handleFormSubmit = async (payload) => {
    try {
      setActionError('');
      if (editingMovie) {
        await updateMovie(editingMovie.id, payload);
      } else {
        await createMovie(payload);
      }
      bumpRefresh();
    } catch (err) {
      throw new Error(extractErrorMessage(err, 'Failed to save movie.'));
    }
  };

  const handleRequestDelete = useCallback((movie, onDeleted) => {
    setDeleteTarget(movie);
    setAfterDeleteCallback(() => onDeleted || null);
  }, []);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      setActionError('');
      await deleteMovie(deleteTarget.id);
      setDeleteTarget(null);
      bumpRefresh();
      if (afterDeleteCallback) {
        afterDeleteCallback();
        setAfterDeleteCallback(null);
      }
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Failed to delete movie.'));
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleFavorite = useCallback(
    async (movie) => {
      try {
        setActionError('');
        await updateMovie(movie.id, { isFavorite: !movie.isFavorite });
        bumpRefresh();
      } catch (err) {
        setActionError(extractErrorMessage(err, 'Failed to update favorite status.'));
      }
    },
    [bumpRefresh]
  );

  const handleQuickStatusChange = useCallback(
    async (movie, nextStatus) => {
      try {
        setActionError('');
        await updateMovie(movie.id, { status: nextStatus });
        bumpRefresh();
      } catch (err) {
        setActionError(extractErrorMessage(err, 'Failed to update watch status.'));
      }
    },
    [bumpRefresh]
  );

  const sharedPageProps = {
    refreshTrigger,
    onOpenAddMovie: handleOpenAddMovie,
    onEditMovie: handleEditMovie,
    onDeleteMovie: handleRequestDelete,
    onToggleFavorite: handleToggleFavorite,
    onQuickStatusChange: handleQuickStatusChange,
  };

  return (
    <Layout onOpenAddMovie={handleOpenAddMovie}>
      {actionError && (
        <div className="mb-6">
          <ErrorBanner message={actionError} onRetry={() => setActionError('')} />
        </div>
      )}

      <Routes>
        <Route path="/" element={<DashboardPage {...sharedPageProps} />} />
        <Route path="/movies" element={<AllMoviesPage {...sharedPageProps} />} />
        <Route path="/watchlist" element={<WatchlistPage {...sharedPageProps} />} />
        <Route path="/watched" element={<WatchedPage {...sharedPageProps} />} />
        <Route path="/favorites" element={<FavoritesPage {...sharedPageProps} />} />
        <Route
          path="/movies/:id"
          element={
            <MovieDetailsPage
              refreshTrigger={refreshTrigger}
              onEditMovie={handleEditMovie}
              onDeleteMovie={handleRequestDelete}
              onMovieUpdated={bumpRefresh}
            />
          }
        />
        <Route
          path="/statistics"
          element={
            <StatisticsPage
              refreshTrigger={refreshTrigger}
              onOpenAddMovie={handleOpenAddMovie}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <MovieFormModal
        isOpen={formModalOpen}
        initialMovie={editingMovie}
        onClose={() => setFormModalOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete movie"
        message={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.title}" from your Flames collection?`
            : ''
        }
        isSubmitting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteTarget(null);
          setAfterDeleteCallback(null);
        }}
      />
    </Layout>
  );
}
