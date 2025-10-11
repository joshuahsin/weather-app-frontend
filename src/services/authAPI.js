const API_BASE_URL = 'http://localhost:8080/weatherCities';

class AuthAPI {
  async makeRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem('authToken');
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
    };

    if (token) {
      defaultHeaders.Authorization = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async login(username, password) {
    console.log('login', username, password);
    return this.makeRequest('/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async signup(username, email,password, role) {
    return this.makeRequest('/register', {
      method: 'POST',
      body: JSON.stringify({ 
        username, 
        email,
        password, 
        role
      }),
    });
  }

  async resetPassword(email) {
    return this.makeRequest('/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async verifyToken(token) {
    return this.makeRequest('/verify-token', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  async updateProfile(userData) {
    return this.makeRequest('/update-profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async changePassword(currentPassword, newPassword) {
    return this.makeRequest('/change-password', {
      method: 'POST',
      body: JSON.stringify({ 
        currentPassword, 
        newPassword 
      }),
    });
  }

  async deleteAccount() {
    return this.makeRequest('/delete-account', {
      method: 'DELETE',
    });
  }
}

export const authAPI = new AuthAPI();
