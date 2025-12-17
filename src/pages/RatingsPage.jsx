// src/pages/RatingsPage.jsx
import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  Form,
  InputGroup,
  Spinner,
  Alert,
  Pagination,
  Modal,
  ProgressBar
} from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Star, StarFill, StarHalf, Search, SortAlphaDown, SortAlphaUp, Filter } from 'react-bootstrap-icons';
import { userRatingsAPI, titlesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';
import usePagination from '../hooks/usePagination';

const RatingsPage = () => {
  const { user } = useAuth();
  const { callApi, loading } = useApi();
  const { page, pageSize, totalItems, totalPages, setPage, setTotalItems } = 
    usePagination(0, 20);
  
  const [ratings, setRatings] = useState([]);
  const [filteredRatings, setFilteredRatings] = useState([]);
  const [titleDetails, setTitleDetails] = useState({});
  const [filters, setFilters] = useState({
    search: '',
    minRating: 0,
    maxRating: 10,
    sortBy: 'ratedAt',
    sortOrder: 'desc'
  });
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [ratingToDelete, setRatingToDelete] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [ratingToEdit, setRatingToEdit] = useState(null);
  const [newRatingValue, setNewRatingValue] = useState(5);
  
  useEffect(() => {
    if (user) {
      fetchRatings();
    }
  }, [user, page, pageSize]);
  
  useEffect(() => {
    filterAndSortRatings();
  }, [ratings, filters]);
  
  const fetchRatings = async () => {
    const result = await callApi(() => 
      userRatingsAPI.getUserRatings(user.userId)
    );
    
    if (result.success) {
      const allRatings = result.data || [];
      setRatings(allRatings);
      setTotalItems(allRatings.length);
      
      // Fetch title details for each rating
      fetchTitleDetails(allRatings);
    }
  };
  
  const fetchTitleDetails = async (ratingsList) => {
    const newDetails = { ...titleDetails };
    
    for (const rating of ratingsList) {
      if (!newDetails[rating.titleTConst]) {
        const titleResult = await titlesAPI.getTitle(rating.titleTConst);
        if (titleResult.data) {
          newDetails[rating.titleTConst] = titleResult.data;
        }
      }
    }
    
    setTitleDetails(newDetails);
  };
  
  const filterAndSortRatings = () => {
    let filtered = [...ratings];
    
    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(rating => {
        const title = titleDetails[rating.titleTConst];
        if (!title) return false;
        
        return (
          title.primaryTitle?.toLowerCase().includes(searchLower) ||
          title.originalTitle?.toLowerCase().includes(searchLower) ||
          rating.titleTConst.toLowerCase().includes(searchLower)
        );
      });
    }
    
    // Apply rating range filter
    filtered = filtered.filter(rating => 
      rating.rating >= filters.minRating && rating.rating <= filters.maxRating
    );
    
    // Apply sorting
    filtered.sort((a, b) => {
      let aVal, bVal;
      
      switch (filters.sortBy) {
        case 'rating':
          aVal = a.rating;
          bVal = b.rating;
          break;
        case 'title':
          const titleA = titleDetails[a.titleTConst]?.primaryTitle || '';
          const titleB = titleDetails[b.titleTConst]?.primaryTitle || '';
          aVal = titleA.toLowerCase();
          bVal = titleB.toLowerCase();
          break;
        case 'ratedAt':
        default:
          aVal = new Date(a.ratedAt).getTime();
          bVal = new Date(b.ratedAt).getTime();
      }
      
      if (filters.sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
    
    // Apply pagination
    const startIndex = page * pageSize;
    const endIndex = startIndex + pageSize;
    setFilteredRatings(filtered.slice(startIndex, endIndex));
  };
  
  const handleDeleteRating = async () => {
    if (!ratingToDelete) return;
    
    const result = await callApi(() =>
      userRatingsAPI.deleteUserRating(user.userId, ratingToDelete.ratingId),
      'Rating deleted successfully!'
    );
    
    if (result.success) {
      setRatings(prev => prev.filter(r => r.ratingId !== ratingToDelete.ratingId));
      setShowDeleteModal(false);
      setRatingToDelete(null);
    }
  };
  
  const handleUpdateRating = async () => {
    if (!ratingToEdit) return;
    
    const result = await callApi(() =>
      userRatingsAPI.updateUserRating(ratingToEdit.ratingId, newRatingValue),
      'Rating updated successfully!'
    );
    
    if (result.success) {
      setRatings(prev => prev.map(r => 
        r.ratingId === ratingToEdit.ratingId 
          ? { ...r, rating: newRatingValue, ratedAt: new Date().toISOString() }
          : r
      ));
      setShowEditModal(false);
      setRatingToEdit(null);
    }
  };
  
  const handleSort = (field) => {
    setFilters(prev => ({
      ...prev,
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'desc' ? 'asc' : 'desc'
    }));
  };
  
  const clearFilters = () => {
    setFilters({
      search: '',
      minRating: 0,
      maxRating: 10,
      sortBy: 'ratedAt',
      sortOrder: 'desc'
    });
  };
  
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<StarFill key={i} className="text-warning" />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<StarHalf key={i} className="text-warning" />);
      } else {
        stars.push(<Star key={i} className="text-muted" />);
      }
    }
    
    return <div className="d-inline-flex">{stars}</div>;
  };
  
  const getRatingColor = (rating) => {
    if (rating >= 8) return 'success';
    if (rating >= 6) return 'warning';
    return 'danger';
  };
  
  const getRatingStats = () => {
    if (ratings.length === 0) return null;
    
    const total = ratings.length;
    const average = ratings.reduce((sum, r) => sum + r.rating, 0) / total;
    const distribution = Array(10).fill(0);
    
    ratings.forEach(rating => {
      distribution[rating.rating - 1]++;
    });
    
    return {
      total,
      average: parseFloat(average.toFixed(1)),
      distribution
    };
  };
  
  const stats = getRatingStats();
  
  if (!user) {
    return (
      <Container className="text-center py-5">
        <Alert variant="warning">
          <Alert.Heading>Authentication Required</Alert.Heading>
          <p>Please login to view your ratings.</p>
          <Link to="/login" className="btn btn-primary">
            Go to Login
          </Link>
        </Alert>
      </Container>
    );
  }
  
  return (
    <Container>
      <h1 className="mb-4">
        <StarFill className="me-2 text-warning" />
        My Ratings
      </h1>
      
      {/* Stats Overview */}
      {stats && (
        <Row className="mb-4">
          <Col md={8}>
            <Card>
              <Card.Body>
                <Row className="align-items-center">
                  <Col md={4} className="text-center">
                    <div className="display-4 text-primary">
                      {stats.average}
                    </div>
                    <div className="text-muted">Average Rating</div>
                  </Col>
                  
                  <Col md={8}>
                    <h6 className="mb-3">Rating Distribution</h6>
                    {stats.distribution.map((count, index) => (
                      <div key={index} className="d-flex align-items-center mb-2">
                        <div className="me-2" style={{ width: '30px' }}>
                          {index + 1}
                        </div>
                        <ProgressBar
                          now={(count / stats.total) * 100}
                          style={{ flex: 1, height: '20px' }}
                          variant={getRatingColor(index + 1)}
                        />
                        <div className="ms-2" style={{ width: '40px' }}>
                          {count}
                        </div>
                      </div>
                    ))}
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={4}>
            <Card className="h-100">
              <Card.Body className="text-center">
                <div className="display-1 text-primary mb-3">
                  {stats.total}
                </div>
                <div className="text-muted">Total Ratings</div>
                <div className="mt-3">
                  {renderStars(stats.average / 2)}
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
      
      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={5}>
              <Form.Group>
                <Form.Label>Search Titles</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <Search />
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search rated titles..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  />
                </InputGroup>
              </Form.Group>
            </Col>
            
            <Col md={3}>
              <Form.Group>
                <Form.Label>Rating Range</Form.Label>
                <div className="d-flex align-items-center gap-2">
                  <Form.Control
                    type="number"
                    min="1"
                    max="10"
                    value={filters.minRating}
                    onChange={(e) => setFilters(prev => ({ ...prev, minRating: parseInt(e.target.value) || 0 }))}
                    style={{ width: '60px' }}
                  />
                  <span className="text-muted">to</span>
                  <Form.Control
                    type="number"
                    min="1"
                    max="10"
                    value={filters.maxRating}
                    onChange={(e) => setFilters(prev => ({ ...prev, maxRating: parseInt(e.target.value) || 10 }))}
                    style={{ width: '60px' }}
                  />
                </div>
              </Form.Group>
            </Col>
            
            <Col md={3}>
              <Form.Group>
                <Form.Label>Sort By</Form.Label>
                <div className="d-flex gap-2">
                  <Form.Select
                    value={filters.sortBy}
                    onChange={(e) => handleSort(e.target.value)}
                  >
                    <option value="ratedAt">Date</option>
                    <option value="rating">Rating</option>
                    <option value="title">Title</option>
                  </Form.Select>
                  <Button
                    variant="outline-secondary"
                    onClick={() => setFilters(prev => ({
                      ...prev,
                      sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc'
                    }))}
                  >
                    {filters.sortOrder === 'asc' ? <SortAlphaDown /> : <SortAlphaUp />}
                  </Button>
                </div>
              </Form.Group>
            </Col>
            
            <Col md={1} className="d-flex align-items-end">
              <Button
                variant="outline-secondary"
                onClick={clearFilters}
                className="w-100"
              >
                Clear
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      
      {/* Ratings List */}
      {loading && page === 0 ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading ratings...</p>
        </div>
      ) : filteredRatings.length === 0 ? (
        <Card className="text-center py-5">
          <Card.Body>
            <Star size={48} className="text-muted mb-3" />
            <h4>No ratings found</h4>
            <p className="text-muted mb-4">
              {ratings.length === 0 
                ? "You haven't rated any titles yet."
                : "Try adjusting your filters."
              }
            </p>
            {ratings.length === 0 && (
              <Link to="/titles" className="btn btn-primary">
                Browse Titles to Rate
              </Link>
            )}
          </Card.Body>
        </Card>
      ) : (
        <>
          <Row xs={1} md={2} className="g-4 mb-4">
            {filteredRatings.map((rating) => {
              const title = titleDetails[rating.titleTConst];
              
              return (
                <Col key={rating.ratingId}>
                  <Card className="h-100">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <Badge bg={getRatingColor(rating.rating)}>
                          {rating.rating}/10
                        </Badge>
                        <small className="text-muted">
                          {new Date(rating.ratedAt).toLocaleDateString()}
                        </small>
                      </div>
                      
                      <Card.Title className="h6 mb-3">
                        <Link 
                          to={`/titles/${rating.titleTConst}`}
                          className="text-decoration-none"
                        >
                          {title ? title.primaryTitle : `Title ${rating.titleTConst}`}
                        </Link>
                      </Card.Title>
                      
                      {title && (
                        <>
                          {title.originalTitle !== title.primaryTitle && (
                            <Card.Text className="small text-muted mb-2">
                              Original: {title.originalTitle}
                            </Card.Text>
                          )}
                          
                          <div className="d-flex flex-wrap gap-1 mb-3">
                            {title.titleType && (
                              <Badge bg="secondary">{title.titleType}</Badge>
                            )}
                            {title.startYear && (
                              <Badge bg="info">{title.startYear}</Badge>
                            )}
                          </div>
                        </>
                      )}
                      
                      <div className="d-flex justify-content-between align-items-center">
                        <div>
                          {renderStars(rating.rating / 2)}
                        </div>
                        <div className="d-flex gap-2">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => {
                              setRatingToEdit(rating);
                              setNewRatingValue(rating.rating);
                              setShowEditModal(true);
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => {
                              setRatingToDelete(rating);
                              setShowDeleteModal(true);
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
          </Row>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center">
              <Pagination>
                <Pagination.First 
                  onClick={() => setPage(0)} 
                  disabled={page === 0}
                />
                <Pagination.Prev 
                  onClick={() => setPage(page - 1)} 
                  disabled={page === 0}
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
                  disabled={page === totalPages - 1}
                />
                <Pagination.Last 
                  onClick={() => setPage(totalPages - 1)} 
                  disabled={page === totalPages - 1}
                />
              </Pagination>
            </div>
          )}
        </>
      )}
      
      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Delete Rating</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete this rating?</p>
          {ratingToDelete && titleDetails[ratingToDelete.titleTConst] && (
            <p className="fw-bold">
              {titleDetails[ratingToDelete.titleTConst].primaryTitle} - {ratingToDelete.rating}/10
            </p>
          )}
          <p className="text-danger">
            This action cannot be undone.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteRating}>
            Delete Rating
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Edit Rating Modal */}
      <Modal show={showEditModal} onHide={() => {
        setShowEditModal(false);
        setRatingToEdit(null);
      }}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Rating</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {ratingToEdit && (
            <div className="text-center">
              <h5 className="mb-4">
                {titleDetails[ratingToEdit.titleTConst]?.primaryTitle || `Title ${ratingToEdit.titleTConst}`}
              </h5>
              
              <div className="mb-4">
                <div className="d-flex justify-content-center mb-3">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <Button
                      key={num}
                      variant={num <= newRatingValue ? "warning" : "outline-secondary"}
                      className="mx-1"
                      onClick={() => setNewRatingValue(num)}
                      style={{ width: '40px', height: '40px' }}
                    >
                      {num}
                    </Button>
                  ))}
                </div>
                <p className="mb-0">
                  <strong>New Rating:</strong> {newRatingValue}/10
                </p>
                <p className="text-muted">
                  Previous: {ratingToEdit.rating}/10
                </p>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => {
              setShowEditModal(false);
              setRatingToEdit(null);
            }}
          >
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleUpdateRating}
          >
            Update Rating
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default RatingsPage;