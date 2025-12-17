// src/pages/UserProfilePage.jsx - UPDATED WITH FIXES
import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  ListGroup,
  Badge,
  ProgressBar,
  Tab,
  Nav,
  Spinner,
  Alert,
  Modal,
  Form,
  InputGroup
} from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { 
  PersonCircle, 
  Calendar, 
  Star, 
  Bookmark, 
  Search, 
  Pen,
  Activity,
  Trophy,
  BarChart,
  Film,
  Person,
  Trash,
  Pencil,
  Check,
  X,
  Clock,
  Trash2
} from 'react-bootstrap-icons';
import { 
  userRatingsAPI, 
  userBookmarksAPI, 
  userNotesAPI, 
  searchHistoryAPI,
  titlesAPI,
  personsAPI 
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';

const UserProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { callApi, loading } = useApi();
  
  const [userStats, setUserStats] = useState({
    totalRatings: 0,
    totalBookmarks: 0,
    totalNotes: 0,
    totalSearches: 0,
    averageRating: 0
  });
  
  const [recentRatings, setRecentRatings] = useState([]);
  const [recentBookmarks, setRecentBookmarks] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [recentNotes, setRecentNotes] = useState([]);
  
  // Modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showClearHistoryModal, setShowClearHistoryModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState({ type: '', id: null, title: '' });
  const [editingNote, setEditingNote] = useState(null);
  const [newNoteText, setNewNoteText] = useState('');
  
  // For inline editing
  const [editingRatingId, setEditingRatingId] = useState(null);
  const [editingRatingValue, setEditingRatingValue] = useState(0);
  
  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);
  
  const fetchUserData = async () => {
    await Promise.all([
      fetchRatings(),
      fetchBookmarks(),
      fetchSearchHistory(),
      fetchNotes()
    ]);
  };
  
  const fetchRatings = async () => {
    const result = await callApi(() => 
      userRatingsAPI.getUserRatings(user.userId)
    );
    
    if (result.success) {
      const ratings = result.data || [];
      
      // Fetch title details for each rating
      const ratingsWithDetails = await Promise.all(
        ratings.slice(0, 5).map(async (rating) => {
          try {
            const titleResult = await callApi(() => titlesAPI.getTitle(rating.titleTConst));
            if (titleResult.success) {
              return {
                ...rating,
                titleDetails: titleResult.data
              };
            }
          } catch (error) {
            console.error('Error fetching title for rating:', error);
          }
          return rating;
        })
      );
      
      setRecentRatings(ratingsWithDetails);
      
      // Calculate stats
      const totalRatings = ratings.length;
      const averageRating = totalRatings > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings
        : 0;
      
      setUserStats(prev => ({
        ...prev,
        totalRatings,
        averageRating: parseFloat(averageRating.toFixed(1))
      }));
    }
  };
  
  const fetchBookmarks = async () => {
    const result = await callApi(() => 
      userBookmarksAPI.getUserBookmarks(user.userId)
    );
    
    if (result.success) {
      const bookmarks = result.data || [];
      
      // Fetch details for each bookmark
      const bookmarksWithDetails = await Promise.all(
        bookmarks.slice(0, 5).map(async (bookmark) => {
          if (bookmark.bookmarkType === 'title' && bookmark.titleTConst) {
            try {
              // Try to get OMDb data first (for poster and title)
              const omdbResult = await callApi(() => titlesAPI.getTitleOmdbData(bookmark.titleTConst));
              if (omdbResult.success && omdbResult.data) {
                return {
                  ...bookmark,
                  details: {
                    title: omdbResult.data.title || 'Unknown Title',
                    type: omdbResult.data.type || 'title'
                  }
                };
              }
              
              // Fallback to regular title data
              const titleResult = await callApi(() => titlesAPI.getTitle(bookmark.titleTConst));
              if (titleResult.success) {
                return {
                  ...bookmark,
                  details: {
                    title: titleResult.data.primaryTitle || 'Unknown Title',
                    type: titleResult.data.titleType || 'title'
                  }
                };
              }
            } catch (error) {
              console.error('Error fetching title for bookmark:', error);
            }
          } else if (bookmark.bookmarkType === 'person' && bookmark.personNconst) {
            try {
              const personResult = await callApi(() => personsAPI.getPerson(bookmark.personNconst));
              if (personResult.success) {
                return {
                  ...bookmark,
                  details: {
                    name: personResult.data.primaryName || 'Unknown Person',
                    type: 'person'
                  }
                };
              }
            } catch (error) {
              console.error('Error fetching person for bookmark:', error);
            }
          }
          return bookmark;
        })
      );
      
      setRecentBookmarks(bookmarksWithDetails);
      setUserStats(prev => ({
        ...prev,
        totalBookmarks: bookmarks.length
      }));
    }
  };
  
  const fetchSearchHistory = async () => {
    const result = await callApi(() => 
      searchHistoryAPI.getUserSearchHistory(user.userId)
    );
    
    if (result.success) {
      const searches = result.data || [];
      setRecentSearches(searches.slice(0, 5));
      setUserStats(prev => ({
        ...prev,
        totalSearches: searches.length
      }));
    }
  };
  
  const fetchNotes = async () => {
    const result = await callApi(() => 
      userNotesAPI.getUserNotes(user.userId)
    );
    
    if (result.success) {
      const notes = result.data || [];
      
      // Fetch title details for each note
      const notesWithDetails = await Promise.all(
        notes.slice(0, 5).map(async (note) => {
          try {
            const titleResult = await callApi(() => titlesAPI.getTitle(note.titleTConst));
            if (titleResult.success) {
              return {
                ...note,
                titleDetails: titleResult.data
              };
            }
          } catch (error) {
            console.error('Error fetching title for note:', error);
          }
          return note;
        })
      );
      
      setRecentNotes(notesWithDetails);
      setUserStats(prev => ({
        ...prev,
        totalNotes: notes.length
      }));
    }
  };
  
  // Delete functions
  const handleDeleteRating = async (ratingId) => {
    const result = await callApi(() => 
      userRatingsAPI.deleteUserRating(user.userId, ratingId)
    );
    
    if (result.success) {
      setRecentRatings(prev => prev.filter(r => r.ratingId !== ratingId));
      setUserStats(prev => ({
        ...prev,
        totalRatings: prev.totalRatings - 1
      }));
    }
  };
  
  const handleDeleteBookmark = async (bookmarkId) => {
    const result = await callApi(() => 
      userBookmarksAPI.deleteUserBookmark(user.userId, bookmarkId)
    );
    
    if (result.success) {
      setRecentBookmarks(prev => prev.filter(b => b.bookmarkId !== bookmarkId));
      setUserStats(prev => ({
        ...prev,
        totalBookmarks: prev.totalBookmarks - 1
      }));
    }
  };
  
  const handleDeleteNote = async (noteId) => {
    const result = await callApi(() => 
      userNotesAPI.deleteUserNote(user.userId, noteId)
    );
    
    if (result.success) {
      setRecentNotes(prev => prev.filter(n => n.noteId !== noteId));
      setUserStats(prev => ({
        ...prev,
        totalNotes: prev.totalNotes - 1
      }));
    }
  };
  
  // Edit functions - FIXED RATING UPDATE
  const handleEditRatingStart = (rating) => {
    setEditingRatingId(rating.ratingId);
    setEditingRatingValue(rating.rating);
  };
  
  const handleEditRatingSave = async (ratingId) => {
    try {
      const result = await callApi(() => 
        userRatingsAPI.updateUserRating(user.userId, ratingId, { rating: editingRatingValue })
      );
      
      if (result.success) {
        // Update local state
        setRecentRatings(prev => prev.map(r => 
          r.ratingId === ratingId 
            ? { ...r, rating: editingRatingValue, ratedAt: new Date().toISOString() }
            : r
        ));
        setEditingRatingId(null);
        
        // Refresh stats
        const newTotal = recentRatings.length;
        const newAverage = newTotal > 0
          ? recentRatings.reduce((sum, r) => 
              r.ratingId === ratingId ? sum + editingRatingValue : sum + r.rating, 0) / newTotal
          : 0;
        
        setUserStats(prev => ({
          ...prev,
          averageRating: parseFloat(newAverage.toFixed(1))
        }));
      }
    } catch (error) {
      console.error('Error updating rating:', error);
    }
  };
  
  const handleEditNoteStart = (note) => {
    setEditingNote(note);
    setNewNoteText(note.noteText);
    setShowNoteModal(true);
  };
  
  const handleEditNoteSave = async () => {
    if (!editingNote || !newNoteText.trim()) return;
    
    const result = await callApi(() => 
      userNotesAPI.updateUserNote(user.userId, editingNote.noteId, { noteText: newNoteText })
    );
    
    if (result.success) {
      setRecentNotes(prev => prev.map(n => 
        n.noteId === editingNote.noteId 
          ? { ...n, noteText: newNoteText, updatedAt: new Date().toISOString() }
          : n
      ));
      setEditingNote(null);
      setNewNoteText('');
      setShowNoteModal(false);
    }
  };
  
  // Clear search history function - NEW
  const handleClearSearchHistory = async () => {
    try {
      const result = await callApi(() => 
        searchHistoryAPI.clearUserSearchHistory(user.userId)
      );
      
      if (result.success) {
        setRecentSearches([]);
        setUserStats(prev => ({
          ...prev,
          totalSearches: 0
        }));
        setShowClearHistoryModal(false);
      }
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  };
  
  // Confirmation modal
  const confirmDelete = (type, id, name) => {
    setItemToDelete({ type, id, title: name });
    setShowDeleteModal(true);
  };
  
  const executeDelete = () => {
    switch (itemToDelete.type) {
      case 'rating':
        handleDeleteRating(itemToDelete.id);
        break;
      case 'bookmark':
        handleDeleteBookmark(itemToDelete.id);
        break;
      case 'note':
        handleDeleteNote(itemToDelete.id);
        break;
    }
    setShowDeleteModal(false);
  };
  
  const getBookmarkDisplayName = (bookmark) => {
    if (bookmark.details) {
      if (bookmark.bookmarkType === 'title') {
        return bookmark.details.title || `Title: ${bookmark.titleTConst}`;
      } else {
        return bookmark.details.name || `Person: ${bookmark.personNconst}`;
      }
    }
    return bookmark.bookmarkType === 'title' 
      ? `Title: ${bookmark.titleTConst}` 
      : `Person: ${bookmark.personNconst}`;
  };
  
  const getBookmarkLink = (bookmark) => {
    if (bookmark.bookmarkType === 'title') {
      return `/titles/${bookmark.titleTConst}`;
    } else {
      return `/persons/${bookmark.personNconst}`;
    }
  };
  
  const getRatingColor = (rating) => {
    if (rating >= 8) return 'success';
    if (rating >= 6) return 'warning';
    return 'danger';
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };
  
  const handleLogout = () => {
    logout();
    navigate('/');
  };
  
  if (!user) {
    return (
      <Container className="text-center py-5">
        <Alert variant="warning">
          <Alert.Heading>Not Logged In</Alert.Heading>
          <p>Please login to view your profile.</p>
          <Link to="/login" className="btn btn-primary">
            Go to Login
          </Link>
        </Alert>
      </Container>
    );
  }
  
  return (
    <Container>
      {/* Profile Header */}
      <Row className="mb-4">
        <Col>
          <Card className="shadow-sm">
            <Card.Body>
              <Row className="align-items-center">
                <Col xs="auto">
                  <div className="rounded-circle bg-primary p-3">
                    <PersonCircle size={48} className="text-white" />
                  </div>
                </Col>
                <Col>
                  <h2 className="mb-1">{user.username}</h2>
                  <p className="text-muted mb-2">
                    <Calendar className="me-1" />
                    Member since {formatDate(user.createdAt)}
                  </p>
                  <Badge bg="info" className="me-2">User</Badge>
                  <Badge bg="secondary">ID: {user.userId}</Badge>
                </Col>
                <Col xs="auto">
                  <Button variant="outline-danger" onClick={handleLogout}>
                    Logout
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Stats Overview */}
      <Row className="mb-4">
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="d-flex justify-content-center align-items-center mb-3">
                <div className="rounded-circle bg-primary bg-opacity-10 p-3">
                  <Star size={24} className="text-primary" />
                </div>
              </div>
              <Card.Title className="h2 mb-1">
                {userStats.totalRatings}
              </Card.Title>
              <Card.Text className="text-muted mb-0">
                Ratings Given
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="d-flex justify-content-center align-items-center mb-3">
                <div className="rounded-circle bg-success bg-opacity-10 p-3">
                  <Bookmark size={24} className="text-success" />
                </div>
              </div>
              <Card.Title className="h2 mb-1">
                {userStats.totalBookmarks}
              </Card.Title>
              <Card.Text className="text-muted mb-0">
                Bookmarks
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="d-flex justify-content-center align-items-center mb-3">
                <div className="rounded-circle bg-warning bg-opacity-10 p-3">
                  <Pen size={24} className="text-warning" />
                </div>
              </div>
              <Card.Title className="h2 mb-1">
                {userStats.totalNotes}
              </Card.Title>
              <Card.Text className="text-muted mb-0">
                Notes
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <div className="d-flex justify-content-center align-items-center mb-3">
                <div className="rounded-circle bg-info bg-opacity-10 p-3">
                  <Search size={24} className="text-info" />
                </div>
              </div>
              <Card.Title className="h2 mb-1">
                {userStats.totalSearches}
              </Card.Title>
              <Card.Text className="text-muted mb-0">
                Searches
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Detailed Tabs */}
      <Tab.Container defaultActiveKey="activity">
        <Row>
          <Col lg={3}>
            <Card className="mb-4">
              <Card.Body className="p-0">
                <Nav variant="pills" className="flex-column">
                  <Nav.Item>
                    <Nav.Link eventKey="activity">
                      <Activity className="me-2" />
                      Activity
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="ratings">
                      <Star className="me-2" />
                      My Ratings
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="bookmarks">
                      <Bookmark className="me-2" />
                      Bookmarks
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="notes">
                      <Pen className="me-2" />
                      My Notes
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="history">
                      <Search className="me-2" />
                      Search History
                    </Nav.Link>
                  </Nav.Item>
                </Nav>
              </Card.Body>
            </Card>
          </Col>
          
          <Col lg={9}>
            <Tab.Content>
              {/* Activity Tab */}
              <Tab.Pane eventKey="activity">
                <Card>
                  <Card.Body>
                    <Card.Title className="d-flex align-items-center mb-4">
                      <Activity className="me-2" />
                      Recent Activity
                    </Card.Title>
                    
                    {loading ? (
                      <div className="text-center py-4">
                        <Spinner animation="border" variant="primary" />
                      </div>
                    ) : (
                      <ListGroup variant="flush">
                        {recentRatings.map((rating) => (
                          <ListGroup.Item key={rating.ratingId}>
                            <div className="d-flex justify-content-between align-items-center">
                              <div>
                                <Badge bg={getRatingColor(rating.rating)} className="me-2">
                                  {rating.rating}/10
                                </Badge>
                                <span>You rated </span>
                                <Link 
                                  to={`/titles/${rating.titleTConst}`}
                                  className="ms-1 text-decoration-none fw-bold"
                                >
                                  {rating.titleDetails?.primaryTitle || `Title ${rating.titleTConst}`}
                                </Link>
                              </div>
                              <small className="text-muted">
                                {formatDate(rating.ratedAt)}
                              </small>
                            </div>
                          </ListGroup.Item>
                        ))}
                        
                        {recentBookmarks.map((bookmark) => (
                          <ListGroup.Item key={bookmark.bookmarkId}>
                            <div className="d-flex justify-content-between align-items-center">
                              <div>
                                <Badge bg={bookmark.bookmarkType === 'title' ? 'primary' : 'success'} className="me-2">
                                  {bookmark.bookmarkType}
                                </Badge>
                                <span>You bookmarked </span>
                                <Link 
                                  to={getBookmarkLink(bookmark)}
                                  className="ms-1 text-decoration-none fw-bold"
                                >
                                  {getBookmarkDisplayName(bookmark)}
                                </Link>
                              </div>
                              <small className="text-muted">
                                {formatDate(bookmark.createdAt)}
                              </small>
                            </div>
                          </ListGroup.Item>
                        ))}
                        
                        {recentRatings.length === 0 && recentBookmarks.length === 0 && (
                          <ListGroup.Item className="text-center py-4 text-muted">
                            No recent activity
                          </ListGroup.Item>
                        )}
                      </ListGroup>
                    )}
                  </Card.Body>
                </Card>
              </Tab.Pane>
              
              {/* Ratings Tab */}
              <Tab.Pane eventKey="ratings">
                <Card>
                  <Card.Body>
                    <Card.Title className="d-flex justify-content-between align-items-center mb-4">
                      <span>
                        <Star className="me-2" />
                        My Ratings ({recentRatings.length})
                      </span>
                      <Badge bg="primary">
                        Average: {userStats.averageRating}/10
                      </Badge>
                    </Card.Title>
                    
                    {loading ? (
                      <div className="text-center py-4">
                        <Spinner animation="border" variant="primary" />
                      </div>
                    ) : recentRatings.length === 0 ? (
                      <Alert variant="info">
                        <Alert.Heading>No Ratings Yet</Alert.Heading>
                        <p>
                          You haven't rated any titles yet.
                        </p>
                        <Link to="/titles" className="btn btn-primary">
                          Browse Titles
                        </Link>
                      </Alert>
                    ) : (
                      <div className="table-responsive">
                        <table className="table table-hover">
                          <thead>
                            <tr>
                              <th>Rating</th>
                              <th>Title</th>
                              <th>Date</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {recentRatings.map((rating) => (
                              <tr key={rating.ratingId}>
                                <td>
                                  {editingRatingId === rating.ratingId ? (
                                    <InputGroup size="sm" style={{ width: '120px' }}>
                                      <Form.Control
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={editingRatingValue}
                                        onChange={(e) => setEditingRatingValue(parseInt(e.target.value) || 1)}
                                      />
                                      <Button 
                                        variant="success"
                                        size="sm"
                                        onClick={() => handleEditRatingSave(rating.ratingId)}
                                      >
                                        <Check size={12} />
                                      </Button>
                                      <Button 
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => setEditingRatingId(null)}
                                      >
                                        <X size={12} />
                                      </Button>
                                    </InputGroup>
                                  ) : (
                                    <Badge bg={getRatingColor(rating.rating)}>
                                      {rating.rating}/10
                                    </Badge>
                                  )}
                                </td>
                                <td>
                                  <Link 
                                    to={`/titles/${rating.titleTConst}`}
                                    className="text-decoration-none"
                                  >
                                    {rating.titleDetails?.primaryTitle || `Title ${rating.titleTConst}`}
                                  </Link>
                                </td>
                                <td>
                                  {formatDate(rating.ratedAt)}
                                </td>
                                <td>
                                  <div className="d-flex gap-1">
                                    <Button
                                      variant="outline-primary"
                                      size="sm"
                                      onClick={() => handleEditRatingStart(rating)}
                                    >
                                      <Pencil size={12} />
                                    </Button>
                                    <Button
                                      variant="outline-danger"
                                      size="sm"
                                      onClick={() => confirmDelete('rating', rating.ratingId, `Rating for ${rating.titleDetails?.primaryTitle || rating.titleTConst}`)}
                                    >
                                      <Trash size={12} />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    
                    <div className="d-flex justify-content-between mt-3">
                      <Button 
                        as={Link} 
                        to="/titles" 
                        variant="outline-primary" 
                        size="sm"
                      >
                        Rate More Titles
                      </Button>
                      {recentRatings.length > 0 && (
                        <Button 
                          as={Link} 
                          to="/ratings" 
                          variant="primary" 
                          size="sm"
                        >
                          View All Ratings
                        </Button>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Tab.Pane>
              
              {/* Bookmarks Tab */}
              <Tab.Pane eventKey="bookmarks">
                <Card>
                  <Card.Body>
                    <Card.Title className="mb-4">
                      <Bookmark className="me-2" />
                      My Bookmarks ({recentBookmarks.length})
                    </Card.Title>
                    
                    {loading ? (
                      <div className="text-center py-4">
                        <Spinner animation="border" variant="primary" />
                      </div>
                    ) : recentBookmarks.length === 0 ? (
                      <Alert variant="info">
                        <Alert.Heading>No Bookmarks Yet</Alert.Heading>
                        <p>
                          You haven't bookmarked any titles or persons yet.
                        </p>
                        <Link to="/titles" className="btn btn-primary">
                          Browse Titles
                        </Link>
                      </Alert>
                    ) : (
                      <Row xs={1} md={2} className="g-3">
                        {recentBookmarks.map((bookmark) => (
                          <Col key={bookmark.bookmarkId}>
                            <Card className="h-100">
                              <Card.Body>
                                <div className="d-flex justify-content-between align-items-start mb-2">
                                  <Badge bg={
                                    bookmark.bookmarkType === 'title' ? 'primary' : 'success'
                                  }>
                                    {bookmark.bookmarkType === 'title' ? <Film size={12} /> : <Person size={12} />}
                                    {bookmark.bookmarkType}
                                  </Badge>
                                  <small className="text-muted">
                                    {formatDate(bookmark.createdAt)}
                                  </small>
                                </div>
                                
                                <Card.Title className="h6 mb-2">
                                  <Link 
                                    to={getBookmarkLink(bookmark)}
                                    className="text-decoration-none"
                                  >
                                    {getBookmarkDisplayName(bookmark)}
                                  </Link>
                                </Card.Title>
                                
                                {bookmark.notes && (
                                  <Card.Text className="small text-muted mb-3">
                                    <em>"{bookmark.notes}"</em>
                                  </Card.Text>
                                )}
                                
                                <div className="d-flex gap-2">
                                  <Button
                                    as={Link}
                                    to={getBookmarkLink(bookmark)}
                                    variant="outline-primary"
                                    size="sm"
                                  >
                                    View Details
                                  </Button>
                                  <Button
                                    variant="outline-danger"
                                    size="sm"
                                    onClick={() => confirmDelete('bookmark', bookmark.bookmarkId, getBookmarkDisplayName(bookmark))}
                                  >
                                    <Trash size={12} />
                                  </Button>
                                </div>
                              </Card.Body>
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    )}
                    
                    <div className="d-flex justify-content-between mt-3">
                      <Button 
                        as={Link} 
                        to="/titles" 
                        variant="outline-primary" 
                        size="sm"
                      >
                        Browse Titles
                      </Button>
                      {recentBookmarks.length > 0 && (
                        <Button 
                          as={Link} 
                          to="/bookmarks" 
                          variant="primary" 
                          size="sm"
                        >
                          View All Bookmarks
                        </Button>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Tab.Pane>
              
              {/* Notes Tab */}
              <Tab.Pane eventKey="notes">
                <Card>
                  <Card.Body>
                    <Card.Title className="mb-4">
                      <Pen className="me-2" />
                      My Notes ({recentNotes.length})
                    </Card.Title>
                    
                    {loading ? (
                      <div className="text-center py-4">
                        <Spinner animation="border" variant="primary" />
                      </div>
                    ) : recentNotes.length === 0 ? (
                      <Alert variant="info">
                        <Alert.Heading>No Notes Yet</Alert.Heading>
                        <p>
                          You haven't created any notes yet. Add notes to titles 
                          to remember your thoughts and reviews.
                        </p>
                        <Link to="/titles" className="btn btn-primary">
                          Browse Titles
                        </Link>
                      </Alert>
                    ) : (
                      <Row xs={1} className="g-3">
                        {recentNotes.map((note) => (
                          <Col key={note.noteId}>
                            <Card>
                              <Card.Body>
                                <div className="d-flex justify-content-between align-items-start mb-2">
                                  <Card.Title className="h6 mb-0">
                                    <Link 
                                      to={`/titles/${note.titleTConst}`}
                                      className="text-decoration-none"
                                    >
                                      {note.titleDetails?.primaryTitle || `Title ${note.titleTConst}`}
                                    </Link>
                                  </Card.Title>
                                  <small className="text-muted">
                                    {formatDate(note.updatedAt)}
                                  </small>
                                </div>
                                
                                <Card.Text className="mb-3">
                                  {note.noteText}
                                </Card.Text>
                                
                                <div className="d-flex gap-2">
                                  <Button
                                    as={Link}
                                    to={`/titles/${note.titleTConst}`}
                                    variant="outline-primary"
                                    size="sm"
                                  >
                                    View Title
                                  </Button>
                                  <Button
                                    variant="outline-secondary"
                                    size="sm"
                                    onClick={() => handleEditNoteStart(note)}
                                  >
                                    <Pencil size={12} /> Edit
                                  </Button>
                                  <Button
                                    variant="outline-danger"
                                    size="sm"
                                    onClick={() => confirmDelete('note', note.noteId, `Note for ${note.titleDetails?.primaryTitle || note.titleTConst}`)}
                                  >
                                    <Trash size={12} />
                                  </Button>
                                </div>
                              </Card.Body>
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    )}
                    
                    <div className="d-flex justify-content-between mt-3">
                      <Button 
                        as={Link} 
                        to="/titles" 
                        variant="outline-primary" 
                        size="sm"
                      >
                        Browse Titles
                      </Button>
                      {recentNotes.length > 0 && (
                        <Button 
                          as={Link} 
                          to="/notes" 
                          variant="primary" 
                          size="sm"
                        >
                          View All Notes
                        </Button>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Tab.Pane>
              
              {/* Search History Tab - UPDATED WITH CLEAR BUTTON */}
              <Tab.Pane eventKey="history">
                <Card>
                  <Card.Body>
                    <Card.Title className="mb-4">
                      <Search className="me-2" />
                      Search History ({recentSearches.length})
                    </Card.Title>
                    
                    {loading ? (
                      <div className="text-center py-4">
                        <Spinner animation="border" variant="primary" />
                      </div>
                    ) : recentSearches.length === 0 ? (
                      <Alert variant="info">
                        <Alert.Heading>No Search History</Alert.Heading>
                        <p>
                          You haven't performed any searches yet. Start exploring 
                          our database.
                        </p>
                        <Link to="/search" className="btn btn-primary">
                          Start Searching
                        </Link>
                      </Alert>
                    ) : (
                      <>
                        <ListGroup variant="flush">
                          {recentSearches.map((search) => (
                            <ListGroup.Item key={search.searchId}>
                              <div className="d-flex justify-content-between align-items-center">
                                <div>
                                  <Badge bg="secondary" className="me-2">
                                    {search.searchType}
                                  </Badge>
                                  <span>{search.searchQuery}</span>
                                  {search.searchResultsCount !== undefined && (
                                    <Badge bg="info" className="ms-2">
                                      {search.searchResultsCount} results
                                    </Badge>
                                  )}
                                </div>
                                <small className="text-muted">
                                  {formatDate(search.searchedAt)}
                                </small>
                              </div>
                            </ListGroup.Item>
                          ))}
                        </ListGroup>
                        
                        <div className="d-flex justify-content-between mt-4">
                          <Button 
                            variant="outline-danger"
                            onClick={() => setShowClearHistoryModal(true)}
                            disabled={recentSearches.length === 0}
                          >
                            <Trash2 className="me-2" />
                            Clear All Search History
                          </Button>
                          <Button 
                            as={Link} 
                            to="/search" 
                            variant="primary"
                          >
                            <Search className="me-2" />
                            New Search
                          </Button>
                        </div>
                      </>
                    )}
                  </Card.Body>
                </Card>
              </Tab.Pane>
            </Tab.Content>
          </Col>
        </Row>
      </Tab.Container>
      
      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete "{itemToDelete.title}"?
          <br />
          <small className="text-muted">This action cannot be undone.</small>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={executeDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Clear Search History Modal */}
      <Modal show={showClearHistoryModal} onHide={() => setShowClearHistoryModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Clear Search History</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="warning">
            <Alert.Heading>Warning</Alert.Heading>
            <p>
              Are you sure you want to clear all your search history?
            </p>
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowClearHistoryModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleClearSearchHistory}>
            <Trash2 className="me-2" />
            Clear All History
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Note Edit Modal */}
      <Modal show={showNoteModal} onHide={() => {
        setShowNoteModal(false);
        setEditingNote(null);
        setNewNoteText('');
      }}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingNote ? 'Edit Note' : 'Add Note'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>
              {editingNote ? `Note for ${editingNote.titleDetails?.primaryTitle || editingNote.titleTConst}` : 'Enter your note'}
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              placeholder="Add your thoughts, reviews, or reminders..."
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => {
              setShowNoteModal(false);
              setEditingNote(null);
              setNewNoteText('');
            }}
          >
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={editingNote ? handleEditNoteSave : () => {}}
            disabled={!newNoteText.trim()}
          >
            {editingNote ? 'Update Note' : 'Save Note'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default UserProfilePage;