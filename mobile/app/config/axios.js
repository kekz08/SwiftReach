import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const api = axios.create({
    baseURL: 'http://192.168.254.200:8000/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    timeout: 30000, // 30 seconds timeout
});

// Add a request interceptor
api.interceptors.request.use(
    async (config) => {
        try {
            const token = await AsyncStorage.getItem('token');
            console.log('Token from storage:', token ? 'Present' : 'Not found');
            
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            
            // If sending FormData, remove Content-Type header so axios can set it automatically with boundary
            if (config.data instanceof FormData) {
                delete config.headers['Content-Type'];
            }
            
            // Log the full request configuration
            console.log('Request config:', {
                url: config.url,
                method: config.method,
                headers: config.headers,
                data: config.data instanceof FormData ? 'FormData' : config.data
            });
            
            return config;
        } catch (error) {
            console.error('Request interceptor error:', error);
            return Promise.reject(error);
        }
    },
    (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
    }
);

// Add a response interceptor
api.interceptors.response.use(
    (response) => {
        console.log('Response:', response.data);
        return response;
    },
    async (error) => {
        if (error.code === 'ECONNABORTED') {
            console.error('Request timeout');
            return Promise.reject(new Error('Request timeout. Please try again.'));
        }

        if (!error.response) {
            console.error('Network error:', error);
            return Promise.reject(new Error('Network error. Please check your connection.'));
        }

        console.error('Response error:', error.response?.data || error.message);
        
        if (error.response?.status === 401) {
            console.log('Unauthorized access, clearing token');
            await AsyncStorage.removeItem('token');
            // You might want to add navigation logic here
        }
        
        return Promise.reject(error);
    }
);

export default api; 