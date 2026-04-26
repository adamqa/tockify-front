import axios from "axios";

// Use environment variable for API URL, fallback to localhost for development
const baseURL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api/';

// Create axios instance
const api = axios.create({
    baseURL: baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000, // 30 seconds timeout
});

// Flag to prevent multiple refresh attempts
let isRefreshing = false;
let failedQueue = [];

// Process queue of failed requests
const processQueue = (error, token = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

// Add token to every request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Handle token refresh on 401
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        
        // Don't retry if it's a login request or already retried
        if (originalRequest.url?.includes('/auth/login/')) {
            return Promise.reject(error);
        }
        
        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                // If already refreshing, queue this request
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then(token => {
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return api(originalRequest);
                }).catch(err => {
                    return Promise.reject(err);
                });
            }
            
            originalRequest._retry = true;
            isRefreshing = true;
            
            try {
                const refreshToken = localStorage.getItem('refresh_token');
                if (!refreshToken) {
                    throw new Error('No refresh token');
                }
                
                const response = await axios.post(`${baseURL}auth/token/refresh/`, {
                    refresh: refreshToken
                }, {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    timeout: 10000
                });
                
                if (response.status === 200) {
                    const newAccessToken = response.data.access;
                    localStorage.setItem('access_token', newAccessToken);
                    if (response.data.refresh) {
                        localStorage.setItem('refresh_token', response.data.refresh);
                    }
                    
                    // Update authorization header
                    api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
                    
                    // Process queued requests
                    processQueue(null, newAccessToken);
                    
                    // Retry original request
                    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                    return api(originalRequest);
                }
            } catch (refreshError) {
                // Refresh failed - clear storage and redirect to login
                processQueue(refreshError, null);
                localStorage.clear();
                sessionStorage.clear();
                
                // Small delay before redirect to avoid multiple redirects
                setTimeout(() => {
                    window.location.href = '/login';
                }, 100);
                
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }
        
        return Promise.reject(error);
    }
);

// Helper function to check if user is authenticated
export const isAuthenticated = () => {
    const token = localStorage.getItem('access_token');
    return token !== null && token !== undefined;
};

// Helper function to logout
export const logout = () => {
    localStorage.clear();
    sessionStorage.clear();
    delete api.defaults.headers.common['Authorization'];
    window.location.href = '/login';
};

// Helper function to get current user info
export const getCurrentUser = () => {
    const token = localStorage.getItem('access_token');
    const role = localStorage.getItem('user_role');
    const name = localStorage.getItem('user_name');
    
    if (!token) return null;
    
    return {
        token,
        role,
        name,
        isAuthenticated: true
    };
};

export default api;
export { baseURL };