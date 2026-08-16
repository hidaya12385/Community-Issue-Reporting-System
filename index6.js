// ---- Data ----
// issues: [{ id, title, location, description, photo (base64 or null), status, date }]
let issues = JSON.parse(localStorage.getItem('issues')) || [];
let currentFilter = 'all';

// ---- Element references ----
const form = document.getElementById('issueForm');
const titleInput = document.getElementById('issueTitle');
const locationInput = document.getElementById('location');
const descInput = document.getElementById('description');
const photoInput = document.getElementById('photo');

const listEl = document.getElementById('issueList');
const emptyStateEl = document.getElementById('emptyState');
const filterBtns = document.querySelectorAll('.filter-btn');

const statuses = ['Reported', 'Under Review', 'In Progress', 'Resolved'];

// ---- Add issue ----
form.addEventListener('submit', function (e) {
  e.preventDefault();

  const file = photoInput.files[0];

  if (file) {
    // Read the photo as base64 so it can be saved in localStorage
    const reader = new FileReader();
    reader.onload = function () {
      saveNewIssue(reader.result);
    };
    reader.readAsDataURL(file);
  } else {
    saveNewIssue(null);
  }
});

function saveNewIssue(photoData) {
  const newIssue = {
    id: Date.now(),
    title: titleInput.value.trim(),
    location: locationInput.value.trim(),
    description: descInput.value.trim(),
    photo: photoData,
    status: 'Reported',
    date: new Date().toISOString().split('T')[0]
  };

  issues.push(newIssue);
  saveIssues();
  renderIssues();
  form.reset();
  titleInput.focus();
}

// ---- Delete + status change (event delegation) ----
listEl.addEventListener('click', function (e) {
  const deleteBtn = e.target.closest('.delete-btn');
  if (deleteBtn) {
    const id = Number(deleteBtn.dataset.id);
    issues = issues.filter(issue => issue.id !== id);
    saveIssues();
    renderIssues();
  }
});

listEl.addEventListener('change', function (e) {
  if (e.target.classList.contains('status-select')) {
    const id = Number(e.target.dataset.id);
    const issue = issues.find(i => i.id === id);
    issue.status = e.target.value;
    saveIssues();
    renderIssues();
  }
});

// ---- Filter buttons ----
filterBtns.forEach(btn => {
  btn.addEventListener('click', function () {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderIssues();
  });
});

// ---- Save ----
function saveIssues() {
  localStorage.setItem('issues', JSON.stringify(issues));
}

// ---- Render ----
function renderIssues() {
  listEl.innerHTML = '';

  let filtered = issues;
  if (currentFilter !== 'all') {
    filtered = filtered.filter(issue => issue.status === currentFilter);
  }

  emptyStateEl.style.display = filtered.length === 0 ? 'block' : 'none';

  const sorted = [...filtered].sort((a, b) => b.id - a.id);

  sorted.forEach(issue => {
    const li = document.createElement('li');
    li.className = 'issue-card';
    li.innerHTML = `
      ${issue.photo ? `<img src="${issue.photo}" alt="${escapeHTML(issue.title)}" class="issue-photo">` : ''}
      <div class="issue-top">
        <div>
          <div class="issue-title">${escapeHTML(issue.title)}</div>
          <div class="issue-location">📍 ${escapeHTML(issue.location)}</div>
        </div>
        <select class="status-select ${issue.status.replace(' ', '-')}" data-id="${issue.id}">
          ${statuses.map(s => `<option value="${s}" ${s === issue.status ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </div>
      <p class="issue-desc">${escapeHTML(issue.description)}</p>
      <div class="issue-footer">
        <span class="issue-date">${formatDate(issue.date)}</span>
        <button class="delete-btn" data-id="${issue.id}">Remove</button>
      </div>
    `;
    listEl.appendChild(li);
  });
}

// ---- Helpers ----
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---- Initial render ----
renderIssues();
