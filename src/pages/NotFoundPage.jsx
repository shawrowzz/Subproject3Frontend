// src/pages/NotFoundPage.jsx
import React from 'react';
import { Container, Button, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ExclamationTriangle, HouseDoor, Search } from 'react-bootstrap-icons';

const NotFoundPage = () => {
  return (
    <Container className="py-5">
      <div className="text-center">
        <div className="mb-4">
          <ExclamationTriangle size={80} className="text-warning" />
        </div>
        
        <h1 className="display-1 fw-bold text-muted">404</h1>
        <h2 className="mb-4">Page Not Found</h2>
        
        <p className="lead mb-4">
          The page you are looking for might have been removed, had its name changed, 
          or is temporarily unavailable.
        </p>
        
        <Card className="shadow-sm mb-4">
          <Card.Body>
            <h5 className="mb-3">Here are some helpful links:</h5>
            <div className="d-flex flex-wrap justify-content-center gap-3">
              <Button as={Link} to="/" variant="primary">
                <HouseDoor className="me-2" />
                Home Page
              </Button>
              <Button as={Link} to="/titles" variant="outline-primary">
                Browse Titles
              </Button>
              <Button as={Link} to="/persons" variant="outline-primary">
                Browse Persons
              </Button>
              <Button as={Link} to="/search" variant="outline-primary">
                <Search className="me-2" />
                Search
              </Button>
            </div>
          </Card.Body>
        </Card>
        
        <p className="text-muted">
          If you believe this is an error, please try the following:
        </p>
        <ul className="text-start text-muted d-inline-block">
          <li>Check the URL for typos</li>
          <li>Use the navigation menu to find what you're looking for</li>
          <li>Try using the search function</li>
          <li>Return to the previous page</li>
        </ul>
      </div>
    </Container>
  );
};

export default NotFoundPage;