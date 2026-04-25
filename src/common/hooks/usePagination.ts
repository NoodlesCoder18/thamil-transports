import { useState, useCallback } from 'react';

export const usePagination = (initialPage = 1) => {
  const [pageNo, setPageNo] = useState(initialPage);

  const nextPage = useCallback((maxPages: number) => {
    setPageNo(prev => Math.min(maxPages, prev + 1));
  }, []);

  const prevPage = useCallback(() => {
    setPageNo(prev => Math.max(1, prev - 1));
  }, []);

  const resetPage = useCallback(() => {
    setPageNo(1);
  }, []);

  return { pageNo, setPageNo, nextPage, prevPage, resetPage };
};
