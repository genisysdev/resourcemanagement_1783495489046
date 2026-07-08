import axios from 'axios';
import { getAccessToken } from './auth';
import { useAppStore } from '@/lib/store';

const axiosInstance = axios.create({
  baseURL: import.meta.env.DM_API_URL
});

axiosInstance.interceptors.request.use(
  async (config) => {
    const accessToken = await getAccessToken();
    if (accessToken) {
      config.headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const { userContext } = useAppStore.getState();
    const userRole = userContext?.role;

    if (userRole) {
      config.headers['Role'] = userRole;
    }
    
    return config;
  },

  (error) => {
    return Promise.reject(error instanceof Error ? error : new Error(String(error)));
  }
);


export default axiosInstance;
