// src/pages/BookmarksPage.jsx - FIXED VERSION
import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  Tab,
  Nav,
  Spinner,
  Alert,
  Dropdown,
  Form,
  Modal,
  Tabs,
  InputGroup
} from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkFill, Folder, Tag, Search, Film, Person } from 'react-bootstrap-icons';
import { userBookmarksAPI, titlesAPI, personsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';

const BookmarksPage = () => {
  const { user } = useAuth();
  const { callApi, loading } = useApi();
  
  const [bookmarks, setBookmarks] = useState([]);
  const [titleDetails, setTitleDetails] = useState({});
  const [personDetails, setPersonDetails] = useState({});
  const [folders, setFolders] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingBookmark, setEditingBookmark] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [notes, setNotes] = useState('');
  
  useEffect(() => {
    if (user) {
      fetchBookmarks();
    }
  }, [user]);
  
  const fetchBookmarks = async () => {
    const result = await callApi(() => 
      userBookmarksAPI.getUserBookmarks(user.userId)
    );
    
    if (result.success && result.data) {
      const allBookmarks = Array.isArray(result.data) ? result.data : [];
      setBookmarks(allBookmarks);
      
      // Extract unique folders
      const uniqueFolders = [...new Set(allBookmarks.map(b => b.folder || 'General'))];
      setFolders(uniqueFolders);
      
      // Fetch details for bookmarks
      fetchBookmarkDetails(allBookmarks);
    }
  };
  
  const fetchBookmarkDetails = async (bookmarkList) => {
    const newTitleDetails = { ...titleDetails };
    const newPersonDetails = { ...personDetails };
    
    for (const bookmark of bookmarkList) {
      if (bookmark.bookmarkType === 'title' && bookmark.titleTConst) {
        if (!newTitleDetails[bookmark.titleTConst]) {
          try {
            const titleResult = await titlesAPI.getTitle(bookmark.titleTConst);
            if (titleResult.data) {
              newTitleDetails[bookmark.titleTConst] = titleResult.data;
            }
          } catch (error) {
            console.error('Error fetching title details:', error);
          }
        }
      } else if (bookmark.bookmarkType === 'person' && bookmark.personNConst) {
        if (!newPersonDetails[bookmark.personNConst]) {
          try {
            const personResult = await personsAPI.getPerson(bookmark.personNConst);
            if (personResult.data) {
              newPersonDetails[bookmark.personNConst] = personResult.data;
            }
          } catch (error) {
            console.error('Error fetching person details:', error);
          }
        }
      }
    }
    
    setTitleDetails(newTitleDetails);
    setPersonDetails(newPersonDetails);
  };
  
  const handleDeleteBookmark = async (bookmarkId) => {
    const result = await callApi(() =>
      userBookmarksAPI.deleteUserBookmark(user.userId, bookmarkId),
      'Bookmark removed successfully!'
    );
    
    if (result.success) {
      setBookmarks(prev => prev.filter(b => b.bookmarkId !== bookmarkId));
    }
  };
  
  const handleCreateBookmark = async () => {
    if (!editingBookmark) return;
    
    // In a real implementation, you would call update API
    // For now, update locally
    setBookmarks(prev => prev.map(b => 
      b.bookmarkId === editingBookmark.bookmarkId 
        ? { ...b, folder: editingBookmark.folder, notes: editingBookmark.notes }
        : b
    ));
    
    setShowEditModal(false);
    setEditingBookmark(null);
    setNotes('');
  };
  
  const filteredBookmarks = bookmarks.filter(bookmark => {
    if (activeTab !== 'all' && bookmark.bookmarkType !== activeTab) {
      return false;
    }
    
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const title = bookmark.titleTConst ? titleDetails[bookmark.titleTConst] : null;
      const person = bookmark.personNConst ? personDetails[bookmark.personNConst] : null;
      
      const matchesSearch = 
        (bookmark.notes && bookmark.notes.toLowerCase().includes(searchLower)) ||
        (bookmark.folder && bookmark.folder.toLowerCase().includes(searchLower)) ||
        (title && title.primaryTitle && title.primaryTitle.toLowerCase().includes(searchLower)) ||
        (person && person.primaryName && person.primaryName.toLowerCase().includes(searchLower));
      
      return matchesSearch;
    }
    
    return true;
  });
  
  const getBookmarkItem = (bookmark) => {
    if (bookmark.bookmarkType === 'title') {
      const title = titleDetails[bookmark.titleTConst];
      return {
        title: title ? title.primaryTitle : `Title ${bookmark.titleTConst}`,
        subtitle: title ? `${title.titleType} • ${title.startYear || 'N/A'}` : '',
        link: `/titles/${bookmark.titleTConst}`,
        icon: <Film />
      };
    } else {
      const person = personDetails[bookmark.personNConst];
      return {
        title: person ? person.primaryName : `Person ${bookmark.personNConst}`,
        subtitle: person ? `Actor/Director` : '',
        link: `/persons/${bookmark.personNConst}`,
        icon: <Person />
      };
    }
  };
  
  if (!user) {
    return (
      <Container className="text-center py-5">
        <Alert variant="warning">
          <Alert.Heading>Authentication Required</Alert.Heading>
          <p>Please login to view your bookmarks.</p>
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
        <BookmarkFill className="me-2" />
        My Bookmarks
      </h1>
      
      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title className="h2">
                {bookmarks.length}
              </Card.Title>
              <Card.Text className="text-muted">Total Bookmarks</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title className="h2">
                {bookmarks.filter(b => b.bookmarkType === 'title').length}
              </Card.Title>
              <Card.Text className="text-muted">Movie/TV Bookmarks</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title className="h2">
                {bookmarks.filter(b => b.bookmarkType === 'person').length}
              </Card.Title>
              <Card.Text className="text-muted">Person Bookmarks</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} sm={6} className="mb-3">
          <Card className="text-center h-100">
            <Card.Body>
              <Card.Title className="h2">
                {folders.length}
              </Card.Title>
              <Card.Text className="text-muted">Folders</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Filters and Search */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Search Bookmarks</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <Search />
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search in bookmarks..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Form.Group>
            </Col>
            
            <Col md={3}>
              <Form.Group>
                <Form.Label>Filter by Type</Form.Label>
                <Form.Select
                  value={activeTab}
                  onChange={(e) => setActiveTab(e.target.value)}
                >
                  <option value="all">All Types</option>
                  <option value="title">Titles</option>
                  <option value="person">Persons</option>
                </Form.Select>
              </Form.Group>
            </Col>
            
            <Col md={3} className="d-flex align-items-end">
              <Button
                variant="outline-primary"
                onClick={() => setShowCreateFolderModal(true)}
                className="w-100"
              >
                <Folder className="me-1" />
                New Folder
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      
      {/* Bookmarks List */}
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading bookmarks...</p>
        </div>
      ) : filteredBookmarks.length === 0 ? (
        <Card className="text-center py-5">
          <Card.Body>
            <Bookmark size={48} className="text-muted mb-3" />
            <h4>No bookmarks found</h4>
            <p className="text-muted mb-4">
              {bookmarks.length === 0 
                ? "You haven't bookmarked anything yet."
                : "No bookmarks match your search criteria."
              }
            </p>
            {bookmarks.length === 0 && (
              <div className="d-flex justify-content-center gap-2">
                <Link to="/titles" className="btn btn-primary">
                  Browse Titles
                </Link>
                <Link to="/persons" className="btn btn-outline-primary">
                  Browse Persons
                </Link>
              </div>
            )}
          </Card.Body>
        </Card>
      ) : (
        <Row xs={1} md={2} lg={3} className="g-4">
          {filteredBookmarks.map((bookmark) => {
            const item = getBookmarkItem(bookmark);
            
            return (
              <Col key={bookmark.bookmarkId}>
                <Card className="h-100">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <Badge bg={bookmark.bookmarkType === 'title' ? 'primary' : 'success'}>
                        {bookmark.bookmarkType}
                      </Badge>
                      <small className="text-muted">
                        {new Date(bookmark.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                    
                    <div className="d-flex align-items-center mb-3">
                      <div className="me-3 text-primary">
                        {item.icon}
                      </div>
                      <div>
                        <Card.Title className="h6 mb-1">
                          <Link to={item.link} className="text-decoration-none">
                            {item.title}
                          </Link>
                        </Card.Title>
                        <Card.Subtitle className="text-muted small">
                          {item.subtitle}
                        </Card.Subtitle>
                      </div>
                    </div>
                    
                    {bookmark.folder && (
                      <div className="d-flex align-items-center mb-2">
                        <Folder size={12} className="me-1 text-muted" />
                        <small className="text-muted">{bookmark.folder}</small>
                      </div>
                    )}
                    
                    {bookmark.notes && (
                      <Card.Text className="small text-muted mb-3">
                        {bookmark.notes.length > 100 
                          ? `${bookmark.notes.substring(0, 100)}...` 
                          : bookmark.notes
                        }
                      </Card.Text>
                    )}
                    
                    <div className="d-flex gap-2">
                      <Button
                        as={Link}
                        to={item.link}
                        variant="outline-primary"
                        size="sm"
                      >
                        View Details
                      </Button>
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => {
                          setEditingBookmark(bookmark);
                          setNotes(bookmark.notes || '');
                          setShowEditModal(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDeleteBookmark(bookmark.bookmarkId)}
                      >
                        Remove
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
      
      {/* Create Folder Modal */}
      <Modal show={showCreateFolderModal} onHide={() => setShowCreateFolderModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create New Folder</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Folder Name</Form.Label>
            <Form.Control
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Enter folder name (e.g., Favorites, Watchlist)"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCreateFolderModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={() => {
              if (newFolderName.trim()) {
                setFolders(prev => [...prev, newFolderName.trim()]);
                setNewFolderName('');
                setShowCreateFolderModal(false);
              }
            }}
          >
            Create Folder
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Edit Bookmark Modal */}
      <Modal show={showEditModal} onHide={() => {
        setShowEditModal(false);
        setEditingBookmark(null);
        setNotes('');
      }}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Bookmark</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editingBookmark && (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Folder</Form.Label>
                <Form.Select
                  value={editingBookmark.folder || 'General'}
                  onChange={(e) => setEditingBookmark(prev => ({
                    ...prev,
                    folder: e.target.value
                  }))}
                >
                  <option value="General">General</option>
                  {folders.map(folder => (
                    <option key={folder} value={folder}>{folder}</option>
                  ))}
                </Form.Select>
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Notes</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about this bookmark..."
                />
                <Form.Text className="text-muted">
                  {notes.length}/500 characters
                </Form.Text>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => {
            setShowEditModal(false);
            setEditingBookmark(null);
            setNotes('');
          }}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => {
            if (editingBookmark) {
              const updatedBookmark = {
                ...editingBookmark,
                notes: notes,
                folder: editingBookmark.folder || 'General'
              };
              setEditingBookmark(updatedBookmark);
              handleCreateBookmark();
            }
          }}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default BookmarksPage;