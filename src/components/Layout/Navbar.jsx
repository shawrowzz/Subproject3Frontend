// src/components/Layout/Navbar.jsx - UPDATED WITHOUT ADVANCED SEARCH
import React, { useState } from 'react';
import { Navbar, Nav, Container, Button, Form, Dropdown } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Search, Film, Star, Person, Bookmark } from 'react-bootstrap-icons';

const CustomNavbar = () => {
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  // Show loading while auth state is initializing
  if (authLoading) {
    return (
      <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
        <Container>
          <Navbar.Brand as={Link} to="/" className="fw-bold">
            🎬 Movie Database
          </Navbar.Brand>
          <div className="text-light ms-3">
            <span className="spinner-border spinner-border-sm"></span>
          </div>
        </Container>
      </Navbar>
    );
  }

  return (
    <Navbar bg="dark" variant="dark" expand="lg" className="mb-4">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          🎬 Movie Database
        </Navbar.Brand>
        
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {/* Titles Link */}
            <Nav.Link as={Link} to="/titles">
              <Film className="me-1" />
              Titles
            </Nav.Link>

            {/* Persons Link */}
            <Nav.Link as={Link} to="/persons">
              <Person className="me-1" />
              Persons
            </Nav.Link>

            {/* Bookmarks - Only show if authenticated */}
            {isAuthenticated && (
              <Nav.Link as={Link} to="/bookmarks">
                <Bookmark className="me-1" />
                Bookmarks
              </Nav.Link>
            )}

            {/* Recommendations - Only show if authenticated */}
            {isAuthenticated && (
              <Nav.Link as={Link} to="/recommendations">
                <Star className="me-1 text-warning" />
                Recommendations
              </Nav.Link>
            )}

            {/* Genres Link */}
            <Nav.Link as={Link} to="/genres">
              Genres
            </Nav.Link>

            {/* Years Link */}
            <Nav.Link as={Link} to="/years">
              Years
            </Nav.Link>
          </Nav>
          
          {/* Search Bar */}
          <Form className="d-flex me-2" onSubmit={handleSearch}>
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                placeholder="Search movies, actors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ minWidth: '180px' }}
              />
              <button className="btn btn-outline-light" type="submit">
                <Search />
              </button>
            </div>
          </Form>
          
          {/* User Authentication */}
          <Nav>
            {isAuthenticated && user ? (
              <Dropdown align="end">
                <Dropdown.Toggle 
                  variant="dark" 
                  id="user-dropdown" 
                  className="d-flex align-items-center"
                >
                  <span className="me-2">👤</span>
                  <span>{user.username}</span>
                </Dropdown.Toggle>
                
                <Dropdown.Menu>
                  <Dropdown.Header>
                    <div className="fw-bold">{user.username}</div>
                    {user.email && <div className="small text-muted">{user.email}</div>}
                  </Dropdown.Header>
                  <Dropdown.Divider />
                  <Dropdown.Item as={Link} to="/profile">
                    My Profile
                  </Dropdown.Item>
                  <Dropdown.Item as={Link} to="/ratings">
                    My Ratings
                  </Dropdown.Item>
                  <Dropdown.Item as={Link} to="/notes">
                    My Notes
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleLogout}>
                    Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <>
                <Button 
                  as={Link} 
                  to="/login" 
                  variant="outline-light" 
                  className="me-2"
                >
                  Login
                </Button>
                <Button as={Link} to="/register" variant="light">
                  Register
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default CustomNavbar;