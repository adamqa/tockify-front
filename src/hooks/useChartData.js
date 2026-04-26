import { useState, useEffect } from 'react';
import api from '../data/api';

export const useChartData = (endpoint) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get(endpoint);
                setData(response.data);
            } catch (err) {
                setError(err.message);
                console.error(`Error fetching ${endpoint}:`, err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [endpoint]);

    return { data, loading, error };
};