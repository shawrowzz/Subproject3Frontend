// src/pages/TitlesPage.jsx
import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  InputGroup,
  Pagination,
  Spinner,
  Badge,
  Dropdown
} from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Search, Filter, SortAlphaDown, SortAlphaUp, Calendar } from 'react-bootstrap-icons';
import { titlesAPI, genresAPI } from '../services/api';
import usePagination from '../hooks/usePagination';
import useApi from '../hooks/useApi';

const TitlesPage = () => {
  const { page, pageSize, totalItems, totalPages, setPage, setTotalItems, canNext, canPrev } = 
    usePagination(0, 25);
  
  const { callApi, loading } = useApi();
  
  const [titles, setTitles] = useState([]);
  const [genres, setGenres] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    titleType: '',
    genre: '',
    year: '',
    sortBy: 'primaryTitle',
    sortOrder: 'asc'
  });
  
  const titleTypes = [
    'movie', 'tvSeries', 'tvEpisode', 'tvMiniSeries', 
    'short', 'video', 'tvSpecial', 'videoGame'
  ];
  
  useEffect(() => {
    fetchTitles();
    fetchGenres();
  }, [page, pageSize, filters]);
  
  const fetchTitles = async () => {
    const result = await callApi(() => titlesAPI.getTitles(page, pageSize));
    
    if (result.success) {
      setTitles(result.data.items || []);
      setTotalItems(result.data.numberOfItems || 0);
      
      // Apply filters locally (since backend doesn't support filtering)
      let filtered = result.data.items || [];
      
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(title => 
          title.primaryTitle?.toLowerCase().includes(searchLower) ||
          title.originalTitle?.toLowerCase().includes(searchLower)
        );
      }
      
      if (filters.titleType) {
        filtered = filtered.filter(title => 
          title.titleType === filters.titleType
        );
      }
      
      if (filters.year) {
        filtered = filtered.filter(title => 
          title.startYear?.includes(filters.year)
        );
      }
      
      // Apply sorting
      filtered.sort((a, b) => {
        let aVal = a[filters.sortBy] || '';
        let bVal = b[filters.sortBy] || '';
        
        if (filters.sortBy === 'startYear') {
          aVal = parseInt(aVal) || 0;
          bVal = parseInt(bVal) || 0;
        }
        
        if (filters.sortOrder === 'asc') {
          return aVal > bVal ? 1 : -1;
        } else {
          return aVal < bVal ? 1 : -1;
        }
      });
      
      setTitles(filtered);
    }
  };
  
  const fetchGenres = async () => {
    const result = await callApi(() => genresAPI.getGenres());
    if (result.success) {
      setGenres(result.data || []);
    }
  };
  
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setPage(0); // Reset to first page when filters change
  };
  
  const clearFilters = () => {
    setFilters({
      search: '',
      titleType: '',
      genre: '',
      year: '',
      sortBy: 'primaryTitle',
      sortOrder: 'asc'
    });
  };
  
  const handleSort = (field) => {
    setFilters(prev => ({
      ...prev,
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'asc' ? 'desc' : 'asc'
    }));
  };
  
  const formatRuntime = (minutes) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };
  
  return (
    <Container>
      <h1 className="mb-4">Browse Titles</h1>
      
      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={6}>
              <InputGroup>
                <InputGroup.Text>
                  <Search />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search titles..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </InputGroup>
            </Col>
            
            <Col md={3}>
              <Form.Select
                value={filters.titleType}
                onChange={(e) => handleFilterChange('titleType', e.target.value)}
              >
                <option value="">All Types</option>
                {titleTypes.map(type => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </Form.Select>
            </Col>
            
            <Col md={3}>
              <Form.Control
                type="number"
                placeholder="Year (e.g., 2023)"
                value={filters.year}
                onChange={(e) => handleFilterChange('year', e.target.value)}
                min="1800"
                max="2100"
              />
            </Col>
            
            <Col md={6}>
              <div className="d-flex align-items-center gap-2">
                <Filter className="text-muted" />
                <span className="text-muted">Sort by:</span>
                <Dropdown>
                  <Dropdown.Toggle variant="outline-secondary" size="sm">
                    {filters.sortBy === 'primaryTitle' && 'Title'}
                    {filters.sortBy === 'startYear' && 'Year'}
                    {filters.sortBy === 'titleType' && 'Type'}
                  </Dropdown.Toggle>
                  <Dropdown.Menu>
                    <Dropdown.Item onClick={() => handleSort('primaryTitle')}>
                      Title
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => handleSort('startYear')}>
                      Year
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => handleSort('titleType')}>
                      Type
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
                
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={() => handleFilterChange('sortOrder', 
                    filters.sortOrder === 'asc' ? 'desc' : 'asc'
                  )}
                >
                  {filters.sortOrder === 'asc' ? (
                    <SortAlphaDown />
                  ) : (
                    <SortAlphaUp />
                  )}
                </Button>
              </div>
            </Col>
            
            <Col md={6} className="text-end">
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={clearFilters}
              >
                Clear Filters
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      
      {/* Results */}
      {loading && page === 0 ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading titles...</p>
        </div>
      ) : titles.length === 0 ? (
        <Card className="text-center py-5">
          <Card.Body>
            <h4>No titles found</h4>
            <p className="text-muted">
              Try adjusting your filters or search terms
            </p>
          </Card.Body>
        </Card>
      ) : (
        <>
          <Row className="mb-4">
            <Col>
              <p className="text-muted">
                Showing {titles.length} of {totalItems} titles
              </p>
            </Col>
          </Row>
          
          <Row xs={1} md={2} lg={3} xl={4} className="g-4">
            {titles.map((title) => (
              <Col key={title.tConst}>
                <Card className="h-100 shadow-sm">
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
                        <div>
                          <Calendar className="me-1" size={12} />
                          {title.startYear}
                          {title.endYear && ` - ${title.endYear}`}
                        </div>
                      )}
                      
                      {title.runtimeMinutes && (
                        <div>Runtime: {formatRuntime(title.runtimeMinutes)}</div>
                      )}
                    </Card.Text>
                  </Card.Body>
                  
                  <Card.Footer className="bg-white border-top-0">
                    <div className="d-flex justify-content-between">
                      <Button
                        as={Link}
                        to={`/titles/${title.tConst}`}
                        variant="outline-primary"
                        size="sm"
                      >
                        View Details
                      </Button>
                      
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => {
                          // Add to bookmarks functionality
                          console.log('Bookmark:', title.tConst);
                        }}
                      >
                        <i className="bi bi-bookmark"></i>
                      </Button>
                    </div>
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center mt-4">
              <Pagination>
                <Pagination.First 
                  onClick={() => setPage(0)} 
                  disabled={!canPrev}
                />
                <Pagination.Prev 
                  onClick={() => setPage(page - 1)} 
                  disabled={!canPrev}
                />
                
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i;
                  } else if (page <= 2) {
                    pageNum = i;
                  } else if (page >= totalPages - 3) {
                    pageNum = totalPages - 5 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }
                  
                  return (
                    <Pagination.Item
                      key={pageNum}
                      active={pageNum === page}
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum + 1}
                    </Pagination.Item>
                  );
                })}
                
                <Pagination.Next 
                  onClick={() => setPage(page + 1)} 
                  disabled={!canNext}
                />
                <Pagination.Last 
                  onClick={() => setPage(totalPages - 1)} 
                  disabled={!canNext}
                />
              </Pagination>
            </div>
          )}
        </>
      )}
    </Container>
  );
};

export default TitlesPage;