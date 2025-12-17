// src/pages/SearchPage.jsx
import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Tabs,
  Tab,
  Spinner,
  Badge,
  InputGroup,
  Alert
} from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Filter, Star, Person } from 'react-bootstrap-icons';
import { searchAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';

const SearchPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { callApi, loading } = useApi();
  
  const [activeTab, setActiveTab] = useState('simple');
  const [simpleResults, setSimpleResults] = useState([]);
  const [structuredResults, setStructuredResults] = useState([]);
  const [personResults, setPersonResults] = useState([]);
  
  // Search states
  const [simpleQuery, setSimpleQuery] = useState('');
  const [structuredQuery, setStructuredQuery] = useState({
    title: '',
    plot: '',
    characters: '',
    personNames: ''
  });
  const [personQuery, setPersonQuery] = useState('');
  
  // Initialize from URL params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    
    if (q) {
      setSimpleQuery(q);
      setPersonQuery(q);
      handleSimpleSearch(q);
    }
  }, [location]);
  
  const handleSimpleSearch = async (query = simpleQuery) => {
    if (!query.trim()) return;
    
    if (!isAuthenticated) {
      alert('Please login to use search functionality');
      return;
    }
    
    const result = await callApi(() => 
      searchAPI.simpleSearch(query, 0, 50)
    );
    
    if (result.success) {
      setSimpleResults(result.data || []);
    }
  };
  
  const handleStructuredSearch = async () => {
    if (!isAuthenticated) {
      alert('Please login to use search functionality');
      return;
    }
    
    // Check if at least one field is filled
    const hasQuery = Object.values(structuredQuery).some(val => val.trim());
    if (!hasQuery) {
      alert('Please enter at least one search criteria');
      return;
    }
    
    const searchParams = {
      title: structuredQuery.title,
      plot: structuredQuery.plot,
      characters: structuredQuery.characters,
      persons: structuredQuery.personNames
    };
    
    const result = await callApi(() => 
      searchAPI.structuredSearch(searchParams, 0, 50)
    );
    
    if (result.success) {
      setStructuredResults(result.data || []);
      if (result.data && result.data.length === 0) {
        alert('No results found. Try broader search terms.');
      }
    }
  };
  
  const handlePersonSearch = async (query = personQuery) => {
    if (!query.trim()) return;
    
    const result = await callApi(() => 
      searchAPI.searchPersons(query, 0, 50)
    );
    
    if (result.success) {
      setPersonResults(result.data || []);
    }
  };
  
  const handleStructuredChange = (field, value) => {
    setStructuredQuery(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  const clearStructuredSearch = () => {
    setStructuredQuery({
      title: '',
      plot: '',
      characters: '',
      personNames: ''
    });
    setStructuredResults([]);
  };
  
  const formatRuntime = (minutes) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const query = formData.get('search');
    
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
      handleSimpleSearch(query);
    }
  };
  
  return (
    <Container>
      <h1 className="mb-4">Search</h1>
      
      {/* Global Search Bar */}
      <Card className="mb-4 shadow-sm">
        <Card.Body>
          <Form onSubmit={handleSubmit}>
            <InputGroup size="lg">
              <Form.Control
                type="text"
                name="search"
                placeholder="Search for movies, TV shows, actors, directors..."
                defaultValue={simpleQuery}
              />
              <Button variant="primary" type="submit">
                <Search /> Search All
              </Button>
            </InputGroup>
          </Form>
        </Card.Body>
      </Card>
      
      {/* Search Tabs */}
      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="simple" title="Simple Search">
          <Card className="mt-3">
            <Card.Body>
              <Form onSubmit={(e) => {
                e.preventDefault();
                handleSimpleSearch();
              }}>
                <Row className="g-3">
                  <Col md={9}>
                    <Form.Control
                      type="text"
                      placeholder="Search in titles and plots..."
                      value={simpleQuery}
                      onChange={(e) => setSimpleQuery(e.target.value)}
                    />
                  </Col>
                  <Col md={3}>
                    <Button 
                      type="submit" 
                      variant="primary" 
                      className="w-100"
                      disabled={!simpleQuery.trim() || !isAuthenticated}
                    >
                      {loading ? (
                        <Spinner animation="border" size="sm" />
                      ) : (
                        <>
                          <Search className="me-1" />
                          Search Titles
                        </>
                      )}
                    </Button>
                  </Col>
                </Row>
                
                {!isAuthenticated && (
                  <Alert variant="warning" className="mt-3 mb-0">
                    <Alert.Heading>Authentication Required</Alert.Heading>
                    <p className="mb-0">
                      Please <Link to="/login">login</Link> to use the search functionality.
                    </p>
                  </Alert>
                )}
              </Form>
              
              {/* Simple Search Results */}
              {simpleResults.length > 0 && (
                <div className="mt-4">
                  <h5 className="mb-3">
                    Found {simpleResults.length} results for "{simpleQuery}"
                  </h5>
                  <Row xs={1} md={2} lg={3} className="g-3">
                    {simpleResults.map((title, index) => (
                      <Col key={index}>
                        <Card className="h-100">
                          <Card.Body>
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <Badge bg="secondary" className="text-uppercase">
                                {title.titleType || 'Unknown'}
                              </Badge>
                              {title.isAdult && (
                                <Badge bg="danger">Adult</Badge>
                              )}
                            </div>
                            
                            <Card.Title className="h6 mb-3">
                              <Link 
                                to={`/titles/${title.tConst}`}
                                className="text-decoration-none"
                              >
                                {title.primaryTitle}
                              </Link>
                            </Card.Title>
                            
                            <Card.Text className="text-muted small mb-2">
                              {title.originalTitle !== title.primaryTitle && (
                                <div>Original: {title.originalTitle}</div>
                              )}
                              
                              {title.startYear && (
                                <div>Year: {title.startYear}</div>
                              )}
                              
                              {title.runtimeMinutes && (
                                <div>Runtime: {formatRuntime(title.runtimeMinutes)}</div>
                              )}
                            </Card.Text>
                            
                            <Button
                              as={Link}
                              to={`/titles/${title.tConst}`}
                              variant="outline-primary"
                              size="sm"
                            >
                              View Details
                            </Button>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="structured" title="Advanced Search">
          <Card className="mt-3">
            <Card.Body>
              <h5 className="mb-4">Multi-field Search</h5>
              
              <Form onSubmit={(e) => {
                e.preventDefault();
                handleStructuredSearch();
              }}>
                <Row className="g-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Title</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Search in title..."
                        value={structuredQuery.title}
                        onChange={(e) => handleStructuredChange('title', e.target.value)}
                      />
                      <Form.Text className="text-muted">
                        Search for movie or TV show titles
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Plot</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Search in plot description..."
                        value={structuredQuery.plot}
                        onChange={(e) => handleStructuredChange('plot', e.target.value)}
                      />
                      <Form.Text className="text-muted">
                        Search in plot summaries and descriptions
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Character Names</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Search in character names..."
                        value={structuredQuery.characters}
                        onChange={(e) => handleStructuredChange('characters', e.target.value)}
                      />
                      <Form.Text className="text-muted">
                        Search for character names in movies and shows
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Person Names</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Search in actor/director names..."
                        value={structuredQuery.personNames}
                        onChange={(e) => handleStructuredChange('personNames', e.target.value)}
                      />
                      <Form.Text className="text-muted">
                        Search for actors, directors, and other professionals
                      </Form.Text>
                    </Form.Group>
                  </Col>
                  
                  <Col md={12}>
                    <div className="d-flex gap-2">
                      <Button 
                        type="submit" 
                        variant="primary"
                        disabled={!isAuthenticated}
                      >
                        <Filter className="me-1" />
                        Search
                      </Button>
                      
                      <Button 
                        type="button" 
                        variant="outline-secondary"
                        onClick={clearStructuredSearch}
                      >
                        Clear
                      </Button>
                    </div>
                    
                    {!isAuthenticated && (
                      <Alert variant="warning" className="mt-3 mb-0">
                        Please <Link to="/login">login</Link> to use advanced search.
                      </Alert>
                    )}
                  </Col>
                </Row>
                
                <div className="mt-3">
                  <Alert variant="info" className="mb-0">
                    <strong>Tip:</strong> Use one or more fields. Leave fields empty to search only in specific categories.
                  </Alert>
                </div>
              </Form>
              
              {/* Structured Search Results */}
              {structuredResults.length > 0 && (
                <div className="mt-4">
                  <h5 className="mb-3">
                    Found {structuredResults.length} results
                  </h5>
                  <Row xs={1} md={2} lg={3} className="g-3">
                    {structuredResults.map((title, index) => (
                      <Col key={index}>
                        <Card className="h-100">
                          <Card.Body>
                            <Card.Title className="h6 mb-3">
                              <Link 
                                to={`/titles/${title.tConst}`}
                                className="text-decoration-none"
                              >
                                {title.primaryTitle}
                              </Link>
                            </Card.Title>
                            <Card.Subtitle className="mb-2 text-muted">
                              {title.titleType} • {title.startYear || 'N/A'}
                            </Card.Subtitle>
                            
                            {title.plot && (
                              <Card.Text className="small text-muted mb-3">
                                {title.plot.length > 100 ? `${title.plot.substring(0, 100)}...` : title.plot}
                              </Card.Text>
                            )}
                            
                            {title.genre && (
                              <div className="mb-2">
                                <Badge bg="info" className="me-1">
                                  {title.genre.split(',')[0]}
                                </Badge>
                              </div>
                            )}
                            
                            <Button
                              as={Link}
                              to={`/titles/${title.tConst}`}
                              variant="outline-primary"
                              size="sm"
                            >
                              View Details
                            </Button>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </div>
              )}
              
              {structuredResults.length === 0 && (
                <div className="mt-4 text-center text-muted">
                  <p>No results yet. Try searching with different criteria.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
        
        <Tab eventKey="persons" title="Search Persons">
          <Card className="mt-3">
            <Card.Body>
              <Form onSubmit={(e) => {
                e.preventDefault();
                handlePersonSearch();
              }}>
                <Row className="g-3">
                  <Col md={9}>
                    <Form.Control
                      type="text"
                      placeholder="Search for actors, directors, writers..."
                      value={personQuery}
                      onChange={(e) => setPersonQuery(e.target.value)}
                    />
                  </Col>
                  <Col md={3}>
                    <Button 
                      type="submit" 
                      variant="primary" 
                      className="w-100"
                      disabled={!personQuery.trim()}
                    >
                      {loading ? (
                        <Spinner animation="border" size="sm" />
                      ) : (
                        <>
                          <Person className="me-1" />
                          Search Persons
                        </>
                      )}
                    </Button>
                  </Col>
                </Row>
              </Form>
              
              {/* Person Search Results */}
              {personResults.length > 0 && (
                <div className="mt-4">
                  <h5 className="mb-3">
                    Found {personResults.length} persons for "{personQuery}"
                  </h5>
                  <Row xs={1} md={2} lg={3} className="g-3">
                    {personResults.map((person, index) => (
                      <Col key={index}>
                        <Card className="h-100">
                          <Card.Body>
                            <Card.Title className="h6 mb-3">
                              <Link 
                                to={`/persons/${person.nConst}`}
                                className="text-decoration-none"
                              >
                                {person.primaryName}
                              </Link>
                            </Card.Title>
                            
                            <Card.Text className="text-muted small mb-2">
                              {person.birthYear && (
                                <div>Born: {person.birthYear}</div>
                              )}
                              {person.deathYear && (
                                <div>Died: {person.deathYear}</div>
                              )}
                            </Card.Text>
                            
                            <Button
                              as={Link}
                              to={`/persons/${person.nconst || person.nConst}`}
                              variant="outline-primary"
                              size="sm"
                            >
                              View Profile
                            </Button>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
          </Container>
  );
};

export default SearchPage;