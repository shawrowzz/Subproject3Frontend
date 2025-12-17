// src/pages/OmdbMoviesPage.jsx
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Spinner, Pagination } from 'react-bootstrap';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { titlesAPI } from '../services/api';
import useApi from '../hooks/useApi';

const OmdbMoviesPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { callApi } = useApi();
  
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(20);
  const [totalItems, setTotalItems] = useState(0);
  
  // Get filter parameters from URL
  const type = searchParams.get('type');
  const genre = searchParams.get('genre');
  const year = searchParams.get('year');

  useEffect(() => {
    fetchMovies();
  }, [currentPage, type, genre, year]);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        pageSize,
        ...(type && { type }),
        ...(genre && { genre }),
        ...(year && { year })
      };

      const result = await callApi(() => titlesAPI.getOmdbMovies(params));
      if (result.success && result.data) {
        setMovies(result.data.items || []);
        setTotalItems(result.data.numberOfItems || 0);
      }
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const clearFilters = () => {
    navigate('/titles/omdb-movies');
  };

  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading movies...</p>
      </Container>
    );
  }

  const totalPages = Math.ceil(totalItems / pageSize);

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="mb-0">
            {type ? `${type.charAt(0).toUpperCase() + type.slice(1)}s` : 
             genre ? `${genre} Movies` :
             year ? `Movies from ${year}` :
             'All Movies'}
          </h1>
          <p className="text-muted mb-0">
            {totalItems} movies found
            {(type || genre || year) && (
              <Button 
                variant="link" 
                size="sm" 
                onClick={clearFilters}
                className="ms-2"
              >
                Clear filters
              </Button>
            )}
          </p>
        </div>
        <div className="d-flex gap-2">
          <Form.Select 
            size="sm" 
            value={type || ''}
            onChange={(e) => navigate(`/titles/omdb-movies?type=${e.target.value}`)}
            style={{ width: '150px' }}
          >
            <option value="">All Types</option>
            <option value="movie">Movies</option>
            <option value="series">TV Series</option>
            <option value="episode">Episodes</option>
          </Form.Select>
        </div>
      </div>

      {movies.length === 0 ? (
        <div className="text-center py-5">
          <h4>No movies found</h4>
          <p>Try changing your filters or search criteria.</p>
          <Button variant="primary" onClick={clearFilters}>
            View All Movies
          </Button>
        </div>
      ) : (
        <>
          <Row xs={2} md={4} lg={5} className="g-4 mb-4">
            {movies.map((movie) => (
              <Col key={movie.tconst}>
                <Card className="h-100">
                  {movie.poster && movie.poster !== 'N/A' ? (
                    <Card.Img 
                      variant="top" 
                      src={movie.poster} 
                      alt={movie.title}
                      style={{ height: '250px', objectFit: 'cover' }}
                    />
                  ) : (
                    <div className="text-center p-4 bg-light" style={{ height: '250px' }}>
                      <div className="display-4 text-muted mb-2">🎬</div>
                      <p className="mb-0">No Poster</p>
                    </div>
                  )}
                  <Card.Body>
                    <Card.Title className="h6 text-truncate">
                      {movie.title || 'Untitled'}
                    </Card.Title>
                    <Card.Subtitle className="mb-2 text-muted small">
                      {movie.type || 'Unknown'} • {movie.year || 'N/A'}
                    </Card.Subtitle>
                    {movie.genre && (
                      <Card.Text className="small">
                        {movie.genre.split(',').slice(0, 2).join(', ')}
                      </Card.Text>
                    )}
                    <Button 
                      as={Link} 
                      to={`/titles/${movie.tconst}`}
                      variant="outline-primary"
                      size="sm"
                      className="w-100"
                    >
                      View Details
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center">
              <Pagination>
                <Pagination.First 
                  onClick={() => handlePageChange(0)}
                  disabled={currentPage === 0}
                />
                <Pagination.Prev 
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 0}
                />
                
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i;
                  } else if (currentPage <= 2) {
                    pageNum = i;
                  } else if (currentPage >= totalPages - 3) {
                    pageNum = totalPages - 5 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <Pagination.Item
                      key={pageNum}
                      active={pageNum === currentPage}
                      onClick={() => handlePageChange(pageNum)}
                    >
                      {pageNum + 1}
                    </Pagination.Item>
                  );
                })}
                
                <Pagination.Next 
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages - 1}
                />
                <Pagination.Last 
                  onClick={() => handlePageChange(totalPages - 1)}
                  disabled={currentPage === totalPages - 1}
                />
              </Pagination>
            </div>
          )}
        </>
      )}
    </Container>
  );
};

export default OmdbMoviesPage;