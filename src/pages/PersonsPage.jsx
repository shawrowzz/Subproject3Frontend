// src/pages/PersonsPage.jsx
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
import { Search, Filter, SortAlphaDown, SortAlphaUp } from 'react-bootstrap-icons';
import { personsAPI, professionsAPI } from '../services/api';
import usePagination from '../hooks/usePagination';
import useApi from '../hooks/useApi';

const PersonsPage = () => {
  const { page, pageSize, totalItems, totalPages, setPage, setTotalItems, canNext, canPrev } = 
    usePagination(0, 25);
  
  const { callApi, loading } = useApi();
  
  const [persons, setPersons] = useState([]);
  const [professions, setProfessions] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    profession: '',
    sortBy: 'primaryName',
    sortOrder: 'asc'
  });
  
  useEffect(() => {
    fetchPersons();
    fetchProfessions();
  }, [page, pageSize]);
  
  const fetchPersons = async () => {
    const result = await callApi(() => personsAPI.getPersons(page, pageSize));
    
    if (result.success) {
      let fetchedPersons = result.data.items || [];
      
      // Apply filters locally
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        fetchedPersons = fetchedPersons.filter(person => 
          person.primaryName?.toLowerCase().includes(searchLower)
        );
      }
      
      // Apply sorting
      fetchedPersons.sort((a, b) => {
        let aVal = a[filters.sortBy] || '';
        let bVal = b[filters.sortBy] || '';
        
        if (filters.sortOrder === 'asc') {
          return aVal > bVal ? 1 : -1;
        } else {
          return aVal < bVal ? 1 : -1;
        }
      });
      
      setPersons(fetchedPersons);
      setTotalItems(result.data.numberOfItems || 0);
    }
  };
  
  const fetchProfessions = async () => {
    const result = await callApi(() => professionsAPI.getProfessions());
    if (result.success) {
      setProfessions(result.data || []);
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
      profession: '',
      sortBy: 'primaryName',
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
  
  const formatYears = (birthYear, deathYear) => {
    if (!birthYear && !deathYear) return 'Unknown';
    if (birthYear && deathYear) return `${birthYear} - ${deathYear}`;
    if (birthYear) return `Born ${birthYear}`;
    return `Died ${deathYear}`;
  };
  
  return (
    <Container>
      <h1 className="mb-4">Browse Persons</h1>
      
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
                  placeholder="Search persons by name..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </InputGroup>
            </Col>
            
            <Col md={4}>
              <Form.Select
                value={filters.profession}
                onChange={(e) => handleFilterChange('profession', e.target.value)}
              >
                <option value="">All Professions</option>
                {professions.map(prof => (
                  <option key={prof.professionName} value={prof.professionName}>
                    {prof.professionName}
                  </option>
                ))}
              </Form.Select>
            </Col>
            
            <Col md={2} className="text-end">
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={clearFilters}
              >
                Clear Filters
              </Button>
            </Col>
            
            <Col md={12}>
              <div className="d-flex align-items-center gap-2">
                <Filter className="text-muted" />
                <span className="text-muted">Sort by:</span>
                <Dropdown>
                  <Dropdown.Toggle variant="outline-secondary" size="sm">
                    {filters.sortBy === 'primaryName' && 'Name'}
                    {filters.sortBy === 'birthYear' && 'Birth Year'}
                  </Dropdown.Toggle>
                  <Dropdown.Menu>
                    <Dropdown.Item onClick={() => handleSort('primaryName')}>
                      Name
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => handleSort('birthYear')}>
                      Birth Year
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
          </Row>
        </Card.Body>
      </Card>
      
      {/* Results */}
      {loading && page === 0 ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading persons...</p>
        </div>
      ) : persons.length === 0 ? (
        <Card className="text-center py-5">
          <Card.Body>
            <h4>No persons found</h4>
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
                Showing {persons.length} of {totalItems} persons
              </p>
            </Col>
          </Row>
          
          <Row xs={1} md={2} lg={3} xl={4} className="g-4">
            {persons.map((person) => (
              <Col key={person.nConst}>
                <Card className="h-100 shadow-sm">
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
                      {formatYears(person.birthYear, person.deathYear)}
                    </Card.Text>
                    
                    <div className="mt-3">
                      <Button
                        as={Link}
                        to={`/persons/${person.nConst}`}
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                      >
                        View Profile
                      </Button>
                      
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => {
                          // Add person bookmark functionality
                          console.log('Bookmark person:', person.nConst);
                        }}
                      >
                        <i className="bi bi-bookmark"></i>
                      </Button>
                    </div>
                  </Card.Body>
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

export default PersonsPage;