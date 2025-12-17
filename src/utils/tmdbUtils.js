// src/utils/tmdbUtils.js - UPDATED
export const tmdbUtils = {
  // TMDB API Key
  API_KEY: 'a328b0c6530d99bf9decda6c125a9645',
  BASE_URL: 'https://api.themoviedb.org/3',
  IMAGE_BASE_URL: 'https://image.tmdb.org/t/p',
  
  // Search for a person by IMDb ID and get their TMDB ID
  getPersonTmdbId: async (imdbId) => {
    try {
      const response = await fetch(
        `${this.BASE_URL}/find/${imdbId}?external_source=imdb_id&api_key=${this.API_KEY}`
      );
      const data = await response.json();
      
      if (data.person_results && data.person_results.length > 0) {
        return data.person_results[0].id;
      }
    } catch (error) {
      console.error('Error fetching TMDB person ID:', error);
    }
    return null;
  },
  
  // Get person images
  getPersonImages: async (tmdbPersonId) => {
    try {
      const response = await fetch(
        `${this.BASE_URL}/person/${tmdbPersonId}/images?api_key=${this.API_KEY}`
      );
      const data = await response.json();
      
      if (data.profiles) {
        return data.profiles;
      }
    } catch (error) {
      console.error('Error fetching TMDB person images:', error);
    }
    return [];
  },
  
  // Get person details
  getPersonDetails: async (tmdbPersonId) => {
    try {
      const response = await fetch(
        `${this.BASE_URL}/person/${tmdbPersonId}?api_key=${this.API_KEY}`
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching TMDB person details:', error);
    }
    return null;
  },
  
  // Get image URL with different sizes
  getImageUrl: (path, size = 'w500') => {
    if (!path) return null;
    return `${this.IMAGE_BASE_URL}/${size}${path}`;
  },
  
  // Search for titles in TMDB
  searchTitles: async (query, page = 1) => {
    try {
      const response = await fetch(
        `${this.BASE_URL}/search/multi?api_key=${this.API_KEY}&query=${encodeURIComponent(query)}&page=${page}`
      );
      const data = await response.json();
      return data.results || [];
    } catch (error) {
      console.error('Error searching TMDB:', error);
      return [];
    }
  },
  
  // Get movie details by IMDb ID
  getMovieByImdbId: async (imdbId) => {
    try {
      const response = await fetch(
        `${this.BASE_URL}/find/${imdbId}?external_source=imdb_id&api_key=${this.API_KEY}`
      );
      const data = await response.json();
      
      if (data.movie_results && data.movie_results.length > 0) {
        return data.movie_results[0];
      }
    } catch (error) {
      console.error('Error fetching TMDB movie by IMDb ID:', error);
    }
    return null;
  },
  
  // Get TV show details by IMDb ID
  getTvShowByImdbId: async (imdbId) => {
    try {
      const response = await fetch(
        `${this.BASE_URL}/find/${imdbId}?external_source=imdb_id&api_key=${this.API_KEY}`
      );
      const data = await response.json();
      
      if (data.tv_results && data.tv_results.length > 0) {
        return data.tv_results[0];
      }
    } catch (error) {
      console.error('Error fetching TMDB TV show by IMDb ID:', error);
    }
    return null;
  }
};