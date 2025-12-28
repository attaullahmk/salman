// Remove the problematic ImportMeta interface declarations
// and use a simpler approach for environment variables

// API configuration - use process.env for Node environment or direct variable
// For Vite, use import.meta.env directly without custom interface
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// Alternative: If you're having issues with TypeScript, use this:
// const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// API endpoints
export const API_ENDPOINTS = {
  publications: `${API_BASE_URL}/publications`,
  collaborators: `${API_BASE_URL}/collaborators`,
  institutions: `${API_BASE_URL}/institutions`,
  research: `${API_BASE_URL}/research`,
  auth: `${API_BASE_URL}/auth`,
  users: `${API_BASE_URL}/users`,
  contact: `${API_BASE_URL}/contact`,
};

// API response types
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  code: string;
  details?: unknown;
}

// Generic API client
export const apiClient = {
  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(endpoint, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  },

  async post<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  },

  async put<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await fetch(endpoint, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  },

  async delete<T>(endpoint: string): Promise<T> {
    const response = await fetch(endpoint, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  },
};

// Publication API functions
export const publicationApi = {
  getAll: () => apiClient.get<ApiResponse<any[]>>(API_ENDPOINTS.publications),
  getById: (id: string) => apiClient.get<ApiResponse<any>>(`${API_ENDPOINTS.publications}/${id}`),
  create: (data: any) => apiClient.post<ApiResponse<any>>(API_ENDPOINTS.publications, data),
  update: (id: string, data: any) => apiClient.put<ApiResponse<any>>(`${API_ENDPOINTS.publications}/${id}`, data),
  delete: (id: string) => apiClient.delete<ApiResponse<any>>(`${API_ENDPOINTS.publications}/${id}`),
};

// Collaborator API functions
export const collaboratorApi = {
  getAll: () => apiClient.get<ApiResponse<any[]>>(API_ENDPOINTS.collaborators),
  getById: (id: string) => apiClient.get<ApiResponse<any>>(`${API_ENDPOINTS.collaborators}/${id}`),
  create: (data: any) => apiClient.post<ApiResponse<any>>(API_ENDPOINTS.collaborators, data),
  update: (id: string, data: any) => apiClient.put<ApiResponse<any>>(`${API_ENDPOINTS.collaborators}/${id}`, data),
  delete: (id: string) => apiClient.delete<ApiResponse<any>>(`${API_ENDPOINTS.collaborators}/${id}`),
};

// Auth API functions
export const authApi = {
  login: (email: string, password: string) => 
    apiClient.post<ApiResponse<{ token: string; user: any }>>(`${API_ENDPOINTS.auth}/login`, { email, password }),
  logout: () => apiClient.post<ApiResponse<void>>(`${API_ENDPOINTS.auth}/logout`, {}),
  refresh: () => apiClient.post<ApiResponse<{ token: string }>>(`${API_ENDPOINTS.auth}/refresh`, {}),
};