// Main App State
const AppState = {
  currentYear: new Date().getFullYear(),
  currentWeek: getWeekNumber(new Date()),
  groups: [],
  selectedGroupIds: [],
  entries: [],
  showDeleted: false,
  isOffline: false,
};

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
  // Require authentication
  if (!Auth.requireAuth()) return;

  // Initialize theme
  const theme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeIcon();

  // Load user info
  await loadUserInfo();

  // Load groups
  await loadGroups();

  // Load entries for current week
  await loadEntries();

  // Setup event listeners
  setupEventListeners();

  // Check online status
  updateOnlineStatus();
  window.addEventListener('online', handleOnlineStatusChange);
  window.addEventListener('offline', handleOnlineStatusChange);
});

// Load user info
async function loadUserInfo() {
  try {
    const user = Auth.getUser();
    if (user) {
      displayUserInfo(user);
    }
  } catch (error) {
    console.error('Failed to load user info:', error);
  }
}

function displayUserInfo(user) {
  const userInfoEl = document.getElementById('userInfo');
  if (userInfoEl) {
    userInfoEl.innerHTML = `
      <span>${user.username}</span>
      <span class="user-role">${user.role}</span>
    `;
  }
}

// Load groups
async function loadGroups() {
  try {
    const groups = await API.getGroups();
    AppState.groups = groups;

    // Select all groups by default
    AppState.selectedGroupIds = groups.map(g => g.id);

    renderGroupFilter();
  } catch (error) {
    console.error('Failed to load groups:', error);
    showError('Fehler beim Laden der Gruppen');
  }
}

function renderGroupFilter() {
  const container = document.getElementById('groupChips');
  if (!container) return;

  if (AppState.groups.length === 0) {
    container.innerHTML = '<p style="color: var(--text-tertiary); font-size: 0.875rem;">Keine Gruppen verfügbar</p>';
    return;
  }

  container.innerHTML = AppState.groups.map(group => `
    <div class="group-chip ${AppState.selectedGroupIds.includes(group.id) ? 'active' : ''}"
         data-group-id="${group.id}">
      ${group.name}
    </div>
  `).join('');

  // Add click handlers
  container.querySelectorAll('.group-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const groupId = parseInt(chip.dataset.groupId);
      toggleGroupSelection(groupId);
    });
  });
}

function toggleGroupSelection(groupId) {
  const index = AppState.selectedGroupIds.indexOf(groupId);
  if (index > -1) {
    AppState.selectedGroupIds.splice(index, 1);
  } else {
    AppState.selectedGroupIds.push(groupId);
  }
  renderGroupFilter();
  loadEntries();
}

// Load entries for current week
async function loadEntries() {
  try {
    showLoading();

    const entries = await API.getEntriesForWeek(
      AppState.currentYear,
      AppState.currentWeek,
      AppState.selectedGroupIds
    );

    // Check if offline
    if (entries.isOffline) {
      AppState.isOffline = true;
      updateOnlineStatus();
    } else {
      AppState.isOffline = false;
    }

    // Filter deleted entries based on user role
    if (AppState.showDeleted || Auth.canSeeDeletedEntries()) {
      AppState.entries = entries.filter(e => e);
    } else {
      AppState.entries = entries.filter(e => !e.isDeleted);
    }

    renderCalendar();
    hideLoading();
  } catch (error) {
    console.error('Failed to load entries:', error);
    showError('Fehler beim Laden der Einträge');
    hideLoading();
  }
}

