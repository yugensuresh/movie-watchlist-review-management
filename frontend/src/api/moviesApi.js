import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.response?.data?.error) {
    const details = err.response.data.details;
    if (Array.isArray(details) && details.length > 1) {
      return `${err.response.data.error} (${details.slice(1).join('; ')})`;
    }
    return err.response.data.error;
  }
  if (err?.message === 'Network Error') {
    return 'Cannot reach the Flames backend server. Please verify the server is running.';
  }
  return err?.message || fallback;
}

export async function fetchMovies(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'ALL')
  );
  const response = await apiClient.get('/movies', { params: cleanParams });
  return response.data;
}

export async function fetchMovieById(id) {
  const response = await apiClient.get(`/movies/${encodeURIComponent(id)}`);
  return response.data;
}

export async function createMovie(payload) {
  const response = await apiClient.post('/movies', payload);
  return response.data;
}

export async function updateMovie(id, payload) {
  const response = await apiClient.put(`/movies/${encodeURIComponent(id)}`, payload);
  return response.data;
}

export async function deleteMovie(id) {
  const response = await apiClient.delete(`/movies/${encodeURIComponent(id)}`);
  return response.data;
}

export async function fetchStatistics() {
  const response = await apiClient.get('/statistics');
  return response.data;
}
