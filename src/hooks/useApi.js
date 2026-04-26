import { useState, useEffect } from 'react';
import api from '../data/api';

export const useApi = (url, options = {}) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const response = await api.get(url);
                setData(response.data);
                setError(null);
            } catch (err) {
                setError(err.response?.data || err.message);
                console.error(`Error fetching ${url}:`, err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [url]);

    return { data, loading, error };
};

export const usePost = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const post = async (url, data) => {
        setLoading(true);
        try {
            const response = await api.post(url, data);
            setError(null);
            return response.data;
        } catch (err) {
            setError(err.response?.data || err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { post, loading, error };
};