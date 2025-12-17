// src/components/Layout/Footer.jsx - UPDATED WITH VISIBLE TEXT
import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-dark text-white mt-auto py-4">
      <Container>
        <Row>
          <Col md={4}>
            <h5 className="text-white">IMDB MovieDatabase</h5>
            <p className="text-light">
              A movie database application built for CIT/P Portfolio Project.
            </p>
          </Col>
          <Col md={4}>
            <h5 className="text-white">Quick Links</h5>
            <ul className="list-unstyled">
              <li>
                <Link to="/titles" className="text-light text-decoration-none">
                  Browse Titles
                </Link>
              </li>
              <li>
                <Link to="/persons" className="text-light text-decoration-none">
                  Browse Persons
                </Link>
              </li>
              <li>
                <Link to="/search" className="text-light text-decoration-none">
                  Advanced Search
                </Link>
              </li>
            </ul>
          </Col>
          <Col md={4}>
            <h5 className="text-white">Resources</h5>
            <ul className="list-unstyled">
              <li>
                <a 
                  href="https://www.themoviedb.org/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-light text-decoration-none"
                >
                  TMDB API
              
                </a>
              </li>
            </ul>
          </Col>
        </Row>
        <hr className="bg-secondary" />
        <div className="text-center text-light">
          <small>
            &copy; {new Date().getFullYear()} CIT/P Portfolio Project
          </small>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;