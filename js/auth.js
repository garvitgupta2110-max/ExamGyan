/**
 * Authentication API utilities
 * Handles all communication with the backend auth endpoints
 */

const API_BASE_URL = (window.EXAMGYAN_API_BASE || "http://localhost:5001")
  .replace(/\/$/, "")
  .concat("/api");

class AuthAPI {
  /**
   * Store token in localStorage
   */
  static setToken(token) {
    localStorage.setItem("authToken", token);
  }

  /**
   * Get token from localStorage
   */
  static getToken() {
    return localStorage.getItem("authToken");
  }

  /**
   * Remove token (logout)
   */
  static clearToken() {
    localStorage.removeItem("authToken");
  }

  /**
   * Get authorization header
   */
  static getAuthHeader() {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  /**
   * Register new user
   */
  static async register(name, email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      this.setToken(data.token);
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Login user
   */
  static async login(email, password, remember = false) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, remember }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      this.setToken(data.token);
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Logout user
   */
  static async logout() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...this.getAuthHeader(),
        },
      });

      const data = await response.json();
      this.clearToken();
      return data;
    } catch (error) {
      console.error("Logout error:", error);
      // Clear token anyway
      this.clearToken();
    }
  }

  /**
   * Verify token
   */
  static async verifyToken() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...this.getAuthHeader(),
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Token verification failed");
      }

      return data;
    } catch (error) {
      this.clearToken();
      throw error;
    }
  }

  /**
   * Get current user
   */
  static async getCurrentUser() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...this.getAuthHeader(),
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch user");
      }

      return data.user;
    } catch (error) {
      this.clearToken();
      throw error;
    }
  }

  /**
   * Change password
   */
  static async changePassword(currentPassword, newPassword) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...this.getAuthHeader(),
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Password change failed");
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Request password reset
   */
  static async forgotPassword(email) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send reset email");
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Reset password with token
   */
  static async resetPassword(token, newPassword) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Password reset failed");
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Login with Google
   */
  static async googleLogin(token) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/google`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Google login failed");
      }

      this.setToken(data.token);
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get user login history
   */
  static async getLoginHistory() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login-history`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...this.getAuthHeader(),
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch login history");
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get user profile with activity
   */
  static async getUserProfile() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...this.getAuthHeader(),
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch profile");
      }

      return data;
    } catch (error) {
      this.clearToken();
      throw error;
    }
  }

  /**
   * Get user activity summary
   */
  static async getUserActivity() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/activity`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...this.getAuthHeader(),
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch activity");
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated() {
    return !!this.getToken();
  }
}
