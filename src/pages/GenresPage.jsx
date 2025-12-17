// src/pages/GenresPage.jsx
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { genresAPI, titlesAPI } from '../services/api';
import useApi from '../hooks/useApi';

const GenresPage = () => {
  const navigate = useNavigate();
  const { callApi } = useApi();
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genreCounts, setGenreCounts] = useState({});

  useEffect(() => {
    fetchGenres();
  }, []);

  const fetchGenres = async () => {
    try {
      const genresResult = await callApi(() => genresAPI.getGenres());
      if (genresResult.success && genresResult.data) {
        setGenres(genresResult.data);
        
        // Get movie counts for each genre
        const counts = {};
        for (const genre of genresResult.data.slice(0, 20)) {
          const genreName = typeof genre === 'string' ? genre : genre.genreName;
          const moviesResult = await callApi(() => 
            titlesAPI.getOmdbMovies({ genre: genreName, pageSize: 1 })
          );
          if (moviesResult.success && moviesResult.data) {
            counts[genreName] = moviesResult.data.numberOfItems || 0;
          }
        }
        setGenreCounts(counts);
      }
    } catch (error) {
      console.error('Error fetching genres:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenreClick = (genre) => {
    navigate(`/titles/omdb-movies?genre=${encodeURIComponent(genre)}`);
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <h1 className="mb-4">Browse by Genre</h1>
      <p className="lead mb-4">Select a genre to explore movies and TV shows</p>
      
      <Row className="g-3">
        {genres.map((genre, index) => {
          const genreName = typeof genre === 'string' ? genre : genre.genreName;
          return (
            <Col key={index} xs={6} md={4} lg={3}>
              <Card 
                className="h-100 text-center"
                style={{ cursor: 'pointer' }}
                onClick={() => handleGenreClick(genreName)}
              >
                <Card.Body>
                  <Card.Title>{genreName}</Card.Title>
                  <Badge bg="primary" pill>
                    {genreCounts[genreName] || 0}+ titles
                  </Badge>
                </Card.Body>
                <Card.Footer>
                  <Button 
                    variant="outline-primary" 
                    size="sm"
                    onClick={() => handleGenreClick(genreName)}
                  >
                    Browse
                  </Button>
                </Card.Footer>
              </Card>
            </Col>
          );
        })}
      </Row>
    </Container>
  );
};

export default GenresPage;