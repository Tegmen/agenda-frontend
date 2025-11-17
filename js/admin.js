// Admin Panel State
const AdminState = {
  users: [],
  groups: [],
  currentView: 'users',
};

// Initialize admin panel
document.addEventListener('DOMContentLoaded', async () => {
  // Require authentication and proper role
  if (!Auth.requireAuth()) return;
  if (!Auth.requireRole(['PRINCIPAL', 'ADMIN'])) return;

  // Initialize theme
  const theme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon();

  // Load user info
  const user = Auth.getUser();
  displayUserInfo(user);

  // Setup event listeners
  setupEventListeners();

  // Load initial data
  await loadUsers();
  await loadGroups();
});

// Display user info
function displayUserInfo(user) {
  const userInfoEl = document.getElementById('userInfo');
  if (userInfoEl) {
    userInfoEl.innerHTML = `
      <span>${user.username}</span>
      <span class="user-role">${user.role}</span>
    `;
  }
}

// Load users
async function loadUsers() {
  try {
    const users = await API.getUsers();
    AdminState.users = users;
    renderUsersTable();
  } catch (error) {
    console.error('Failed to load users:', error);
    showError('Fehler beim Laden der Benutzer');
  }
}

function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');
  if (!tbody) return;

  if (AdminState.users.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center" style="padding: 2rem;">
          <div class="empty-state-text">Keine Benutzer gefunden</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = AdminState.users.map(user => `
    <tr>
      <td><strong>${user.username}</strong></td>
      <td><span class="user-role">${user.role}</span></td>
      <td>${new Date(user.createdAt).toLocaleDateString('de-DE')}</td>
      <td>
        <div class="table-actions">
          <button class="btn btn-secondary btn-small" onclick="openEditUserModal(${user.id})">
            Bearbeiten
          </button>
          ${Auth.hasRole('ADMIN') ? `
            <button class="btn btn-danger btn-small" onclick="deleteUser(${user.id}, '${user.username}')">
              Löschen
            </button>
          ` : ''}
        </div>
      </td>
    </tr>
  `).join('');
}

// Load groups
async function loadGroups() {
  try {
    const groups = await API.getGroups();
    AdminState.groups = groups;
    renderGroupsTable();
  } catch (error) {
    console.error('Failed to load groups:', error);
    showError('Fehler beim Laden der Gruppen');
  }
}

