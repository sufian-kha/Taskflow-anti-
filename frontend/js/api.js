const BASE_URL = 'http://localhost:8080';

const API = {
    request: async (endpoint, method = 'GET', body = null) => {
        const headers = {
            'Content-Type': 'application/json'
        };

        const token = localStorage.getItem('token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            method,
            headers
        };

        if (body) {
            config.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(`${BASE_URL}${endpoint}`, config);
            
            if (response.status === 401 || response.status === 403) {
                // Handle unauthorized
                if(!window.location.href.includes('index.html')){
                    API.logout();
                    window.location.href = 'index.html';
                }
            }

            const contentType = response.headers.get("content-type");
            let data;
            if (contentType && contentType.indexOf("application/json") !== -1) {
                data = await response.json();
            } else {
                data = await response.text();
            }

            if (!response.ok) {
                throw new Error(typeof data === 'string' ? data : data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            throw error;
        }
    },

    get: (endpoint) => API.request(endpoint, 'GET'),
    post: (endpoint, body) => API.request(endpoint, 'POST', body),
    put: (endpoint, body) => API.request(endpoint, 'PUT', body),
    delete: (endpoint) => API.request(endpoint, 'DELETE'),

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        localStorage.removeItem('name');
        localStorage.removeItem('role');
    },

    isAuthenticated: () => {
        return !!localStorage.getItem('token');
    }
};
