// src/hooks/usePagination.js
import { useState, useCallback } from 'react';

const usePagination = (initialPage = 0, initialPageSize = 25) => {
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [totalItems, setTotalItems] = useState(0);

  const totalPages = Math.ceil(totalItems / pageSize);

  const nextPage = useCallback(() => {
    if (page < totalPages - 1) {
      setPage(prev => prev + 1);
    }
  }, [page, totalPages]);

  const prevPage = useCallback(() => {
    if (page > 0) {
      setPage(prev => prev - 1);
    }
  }, [page]);

  const goToPage = useCallback((newPage) => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage);
    }
  }, [totalPages]);

  const updatePageSize = useCallback((newSize) => {
    setPageSize(newSize);
    setPage(0); // Reset to first page when page size changes
  }, []);

  return {
    page,
    pageSize,
    totalItems,
    totalPages,
    setPage,
    setPageSize: updatePageSize,
    setTotalItems,
    nextPage,
    prevPage,
    goToPage,
    canNext: page < totalPages - 1,
    canPrev: page > 0,
  };
};

export default usePagination;