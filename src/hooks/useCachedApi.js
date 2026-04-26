import { useState, useEffect } from 'react';
import api from '../data/api';

const cache = new Map();
const pendingRequests = new Map();

export const useCachedApi = (url, dependencies = [], ttl = 5 * 60 * 1000) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      // Check cache
      const cached = cache.get(url);
      if (cached && Date.now() - cached.timestamp < ttl) {
        setData(cached.data);
        setLoading(false);
        return;
      }

      // Prevent duplicate requests
      if (pendingRequests.has(url)) {
        try {
          const result = await pendingRequests.get(url);
          setData(result);
          setLoading(false);
        } catch (err) {
          setError(err);
        }
        return;
      }

      // Make new request
      const promise = api.get(url);
      pendingRequests.set(url, promise);

      try {
        const response = await promise;
        cache.set(url, { data: response.data, timestamp: Date.now() });
        setData(response.data);
      } catch (err) {
        setError(err);
      } finally {
        pendingRequests.delete(url);
        setLoading(false);
      }
    };

    fetchData();
  }, [url, ...dependencies]);

  return { data, loading, error };
};

export const clearCache = () => cache.clear();