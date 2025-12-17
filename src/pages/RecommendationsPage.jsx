// src/pages/RecommendationsPage.jsx - IMPROVED VERSION
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Star, Clock, Film } from 'react-bootstrap-icons';
import { titlesAPI, searchHistoryAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';

const RecommendationsPage = () => {
  const { user, isAuthenticated } = useAuth();
  const { callApi, loading } = useApi();
  const [recommendations, setRecommendations] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchUserSearchHistory();
    }
  }, [user, isAuthenticated]);
  
  const fetchUserSearchHistory = async () => {
    try {
      // Get user's search history
      const historyResult = await callApi(() => 
        searchHistoryAPI.getUserSearchHistory(user.userId)
      );
      
      if (historyResult.success && historyResult.data) {
        setSearchHistory(historyResult.data);
        
        // Extract search terms from history
        const searchTerms = historyResult.data
          .slice(0, 5) // Get last 5 searches
          .map(h => h.searchQuery)
          .filter(term => term && term.trim().length > 0);
        
        // Fetch recommendations based on search history
        if (searchTerms.length > 0) {
          await fetchRecommendations(searchTerms);
        } else {
          // If no search history, fetch popular movies
          await fetchPopularMovies();
        }
      } else {
        // Fallback to popular movies
        await fetchPopularMovies();
      }
    } catch (error) {
      console.error('Error fetching search history:', error);
      // Fallback to popular movies
      await fetchPopularMovies();
    }
  };
  
  const fetchRecommendations = async (searchTerms) => {
    try {
      // Use the first search term to find similar content
      const searchTerm = searchTerms[0];
      const result = await callApi(() => 
        titlesAPI.searchTitles(searchTerm, 0, 6)
      );
      
      if (result.success && result.data?.items) {
        setRecommendations(result.data.items);
      } else {
        // Fallback to popular movies
        await fetchPopularMovies();
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      await fetchPopularMovies();
    }
  };
  
  const fetchPopularMovies = async () => {
    try {
      const result = await callApi(() => 
        titlesAPI.getOmdbMovies({ page: 0, pageSize: 6 })
      );
      if (result.success && result.data?.items) {
        setRecommendations(result.data.items);
      }
    } catch (error) {
      console.error('Error fetching popular movies:', error);
    }
  };
  
  if (!isAuthenticated) {
    return (
      <Container className="text-center py-5">
        <Alert variant="warning">
          <Alert.Heading>Authentication Required</Alert.Heading>
          <p>Please login to get personalized recommendations.</p>
          <Link to="/login" className="btn btn-primary">
            Go to Login
          </Link>
        </Alert>
      </Container>
    );
  }
  
  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">
          <Star className="me-2 text-warning" />
          Recommendations For You
        </h1>
        
        {searchHistory.length > 0 && (
          <div className="text-muted small">
            Based on your {searchHistory.length} recent searches
          </div>
        )}
      </div>
      
      {searchHistory.length === 0 && (
        <Alert variant="info" className="mb-4">
          <Alert.Heading>Start Searching!</Alert.Heading>
          <p>
            Try searching for your favorite movies or actors to get started.
          </p>
          <Link to="/search" className="btn btn-outline-info">
            Start Searching
          </Link>
        </Alert>
      )}
      
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading recommendations...</p>
        </div>
      ) : recommendations.length > 0 ? (
        <>
          <Row xs={1} md={2} lg={3} className="g-4 mb-5">
            {recommendations.map((movie) => {
              // Handle both title and omdb movie structures
              const title = movie.title || movie.primaryTitle || 'Untitled';
              const year = movie.year || movie.startYear || 'N/A';
              const type = movie.type || movie.titleType || 'Unknown';
              const tconst = movie.tconst || movie.TConst || '';
              
              return (
                <Col key={tconst || movie.id}>
                  <Card className="h-100 shadow-sm">
                    {movie.poster && movie.poster !== 'N/A' ? (
                      <Card.Img 
                        variant="top" 
                        src={movie.poster} 
                        alt={title}
                        style={{ height: '200px', objectFit: 'cover' }}
                      />
                    ) : (
                      <div className="text-center p-4 bg-light" style={{ height: '200px' }}>
                        <Film size={48} className="text-muted" />
                        <p className="mt-2 mb-0">No Poster Available</p>
                      </div>
                    )}
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="h6 mb-2">
                        {title}
                      </Card.Title>
                      <Card.Subtitle className="mb-3 text-muted small">
                        <div className="d-flex align-items-center">
                          <Film size={12} className="me-1" />
                          <span className="me-3">{type}</span>
                          <Clock size={12} className="me-1" />
                          <span>{year}</span>
                        </div>
                      </Card.Subtitle>
                      
                      {movie.plot && (
                        <Card.Text 
                          className="small text-muted flex-grow-1" 
                          style={{
                            maxHeight: '4.5em',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical'
                          }}
                        >
                          {movie.plot}
                        </Card.Text>
                      )}
                      
                      <Button 
                        as={Link} 
                        to={`/titles/${tconst}`}
                        variant="outline-primary"
                        size="sm"
                        className="w-100 mt-3"
                      >
                        View Details
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
          </Row>

        </>
      ) : (
        <Alert variant="info">
          <Alert.Heading>No recommendations yet</Alert.Heading>
          <p>
            Start browsing and searching for movies to get personalized recommendations.
          </p>
          <div className="d-flex gap-2">
            <Link to="/titles" className="btn btn-outline-info">
              Browse Titles
            </Link>
            <Link to="/search" className="btn btn-info">
              Start Searching
            </Link>
          </div>
        </Alert>
      )}
    </Container>
  );
};

export default RecommendationsPage;