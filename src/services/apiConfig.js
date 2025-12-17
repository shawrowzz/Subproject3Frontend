export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:7000/api';
export const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY || 'a328b0c6530d99bf9decda6c125a9645';
export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

// Validate environment variables
if (!API_BASE_URL) {
  console.error('VITE_API_BASE_URL is not defined in environment variables');
}

if (!TMDB_API_KEY) {
  console.warn('VITE_TMDB_API_KEY is not defined. Person photos may not work properly.');
}