// Render calendar
function renderCalendar() {
  const container = document.getElementById('calendar');
  if (!container) return;

  // Get week dates
  const weekStart = getDateOfISOWeek(AppState.currentWeek, AppState.currentYear);
  const days = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + i);
    days.push(date);
  }

  // Update week info
  const weekInfo = document.getElementById('weekInfo');
  if (weekInfo) {
    const weekEndDate = new Date(days[6]);
    weekInfo.textContent = `KW ${AppState.currentWeek} - ${days[0].getDate()}.${days[0].getMonth() + 1}. bis ${weekEndDate.getDate()}.${weekEndDate.getMonth() + 1}.${AppState.currentYear}`;
  }

  // Render day columns
  container.innerHTML = days.map((date, index) => {
    const dateStr = formatDate(date);
    const dayEntries = AppState.entries.filter(e => {
      const entryDate = formatDate(new Date(e.displayDate));
      return entryDate === dateStr;
    });

    const isToday = formatDate(new Date()) === dateStr;
    const isWeekend = index === 5 || index === 6;

    return `
      <div class="day-column">
        <div class="day-header ${isToday ? 'today' : ''} ${isWeekend ? 'weekend' : ''}">
          ${formatDateDisplay(date)}
        </div>
        <div class="day-entries" data-date="${dateStr}">
          ${dayEntries.length > 0 ? dayEntries.map(entry => renderEntry(entry)).join('') : ''}
          <button class="btn btn-primary btn-small" style="width: 100%; margin-top: 0.5rem;"
                  onclick="openCreateEntryModal('${dateStr}')">
            + Eintrag
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function renderEntry(entry) {
  const group = AppState.groups.find(g => g.id === entry.groupId);
  const groupName = group ? group.name : 'Unbekannt';

  return `
    <div class="entry-card ${entry.isDeleted ? 'deleted' : ''}"
         data-type="${entry.type}"
         onclick="openEntryDetailsModal(${entry.id})">
      <div class="entry-type" data-type="${entry.type}">${getEntryTypeLabel(entry.type)}</div>
      <div class="entry-title">${entry.title}</div>
      ${entry.description ? `<div class="entry-description">${entry.description}</div>` : ''}
      <div class="entry-meta">
        <span>${groupName}</span>
        <span>${entry.createdBy.username}</span>
      </div>
    </div>
  `;
}

// Week navigation
function navigateToPreviousWeek() {
  AppState.currentWeek--;
  if (AppState.currentWeek < 1) {
    AppState.currentWeek = 52;
    AppState.currentYear--;
  }
  loadEntries();
}

function navigateToNextWeek() {
  AppState.currentWeek++;
  if (AppState.currentWeek > 52) {
    AppState.currentWeek = 1;
    AppState.currentYear++;
  }
  loadEntries();
}

function navigateToCurrentWeek() {
  AppState.currentYear = new Date().getFullYear();
  AppState.currentWeek = getWeekNumber(new Date());
  loadEntries();
}

function openDatePicker() {
  const dateInput = document.createElement('input');
  dateInput.type = 'date';
  dateInput.value = formatDate(new Date());
  dateInput.style.position = 'absolute';
  dateInput.style.opacity = '0';
  document.body.appendChild(dateInput);

  dateInput.addEventListener('change', (e) => {
    const selectedDate = new Date(e.target.value);
    AppState.currentYear = selectedDate.getFullYear();
    AppState.currentWeek = getWeekNumber(selectedDate);
    loadEntries();
    document.body.removeChild(dateInput);
  });

  dateInput.click();
}

// Entry modal functions
function openCreateEntryModal(dateStr) {
  const modal = document.getElementById('entryModal');
  const form = document.getElementById('entryForm');
  const title = document.getElementById('modalTitle');

  title.textContent = 'Neuer Eintrag';
  form.reset();
  form.dataset.mode = 'create';
  form.dataset.date = dateStr;

  document.getElementById('entryDate').value = dateStr;

  modal.classList.add('active');
}

async function openEntryDetailsModal(entryId) {
  try {
    const entry = await API.getEntry(entryId);
    const modal = document.getElementById('entryModal');
    const form = document.getElementById('entryForm');
    const title = document.getElementById('modalTitle');
    const deleteBtn = document.getElementById('deleteEntryBtn');

    title.textContent = 'Eintrag bearbeiten';
    form.dataset.mode = 'edit';
    form.dataset.entryId = entryId;

    // Fill form
    document.getElementById('entryTitle').value = entry.title;
    document.getElementById('entryDescription').value = entry.description || '';
    document.getElementById('entryDate').value = formatDate(new Date(entry.displayDate));
    document.getElementById('entryType').value = entry.type;
    document.getElementById('entryGroup').value = entry.groupId;

    // Show/hide delete button based on permissions
    if (Auth.canDeleteEntry(entry)) {
      deleteBtn.classList.remove('hidden');
    } else {
      deleteBtn.classList.add('hidden');
    }

    modal.classList.add('active');
  } catch (error) {
    console.error('Failed to load entry:', error);
    showError('Fehler beim Laden des Eintrags');
  }
}

function closeEntryModal() {
  const modal = document.getElementById('entryModal');
  modal.classList.remove('active');
}

async function saveEntry(event) {
  event.preventDefault();

  const form = event.target;
  const mode = form.dataset.mode;
  const entryId = form.dataset.entryId;

  const entryData = {
    title: document.getElementById('entryTitle').value.trim(),
    description: document.getElementById('entryDescription').value.trim() || undefined,
    displayDate: document.getElementById('entryDate').value,
    type: document.getElementById('entryType').value,
    groupId: parseInt(document.getElementById('entryGroup').value),
  };

  try {
    if (mode === 'create') {
      await API.createEntry(entryData);
    } else {
      await API.updateEntry(entryId, entryData);
    }

    closeEntryModal();
    await loadEntries();
    showSuccess('Eintrag gespeichert');
  } catch (error) {
    console.error('Failed to save entry:', error);
    showError('Fehler beim Speichern des Eintrags');
  }
}

async function deleteEntry() {
  const form = document.getElementById('entryForm');
  const entryId = form.dataset.entryId;

  if (!confirm('Möchten Sie diesen Eintrag wirklich löschen?')) {
    return;
  }

  try {
    await API.deleteEntry(entryId);
    closeEntryModal();
    await loadEntries();
    showSuccess('Eintrag gelöscht');
  } catch (error) {
    console.error('Failed to delete entry:', error);
    showError('Fehler beim Löschen des Eintrags');
  }
}

function toggleShowDeleted() {
  AppState.showDeleted = !AppState.showDeleted;
  const btn = document.getElementById('toggleDeletedBtn');
  if (btn) {
    btn.textContent = AppState.showDeleted ? 'Gelöschte ausblenden' : 'Gelöschte anzeigen';
  }
  loadEntries();
}

// Setup event listeners
function setupEventListeners() {
  // Week navigation
  document.getElementById('prevWeekBtn')?.addEventListener('click', navigateToPreviousWeek);
  document.getElementById('nextWeekBtn')?.addEventListener('click', navigateToNextWeek);
  document.getElementById('currentWeekBtn')?.addEventListener('click', navigateToCurrentWeek);
  document.getElementById('datePickerBtn')?.addEventListener('click', openDatePicker);

  // Entry form
  document.getElementById('entryForm')?.addEventListener('submit', saveEntry);
  document.getElementById('deleteEntryBtn')?.addEventListener('click', deleteEntry);

  // Modal close
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', closeEntryModal);
  });

  // Click outside modal to close
  document.getElementById('entryModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'entryModal') {
      closeEntryModal();
    }
  });

  // Theme toggle
  document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

  // Logout
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    Auth.logout();
  });

  // Show deleted toggle (only for allowed roles)
  if (Auth.canSeeDeletedEntries()) {
    const toggleBtn = document.getElementById('toggleDeletedBtn');
    if (toggleBtn) {
      toggleBtn.classList.remove('hidden');
      toggleBtn.addEventListener('click', toggleShowDeleted);
    }
  }

  // Populate group dropdown in entry form
  const groupSelect = document.getElementById('entryGroup');
  if (groupSelect) {
    groupSelect.innerHTML = AppState.groups.map(g =>
      `<option value="${g.id}">${g.name}</option>`
    ).join('');
  }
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

// Online status
function updateOnlineStatus() {
  const indicator = document.getElementById('offlineIndicator');
  if (indicator) {
    if (!navigator.onLine || AppState.isOffline) {
      indicator.classList.remove('hidden');
    } else {
      indicator.classList.add('hidden');
    }
  }
}

function handleOnlineStatusChange() {
  updateOnlineStatus();
  if (navigator.onLine && AppState.isOffline) {
    // Back online, reload data
    loadEntries();
  }
}

// UI helpers
function showLoading() {
  const container = document.getElementById('calendar');
  if (container) {
    container.innerHTML = '<div class="spinner"></div>';
  }
}

function hideLoading() {
  // Loading is hidden when calendar is rendered
}

function showError(message) {
  // Simple alert for now - could be improved with a toast system
  alert('Fehler: ' + message);
}

function showSuccess(message) {
  // Simple alert for now - could be improved with a toast system
  console.log('Success:', message);
}
