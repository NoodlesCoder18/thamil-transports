import { useState, useCallback } from 'react';

export const useFilter = <T = string>(initialValue: T) => {
  const [filter, setFilter] = useState<T>(initialValue);

  const updateFilter = useCallback((value: T, resetPage?: () => void) => {
    setFilter(value);
    resetPage?.();
  }, []);

  const resetFilter = useCallback(() => {
    setFilter(initialValue);
  }, [initialValue]);

  return { filter, setFilter, updateFilter, resetFilter };
};
