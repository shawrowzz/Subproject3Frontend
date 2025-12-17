// src/pages/NotesPage.jsx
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
  Dropdown
} from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Pen, PenFill, Search, SortAlphaDown, SortAlphaUp, Calendar, Trash, Pencil } from 'react-bootstrap-icons';
import { userNotesAPI, titlesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';
import usePagination from '../hooks/usePagination';

const NotesPage = () => {
  const { user } = useAuth();
  const { callApi, loading } = useApi();
  const { page, pageSize, totalItems, totalPages, setPage, setTotalItems } = 
    usePagination(0, 15);
  
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [titleDetails, setTitleDetails] = useState({});
  const [filters, setFilters] = useState({
    search: '',
    sortBy: 'updatedAt',
    sortOrder: 'desc'
  });
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [editNoteText, setEditNoteText] = useState('');
  
  useEffect(() => {
    if (user) {
      fetchNotes();
    }
  }, [user, page, pageSize]);
  
  useEffect(() => {
    filterAndSortNotes();
  }, [notes, filters]);
  
  const fetchNotes = async () => {
    const result = await callApi(() => 
      userNotesAPI.getUserNotes(user.userId)
    );
    
    if (result.success) {
      const allNotes = result.data || [];
      setNotes(allNotes);
      setTotalItems(allNotes.length);
      
      // Fetch title details for each note
      fetchTitleDetails(allNotes);
    }
  };
  
  const fetchTitleDetails = async (notesList) => {
    const newDetails = { ...titleDetails };
    
    for (const note of notesList) {
      if (!newDetails[note.titleTConst]) {
        const titleResult = await titlesAPI.getTitle(note.titleTConst);
        if (titleResult.data) {
          newDetails[note.titleTConst] = titleResult.data;
        }
      }
    }
    
    setTitleDetails(newDetails);
  };
  
  const filterAndSortNotes = () => {
    let filtered = [...notes];
    
    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(note => {
        const title = titleDetails[note.titleTConst];
        return (
          note.noteText.toLowerCase().includes(searchLower) ||
          (title && title.primaryTitle?.toLowerCase().includes(searchLower)) ||
          note.titleTConst.toLowerCase().includes(searchLower)
        );
      });
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      let aVal, bVal;
      
      switch (filters.sortBy) {
        case 'title':
          const titleA = titleDetails[a.titleTConst]?.primaryTitle || '';
          const titleB = titleDetails[b.titleTConst]?.primaryTitle || '';
          aVal = titleA.toLowerCase();
          bVal = titleB.toLowerCase();
          break;
        case 'createdAt':
          aVal = new Date(a.createdAt).getTime();
          bVal = new Date(b.createdAt).getTime();
          break;
        case 'updatedAt':
        default:
          aVal = new Date(a.updatedAt).getTime();
          bVal = new Date(b.updatedAt).getTime();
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
    setFilteredNotes(filtered.slice(startIndex, endIndex));
  };
  
  const handleDeleteNote = async () => {
    if (!noteToDelete) return;
    
    const result = await callApi(() =>
      userNotesAPI.deleteUserNote(user.userId, noteToDelete.noteId),
      'Note deleted successfully!'
    );
    
    if (result.success) {
      setNotes(prev => prev.filter(n => n.noteId !== noteToDelete.noteId));
      setShowDeleteModal(false);
      setNoteToDelete(null);
    }
  };
  
  const handleUpdateNote = async () => {
    if (!editingNote || !editNoteText.trim()) return;
    
    const result = await callApi(() =>
      userNotesAPI.updateUserNote(user.userId, editingNote.noteId, editNoteText),
      'Note updated successfully!'
    );
    
    if (result.success) {
      setNotes(prev => prev.map(n => 
        n.noteId === editingNote.noteId 
          ? { ...n, noteText: editNoteText, updatedAt: new Date().toISOString() }
          : n
      ));
      setShowEditModal(false);
      setEditingNote(null);
      setEditNoteText('');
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
      sortBy: 'updatedAt',
      sortOrder: 'desc'
    });
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const truncateText = (text, maxLength = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };
  
  if (!user) {
    return (
      <Container className="text-center py-5">
        <Alert variant="warning">
          <Alert.Heading>Authentication Required</Alert.Heading>
          <p>Please login to view your notes.</p>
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
        <PenFill className="me-2" />
        My Notes
      </h1>
      
      {/* Stats */}
      <Row className="mb-4">
        <Col md={6} lg={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title className="h2">
                {notes.length}
              </Card.Title>
              <Card.Text className="text-muted">Total Notes</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title className="h2">
                {Object.keys(titleDetails).length}
              </Card.Title>
              <Card.Text className="text-muted">Titles with Notes</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title className="h2">
                {notes.reduce((total, note) => total + (note.noteText?.length || 0), 0)}
              </Card.Title>
              <Card.Text className="text-muted">Total Characters</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="text-center">
            <Card.Body>
              <Card.Title className="h2">
                {Math.ceil(notes.reduce((total, note) => total + (note.noteText?.length || 0), 0) / 1000)}
              </Card.Title>
              <Card.Text className="text-muted">Approx. Pages</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={8}>
              <Form.Group>
                <Form.Label>Search Notes</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <Search />
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search in notes or titles..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  />
                </InputGroup>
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
                    <option value="updatedAt">Last Updated</option>
                    <option value="createdAt">Date Created</option>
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
      
      {/* Notes List */}
      {loading && page === 0 ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading notes...</p>
        </div>
      ) : filteredNotes.length === 0 ? (
        <Card className="text-center py-5">
          <Card.Body>
            <Pen size={48} className="text-muted mb-3" />
            <h4>No notes found</h4>
            <p className="text-muted mb-4">
              {notes.length === 0 
                ? "You haven't created any notes yet."
                : "Try adjusting your filters."
              }
            </p>
            {notes.length === 0 && (
              <Link to="/titles" className="btn btn-primary">
                Browse Titles to Add Notes
              </Link>
            )}
          </Card.Body>
        </Card>
      ) : (
        <>
          <Row xs={1} className="g-4 mb-4">
            {filteredNotes.map((note) => {
              const title = titleDetails[note.titleTConst];
              
              return (
                <Col key={note.noteId}>
                  <Card>
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <Card.Title className="h6 mb-0">
                          <Link 
                            to={`/titles/${note.titleTConst}`}
                            className="text-decoration-none"
                          >
                            {title ? title.primaryTitle : `Title ${note.titleTConst}`}
                          </Link>
                        </Card.Title>
                        
                        <Dropdown>
                          <Dropdown.Toggle variant="outline-secondary" size="sm">
                            <Pencil size={16} />
                          </Dropdown.Toggle>
                          <Dropdown.Menu>
                            <Dropdown.Item
                              onClick={() => {
                                setEditingNote(note);
                                setEditNoteText(note.noteText);
                                setShowEditModal(true);
                              }}
                            >
                              Edit Note
                            </Dropdown.Item>
                            <Dropdown.Divider />
                            <Dropdown.Item
                              className="text-danger"
                              onClick={() => {
                                setNoteToDelete(note);
                                setShowDeleteModal(true);
                              }}
                            >
                              <Trash className="me-1" />
                              Delete Note
                            </Dropdown.Item>
                          </Dropdown.Menu>
                        </Dropdown>
                      </div>
                      
                      {title && (
                        <div className="d-flex flex-wrap gap-1 mb-3">
                          {title.titleType && (
                            <Badge bg="secondary">{title.titleType}</Badge>
                          )}
                          {title.startYear && (
                            <Badge bg="info">{title.startYear}</Badge>
                          )}
                        </div>
                      )}
                      
                      <Card.Text className="mb-4">
                        {truncateText(note.noteText, 300)}
                      </Card.Text>
                      
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="d-flex gap-3">
                          <small className="text-muted">
                            <Calendar className="me-1" />
                            Created: {formatDate(note.createdAt)}
                          </small>
                          {note.updatedAt !== note.createdAt && (
                            <small className="text-muted">
                              Updated: {formatDate(note.updatedAt)}
                            </small>
                          )}
                        </div>
                        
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
                            onClick={() => {
                              setEditingNote(note);
                              setEditNoteText(note.noteText);
                              setShowEditModal(true);
                            }}
                          >
                            Edit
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
          <Modal.Title>Delete Note</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete this note?</p>
          {noteToDelete && (
            <Card className="mb-3">
              <Card.Body>
                <Card.Text>{truncateText(noteToDelete.noteText, 200)}</Card.Text>
              </Card.Body>
            </Card>
          )}
          <p className="text-danger">
            This action cannot be undone.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteNote}>
            Delete Note
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Edit Note Modal */}
      <Modal 
        show={showEditModal} 
        onHide={() => {
          setShowEditModal(false);
          setEditingNote(null);
          setEditNoteText('');
        }}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>Edit Note</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editingNote && (
            <>
              <Form.Group className="mb-3">
                <Form.Label>
                  Note for {titleDetails[editingNote.titleTConst]?.primaryTitle || `Title ${editingNote.titleTConst}`}
                </Form.Label>
                <Form.Control
                  as="textarea"
                  rows={8}
                  value={editNoteText}
                  onChange={(e) => setEditNoteText(e.target.value)}
                  placeholder="Enter your note..."
                />
              </Form.Group>
              
              <div className="d-flex justify-content-between align-items-center">
                <small className="text-muted">
                  Characters: {editNoteText.length}
                </small>
                <small className="text-muted">
                  Last updated: {formatDate(editingNote.updatedAt)}
                </small>
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="secondary" 
            onClick={() => {
              setShowEditModal(false);
              setEditingNote(null);
              setEditNoteText('');
            }}
          >
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleUpdateNote}
            disabled={!editNoteText.trim()}
          >
            Update Note
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default NotesPage;