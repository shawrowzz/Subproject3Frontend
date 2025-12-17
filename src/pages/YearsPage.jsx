// src/pages/YearsPage.jsx
import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const YearsPage = () => {
  const navigate = useNavigate();
  
  // Generate years from 1960 to current year
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let year = currentYear; year >= 1960; year--) {
    years.push(year);
  }

  const handleYearClick = (year) => {
    navigate(`/titles/omdb-movies?year=${year}`);
  };

  // Group years by decades, starting from 1960
  const decades = [];
  for (let decadeStart = 2020; decadeStart >= 1960; decadeStart -= 10) {
    // For decades before 1960, break the loop
    if (decadeStart < 1960) break;
    
    decades.push({
      start: decadeStart,
      end: Math.min(decadeStart + 9, currentYear),
      years: years.filter(y => y >= decadeStart && y <= decadeStart + 9)
    });
  }

  return (
    <Container>
      <h1 className="mb-4">Browse by Year</h1>
      <p className="lead mb-4"></p>
      
      <Row className="mb-5">
        <Col>
          <h3>Recent Years</h3>
          <div className="d-flex flex-wrap gap-2 mb-4">
            {years.slice(0, 20).map(year => (
              <Button
                key={year}
                variant="outline-primary"
                onClick={() => handleYearClick(year)}
              >
                {year}
              </Button>
            ))}
          </div>
        </Col>
      </Row>

      <Row>
        {decades.map((decade, index) => (
          <Col key={index} xs={12} md={6} lg={4} className="mb-4">
            <Card>
              <Card.Header>
                <h5 className="mb-0">{decade.start}s</h5>
                <small>{decade.start} - {decade.end}</small>
              </Card.Header>
              <Card.Body>
                <div className="d-flex flex-wrap gap-2">
                  {decade.years.map(year => (
                    <Button
                      key={year}
                      variant="outline-secondary"
                      size="sm"
                      onClick={() => handleYearClick(year)}
                    >
                      {year}
                    </Button>
                  ))}
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default YearsPage;