function renderGroupsTable() {
  const tbody = document.getElementById('groupsTableBody');
  if (!tbody) return;

  if (AdminState.groups.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center" style="padding: 2rem;">
          <div class="empty-state-text">Keine Gruppen gefunden</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = AdminState.groups.map(group => `
    <tr>
      <td><strong>${group.name}</strong></td>
      <td>${group._count?.members || 0}</td>
      <td>${new Date(group.createdAt).toLocaleDateString('de-DE')}</td>
      <td>
        <div class="table-actions">
          <button class="btn btn-secondary btn-small" onclick="openManageMembersModal(${group.id})">
            Mitglieder
          </button>
          <button class="btn btn-secondary btn-small" onclick="openEditGroupModal(${group.id})">
            Bearbeiten
          </button>
          <button class="btn btn-danger btn-small" onclick="deleteGroup(${group.id}, '${group.name}')">
            Löschen
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// User management functions
function openCreateUserModal() {
  const modal = document.getElementById('userModal');
  const form = document.getElementById('userForm');
  const title = document.getElementById('userModalTitle');

  title.textContent = 'Neuer Benutzer';
  form.reset();
  form.dataset.mode = 'create';

  document.getElementById('userPasswordGroup').classList.remove('hidden');
  document.getElementById('userPassword').required = true;

  modal.classList.add('active');
}

async function openEditUserModal(userId) {
  try {
    const user = await API.getUser(userId);
    const modal = document.getElementById('userModal');
    const form = document.getElementById('userForm');
    const title = document.getElementById('userModalTitle');

    title.textContent = 'Benutzer bearbeiten';
    form.dataset.mode = 'edit';
    form.dataset.userId = userId;

    document.getElementById('userUsername').value = user.username;
    document.getElementById('userRole').value = user.role;

    // Password is optional for edit
    document.getElementById('userPasswordGroup').classList.remove('hidden');
    document.getElementById('userPassword').required = false;
    document.getElementById('userPassword').value = '';
    document.getElementById('userPassword').placeholder = 'Leer lassen für keine Änderung';

    modal.classList.add('active');
  } catch (error) {
    console.error('Failed to load user:', error);
    showError('Fehler beim Laden des Benutzers');
  }
}

function closeUserModal() {
  const modal = document.getElementById('userModal');
  modal.classList.remove('active');
}

async function saveUser(event) {
  event.preventDefault();

  const form = event.target;
  const mode = form.dataset.mode;
  const userId = form.dataset.userId;

  const userData = {
    username: document.getElementById('userUsername').value.trim(),
    role: document.getElementById('userRole').value,
  };

  const password = document.getElementById('userPassword').value;
  if (password) {
    userData.password = password;
  }

  try {
    if (mode === 'create') {
      await API.createUser(userData);
    } else {
      await API.updateUser(userId, userData);
    }

    closeUserModal();
    await loadUsers();
    showSuccess('Benutzer gespeichert');
  } catch (error) {
    console.error('Failed to save user:', error);
    showError(error.message || 'Fehler beim Speichern des Benutzers');
  }
}

async function deleteUser(userId, username) {
  if (!confirm(`Möchten Sie den Benutzer "${username}" wirklich löschen?`)) {
    return;
  }

  try {
    await API.deleteUser(userId);
    await loadUsers();
    showSuccess('Benutzer gelöscht');
  } catch (error) {
    console.error('Failed to delete user:', error);
    showError(error.message || 'Fehler beim Löschen des Benutzers');
  }
}

// Group management functions
function openCreateGroupModal() {
  const modal = document.getElementById('groupModal');
  const form = document.getElementById('groupForm');
  const title = document.getElementById('groupModalTitle');

  title.textContent = 'Neue Gruppe';
  form.reset();
  form.dataset.mode = 'create';

  modal.classList.add('active');
}

async function openEditGroupModal(groupId) {
  try {
    const group = await API.getGroup(groupId);
    const modal = document.getElementById('groupModal');
    const form = document.getElementById('groupForm');
    const title = document.getElementById('groupModalTitle');

    title.textContent = 'Gruppe bearbeiten';
    form.dataset.mode = 'edit';
    form.dataset.groupId = groupId;

    document.getElementById('groupName').value = group.name;

    modal.classList.add('active');
  } catch (error) {
    console.error('Failed to load group:', error);
    showError('Fehler beim Laden der Gruppe');
  }
}

function closeGroupModal() {
  const modal = document.getElementById('groupModal');
  modal.classList.remove('active');
}

async function saveGroup(event) {
  event.preventDefault();

  const form = event.target;
  const mode = form.dataset.mode;
  const groupId = form.dataset.groupId;

  const groupData = {
    name: document.getElementById('groupName').value.trim(),
  };

  try {
    if (mode === 'create') {
      await API.createGroup(groupData);
    } else {
      await API.updateGroup(groupId, groupData);
    }

    closeGroupModal();
    await loadGroups();
    showSuccess('Gruppe gespeichert');
  } catch (error) {
    console.error('Failed to save group:', error);
    showError(error.message || 'Fehler beim Speichern der Gruppe');
  }
}

async function deleteGroup(groupId, groupName) {
  if (!confirm(`Möchten Sie die Gruppe "${groupName}" wirklich löschen?`)) {
    return;
  }

  try {
    await API.deleteGroup(groupId);
    await loadGroups();
    showSuccess('Gruppe gelöscht');
  } catch (error) {
    console.error('Failed to delete group:', error);
    showError(error.message || 'Fehler beim Löschen der Gruppe');
  }
}

// Group members management
async function openManageMembersModal(groupId) {
  try {
    const [group, members] = await Promise.all([
      API.getGroup(groupId),
      API.getGroupMembers(groupId)
    ]);

    const modal = document.getElementById('membersModal');
    const title = document.getElementById('membersModalTitle');

    title.textContent = `Mitglieder: ${group.name}`;
    modal.dataset.groupId = groupId;

    renderMembersList(members, groupId);
    renderAvailableUsers(members, groupId);

    modal.classList.add('active');
  } catch (error) {
    console.error('Failed to load group members:', error);
    showError('Fehler beim Laden der Mitglieder');
  }
}

function renderMembersList(members, groupId) {
  const container = document.getElementById('membersList');
  if (!container) return;

  if (members.length === 0) {
    container.innerHTML = '<p style="color: var(--text-tertiary);">Keine Mitglieder in dieser Gruppe</p>';
    return;
  }

  container.innerHTML = members.map(member => `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem; background: var(--bg-secondary); border-radius: 0.375rem; margin-bottom: 0.5rem;">
      <div>
        <strong>${member.username}</strong>
        <span class="user-role" style="margin-left: 0.5rem;">${member.role}</span>
      </div>
      <button class="btn btn-danger btn-small" onclick="removeMemberFromGroup(${groupId}, ${member.id}, '${member.username}')">
        Entfernen
      </button>
    </div>
  `).join('');
}

function renderAvailableUsers(currentMembers, groupId) {
  const select = document.getElementById('addMemberSelect');
  if (!select) return;

  const memberIds = currentMembers.map(m => m.id);
  const availableUsers = AdminState.users.filter(u => !memberIds.includes(u.id));

  if (availableUsers.length === 0) {
    select.innerHTML = '<option value="">Alle Benutzer sind bereits Mitglieder</option>';
    select.disabled = true;
    return;
  }

  select.disabled = false;
  select.innerHTML = '<option value="">Benutzer auswählen...</option>' +
    availableUsers.map(u => `<option value="${u.id}">${u.username} (${u.role})</option>`).join('');
}

async function addMemberToGroup() {
  const modal = document.getElementById('membersModal');
  const groupId = parseInt(modal.dataset.groupId);
  const select = document.getElementById('addMemberSelect');
  const userId = parseInt(select.value);

  if (!userId) {
    return;
  }

  try {
    await API.addGroupMember(groupId, userId);
    // Reload members
    await openManageMembersModal(groupId);
    showSuccess('Mitglied hinzugefügt');
  } catch (error) {
    console.error('Failed to add member:', error);
    showError('Fehler beim Hinzufügen des Mitglieds');
  }
}

async function removeMemberFromGroup(groupId, userId, username) {
  if (!confirm(`Möchten Sie "${username}" wirklich aus der Gruppe entfernen?`)) {
    return;
  }

  try {
    await API.removeGroupMember(groupId, userId);
    // Reload members
    await openManageMembersModal(groupId);
    showSuccess('Mitglied entfernt');
  } catch (error) {
    console.error('Failed to remove member:', error);
    showError('Fehler beim Entfernen des Mitglieds');
  }
}

function closeMembersModal() {
  const modal = document.getElementById('membersModal');
  modal.classList.remove('active');
}

// Setup event listeners
function setupEventListeners() {
  // User modal
  document.getElementById('createUserBtn')?.addEventListener('click', openCreateUserModal);
  document.getElementById('userForm')?.addEventListener('submit', saveUser);
  document.querySelectorAll('[data-close-user-modal]').forEach(btn => {
    btn.addEventListener('click', closeUserModal);
  });

  // Group modal
  document.getElementById('createGroupBtn')?.addEventListener('click', openCreateGroupModal);
  document.getElementById('groupForm')?.addEventListener('submit', saveGroup);
  document.querySelectorAll('[data-close-group-modal]').forEach(btn => {
    btn.addEventListener('click', closeGroupModal);
  });

  // Members modal
  document.getElementById('addMemberBtn')?.addEventListener('click', addMemberToGroup);
  document.querySelectorAll('[data-close-members-modal]').forEach(btn => {
    btn.addEventListener('click', closeMembersModal);
  });

  // Theme toggle
  document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

  // Logout
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    Auth.logout();
  });

  // Click outside modal to close
  document.getElementById('userModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'userModal') closeUserModal();
  });
  document.getElementById('groupModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'groupModal') closeGroupModal();
  });
  document.getElementById('membersModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'membersModal') closeMembersModal();
  });
}

// Theme functions
function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon();
}

function updateThemeIcon() {
  const themeIcon = document.getElementById('themeIcon');
  if (themeIcon) {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    themeIcon.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
  }
}

// UI helpers
function showError(message) {
  alert('Fehler: ' + message);
}

function showSuccess(message) {
  console.log('Success:', message);
}
