// API Configuration
const API_BASE_URL = 'https://api.xn--brndli-cua.org/api';

// API Helper Functions
class API {
  static async request(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    const defaultHeaders = {
      'Content-Type': 'application/json',
    };

    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

      // Handle different response types
      if (response.status === 204) {
        return null;
      }

      const data = await response.json();

      // Check if we're offline (from service worker)
      if (data.offline) {
        return { ...data, isOffline: true };
      }

      if (!response.ok) {
        throw new Error(data.error || 'API request failed');
      }

      return data;
    } catch (error) {
      // Network error or offline
      if (error.message === 'Failed to fetch' || error.message.includes('NetworkError')) {
        throw new Error('Netzwerkfehler - Offline?');
      }
      throw error;
    }
  }

  // Auth endpoints
  static async login(username, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  static async getMe() {
    return this.request('/auth/me');
  }

  static async changePassword(currentPassword, newPassword) {
    return this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // User endpoints
  static async getUsers(role = null) {
    const query = role ? `?role=${role}` : '';
    return this.request(`/users${query}`);
  }

  static async getUser(id) {
    return this.request(`/users/${id}`);
  }

  static async createUser(userData) {
    return this.request('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  static async updateUser(id, userData) {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  static async deleteUser(id) {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Group endpoints
  static async getGroups() {
    return this.request('/groups');
  }

  static async getGroup(id) {
    return this.request(`/groups/${id}`);
  }

  static async createGroup(groupData) {
    return this.request('/groups', {
      method: 'POST',
      body: JSON.stringify(groupData),
    });
  }

  static async updateGroup(id, groupData) {
    return this.request(`/groups/${id}`, {
      method: 'PUT',
      body: JSON.stringify(groupData),
    });
  }

  static async deleteGroup(id) {
    return this.request(`/groups/${id}`, {
      method: 'DELETE',
    });
  }

  static async getGroupMembers(id) {
    return this.request(`/groups/${id}/members`);
  }

  static async addGroupMember(groupId, userId) {
    return this.request(`/groups/${groupId}/members`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  static async removeGroupMember(groupId, userId) {
    return this.request(`/groups/${groupId}/members/${userId}`, {
      method: 'DELETE',
    });
  }

  // Entry endpoints
  static async getEntriesForWeek(year, week, groupIds = null) {
    const query = groupIds && groupIds.length > 0 ? `?groupIds=${groupIds.join(',')}` : '';
    return this.request(`/entries/week/${year}/${week}${query}`);
  }

  static async getEntry(id) {
    return this.request(`/entries/${id}`);
  }

  static async createEntry(entryData) {
    return this.request('/entries', {
      method: 'POST',
      body: JSON.stringify(entryData),
    });
  }

  static async updateEntry(id, entryData) {
    return this.request(`/entries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(entryData),
    });
  }

  static async deleteEntry(id) {
    return this.request(`/entries/${id}`, {
      method: 'DELETE',
    });
  }

  static async getDeletedEntries() {
    return this.request('/entries/deleted');
  }
}

// Utility functions
function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

function getDateOfISOWeek(week, year) {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const ISOweekStart = simple;
  if (dow <= 4)
    ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  else
    ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
  return ISOweekStart;
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateDisplay(dateString) {
  const date = new Date(dateString);
  const days = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

  return `${days[date.getDay()]}, ${date.getDate()}. ${months[date.getMonth()]}`;
}

function getEntryTypeLabel(type) {
  const labels = {
    'HOMEWORK': 'Hausaufgabe',
    'EXAM': 'Prüfung',
    'EVENT': 'Ereignis',
    'REMINDER': 'Erinnerung',
    'OTHER': 'Sonstiges'
  };
  return labels[type] || type;
}
