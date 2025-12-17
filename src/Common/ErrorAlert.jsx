// src/components/Common/ErrorAlert.jsx
import React from 'react';
import { Alert, Button } from 'react-bootstrap';
import { ExclamationTriangle } from 'react-bootstrap-icons';

const ErrorAlert = ({ 
  error, 
  onRetry, 
  onClose, 
  title = 'Error',
  retryText = 'Try Again'
}) => {
  if (!error) return null;
  
  return (
    <Alert variant="danger" dismissible={!!onClose} onClose={onClose}>
      <div className="d-flex align-items-start">
        <ExclamationTriangle size={24} className="me-2 mt-1" />
        <div>
          <Alert.Heading>{title}</Alert.Heading>
          <p className="mb-0">{error}</p>
          {onRetry && (
            <Button variant="outline-danger" size="sm" className="mt-2" onClick={onRetry}>
              {retryText}
            </Button>
          )}
        </div>
      </div>
    </Alert>
  );
};

export default ErrorAlert;