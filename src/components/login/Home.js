import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../data/api";

export const Home = () => {
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('access_token');
            
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const { data } = await api.get('home/');
                setMessage(data.message);
            } catch (error) {
                localStorage.clear();
                navigate('/login');
            }
        };

        checkAuth();
    }, [navigate]);

    return (
        <div className="form-signin mt-5 text-center">
            <h3>Hi {message}</h3>
        </div>
    );
};