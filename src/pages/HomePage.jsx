// src/pages/HomePage.jsx - CLEANED VERSION (NO DEBUG BAR)
import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Form,
  Spinner,
  Alert
} from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Star, Film, Person, Filter } from 'react-bootstrap-icons';
import { titlesAPI, personsAPI, genresAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';

const HomePage = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const { callApi } = useApi();
  
  const [featuredMovies, setFeaturedMovies] = useState([]);
  const [popularPersons, setPopularPersons] = useState([]);
  const [genres, setGenres] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    fetchHomePageData();
  }, [user]);
  
  const fetchHomePageData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch OMDB movies
      const moviesResult = await callApi(() => 
        titlesAPI.getOmdbMovies({ page: 0, pageSize: 20 })
      );
      
      let movies = [];
      if (moviesResult.success) {
        // Handle different response structures
        if (moviesResult.data?.items && Array.isArray(moviesResult.data.items)) {
          movies = moviesResult.data.items;
        } else if (Array.isArray(moviesResult.data)) {
          movies = moviesResult.data;
        } else if (moviesResult.data) {
          // If it's a single object, convert to array
          movies = [moviesResult.data];
        }
        
        // Process movies with flexible property names
        const processedMovies = movies
          .filter(movie => movie && (movie.tconst || movie.TConst || movie.tConst))
          .map(movie => {
            // Extract tconst from any possible property name
            const tconst = movie.tconst || movie.TConst || movie.tConst || '';
            
            // Clean the tconst value
            const cleanTconst = tconst.toString().trim();
            
            return {
              id: cleanTconst || `movie-${Math.random()}`,
              tconst: cleanTconst,
              title: movie.title || movie.Title || movie.primaryTitle || 'Unknown Title',
              poster: movie.poster || movie.Poster || '',
              type: movie.type || movie.Type || movie.titleType || 'Unknown',
              year: movie.year || movie.Year || movie.startYear || 'N/A',
              genre: movie.genre || movie.Genre || '',
              plot: movie.plot || movie.Plot || ''
            };
          })
          .filter(movie => movie.tconst && movie.tconst !== '' && movie.tconst !== 'N/A');
        
        setFeaturedMovies(processedMovies);
        
        if (processedMovies.length === 0) {
          // Try fallback: get regular titles
          const titlesResult = await callApi(() => titlesAPI.getTitles(0, 20));
          if (titlesResult.success) {
            const titles = titlesResult.data?.items || titlesResult.data || [];
            const processedTitles = titles.map(title => ({
              id: title.tconst || title.TConst || `title-${Math.random()}`,
              tconst: title.tconst || title.TConst || '',
              title: title.primaryTitle || 'Unknown Title',
              poster: '',
              type: title.titleType || 'Unknown',
              year: title.startYear || 'N/A',
              genre: '',
              plot: ''
            }));
            setFeaturedMovies(processedTitles);
          }
        }
      }
      
      // Fetch popular persons
      const personsResult = await callApi(() => personsAPI.getPersons(0, 12));
      
      if (personsResult.success) {
        let persons = [];
        if (personsResult.data?.items && Array.isArray(personsResult.data.items)) {
          persons = personsResult.data.items;
        } else if (Array.isArray(personsResult.data)) {
          persons = personsResult.data;
        }
        
        const validPersons = persons.filter(p => 
          p && (p.nconst || p.NConst || p.nConst)
        );
        
        setPopularPersons(validPersons);
      }
      
      // Fetch genres
      const genresResult = await callApi(() => genresAPI.getGenres());
      if (genresResult.success) {
        setGenres(genresResult.data || []);
      }
      
      // Fetch recommendations if authenticated
      if (isAuthenticated && user && featuredMovies.length > 0) {
        setRecommendations(featuredMovies.slice(0, 3));
      }
      
    } catch (error) {
      console.error('Error in fetchHomePageData:', error);
      setError(error.message || 'Failed to load homepage data');
    } finally {
      setLoading(false);
    }
  };
  
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };
  
  const handleAdvancedSearch = () => {
    navigate('/search?tab=structured');
  };
  
  const handleMovieClick = (movie) => {
    if (movie.tconst) {
      navigate(`/titles/${movie.tconst}`);
    } else {
      console.error('Movie has no tconst:', movie);
    }
  };
  
  const handlePersonClick = (person) => {
    const nconst = person.nconst || person.nConst || person.NConst;
    if (nconst) {
      navigate(`/persons/${nconst}`);
    } else {
      console.error('Person has no nconst:', person);
    }
  };
  
  const getMoviePoster = (movie) => {
    if (!movie.poster || movie.poster === 'N/A' || movie.poster === '') {
      return null;
    }
    
    // Fix common poster URL issues
    let posterUrl = movie.poster;
    
    // If it's just a filename without domain, prepend OMDb image URL
    if (posterUrl.startsWith('MV5') || posterUrl.startsWith('m.media-amazon.com')) {
      // These are likely just filenames, need full URL
      posterUrl = `https://m.media-amazon.com/images/M/${posterUrl}`;
    }
    
    return posterUrl;
  };
  
  if (loading) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading featured content...</p>
      </Container>
    );
  }
  
  return (
    <Container>
      {error && (
        <Alert variant="danger" className="mt-3">
          <Alert.Heading>Error Loading Data</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={fetchHomePageData}>
            Retry Loading
          </Button>
        </Alert>
      )}
      
      {/* Hero Section */}
      <Row className="mb-5">
        <Col md={8} className="mx-auto text-center">
          <h1 className="display-4 fw-bold mb-4">🎬 Movie Database</h1>
          <p className="lead mb-4">
            Explore thousands of movies, TV shows, and actors
            {!isAuthenticated && ' Register to get personalized recommendations!'}
          </p>
          
          <Form onSubmit={handleSearch} className="mb-4">
            <div className="input-group input-group-lg">
              <Form.Control
                type="text"
                placeholder="Search for movies, TV shows, actors, or directors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-start"
              />
              <Button variant="primary" type="submit" className="rounded-end">
                <Search /> Search
              </Button>
            </div>
          </Form>
          
          <div className="d-flex flex-wrap justify-content-center gap-2">
            <Button 
              onClick={handleAdvancedSearch}
              variant="outline-primary"
            >
              <Filter className="me-2" />
              Advanced Search
            </Button>
            <Button 
              as={Link} 
              to="/titles/omdb-movies" 
              variant="outline-secondary"
            >
              <Film className="me-2" />
              Browse Movies 
            </Button>
            <Button 
              as={Link} 
              to="/persons" 
              variant="outline-success"
            >
              <Person className="me-2" />
              Browse Actors
            </Button>
          </div>
        </Col>
      </Row>
      
      {/* Featured Movies & Shows */}
      <Row className="mb-5">
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="mb-0">Featured Movies & Shows</h2>
            <Button as={Link} to="/titles/omdb-movies" variant="outline-primary" size="sm">
              View All
            </Button>
          </div>
          
          {featuredMovies.length > 0 ? (
            <Row xs={2} md={3} lg={6} className="g-4">
              {featuredMovies.slice(0, 6).map((movie) => (
                <Col key={movie.id}>
                  <Card className="h-100">
                    {getMoviePoster(movie) ? (
                      <Card.Img 
                        variant="top" 
                        src={getMoviePoster(movie)} 
                        alt={movie.title}
                        style={{ height: '200px', objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = 'none';
                          e.target.parentElement.innerHTML = `
                            <div class="text-center p-4 bg-light" style="height: 200px">
                              <Film size={48} class="text-muted" />
                              <p class="mt-2 mb-0">No Poster Available</p>
                            </div>
                          `;
                        }}
                      />
                    ) : (
                      <div className="text-center p-4 bg-light" style={{ height: '200px' }}>
                        <Film size={48} className="text-muted" />
                        <p className="mt-2 mb-0">No Poster Available</p>
                      </div>
                    )}
                    <Card.Body>
                      <Card.Title className="h6 text-truncate" title={movie.title}>
                        {movie.title}
                      </Card.Title>
                      <Card.Subtitle className="mb-2 text-muted small">
                        {movie.type} • {movie.year}
                      </Card.Subtitle>
                      {movie.genre && movie.genre !== 'N/A' && (
                        <Card.Text className="small text-truncate">
                          {movie.genre.split(',')[0]}
                        </Card.Text>
                      )}
                      <Button 
                        onClick={() => handleMovieClick(movie)}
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
          ) : (
            <Alert variant="warning" className="text-center">
              <Film size={32} className="mb-2" />
              <p>No movies found. The API might not be returning valid data.</p>
              <div className="d-flex justify-content-center gap-2">
                <Button onClick={fetchHomePageData} variant="primary">
                  Refresh Data
                </Button>
                <Button as={Link} to="/titles" variant="outline-primary">
                  Browse All Titles
                </Button>
              </div>
            </Alert>
          )}
        </Col>
      </Row>
      
      {/* Popular Movies */}
      <Row className="mb-5">
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="mb-0">🎬 Popular Movies</h2>
            <Button as={Link} to="/titles/omdb-movies" variant="outline-primary" size="sm">
              View All Movies
            </Button>
          </div>
          
          {featuredMovies.length > 0 ? (
            <Row xs={2} md={3} lg={5} className="g-4">
              {featuredMovies.slice(0, 10).map((movie) => (
                <Col key={movie.id}>
                  <Card className="h-100">
                    {getMoviePoster(movie) ? (
                      <Card.Img 
                        variant="top" 
                        src={getMoviePoster(movie)} 
                        alt={movie.title}
                        style={{ height: '200px', objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = 'none';
                          e.target.parentElement.innerHTML = `
                            <div class="text-center p-4 bg-light" style="height: 200px">
                              <div class="display-6 text-muted">🎬</div>
                              <p class="mt-2 mb-0 small">No Poster</p>
                            </div>
                          `;
                        }}
                      />
                    ) : (
                      <div className="text-center p-4 bg-light" style={{ height: '200px' }}>
                        <div className="display-6 text-muted">🎬</div>
                        <p className="mt-2 mb-0 small">No Poster</p>
                      </div>
                    )}
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="h6 text-truncate" title={movie.title}>
                        {movie.title}
                      </Card.Title>
                      <Card.Subtitle className="mb-2 text-muted small">
                        {movie.type} • {movie.year}
                      </Card.Subtitle>
                      <div className="mt-auto">
                        <Button 
                          onClick={() => handleMovieClick(movie)}
                          variant="outline-primary"
                          size="sm"
                          className="w-100"
                        >
                          View Details
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <Alert variant="secondary" className="text-center">
              <p>No popular movies to display</p>
            </Alert>
          )}
        </Col>
      </Row>
      
      {/* Popular Actors */}
      {popularPersons.length > 0 && (
        <Row className="mb-5">
          <Col>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="mb-0">Popular Actors</h2>
              <Button as={Link} to="/persons" variant="outline-success" size="sm">
                View All
              </Button>
            </div>
            <Row xs={2} md={3} lg={6} className="g-4">
              {popularPersons.slice(0, 6).map((person, index) => {
                const nconst = person.nconst || person.nConst || person.NConst || `person-${index}`;
                const name = person.primaryName || person.primaryname || 'Unknown';
                return (
                  <Col key={nconst}>
                    <Card className="h-100">
                      <Card.Body>
                        <Card.Title className="h6 text-truncate" title={name}>
                          {name}
                        </Card.Title>
                        <Card.Subtitle className="mb-2 text-muted small">
                          {person.birthYear || 'Unknown'} - {person.deathYear || 'Present'}
                        </Card.Subtitle>
                        <Button 
                          onClick={() => handlePersonClick(person)}
                          variant="outline-success"
                          size="sm"
                          className="w-100"
                        >
                          View Profile
                        </Button>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </Row>
          </Col>
        </Row>
      )}
      
      {/* Quick Stats */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <h3 className="text-primary">{featuredMovies.length > 0 ? featuredMovies.length * 100 : 0}+</h3>
              <Card.Text className="text-muted">Movies & TV Shows</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <h3 className="text-success">{popularPersons.length > 0 ? popularPersons.length * 50 : 0}+</h3>
              <Card.Text className="text-muted">Actors & Directors</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center shadow-sm">
            <Card.Body>
              <h3 className="text-warning">{genres.length}+</h3>
              <Card.Text className="text-muted">Genres</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Call to Action */}
      {!isAuthenticated && (
        <Row className="mb-5">
          <Col className="text-center">
            <Card className="bg-light border-0 shadow-sm">
              <Card.Body className="py-5">
                <h3>Ready to Explore More?</h3>
                <p className="lead mb-4">
                  Create an account to save your favorite movies, create watchlists, and get personalized recommendations!
                </p>
                <div className="d-flex justify-content-center gap-3">
                  <Button as={Link} to="/register" variant="primary" size="lg">
                    Sign Up Free
                  </Button>
                  <Button as={Link} to="/login" variant="outline-primary" size="lg">
                    Sign In
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default HomePage;