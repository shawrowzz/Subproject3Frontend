// src/services/api.js - COMPLETE UPDATED VERSION
import axios from 'axios';
import { API_BASE_URL, TMDB_API_KEY, TMDB_BASE_URL } from './apiConfig';

// Create axios instance for our backend
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Create axios instance for TMDB (person images only)
const tmdbApi = axios.create({
  baseURL: TMDB_BASE_URL,
  params: {
    api_key: TMDB_API_KEY
  }
});

// Request interceptor for authorization (our backend)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling (our backend)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Users/Authentication API
export const usersAPI = {
  register: (userData) => 
    api.post('/users/register', userData),
  
  login: (credentials) => 
    api.post('/users/login', credentials),
  
  updateProfile: (userId, userData) =>
    api.put(`/users/${userId}`, userData),
  
  getUser: (userId) => 
    api.get(`/users/${userId}`),
};

// Titles API
export const titlesAPI = {
  getTitles: (page = 0, pageSize = 25) => 
    api.get(`/titles?page=${page}&pageSize=${pageSize}`),
  
  getTitle: (tconst) => 
    api.get(`/titles/${tconst}`),
  
  getTitleCast: (tconst) => 
    api.get(`/titles/${tconst}/cast`),
  
  getTitleGenres: (tconst) => 
    api.get(`/titles/${tconst}/genres`),
  
  getTitleRating: (tconst) => 
    api.get(`/titles/${tconst}/rating`),
  
  getTitleAkas: (tconst) => 
    api.get(`/titles/${tconst}/akas`),
  
  getTitleEpisodes: (tconst) => 
    api.get(`/titles/${tconst}/episodes`),
  
  getTitleOmdbData: (tconst) => 
    api.get(`/titles/${tconst}/omdb`),
  
  getSimilarMovies: (tconst, limit = 10) => 
    api.get(`/titles/${tconst}/similar?limit=${limit}`),
  
  getOmdbMovies: (params = {}) => {
    const { type, genre, year, page = 0, pageSize = 25 } = params;
    const queryParams = new URLSearchParams();
    
    if (type) queryParams.append('type', type);
    if (genre) queryParams.append('genre', genre);
    if (year) queryParams.append('year', year);
    queryParams.append('page', page);
    queryParams.append('pageSize', pageSize);
    
    return api.get(`/titles/omdb-movies?${queryParams.toString()}`);
  },
  
  searchTitles: (query, page = 0, pageSize = 25) => 
    api.get(`/search/simple?q=${encodeURIComponent(query)}&page=${page}&pageSize=${pageSize}`),
};

// Persons API
export const personsAPI = {
  getPersons: (page = 0, pageSize = 25) => 
    api.get(`/persons?page=${page}&pageSize=${pageSize}`),
  
  getPerson: (nconst) => 
    api.get(`/persons/${nconst}`),
  
  getPersonTitles: (nconst) => 
    api.get(`/persons/${nconst}/titles`),
  
  getPersonProfessions: (nconst) => 
    api.get(`/persons/${nconst}/professions`),
  
  searchPersons: (query, page = 0, pageSize = 25) => 
    api.get(`/search/persons?q=${encodeURIComponent(query)}&page=${page}&pageSize=${pageSize}`),
};

// Search API
export const searchAPI = {
  simpleSearch: (query, page = 0, pageSize = 25) => 
    api.get(`/search/simple?q=${encodeURIComponent(query)}&page=${page}&pageSize=${pageSize}`),
  
  structuredSearch: (params, page = 0, pageSize = 25) => 
    api.get(`/search/structured?title=${encodeURIComponent(params.title || '')}&plot=${encodeURIComponent(params.plot || '')}&characters=${encodeURIComponent(params.characters || '')}&personNames=${encodeURIComponent(params.personNames || '')}&page=${page}&pageSize=${pageSize}`),
  
  searchPersons: (query, page = 0, pageSize = 25) => 
    api.get(`/search/persons?q=${encodeURIComponent(query)}&page=${page}&pageSize=${pageSize}`),
};

// User Ratings API - UPDATED WITH UPDATE ENDPOINT
export const userRatingsAPI = {
  getUserRatings: (userId) => 
    api.get(`/users/${userId}/ratings`),
  
  createUserRating: (userId, ratingData) => 
    api.post(`/users/${userId}/ratings`, ratingData),
  
  updateUserRating: (userId, ratingId, ratingData) =>
    api.put(`/users/${userId}/ratings/${ratingId}`, ratingData),
  
  deleteUserRating: (userId, ratingId) => 
    api.delete(`/users/${userId}/ratings/${ratingId}`),
};

// User Bookmarks API - UPDATED WITH UPDATE ENDPOINT
export const userBookmarksAPI = {
  getUserBookmarks: (userId) => 
    api.get(`/users/${userId}/bookmarks`),
  
  createUserBookmark: (userId, bookmarkData) => 
    api.post(`/users/${userId}/bookmarks`, bookmarkData),
  
  updateUserBookmark: (userId, bookmarkId, bookmarkData) =>
    api.put(`/users/${userId}/bookmarks/${bookmarkId}`, bookmarkData),
  
  deleteUserBookmark: (userId, bookmarkId) => 
    api.delete(`/users/${userId}/bookmarks/${bookmarkId}`),
};

// User Notes API
export const userNotesAPI = {
  getUserNotes: (userId) => 
    api.get(`/users/${userId}/notes`),
  
  createUserNote: (userId, noteData) => 
    api.post(`/users/${userId}/notes`, noteData),
  
  updateUserNote: (userId, noteId, noteData) => 
    api.put(`/users/${userId}/notes/${noteId}`, noteData),
  
  deleteUserNote: (userId, noteId) => 
    api.delete(`/users/${userId}/notes/${noteId}`),
};

// Search History API - UPDATED WITH CLEAR HISTORY ENDPOINT
export const searchHistoryAPI = {
  getUserSearchHistory: (userId) => 
    api.get(`/users/${userId}/search-history`),
  
  clearUserSearchHistory: (userId) =>
    api.delete(`/users/${userId}/search-history`),
};

// Genres API
export const genresAPI = {
  getGenres: () => 
    api.get('/genres'),
};

// Professions API
export const professionsAPI = {
  getProfessions: () => 
    api.get('/professions'),
};

// TMDB API - ONLY FOR PERSON IMAGES
export const tmdbAPI = {
  // Search for person by IMDb ID to get TMDB person ID
  findPersonByImdbId: (imdbId) => 
    tmdbApi.get(`/find/${imdbId}`, { 
      params: { 
        external_source: 'imdb_id'
      }
    }),
  
  // Get person images (profiles)
  getPersonImages: (tmdbPersonId) => 
    tmdbApi.get(`/person/${tmdbPersonId}/images`),
  
  // Get person details (for biography, etc.)
  getPersonDetails: (tmdbPersonId) => 
    tmdbApi.get(`/person/${tmdbPersonId}`),
  
  // NOTE: REMOVED title search functions - we use OMDb for title data
};

// Image URL helper for TMDB (person images only)
export const getTmdbImageUrl = (path, size = 'w500') => {
  if (!path) return null;
  return `https://image.tmdb.org/t/p/${size}${path}`;
};

// Authentication helper functions
export const auth = {
  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!token && !!user;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },
  
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
  
  setAuthData: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },
  
  clearAuthData: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// Export the axios instances
export { api, tmdbApi };

export default api;