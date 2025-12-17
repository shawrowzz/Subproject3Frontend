// src/pages/PersonDetailPage.jsx - COMPLETE UPDATED VERSION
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
  Image,
  Modal
} from 'react-bootstrap';
import { useParams, Link } from 'react-router-dom';
import { 
  Calendar, 
  Person as PersonIcon, 
  Bookmark, 
  BookmarkFill,
  Star,
  Film,
  Award,
  Globe,
  InfoCircle,
  ChevronLeft,
  ChevronRight
} from 'react-bootstrap-icons';
import { personsAPI, userBookmarksAPI, tmdbAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useApi from '../hooks/useApi';

const PersonDetailPage = () => {
  const { nconst } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { callApi, loading } = useApi();
  
  const [person, setPerson] = useState(null);
  const [personTitles, setPersonTitles] = useState([]);
  const [personProfessions, setPersonProfessions] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [tmdbPerson, setTmdbPerson] = useState(null);
  const [tmdbImages, setTmdbImages] = useState([]);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loadingTmdb, setLoadingTmdb] = useState(true);
  
  useEffect(() => {
    if (nconst) {
      fetchPersonData();
      if (isAuthenticated) {
        fetchBookmarkStatus();
      }
      fetchTmdbData();
    }
  }, [nconst, isAuthenticated, user]);
  
  const fetchPersonData = async () => {
    // Fetch basic person info
    const personResult = await callApi(() => personsAPI.getPerson(nconst));
    if (personResult.success) {
      setPerson(personResult.data);
      
      // Fetch additional data
      await Promise.all([
        fetchPersonTitles(),
        fetchPersonProfessions()
      ]);
    }
  };
  
  const fetchPersonTitles = async () => {
    const result = await callApi(() => personsAPI.getPersonTitles(nconst));
    if (result.success) setPersonTitles(result.data);
  };
  
  const fetchPersonProfessions = async () => {
    const result = await callApi(() => personsAPI.getPersonProfessions(nconst));
    if (result.success) setPersonProfessions(result.data);
  };
  
  const fetchBookmarkStatus = async () => {
    if (!user) return;
    
    const bookmarksResult = await callApi(() => 
      userBookmarksAPI.getUserBookmarks(user.userId)
    );
    
    if (bookmarksResult.success) {
      const isBooked = bookmarksResult.data.some(b => 
        b.personNconst === nconst && b.bookmarkType === 'person'
      );
      setIsBookmarked(isBooked);
    }
  };
  
  const fetchTmdbData = async () => {
    setLoadingTmdb(true);
    try {
      // First, find the person in TMDB using IMDb ID
      const findResult = await tmdbAPI.findPersonByImdbId(nconst);
      
      if (findResult.data?.person_results?.length > 0) {
        const tmdbPersonId = findResult.data.person_results[0].id;
        
        // Get person details and images in parallel
        const [detailsResult, imagesResult] = await Promise.all([
          tmdbAPI.getPersonDetails(tmdbPersonId),
          tmdbAPI.getPersonImages(tmdbPersonId)
        ]);
        
        // Combine TMDB data
        const tmdbData = {
          ...findResult.data.person_results[0],
          ...detailsResult.data
        };
        
        setTmdbPerson(tmdbData);
        
        if (imagesResult.data?.profiles) {
          setTmdbImages(imagesResult.data.profiles);
        }
      }
    } catch (error) {
      console.error('Error fetching TMDB data:', error);
    } finally {
      setLoadingTmdb(false);
    }
  };
  
  const handleToggleBookmark = async () => {
    if (!user) return;
    
    if (isBookmarked) {
      // Find and remove bookmark
      const bookmarksResult = await callApi(() => 
        userBookmarksAPI.getUserBookmarks(user.userId)
      );
      if (bookmarksResult.success) {
        const bookmark = bookmarksResult.data.find(b => 
          b.personNconst === nconst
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
          personNconst: nconst,
          bookmarkType: 'person',
          folder: 'People',
          notes: ''
        }),
        'Added to bookmarks!'
      );
      
      if (result.success) {
        setIsBookmarked(true);
      }
    }
  };
  
  const openImageModal = (image) => {
    setSelectedImage(image);
    setShowImageModal(true);
  };
  
  const nextImage = () => {
    if (!selectedImage || tmdbImages.length === 0) return;
    
    const currentIndex = tmdbImages.findIndex(
      img => img.file_path === selectedImage.file_path
    );
    
    if (currentIndex < tmdbImages.length - 1) {
      setSelectedImage(tmdbImages[currentIndex + 1]);
    }
  };
  
  const prevImage = () => {
    if (!selectedImage || tmdbImages.length === 0) return;
    
    const currentIndex = tmdbImages.findIndex(
      img => img.file_path === selectedImage.file_path
    );
    
    if (currentIndex > 0) {
      setSelectedImage(tmdbImages[currentIndex - 1]);
    }
  };
  
  const formatYears = (birthYear, deathYear) => {
    if (!birthYear && !deathYear) return 'Unknown';
    
    const birth = birthYear ? parseInt(birthYear) : null;
    const death = deathYear ? parseInt(deathYear) : null;
    
    if (birth && death) {
      const age = death - birth;
      return `${birthYear} - ${deathYear} (Age ${age})`;
    } else if (birth) {
      const currentYear = new Date().getFullYear();
      const age = currentYear - birth;
      return `Born ${birthYear} (Age ${age})`;
    }
    
    return `Died ${deathYear}`;
  };
  
  const getKnownForTitles = () => {
    // Get titles where person has significant roles
    const significantTitles = personTitles
      .filter(title => ['actor', 'actress', 'director', 'writer'].includes(title.category))
      .slice(0, 5);
    
    return significantTitles;
  };
  
  if (loading && !person) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading person details...</p>
      </Container>
    );
  }
  
  if (!person) {
    return (
      <Container>
        <Alert variant="danger">
          <Alert.Heading>Person Not Found</Alert.Heading>
          <p>The person you're looking for doesn't exist in our database.</p>
          <Link to="/persons" className="btn btn-primary">
            Browse Persons
          </Link>
        </Alert>
      </Container>
    );
  }
  
  const knownForTitles = getKnownForTitles();
  const hasTmdbImages = tmdbImages.length > 0;
  const mainImage = tmdbPerson?.profile_path;
  
  return (
    <Container>
      {/* Person Header */}
      <Row className="mb-4">
        <Col md={4} lg={3}>
          <Card className="shadow-sm mb-3">
            {mainImage ? (
              <Image
                src={`https://image.tmdb.org/t/p/w500${mainImage}`}
                alt={person.primaryName}
                fluid
                style={{ maxHeight: '400px', objectFit: 'cover' }}
              />
            ) : (
              <div className="text-center py-5 bg-light">
                <PersonIcon size={100} className="text-muted" />
                <p className="mt-2">No image available</p>
              </div>
            )}
            
            <Card.Body className="text-center">
              <h4 className="mb-3">{person.primaryName}</h4>
              
              {isAuthenticated && (
                <Button
                  variant={isBookmarked ? "warning" : "outline-primary"}
                  onClick={handleToggleBookmark}
                  size="sm"
                  className="mb-2"
                >
                  {isBookmarked ? (
                    <>
                      <BookmarkFill className="me-1" />
                      Bookmarked
                    </>
                  ) : (
                    <>
                      <Bookmark className="me-1" />
                      Bookmark Person
                    </>
                  )}
                </Button>
              )}
              
              {/* Quick Stats */}
              <div className="mt-3 small">
                <div className="d-flex justify-content-center text-muted mb-1">
                  <Film className="me-1" />
                  <span>{personTitles.length} Titles</span>
                </div>
                <div className="d-flex justify-content-center text-muted">
                  <Award className="me-1" />
                  <span>{personProfessions.length} Professions</span>
                </div>
              </div>
            </Card.Body>
          </Card>
          
          {/* TMDB Images Gallery */}
          {hasTmdbImages && (
            <Card className="shadow-sm">
              <Card.Body>
                <Card.Title className="h6 mb-3">
                  <Image className="me-1" width={20} /> Photo Gallery
                </Card.Title>
                <Row className="g-2">
                  {tmdbImages.slice(0, 4).map((image, index) => (
                    <Col xs={6} key={index}>
                      <div 
                        className="position-relative"
                        onClick={() => openImageModal(image)}
                        style={{ cursor: 'pointer' }}
                      >
                        <Image
                          src={`https://image.tmdb.org/t/p/w185${image.file_path}`}
                          alt={`${person.primaryName} - ${index + 1}`}
                          fluid
                          rounded
                          className="img-thumbnail hover-zoom"
                          style={{ height: '120px', objectFit: 'cover' }}
                        />
                      </div>
                    </Col>
                  ))}
                </Row>
                {tmdbImages.length > 4 && (
                  <div className="text-center mt-2">
                    <small className="text-muted">
                      +{tmdbImages.length - 4} more photos
                    </small>
                  </div>
                )}
              </Card.Body>
            </Card>
          )}
          
          {loadingTmdb && (
            <Card className="shadow-sm mt-3">
              <Card.Body className="text-center">
                <Spinner animation="border" size="sm" variant="secondary" />
                <p className="mt-2 mb-0 small">Loading TMDB images...</p>
              </Card.Body>
            </Card>
          )}
        </Col>
        
        <Col md={8} lg={9}>
          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <h1>{person.primaryName}</h1>
              
              {personProfessions.length > 0 && (
                <div className="d-flex flex-wrap gap-1">
                  {personProfessions.slice(0, 3).map((prof, index) => (
                    <Badge key={index} bg="info" className="text-uppercase">
                      {prof.professionName}
                    </Badge>
                  ))}
                  {personProfessions.length > 3 && (
                    <Badge bg="secondary" className="text-uppercase">
                      +{personProfessions.length - 3} more
                    </Badge>
                  )}
                </div>
              )}
            </div>
            
            <div className="d-flex flex-wrap gap-3 mb-4">
              <div className="d-flex align-items-center">
                <Calendar className="me-2 text-muted" />
                <span>{formatYears(person.birthYear, person.deathYear)}</span>
              </div>
              
              {tmdbPerson?.place_of_birth && (
                <div className="d-flex align-items-center">
                  <Globe className="me-2 text-muted" />
                  <span>{tmdbPerson.place_of_birth}</span>
                </div>
              )}
              
              {tmdbPerson?.popularity && (
                <div className="d-flex align-items-center">
                  <Star className="me-2 text-warning" />
                  <span>Popularity: {tmdbPerson.popularity.toFixed(1)}</span>
                </div>
              )}
              
              {tmdbPerson?.known_for_department && (
                <div className="d-flex align-items-center">
                  <Film className="me-2 text-muted" />
                  <span>Known for: {tmdbPerson.known_for_department}</span>
                </div>
              )}
            </div>
            
            {/* TMDB Biography */}
            {tmdbPerson?.biography && tmdbPerson.biography.trim() !== '' && (
              <Card className="mb-4">
                <Card.Body>
                  <Card.Title className="d-flex align-items-center">
                    <InfoCircle className="me-2 text-primary" />
                    Biography
                  </Card.Title>
                  <Card.Text>
                    {tmdbPerson.biography.length > 500 ? (
                      <>
                        {tmdbPerson.biography.substring(0, 500)}...{' '}
                        <Button
                          variant="link"
                          className="p-0"
                          onClick={() => {
                            // Expand view or show modal with full biography
                            const fullBio = tmdbPerson.biography;
                            alert(fullBio);
                          }}
                        >
                          Read more
                        </Button>
                      </>
                    ) : (
                      tmdbPerson.biography
                    )}
                  </Card.Text>
                </Card.Body>
              </Card>
            )}
            
            {/* Known For */}
            {knownForTitles.length > 0 && (
              <Card className="mb-4">
                <Card.Body>
                  <Card.Title className="d-flex align-items-center mb-3">
                    <Film className="me-2" />
                    Known For
                  </Card.Title>
                  <Row xs={2} md={3} lg={4} className="g-3">
                    {knownForTitles.map((title) => (
                      <Col key={title.tconst}>
                        <Card className="h-100 shadow-sm">
                          <Card.Body className="p-3">
                            <Card.Title className="h6 mb-2">
                              <Link 
                                to={`/titles/${title.tconst}`}
                                className="text-decoration-none"
                              >
                                {title.characterName || 'Various Roles'}
                              </Link>
                            </Card.Title>
                            <Card.Text className="small text-muted mb-0">
                              <Badge bg="secondary" className="me-1">
                                {title.category}
                              </Badge>
                              {title.job && ` • ${title.job}`}
                            </Card.Text>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                </Card.Body>
              </Card>
            )}
          </div>
        </Col>
      </Row>
      
      {/* Tabs for Details */}
      <Tab.Container defaultActiveKey="filmography">
        <Row>
          <Col lg={3}>
            <Card className="mb-4">
              <Card.Body className="p-0">
                <Nav variant="pills" className="flex-column">
                  <Nav.Item>
                    <Nav.Link eventKey="filmography">Filmography</Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="professions">Professions</Nav.Link>
                  </Nav.Item>
                  {tmdbPerson && (
                    <Nav.Item>
                      <Nav.Link eventKey="tmdb">TMDB Info</Nav.Link>
                    </Nav.Item>
                  )}
                </Nav>
              </Card.Body>
            </Card>
          </Col>
          
          <Col lg={9}>
            <Tab.Content>
              {/* Filmography Tab */}
              <Tab.Pane eventKey="filmography">
                <Card className="shadow-sm">
                  <Card.Body>
                    <Card.Title className="d-flex justify-content-between align-items-center mb-4">
                      <span>Filmography ({personTitles.length})</span>
                      <Badge bg="info">
                        {personTitles.length} titles
                      </Badge>
                    </Card.Title>
                    
                    {personTitles.length === 0 ? (
                      <Alert variant="info">
                        No filmography information available.
                      </Alert>
                    ) : (
                      <div className="table-responsive">
                        <table className="table table-hover">
                          <thead className="table-light">
                            <tr>
                              <th>Year</th>
                              <th>Title</th>
                              <th>Role</th>
                              <th>Category</th>
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {personTitles.slice(0, 50).map((title, index) => (
                              <tr key={`${title.tconst}-${index}`}>
                                <td className="text-muted">
                                  {title.startYear || 'N/A'}
                                </td>
                                <td>
                                  <Link 
                                    to={`/titles/${title.tconst}`}
                                    className="text-decoration-none fw-medium"
                                  >
                                    {title.primaryTitle || 'Unknown Title'}
                                  </Link>
                                </td>
                                <td>
                                  {title.characterName || title.job || 'N/A'}
                                </td>
                                <td>
                                  <Badge bg="secondary">
                                    {title.category || 'Unknown'}
                                  </Badge>
                                </td>
                                <td>
                                  <Button
                                    as={Link}
                                    to={`/titles/${title.tconst}`}
                                    variant="outline-primary"
                                    size="sm"
                                  >
                                    View
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    
                    {personTitles.length > 50 && (
                      <div className="text-center mt-3">
                        <p className="text-muted">
                          Showing 50 of {personTitles.length} titles
                        </p>
                      </div>
                    )}
                  </Card.Body>
                </Card>
              </Tab.Pane>
              
              {/* Professions Tab */}
              <Tab.Pane eventKey="professions">
                <Card className="shadow-sm">
                  <Card.Body>
                    <Card.Title>Professions ({personProfessions.length})</Card.Title>
                    
                    {personProfessions.length === 0 ? (
                      <Alert variant="info">
                        No profession information available.
                      </Alert>
                    ) : (
                      <Row xs={2} md={3} lg={4} className="g-3">
                        {personProfessions.map((profession, index) => (
                          <Col key={index}>
                            <Card className="h-100 text-center border-0 shadow-sm">
                              <Card.Body className="py-4">
                                <Award size={32} className="text-primary mb-3" />
                                <Card.Title className="h6 text-uppercase">
                                  {profession.professionName}
                                </Card.Title>
                              </Card.Body>
                            </Card>
                          </Col>
                        ))}
                      </Row>
                    )}
                  </Card.Body>
                </Card>
              </Tab.Pane>
              
              {/* TMDB Info Tab */}
              {tmdbPerson && (
                <Tab.Pane eventKey="tmdb">
                  <Card className="shadow-sm">
                    <Card.Body>
                      <Card.Title className="d-flex align-items-center">
                        <Image className="me-2" width={24} />
                        TMDB Information
                      </Card.Title>
                      
                      <ListGroup variant="flush" className="mb-4">
                        {tmdbPerson.known_for_department && (
                          <ListGroup.Item className="d-flex justify-content-between">
                            <span className="text-muted">Known For</span>
                            <span>{tmdbPerson.known_for_department}</span>
                          </ListGroup.Item>
                        )}
                        {tmdbPerson.gender && (
                          <ListGroup.Item className="d-flex justify-content-between">
                            <span className="text-muted">Gender</span>
                            <span>
                              {tmdbPerson.gender === 1 ? 'Female' : 
                               tmdbPerson.gender === 2 ? 'Male' : 'Not specified'}
                            </span>
                          </ListGroup.Item>
                        )}
                        {tmdbPerson.popularity && (
                          <ListGroup.Item className="d-flex justify-content-between">
                            <span className="text-muted">Popularity</span>
                            <span>{tmdbPerson.popularity.toFixed(1)}</span>
                          </ListGroup.Item>
                        )}
                        {tmdbPerson.place_of_birth && (
                          <ListGroup.Item className="d-flex justify-content-between">
                            <span className="text-muted">Birth Place</span>
                            <span>{tmdbPerson.place_of_birth}</span>
                          </ListGroup.Item>
                        )}
                        {tmdbPerson.imdb_id && (
                          <ListGroup.Item className="d-flex justify-content-between">
                            <span className="text-muted">IMDb ID</span>
                            <span>{tmdbPerson.imdb_id}</span>
                          </ListGroup.Item>
                        )}
                      </ListGroup>
                      
                      <div className="text-center">
                        <a 
                          href={`https://www.themoviedb.org/person/${tmdbPerson.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline-dark"
                        >
                          View on TMDB
                        </a>
                      </div>
                    </Card.Body>
                  </Card>
                </Tab.Pane>
              )}
            </Tab.Content>
          </Col>
        </Row>
      </Tab.Container>
      
      {/* Image Modal */}
      <Modal 
        show={showImageModal} 
        onHide={() => setShowImageModal(false)}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>{person.primaryName}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center p-0">
          {selectedImage && (
            <div style={{ position: 'relative', minHeight: '400px' }}>
              <Image
                src={`https://image.tmdb.org/t/p/original${selectedImage.file_path}`}
                alt={person.primaryName}
                fluid
                className="w-100"
                style={{ maxHeight: '70vh', objectFit: 'contain' }}
              />
              
              {/* Navigation Arrows */}
              <Button
                variant="dark"
                className="position-absolute top-50 start-0 translate-middle-y"
                style={{ left: '10px' }}
                onClick={prevImage}
                disabled={!selectedImage || tmdbImages.findIndex(
                  img => img.file_path === selectedImage.file_path
                ) === 0}
              >
                <ChevronLeft size={24} />
              </Button>
              
              <Button
                variant="dark"
                className="position-absolute top-50 end-0 translate-middle-y"
                style={{ right: '10px' }}
                onClick={nextImage}
                disabled={!selectedImage || tmdbImages.findIndex(
                  img => img.file_path === selectedImage.file_path
                ) === tmdbImages.length - 1}
              >
                <ChevronRight size={24} />
              </Button>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer className="d-flex justify-content-between">
          <div>
            {selectedImage && (
              <span className="text-muted">
                Image {tmdbImages.findIndex(img => img.file_path === selectedImage.file_path) + 1} of {tmdbImages.length}
              </span>
            )}
          </div>
          <div>
            <Button 
              variant="secondary" 
              onClick={() => setShowImageModal(false)}
            >
              Close
            </Button>
          </div>
        </Modal.Footer>
      </Modal>
      
      {/* CSS for hover effect */}
      <style>
        {`
          .hover-zoom:hover {
            transform: scale(1.05);
            transition: transform 0.2s ease-in-out;
            z-index: 1;
          }
          .table-hover tbody tr:hover {
            background-color: rgba(0, 123, 255, 0.05);
          }
        `}
      </style>
    </Container>
  );
};

export default PersonDetailPage;