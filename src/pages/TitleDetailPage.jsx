// src/pages/TitleDetailPage.jsx - FIXED VERSION
import React, { useState, useEffect } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Badge,
  Button,
  Tab,
  Nav,
  Spinner,
  Alert,
  ListGroup,
  Form,
  Modal,
  Image
} from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  Star, 
  StarFill, 
  Bookmark, 
  BookmarkFill,
  People,
  Film,
  Pen,
  InfoCircle
} from 'react-bootstrap-icons';
import { titlesAPI, userRatingsAPI, userBookmarksAPI, userNotesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';

const TitleDetailPage = () => {
  const { tconst } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { callApi, loading } = useApi();
  
  const [title, setTitle] = useState(null);
  const [cast, setCast] = useState([]);
  const [genres, setGenres] = useState([]);
  const [rating, setRating] = useState(null);
  const [akas, setAkas] = useState([]);
  const [episodes, setEpisodes] = useState([]);
  const [userRating, setUserRating] = useState(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [userNotes, setUserNotes] = useState([]);
  const [omdbData, setOmdbData] = useState(null);
  const [titleNotFound, setTitleNotFound] = useState(false);
  
  // Modal states
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newNote, setNewNote] = useState('');
  const [editingNote, setEditingNote] = useState(null);
  
  useEffect(() => {
    if (tconst) {
      fetchTitleData();
      if (isAuthenticated) {
        fetchUserData();
      }
    }
  }, [tconst, isAuthenticated, user]);
  
  const fetchTitleData = async () => {
    try {
      // FIRST: Try to fetch OMDb data (plot and poster)
      await fetchOmdbData();
      
      // SECOND: Try to fetch basic title info
      const titleResult = await callApi(() => titlesAPI.getTitle(tconst));
      
      if (titleResult.success && titleResult.data) {
        setTitle(titleResult.data);
        
        // Fetch additional data
        await Promise.all([
          fetchCast(),
          fetchGenres(),
          fetchRating(),
          fetchAkas(),
          fetchEpisodes()
        ]);
      } else {
        // Title not found in main title table, but we might have OMDb data
        setTitleNotFound(true);
      }
    } catch (error) {
      console.error('Error fetching title data:', error);
      setTitleNotFound(true);
    }
  };
  
  const fetchOmdbData = async () => {
    try {
      const result = await callApi(() => titlesAPI.getTitleOmdbData(tconst));
      if (result.success && result.data) {
        setOmdbData(result.data);
      }
    } catch (error) {
      console.error('Error fetching OMDb data:', error);
    }
  };
  
  const fetchCast = async () => {
    try {
      const result = await callApi(() => titlesAPI.getTitleCast(tconst));
      if (result.success) setCast(result.data);
    } catch (error) {
      console.error('Error fetching cast:', error);
    }
  };
  
  const fetchGenres = async () => {
    try {
      const result = await callApi(() => titlesAPI.getTitleGenres(tconst));
      if (result.success) setGenres(result.data);
    } catch (error) {
      console.error('Error fetching genres:', error);
    }
  };
  
  const fetchRating = async () => {
    try {
      const result = await callApi(() => titlesAPI.getTitleRating(tconst));
      if (result.success) setRating(result.data);
    } catch (error) {
      console.error('Error fetching rating:', error);
    }
  };
  
  const fetchAkas = async () => {
    try {
      const result = await callApi(() => titlesAPI.getTitleAkas(tconst));
      if (result.success) setAkas(result.data);
    } catch (error) {
      console.error('Error fetching akas:', error);
    }
  };
  
  const fetchEpisodes = async () => {
    try {
      const result = await callApi(() => titlesAPI.getTitleEpisodes(tconst));
      if (result.success) setEpisodes(result.data);
    } catch (error) {
      console.error('Error fetching episodes:', error);
    }
  };
  
  const fetchUserData = async () => {
    if (!user) return;
    
    try {
      // Fetch user rating
      const ratingResult = await callApi(() => 
        userRatingsAPI.getUserRatings(user.userId)
      );
      if (ratingResult.success) {
        const userRatingForTitle = ratingResult.data.find(r => r.titleTConst === tconst);
        setUserRating(userRatingForTitle);
      }
      
      // Check if bookmarked
      const bookmarksResult = await callApi(() => 
        userBookmarksAPI.getUserBookmarks(user.userId)
      );
      if (bookmarksResult.success) {
        const isBooked = bookmarksResult.data.some(b => 
          b.titleTConst === tconst && b.bookmarkType === 'title'
        );
        setIsBookmarked(isBooked);
      }
      
      // Fetch user notes
      const notesResult = await callApi(() => 
        userNotesAPI.getUserNotes(user.userId)
      );
      if (notesResult.success) {
        const titleNotes = notesResult.data.filter(n => n.titleTConst === tconst);
        setUserNotes(titleNotes);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };
  
  const handleRate = async () => {
    if (!user) return;
    
    try {
      const result = await callApi(() =>
        userRatingsAPI.createUserRating(user.userId, {
          titleTConst: tconst,
          rating: newRating
        }),
        'Rating submitted successfully!'
      );
      
      if (result.success) {
        setUserRating(result.data);
        setShowRatingModal(false);
        // Refresh rating from database
        await fetchRating();
      }
    } catch (error) {
      console.error('Error submitting rating:', error);
    }
  };
  
  const handleToggleBookmark = async () => {
    if (!user) return;
    
    try {
      if (isBookmarked) {
        // Find and remove bookmark
        const bookmarksResult = await callApi(() => 
          userBookmarksAPI.getUserBookmarks(user.userId)
        );
        if (bookmarksResult.success) {
          const bookmark = bookmarksResult.data.find(b => 
            b.titleTConst === tconst
          );
          if (bookmark) {
            await callApi(() =>
              userBookmarksAPI.deleteUserBookmark(user.userId, bookmark.bookmarkId),
              'Removed from bookmarks'
            );
            setIsBookmarked(false);
          }
        }
      } else {
        const result = await callApi(() =>
          userBookmarksAPI.createUserBookmark(user.userId, {
            titleTConst: tconst,
            bookmarkType: 'title',
            folder: 'Favorites',
            notes: ''
          }),
          'Added to bookmarks!'
        );
        
        if (result.success) {
          setIsBookmarked(true);
        }
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };
  
  const handleSaveNote = async () => {
    if (!user || !newNote.trim()) return;
    
    try {
      if (editingNote) {
        const result = await callApi(() =>
          userNotesAPI.updateUserNote(user.userId, editingNote.noteId, {
            noteText: newNote
          }),
          'Note updated successfully!'
        );
        
        if (result.success) {
          setUserNotes(prev => prev.map(note => 
            note.noteId === editingNote.noteId 
              ? { ...note, noteText: newNote, updatedAt: new Date() }
              : note
          ));
          setEditingNote(null);
        }
      } else {
        const result = await callApi(() =>
          userNotesAPI.createUserNote(user.userId, {
            titleTConst: tconst,
            noteText: newNote
          }),
          'Note saved successfully!'
        );
        
        if (result.success) {
          setUserNotes(prev => [...prev, result.data]);
        }
      }
      
      setShowNoteModal(false);
      setNewNote('');
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };
  
  const handleDeleteNote = async (noteId) => {
    if (!user) return;
    
    try {
      const result = await callApi(() =>
        userNotesAPI.deleteUserNote(user.userId, noteId),
        'Note deleted successfully!'
      );
      
      if (result.success) {
        setUserNotes(prev => prev.filter(note => note.noteId !== noteId));
      }
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };
  
  const handleEditNote = (note) => {
    setEditingNote(note);
    setNewNote(note.noteText);
    setShowNoteModal(true);
  };
  
  const formatRuntime = (minutes) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };
  
  // If we have OMDb data but no title data, still show something
  const displayTitle = omdbData?.title || title?.primaryTitle || 'Unknown Title';
  const displayType = omdbData?.type || title?.titleType || 'Unknown';
  const displayYear = omdbData?.released?.split(' ').pop() || title?.startYear || 'N/A';
  
  if (loading && !omdbData) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading title details...</p>
      </Container>
    );
  }
  
  // Show page even if only OMDb data exists
  if (titleNotFound && !omdbData) {
    return (
      <Container>
        <Alert variant="danger">
          <Alert.Heading>Title Not Found</Alert.Heading>
          <p>The title you're looking for doesn't exist in our database.</p>
          <div className="mt-3">
            <Link to="/titles" className="btn btn-primary me-2">
              Browse Titles
            </Link>
            <Link to="/titles/omdb-movies" className="btn btn-outline-primary">
              Browse Movies with Posters
            </Link>
          </div>
        </Alert>
      </Container>
    );
  }
  
  return (
    <Container>
      {/* Title Header */}
      <Row className="mb-4">
        <Col md={8}>
          <div className="d-flex align-items-start mb-3">
            <h1 className="me-3">{displayTitle}</h1>
            {title?.isAdult && (
              <Badge bg="danger" className="align-self-center">18+</Badge>
            )}
            {titleNotFound && (
              <Badge bg="warning" className="align-self-center ms-2">OMDb Data Only</Badge>
            )}
          </div>
          
          <div className="d-flex flex-wrap gap-3 mb-4">
            <div className="d-flex align-items-center">
              <Calendar className="me-2 text-muted" />
              <span>
                {displayYear}
                {title?.endYear && ` - ${title.endYear}`}
              </span>
            </div>
            
            <div className="d-flex align-items-center">
              <Clock className="me-2 text-muted" />
              <span>{title ? formatRuntime(title.runtimeMinutes) : omdbData?.runtime || 'N/A'}</span>
            </div>
            
            <div className="d-flex align-items-center">
              <Film className="me-2 text-muted" />
              <span className="text-capitalize">{displayType}</span>
            </div>
            
            {rating && (
              <div className="d-flex align-items-center">
                <StarFill className="me-2 text-warning" />
                <span>
                  <strong>{rating.averageRating}</strong>/10 
                  <span className="text-muted ms-1">
                    ({rating.numVotes.toLocaleString()} votes)
                  </span>
                </span>
              </div>
            )}
            
            {omdbData?.imdbRating && omdbData.imdbRating !== 'N/A' && (
              <div className="d-flex align-items-center">
                <Star className="me-2 text-warning" />
                <span>
                  <strong>{omdbData.imdbRating}</strong>/10 (IMDb)
                </span>
              </div>
            )}
          </div>
          
          {title && title.originalTitle !== title.primaryTitle && (
            <p className="text-muted mb-4">
              Original title: {title.originalTitle}
            </p>
          )}
          
          {/* Action Buttons */}
          <div className="d-flex gap-2 mb-4">
            {isAuthenticated && (
              <>
                <Button
                  variant={userRating ? "success" : "primary"}
                  onClick={() => setShowRatingModal(true)}
                >
                  <Star className="me-1" />
                  {userRating ? `Rated: ${userRating.rating}/10` : 'Rate This'}
                </Button>
                
                <Button
                  variant={isBookmarked ? "warning" : "outline-primary"}
                  onClick={handleToggleBookmark}
                >
                  {isBookmarked ? (
                    <>
                      <BookmarkFill className="me-1" />
                      Bookmarked
                    </>
                  ) : (
                    <>
                      <Bookmark className="me-1" />
                      Bookmark
                    </>
                  )}
                </Button>
                
                <Button
                  variant="outline-secondary"
                  onClick={() => {
                    setEditingNote(null);
                    setNewNote('');
                    setShowNoteModal(true);
                  }}
                >
                  <Pen className="me-1" />
                  Add Note
                </Button>
              </>
            )}
          </div>
        </Col>
        
        {/* Poster from OMDb */}
        <Col md={4}>
          {omdbData?.poster && omdbData.poster !== 'N/A' ? (
            <Card className="shadow-sm mb-4">
              <Card.Img
                variant="top"
                src={omdbData.poster}
                alt={displayTitle}
                style={{ maxHeight: '400px', objectFit: 'contain' }}
              />
            </Card>
          ) : (
            <Card className="shadow-sm mb-4">
              <div className="text-center py-5 bg-light">
                <Film size={100} className="text-muted" />
                <p className="mt-2">No poster available</p>
              </div>
            </Card>
          )}
        </Col>
      </Row>
      
      {/* Plot from OMDb */}
      {omdbData?.plot && (
        <Row className="mb-4">
          <Col>
            <Card className="shadow-sm">
              <Card.Body>
                <Card.Title className="d-flex align-items-center">
                  <InfoCircle className="me-2 text-primary" />
                  Plot Summary
                </Card.Title>
                <Card.Text>
                  {omdbData.plot}
                </Card.Text>
                {omdbData.writer && omdbData.writer !== 'N/A' && (
                  <Card.Text className="text-muted small mt-2">
                    <strong>Writer(s):</strong> {omdbData.writer}
                  </Card.Text>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
      
      {/* OMDb Details */}
      {omdbData && (
        <Row className="mb-4">
          <Col md={6}>
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <Card.Title>Additional Details</Card.Title>
                <ListGroup variant="flush">
                  {omdbData.genre && omdbData.genre !== 'N/A' && (
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span className="text-muted">Genre</span>
                      <span>{omdbData.genre}</span>
                    </ListGroup.Item>
                  )}
                  {omdbData.runtime && omdbData.runtime !== 'N/A' && (
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span className="text-muted">Runtime</span>
                      <span>{omdbData.runtime}</span>
                    </ListGroup.Item>
                  )}
                  {omdbData.rated && omdbData.rated !== 'N/A' && (
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span className="text-muted">Rated</span>
                      <span>{omdbData.rated}</span>
                    </ListGroup.Item>
                  )}
                  {omdbData.released && omdbData.released !== 'N/A' && (
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span className="text-muted">Released</span>
                      <span>{omdbData.released}</span>
                    </ListGroup.Item>
                  )}
                  {omdbData.language && omdbData.language !== 'N/A' && (
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span className="text-muted">Language</span>
                      <span>{omdbData.language}</span>
                    </ListGroup.Item>
                  )}
                  {omdbData.country && omdbData.country !== 'N/A' && (
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span className="text-muted">Country</span>
                      <span>{omdbData.country}</span>
                    </ListGroup.Item>
                  )}
                  {omdbData.awards && omdbData.awards !== 'N/A' && (
                    <ListGroup.Item className="d-flex justify-content-between">
                      <span className="text-muted">Awards</span>
                      <span>{omdbData.awards}</span>
                    </ListGroup.Item>
                  )}
                </ListGroup>
              </Card.Body>
            </Card>
          </Col>
          
          <Col md={6}>
            <Card className="h-100 shadow-sm">
              <Card.Body>
                <Card.Title>Other Information</Card.Title>
                {omdbData.response === "True" && (
                  <div className="alert alert-success small">
                    <strong>Verified:</strong> This title has been verified on OMDb
                  </div>
                )}
                
                {/* Only show tabs if we have title data */}
                {!titleNotFound && (
                  <div className="mt-3">
                    <h6 className="mb-2">Available Information:</h6>
                    <div className="d-flex flex-wrap gap-1">
                      {title && <Badge bg="primary">Title Info</Badge>}
                      {cast.length > 0 && <Badge bg="info">Cast & Crew</Badge>}
                      {genres.length > 0 && <Badge bg="success">Genres</Badge>}
                      {rating && <Badge bg="warning">Ratings</Badge>}
                      {akas.length > 0 && <Badge bg="secondary">Also Known As</Badge>}
                      {episodes.length > 0 && <Badge bg="dark">Episodes</Badge>}
                    </div>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
      
      {/* Only show tabs if we have title data */}
      {!titleNotFound && title && (
        <Tab.Container defaultActiveKey="overview">
          <Row>
            <Col lg={3}>
              <Card className="mb-4">
                <Card.Body className="p-0">
                  <Nav variant="pills" className="flex-column">
                    <Nav.Item>
                      <Nav.Link eventKey="overview">Overview</Nav.Link>
                    </Nav.Item>
                    {cast.length > 0 && (
                      <Nav.Item>
                        <Nav.Link eventKey="cast">Cast & Crew</Nav.Link>
                      </Nav.Item>
                    )}
                    {genres.length > 0 && (
                      <Nav.Item>
                        <Nav.Link eventKey="genres">Genres</Nav.Link>
                      </Nav.Item>
                    )}
                    {akas.length > 0 && (
                      <Nav.Item>
                        <Nav.Link eventKey="akas">Also Known As</Nav.Link>
                      </Nav.Item>
                    )}
                    {episodes.length > 0 && (
                      <Nav.Item>
                        <Nav.Link eventKey="episodes">Episodes</Nav.Link>
                      </Nav.Item>
                    )}
                    {isAuthenticated && userNotes.length > 0 && (
                      <Nav.Item>
                        <Nav.Link eventKey="notes">My Notes</Nav.Link>
                      </Nav.Item>
                    )}
                  </Nav>
                </Card.Body>
              </Card>
            </Col>
            
            <Col lg={9}>
              <Tab.Content>
                {/* Overview Tab */}
                <Tab.Pane eventKey="overview">
                  <Card className="mb-4">
                    <Card.Body>
                      <Card.Title>Title Details</Card.Title>
                      <ListGroup variant="flush">
                        <ListGroup.Item className="d-flex justify-content-between">
                          <span className="text-muted">Type</span>
                          <span className="text-capitalize">{title.titleType}</span>
                        </ListGroup.Item>
                        <ListGroup.Item className="d-flex justify-content-between">
                          <span className="text-muted">Adult Content</span>
                          <span>{title.isAdult ? 'Yes' : 'No'}</span>
                        </ListGroup.Item>
                        <ListGroup.Item className="d-flex justify-content-between">
                          <span className="text-muted">Start Year</span>
                          <span>{title.startYear || 'Unknown'}</span>
                        </ListGroup.Item>
                        <ListGroup.Item className="d-flex justify-content-between">
                          <span className="text-muted">End Year</span>
                          <span>{title.endYear || 'N/A'}</span>
                        </ListGroup.Item>
                        <ListGroup.Item className="d-flex justify-content-between">
                          <span className="text-muted">Runtime</span>
                          <span>{formatRuntime(title.runtimeMinutes)}</span>
                        </ListGroup.Item>
                      </ListGroup>
                    </Card.Body>
                  </Card>
                  
                  {rating && (
                    <Card className="mb-4">
                      <Card.Body>
                        <Card.Title className="d-flex align-items-center">
                          <StarFill className="me-2 text-warning" />
                          Rating Information
                        </Card.Title>
                        <Row>
                          <Col md={6}>
                            <div className="text-center p-3">
                              <h2 className="display-4 text-primary">
                                {rating.averageRating}
                              </h2>
                              <p className="text-muted">Average Rating</p>
                            </div>
                          </Col>
                          <Col md={6}>
                            <div className="text-center p-3">
                              <h2 className="display-4 text-success">
                                {rating.numVotes.toLocaleString()}
                              </h2>
                              <p className="text-muted">Total Votes</p>
                            </div>
                          </Col>
                        </Row>
                        {userRating && (
                          <Alert variant="info" className="mt-3">
                            <strong>Your Rating:</strong> {userRating.rating}/10
                            <Button
                              variant="outline-info"
                              size="sm"
                              className="ms-3"
                              onClick={() => setShowRatingModal(true)}
                            >
                              Change Rating
                            </Button>
                          </Alert>
                        )}
                      </Card.Body>
                    </Card>
                  )}
                </Tab.Pane>
                
                {/* Cast & Crew Tab */}
                {cast.length > 0 && (
                  <Tab.Pane eventKey="cast">
                    <Card>
                      <Card.Body>
                        <Card.Title className="d-flex align-items-center mb-4">
                          <People className="me-2" />
                          Cast & Crew ({cast.length})
                        </Card.Title>
                        <Row xs={1} md={2} lg={3} className="g-3">
                          {cast.map((person, index) => (
                            <Col key={`${person.nconst}-${index}`}>
                              <Card className="h-100 shadow-sm">
                                <Card.Body>
                                  <Card.Title className="h6">
                                    <Link 
                                      to={`/persons/${person.nconst}`}
                                      className="text-decoration-none"
                                    >
                                      {person.characterName || 'Unknown'}
                                    </Link>
                                  </Card.Title>
                                  <Card.Subtitle className="mb-2 text-muted">
                                    {person.category}
                                  </Card.Subtitle>
                                  {person.job && (
                                    <Card.Text className="small">
                                      <em>{person.job}</em>
                                    </Card.Text>
                                  )}
                                  {person.characterName && (
                                    <Card.Text className="small">
                                      as <strong>{person.characterName}</strong>
                                    </Card.Text>
                                  )}
                                </Card.Body>
                              </Card>
                            </Col>
                          ))}
                        </Row>
                      </Card.Body>
                    </Card>
                  </Tab.Pane>
                )}
                
                {/* Genres Tab */}
                {genres.length > 0 && (
                  <Tab.Pane eventKey="genres">
                    <Card>
                      <Card.Body>
                        <Card.Title>Genres ({genres.length})</Card.Title>
                        <div className="d-flex flex-wrap gap-2">
                          {genres.map((genre) => (
                            <Badge 
                              key={genre.genreName} 
                              bg="primary" 
                              className="px-3 py-2 fs-6"
                            >
                              {genre.genreName}
                            </Badge>
                          ))}
                        </div>
                      </Card.Body>
                    </Card>
                  </Tab.Pane>
                )}
                
                {/* Also Known As Tab */}
                {akas.length > 0 && (
                  <Tab.Pane eventKey="akas">
                    <Card>
                      <Card.Body>
                        <Card.Title>Also Known As ({akas.length})</Card.Title>
                        <ListGroup variant="flush">
                          {akas.map((aka, index) => (
                            <ListGroup.Item key={index}>
                              <div className="d-flex justify-content-between">
                                <div>
                                  <strong>{aka.title}</strong>
                                  {aka.isOriginalTitle && (
                                    <Badge bg="info" className="ms-2">Original</Badge>
                                  )}
                                </div>
                                <div className="text-muted">
                                  {aka.region && <span className="me-2">{aka.region}</span>}
                                  {aka.language && <span>{aka.language}</span>}
                                </div>
                              </div>
                              {aka.attributes && (
                                <small className="text-muted d-block mt-1">
                                  {aka.attributes}
                                </small>
                              )}
                            </ListGroup.Item>
                          ))}
                        </ListGroup>
                      </Card.Body>
                    </Card>
                  </Tab.Pane>
                )}
                
                {/* Episodes Tab */}
                {episodes.length > 0 && (
                  <Tab.Pane eventKey="episodes">
                    <Card>
                      <Card.Body>
                        <Card.Title>Episodes ({episodes.length})</Card.Title>
                        <div className="table-responsive">
                          <table className="table table-hover">
                            <thead>
                              <tr>
                                <th>Season</th>
                                <th>Episode #</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {episodes.map((episode) => (
                                <tr key={episode.tconst}>
                                  <td>{episode.seasonNumber}</td>
                                  <td>{episode.episodeNumber}</td>
                                  <td>
                                    <Button
                                      as={Link}
                                      to={`/titles/${episode.tconst}`}
                                      variant="outline-primary"
                                      size="sm"
                                    >
                                      View Episode
                                    </Button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </Card.Body>
                    </Card>
                  </Tab.Pane>
                )}
                
                {/* User Notes Tab */}
                {isAuthenticated && userNotes.length > 0 && (
                  <Tab.Pane eventKey="notes">
                    <Card>
                      <Card.Body>
                        <Card.Title className="d-flex justify-content-between align-items-center">
                          <span>My Notes ({userNotes.length})</span>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => {
                              setEditingNote(null);
                              setNewNote('');
                              setShowNoteModal(true);
                            }}
                          >
                            <Pen className="me-1" />
                            Add New Note
                          </Button>
                        </Card.Title>
                        
                        <Row className="g-3">
                          {userNotes.map((note) => (
                            <Col md={6} key={note.noteId}>
                              <Card className="shadow-sm">
                                <Card.Body>
                                  <Card.Text>{note.noteText}</Card.Text>
                                  <div className="d-flex justify-content-between align-items-center">
                                    <small className="text-muted">
                                      {new Date(note.updatedAt).toLocaleDateString()}
                                    </small>
                                    <div>
                                      <Button
                                        variant="outline-secondary"
                                        size="sm"
                                        className="me-1"
                                        onClick={() => handleEditNote(note)}
                                      >
                                        Edit
                                      </Button>
                                      <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={() => handleDeleteNote(note.noteId)}
                                      >
                                        Delete
                                      </Button>
                                    </div>
                                  </div>
                                </Card.Body>
                              </Card>
                            </Col>
                          ))}
                        </Row>
                      </Card.Body>
                    </Card>
                  </Tab.Pane>
                )}
              </Tab.Content>
            </Col>
          </Row>
        </Tab.Container>
      )}
      
      {/* If we only have OMDb data, show a message */}
      {titleNotFound && (
        <Row className="mb-4">
          <Col>
            <Alert variant="info">
              <Alert.Heading>Limited Information Available</Alert.Heading>
              <p>
                Title not found
              </p>
              <p className="mb-0">
                
              </p>
            </Alert>
          </Col>
        </Row>
      )}
      
      {/* Rating Modal */}
      <Modal show={showRatingModal} onHide={() => setShowRatingModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Rate This Title</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center mb-4">
            <h4>{displayTitle}</h4>
            <p className="text-muted">
              How would you rate this {displayType}?
            </p>
          </div>
          
          <div className="text-center mb-4">
            <div className="d-flex justify-content-center align-items-center mb-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                <Button
                  key={star}
                  variant={star <= newRating ? "warning" : "outline-secondary"}
                  className="mx-1"
                  onClick={() => setNewRating(star)}
                  style={{ width: '40px', height: '40px' }}
                >
                  {star}
                </Button>
              ))}
            </div>
            <p>
              <strong>Your rating:</strong> {newRating}/10
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRatingModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleRate}>
            {userRating ? 'Update Rating' : 'Submit Rating'}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Note Modal */}
      <Modal show={showNoteModal} onHide={() => {
        setShowNoteModal(false);
        setEditingNote(null);
        setNewNote('');
      }}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingNote ? 'Edit Note' : 'Add Note'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Note about {displayTitle}</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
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
              setNewNote('');
            }}
          >
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSaveNote}
            disabled={!newNote.trim()}
          >
            {editingNote ? 'Update Note' : 'Save Note'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default TitleDetailPage;