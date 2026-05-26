import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';


const GATEWAY_URL = 'http://192.168.8.2:3000';

const axiosInstance = axios.create({
  baseURL: GATEWAY_URL,
  timeout: 600000,
});

// Request interceptor to add auth token
axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Handle token expiration
      await AsyncStorage.removeItem('userToken');
      // Navigate to login
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;