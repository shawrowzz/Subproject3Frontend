// src/App.jsx - CORRECTED COMPLETE VERSION
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/global.css';
import './App.css';

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';

// Import pages
import HomePage from "./pages/HomePage";
import TitlesPage from "./pages/TitlesPage";
import TitleDetailPage from "./pages/TitleDetailPage";
import PersonsPage from "./pages/PersonsPage";
import PersonDetailPage from "./pages/PersonDetailPage";
import SearchPage from "./pages/SearchPage";
import BookmarksPage from "./pages/BookmarksPage";
import NotesPage from "./pages/NotesPage";
import RatingsPage from "./pages/RatingsPage";
import UserProfilePage from "./pages/UserProfilePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";
import OmdbMoviesPage from "./pages/OmdbMoviesPage";
import RecommendationsPage from "./pages/RecommendationsPage";
import GenresPage from "./pages/GenresPage";
import YearsPage from "./pages/YearsPage";

import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/titles" element={<TitlesPage />} />
            <Route path="/titles/:tconst" element={<TitleDetailPage />} />
            <Route path="/titles/omdb-movies" element={<OmdbMoviesPage />} />
            <Route path="/persons" element={<PersonsPage />} />
            <Route path="/persons/:nconst" element={<PersonDetailPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/genres" element={<GenresPage />} />
            <Route path="/years" element={<YearsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/404" element={<NotFoundPage />} />
            
            {/* Protected Routes */}
            <Route path="/bookmarks" element={<BookmarksPage />} />
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/ratings" element={<RatingsPage />} />
            <Route path="/profile" element={<UserProfilePage />} />
            <Route path="/recommendations" element={<RecommendationsPage />} />
            
            {/* Fallback Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;