import axios from 'axios';

const instance = axios.create({
    baseURL: 'http://localhost:3002',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

// add auth token
instance.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            console.log('Axios Request Interceptor - Headers:', config.headers);
        }
        return config;
    },
    error => {
        console.error('Axios Request Interceptor - Error:', error);
        return Promise.reject(error);
    }
);

// handle errors
instance.interceptors.response.use(
    response => response,
    error => {
        if (error.response) {

            console.log('Full Axios Error Response:', {
                status: error.response.status,
                statusText: error.response.statusText,
                data: error.response.data,
                headers: error.response.headers,
                config: {
                    url: error.response.config.url,
                    method: error.response.config.method,
                    headers: error.response.config.headers
                }
            });
            
            // do not clear token for password validation failures (401)
            const isPasswordChangeEndpoint = error.response.config.url.includes('/password');
            const isInvalidPassword = error.response.status === 401 && isPasswordChangeEndpoint;
            const isProfileUpdateEndpoint = error.response.config.url.includes('/api/user/') && !error.response.config.url.includes('/password');
            const isProfileUpdateWrongPassword = isProfileUpdateEndpoint && error.response.status === 401 && /current password is incorrect/i.test(error.response.data?.message);

            //  clear token for auth failures only and not for password validation
            if ((error.response.status === 403 || (error.response.status === 401 && !isInvalidPassword && !isProfileUpdateWrongPassword))
                && localStorage.getItem('token')) {
                console.log('Axios - Token validation failed:', error.response.data);
                // clear the invalid token and user data
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                // redirect  login
                window.location.href = '/auth';
            }
            else if((error.response.status === 401 && error.response.data.message === "Session expired due to inactivity")){
                console.log('Admin token expired due to inactivity', error.response.data);
                // clear the invalid token and user data
                localStorage.removeItem('authToken');
                localStorage.removeItem('user');
                // redirect to admin login
                alert('Session expired due to inactivity. Please log in again.');
                window.location.href = '/admin';
            }

        } else if (error.request) {
            console.error('Axios Error Request:', error.request);
        } else {
            console.error('Axios Error Message:', error.message);
        }
        return Promise.reject(error);
    }
);

export default instance; 