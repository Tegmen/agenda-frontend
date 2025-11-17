// Authentication Management
class Auth {
  static isAuthenticated() {
    return !!localStorage.getItem('token');
  }

  static getToken() {
    return localStorage.getItem('token');
  }

  static setToken(token) {
    localStorage.setItem('token', token);
  }

  static removeToken() {
    localStorage.removeItem('token');
  }

  static async login(username, password) {
    try {
      const data = await API.login(username, password);
      this.setToken(data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      return data;
    } catch (error) {
      throw error;
    }
  }

  static logout() {
    this.removeToken();
    localStorage.removeItem('user');
    window.location.href = '/login.html';
  }

  static getUser() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  }

  static async refreshUser() {
    try {
      const user = await API.getMe();
      localStorage.setItem('user', JSON.stringify(user));
      return user;
    } catch (error) {
      // Token might be invalid
      this.logout();
      throw error;
    }
  }

  static requireAuth() {
    if (!this.isAuthenticated()) {
      window.location.href = '/login.html';
      return false;
    }
    return true;
  }

  static requireRole(allowedRoles) {
    const user = this.getUser();
    if (!user || !allowedRoles.includes(user.role)) {
      window.location.href = '/index.html';
      return false;
    }
    return true;
  }

  static hasRole(role) {
    const user = this.getUser();
    return user && user.role === role;
  }

  static hasAnyRole(roles) {
    const user = this.getUser();
    return user && roles.includes(user.role);
  }

  static canManageUsers() {
    return this.hasAnyRole(['PRINCIPAL', 'ADMIN']);
  }

  static canManageGroups() {
    return this.hasAnyRole(['PRINCIPAL', 'ADMIN']);
  }

  static canSeeDeletedEntries() {
    return this.hasAnyRole(['TEACHER', 'PRINCIPAL', 'ADMIN']);
  }

  static canEditEntry(entry) {
    const user = this.getUser();
    if (!user) return false;

    // Admins and principals can edit everything
    if (this.hasAnyRole(['PRINCIPAL', 'ADMIN'])) return true;

    // Teachers can edit entries in their groups
    if (user.role === 'TEACHER') return true;

    // Students can only edit their own entries
    return entry.createdById === user.id;
  }

  static canDeleteEntry(entry) {
    return this.canEditEntry(entry);
  }
}
