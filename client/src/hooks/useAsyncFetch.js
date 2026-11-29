import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../services/adminService';

/**
 * Reusable async data-fetching hook compliant with React Compiler effect rules.
 * Updates state exclusively inside Promise callbacks or explicit reload() calls.
 */
function useAsyncFetch(fetcher, fallbackError = 'Failed to load data.') {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => {
    setLoading(true);
    setError('');
    setTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let active = true;

    fetcher()
      .then((res) => {
        if (!active) return;
        setData(res);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, fallbackError));
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetcher, tick, fallbackError]);

  return {
    data,
    loading,
    error,
    setError,
    reload,
  };
}

export default useAsyncFetch;
