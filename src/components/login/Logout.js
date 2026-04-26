import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../data/api";

export const Logout = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const performLogout = async () => {
            try {
                const refreshToken = localStorage.getItem('refresh_token');
                
                if (refreshToken) {
                    await api.post('auth/logout/', {
                        refresh_token: refreshToken
                    });
                }
            } catch (error) {
                console.error('Logout error:', error);
            } finally {
                // Clear localStorage regardless of API success
                localStorage.clear();
                delete api.defaults.headers.common['Authorization'];
                
                // Redirect to login
                window.location.href = '/';
            }
        };

        performLogout();
    }, [navigate]);

    return (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
            <div className="text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Logging out...</span>
                </div>
                <p className="mt-3">Logging out...</p>
            </div>
        </div>
    );
};