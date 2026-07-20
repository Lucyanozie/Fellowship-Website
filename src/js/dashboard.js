/*====================================
    DOM ELEMENTS
====================================*/
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');
const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.querySelectorAll('.nav-link');
const pages = document.querySelectorAll('.page');
const todaysDateEl = document.getElementById('todays-date');

const overviewSermonsEl = document.getElementById('stat-overview-sermons');
const overviewDonationsEl = document.getElementById('stat-overview-donations');
const overviewEventsEl = document.getElementById('stat-overview-events');
const overviewPrayersEl = document.getElementById('stat-overview-prayers');
const overviewPrayersSubEl = document.getElementById('stat-overview-prayers-sub');

/*====================================
    VARIABLES
====================================*/
const VALID_PAGES = ['dashboard', 'sermons', 'events', 'blog', 'prayer', 'giving', 'settings'];

/*====================================
    INITIALIZATION
====================================*/
document.addEventListener('DOMContentLoaded', () => {
  requireAuth(); // from js/common/auth.js — redirects to login.html if not signed in
  attachLogoutHandler();

  renderTodaysDate();
  navigateToPage(getPageFromHash());
  renderOverviewStats();
});

/*====================================
    EVENT LISTENERS
====================================*/
navLinks.forEach(link => {
  link.addEventListener('click', (event) => {
    const targetPage = link.dataset.page;
    if (!targetPage) return; // e.g. "View Website" is a normal outbound link
    event.preventDefault();
    window.location.hash = targetPage;
    navigateToPage(targetPage);
    closeMobileSidebar();
  });
});

window.addEventListener('hashchange', () => {
  navigateToPage(getPageFromHash());
});

if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('-translate-x-full');
    sidebarOverlay.classList.toggle('hidden');
  });
}

if (sidebarOverlay) {
  sidebarOverlay.addEventListener('click', closeMobileSidebar);
}

/*====================================
    MAIN FUNCTIONS
====================================*/

/**
 * Shows the requested page section and hides the rest.
 * Also refreshes overview stats whenever the admin returns to the dashboard page,
 * so counts stay current after adding/editing records elsewhere.
 */
function navigateToPage(pageName) {
  pages.forEach(page => {
    page.classList.toggle('hidden', page.id !== `page-${pageName}`);
  });

  navLinks.forEach(link => {
    link.classList.toggle('bg-white/10', link.dataset.page === pageName);
  });

  if (pageName === 'dashboard') {
    renderOverviewStats();
  }
}

/**
 * Recalculates the four overview stat cards from real stored data.
 */
function renderOverviewStats() {
  const sermons = getData(STORAGE_KEYS.SERMONS) || [];
  const events = getData(STORAGE_KEYS.EVENTS) || [];
  const prayers = getData(STORAGE_KEYS.PRAYER_REQUESTS) || [];
  const donations = getData(STORAGE_KEYS.DONATIONS) || [];

  if (overviewSermonsEl) overviewSermonsEl.textContent = sermons.length;
  if (overviewEventsEl) overviewEventsEl.textContent = countUpcomingEvents(events);

  if (overviewDonationsEl) {
    overviewDonationsEl.textContent = formatCurrency(sumDonationsThisMonth(donations));
  }

  if (overviewPrayersEl) overviewPrayersEl.textContent = prayers.length;
  if (overviewPrayersSubEl) {
    const pendingCount = prayers.filter(p => p.status === 'Pending').length;
    overviewPrayersSubEl.textContent = `${pendingCount} awaiting response`;
  }
}

/*====================================
    LOCAL STORAGE
====================================*/
/* Reads only — writes happen in each section's own file */

/*====================================
    HELPER FUNCTIONS
====================================*/

function getPageFromHash() {
  const hash = window.location.hash.replace('#', '');
  return VALID_PAGES.includes(hash) ? hash : 'dashboard';
}

function closeMobileSidebar() {
  sidebar.classList.add('-translate-x-full');
  sidebarOverlay.classList.add('hidden');
}

function renderTodaysDate() {
  if (!todaysDateEl) return;
  todaysDateEl.textContent = formatDate(new Date(), {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

function countUpcomingEvents(events) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return events.filter(e => new Date(e.date) >= today).length;
}

function sumDonationsThisMonth(donations) {
  const now = new Date();
  return donations
    .filter(d => {
      const date = new Date(d.date);
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    })
    .reduce((total, d) => total + Number(d.amount || 0), 0);
}

/*====================================
    DOM ELEMENTS
====================================*/
const sermonForm = document.getElementById('sermon-form');
const sermonModal = document.getElementById('sermon-modal');
const sermonTableBody = document.getElementById('sermon-table-body');
const sermonSearchInput = document.getElementById('sermon-search');
const statTotalEl = document.getElementById('stat-total');

/*====================================
    VARIABLES
====================================*/
let editingSermonId = null;

/*====================================
    INITIALIZATION
====================================*/
document.addEventListener('DOMContentLoaded', () => {
  seedSermonsIfEmpty();
  renderSermonTable();
});

/*====================================
    EVENT LISTENERS
====================================*/
if (sermonSearchInput) {
  sermonSearchInput.addEventListener('input', filterSermons);
}

/*====================================
    MAIN FUNCTIONS
====================================*/

function openSermonModal() {
  editingSermonId = null;
  sermonForm.reset();
  sermonModal.classList.remove('hidden');
}

function closeSermonModal() {
  sermonModal.classList.add('hidden');
  editingSermonId = null;
  sermonForm.reset();
}

function addSermon(event) {
  event.preventDefault();

  const sermons = getData(STORAGE_KEYS.SERMONS) || [];

  const sermonData = {
    title: document.getElementById('sermon-title').value.trim(),
    speaker: document.getElementById('sermon-speaker').value.trim(),
    date: document.getElementById('sermon-date').value,
    series: document.getElementById('sermon-series').value.trim(),
    media: document.getElementById('sermon-media').value.trim(),
    status: 'Published'
  };

  if (editingSermonId) {
    const index = sermons.findIndex(s => s.id === editingSermonId);
    if (index !== -1) sermons[index] = { ...sermons[index], ...sermonData };
    showToast('Sermon updated successfully.');
  } else {
    sermons.push({ id: generateId('sermon'), ...sermonData });
    showToast('Sermon published successfully.');
  }

  setData(STORAGE_KEYS.SERMONS, sermons);
  renderSermonTable();
  closeSermonModal();
  return false;
}

function editSermon(id) {
  const sermons = getData(STORAGE_KEYS.SERMONS) || [];
  const sermon = sermons.find(s => s.id === id);
  if (!sermon) return;

  editingSermonId = id;
  document.getElementById('sermon-title').value = sermon.title;
  document.getElementById('sermon-speaker').value = sermon.speaker;
  document.getElementById('sermon-date').value = sermon.date;
  document.getElementById('sermon-series').value = sermon.series || '';
  document.getElementById('sermon-media').value = sermon.media || '';

  sermonModal.classList.remove('hidden');
}

function deleteSermon(id) {
  const confirmed = confirm('Delete this sermon? This cannot be undone.');
  if (!confirmed) return;

  const sermons = (getData(STORAGE_KEYS.SERMONS) || []).filter(s => s.id !== id);
  setData(STORAGE_KEYS.SERMONS, sermons);
  renderSermonTable();
  showToast('Sermon deleted.', 'info');
}

function filterSermons() {
  const query = sermonSearchInput.value.trim().toLowerCase();
  const sermons = getData(STORAGE_KEYS.SERMONS) || [];

  const filtered = sermons.filter(s =>
    s.title.toLowerCase().includes(query) ||
    s.speaker.toLowerCase().includes(query) ||
    (s.series || '').toLowerCase().includes(query)
  );

  renderSermonTable(filtered);
}

/*====================================
    LOCAL STORAGE
====================================*/

/**
 * Seeds one sample sermon on first run so the table and homepage
 * aren't empty before the admin has published anything.
 */
function seedSermonsIfEmpty() {
  const existing = getData(STORAGE_KEYS.SERMONS);
  if (existing && existing.length > 0) return;

  const seedSermon = [{
    id: generateId('sermon'),
    title: "Growing Through God's Word",
    speaker: 'Pastor Emmanuel',
    date: '2026-06-28',
    series: 'Faith Foundations',
    media: 'https://youtu.be/vtgDDoPKMAM',
    status: 'Published'
  }];

  setData(STORAGE_KEYS.SERMONS, seedSermon);
}

/*====================================
    HELPER FUNCTIONS
====================================*/

function renderSermonTable(sermonsToRender = null) {
  const sermons = sermonsToRender || getData(STORAGE_KEYS.SERMONS) || [];

  if (statTotalEl) statTotalEl.textContent = (getData(STORAGE_KEYS.SERMONS) || []).length;

  if (!sermonTableBody) return;

  if (sermons.length === 0) {
    sermonTableBody.innerHTML = `
      <tr><td colspan="6" class="py-6 text-center text-slate-400 text-sm">No sermons found.</td></tr>
    `;
    return;
  }

  sermonTableBody.innerHTML = sermons
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map(sermon => `
      <tr>
        <td class="py-4 font-medium text-slate-900">${escapeHTML(sermon.title)}</td>
        <td class="py-4 text-slate-600">${escapeHTML(sermon.speaker)}</td>
        <td class="py-4 text-slate-600">${formatDate(sermon.date)}</td>
        <td class="py-4 text-slate-600">${escapeHTML(sermon.series || '—')}</td>
        <td class="py-4">
          <span class="text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full font-medium">
            ${escapeHTML(sermon.status)}
          </span>
        </td>
        <td class="py-4 text-right">
          <button onclick="editSermon('${sermon.id}')" class="text-slate-400 hover:text-blue-600 transition mr-3">
            <i class="ri-edit-line"></i>
          </button>
          <button onclick="deleteSermon('${sermon.id}')" class="text-slate-400 hover:text-red-600 transition">
            <i class="ri-delete-bin-line"></i>
          </button>
        </td>
      </tr>
    `).join('');
}

/*====================================
    DOM ELEMENTS
====================================*/
const eventForm = document.getElementById('event-form');
const eventModal = document.getElementById('event-modal');
const eventCardsContainer = document.getElementById('event-cards');

/*====================================
    VARIABLES
====================================*/
let editingEventId = null;

/*====================================
    INITIALIZATION
====================================*/
document.addEventListener('DOMContentLoaded', () => {
  seedEventsIfEmpty();
  renderEventCards();
});

/*====================================
    EVENT LISTENERS
====================================*/
/* Form submission handled inline via onsubmit="return addEvent(event)" in the HTML */

/*====================================
    MAIN FUNCTIONS
====================================*/

function openEventModal() {
  editingEventId = null;
  eventForm.reset();
  eventModal.classList.remove('hidden');
}

function closeEventModal() {
  eventModal.classList.add('hidden');
  editingEventId = null;
  eventForm.reset();
}

function addEvent(event) {
  event.preventDefault();

  const events = getData(STORAGE_KEYS.EVENTS) || [];

  const eventData = {
    title: document.getElementById('event-title').value.trim(),
    date: document.getElementById('event-date').value,
    time: document.getElementById('event-time').value,
    location: document.getElementById('event-location').value.trim(),
    description: document.getElementById('event-description').value.trim()
  };

  if (editingEventId) {
    const index = events.findIndex(e => e.id === editingEventId);
    if (index !== -1) events[index] = { ...events[index], ...eventData };
    showToast('Event updated successfully.');
  } else {
    events.push({ id: generateId('event'), ...eventData });
    showToast('Event created successfully.');
  }

  setData(STORAGE_KEYS.EVENTS, events);
  renderEventCards();
  closeEventModal();
  return false;
}

function editEvent(id) {
  const events = getData(STORAGE_KEYS.EVENTS) || [];
  const eventItem = events.find(e => e.id === id);
  if (!eventItem) return;

  editingEventId = id;
  document.getElementById('event-title').value = eventItem.title;
  document.getElementById('event-date').value = eventItem.date;
  document.getElementById('event-time').value = eventItem.time;
  document.getElementById('event-location').value = eventItem.location;
  document.getElementById('event-description').value = eventItem.description || '';

  eventModal.classList.remove('hidden');
}

function deleteEvent(id) {
  const confirmed = confirm('Delete this event? This cannot be undone.');
  if (!confirmed) return;

  const events = (getData(STORAGE_KEYS.EVENTS) || []).filter(e => e.id !== id);
  setData(STORAGE_KEYS.EVENTS, events);
  renderEventCards();
  showToast('Event deleted.', 'info');
}

/*====================================
    LOCAL STORAGE
====================================*/

/**
 * Seeds two sample events on first run so the dashboard and public
 * Events page aren't empty before the admin has created anything.
 */
function seedEventsIfEmpty() {
  const existing = getData(STORAGE_KEYS.EVENTS);
  if (existing && existing.length > 0) return;

  const seedEvents = [
    {
      id: generateId('event'),
      title: 'Sunday Worship Service',
      date: '2026-07-20',
      time: '09:00',
      location: 'Main Auditorium',
      description: 'Join us for a powerful time of worship and the Word.'
    },
    {
      id: generateId('event'),
      title: 'Midweek Prayer Meeting',
      date: '2026-07-23',
      time: '18:00',
      location: 'Prayer Hall',
      description: 'A dedicated evening of corporate prayer and intercession.'
    }
  ];

  setData(STORAGE_KEYS.EVENTS, seedEvents);
}

/*====================================
    HELPER FUNCTIONS
====================================*/

function renderEventCards() {
  const events = getData(STORAGE_KEYS.EVENTS) || [];

  if (!eventCardsContainer) return;

  if (events.length === 0) {
    eventCardsContainer.innerHTML = `
      <p class="text-sm text-slate-400 col-span-full text-center py-10">No events yet.</p>
    `;
    return;
  }

  eventCardsContainer.innerHTML = events
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map(eventItem => `
      <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <p class="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-2">
          ${formatDate(eventItem.date)}${eventItem.time ? ' · ' + escapeHTML(eventItem.time) : ''}
        </p>
        <h3 class="font-serif text-lg text-slate-900 mb-2">${escapeHTML(eventItem.title)}</h3>
        <p class="text-sm text-slate-500 mb-4">
          <i class="ri-map-pin-line text-amber-500"></i> ${escapeHTML(eventItem.location)}
        </p>
        <p class="text-sm text-slate-600 mb-5">${escapeHTML(truncateText(eventItem.description || '', 100))}</p>
        <div class="flex items-center gap-3">
          <button onclick="editEvent('${eventItem.id}')" class="text-sm font-medium text-blue-600 hover:text-blue-700 transition">Edit</button>
          <button onclick="deleteEvent('${eventItem.id}')" class="text-sm font-medium text-red-500 hover:text-red-600 transition">Delete</button>
        </div>
      </div>
    `).join('');
}

/*====================================
    DOM ELEMENTS
====================================*/
const blogForm = document.getElementById('blog-form');
const blogModal = document.getElementById('blog-modal');
const blogTableBody = document.getElementById('blog-table-body');

/*====================================
    VARIABLES
====================================*/
let editingPostId = null;

/*====================================
    INITIALIZATION
====================================*/
document.addEventListener('DOMContentLoaded', () => {
  seedBlogPostsIfEmpty();
  renderBlogTable();
});

/*====================================
    EVENT LISTENERS
====================================*/
/* Form submission handled inline via onsubmit="return addPost(event)" in the HTML */

/*====================================
    MAIN FUNCTIONS
====================================*/

function openBlogModal() {
  editingPostId = null;
  blogForm.reset();
  blogModal.classList.remove('hidden');
}

function closeBlogModal() {
  blogModal.classList.add('hidden');
  editingPostId = null;
  blogForm.reset();
}

function addPost(event) {
  event.preventDefault();
  savePost('Published');
  return false;
}

function saveDraft() {
  savePost('Draft');
}

/**
 * Shared save logic for both "Publish" and "Save Draft" actions.
 */
function savePost(status) {
  const posts = getData(STORAGE_KEYS.BLOG_POSTS) || [];

  const postData = {
    title: document.getElementById('blog-title').value.trim(),
    category: document.getElementById('blog-category').value.trim(),
    content: document.getElementById('blog-content').value.trim(),
    date: new Date().toISOString().slice(0, 10),
    status
  };

  if (!postData.title || !postData.content) {
    showToast('Title and content are required.', 'error');
    return;
  }

  if (editingPostId) {
    const index = posts.findIndex(p => p.id === editingPostId);
    if (index !== -1) posts[index] = { ...posts[index], ...postData };
    showToast(`Post updated as ${status.toLowerCase()}.`);
  } else {
    posts.push({ id: generateId('post'), ...postData });
    showToast(status === 'Published' ? 'Post published successfully.' : 'Draft saved.');
  }

  setData(STORAGE_KEYS.BLOG_POSTS, posts);
  renderBlogTable();
  closeBlogModal();
}

function editPost(id) {
  const posts = getData(STORAGE_KEYS.BLOG_POSTS) || [];
  const post = posts.find(p => p.id === id);
  if (!post) return;

  editingPostId = id;
  document.getElementById('blog-title').value = post.title;
  document.getElementById('blog-category').value = post.category || '';
  document.getElementById('blog-content').value = post.content;

  blogModal.classList.remove('hidden');
}

function deletePost(id) {
  const confirmed = confirm('Delete this blog post? This cannot be undone.');
  if (!confirmed) return;

  const posts = (getData(STORAGE_KEYS.BLOG_POSTS) || []).filter(p => p.id !== id);
  setData(STORAGE_KEYS.BLOG_POSTS, posts);
  renderBlogTable();
  showToast('Post deleted.', 'info');
}

/*====================================
    LOCAL STORAGE
====================================*/

/**
 * Seeds one sample post on first run, matching the "Recent Activity"
 * mention on the overview page ("Finding Rest in a Busy Season").
 */
function seedBlogPostsIfEmpty() {
  const existing = getData(STORAGE_KEYS.BLOG_POSTS);
  if (existing && existing.length > 0) return;

  const seedPosts = [{
    id: generateId('post'),
    title: 'Finding Rest in a Busy Season',
    category: 'Devotional',
    content: 'A short devotional on resting in God\'s presence during seasons of busyness and pressure.',
    date: new Date().toISOString().slice(0, 10),
    status: 'Published'
  }];

  setData(STORAGE_KEYS.BLOG_POSTS, seedPosts);
}

/*====================================
    HELPER FUNCTIONS
====================================*/

function renderBlogTable() {
  const posts = getData(STORAGE_KEYS.BLOG_POSTS) || [];

  if (!blogTableBody) return;

  if (posts.length === 0) {
    blogTableBody.innerHTML = `
      <tr><td colspan="6" class="py-6 text-center text-slate-400 text-sm">No blog posts yet.</td></tr>
    `;
    return;
  }

  const statusStyles = {
    Published: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    Draft: 'text-amber-600 bg-amber-50 border-amber-100'
  };

  blogTableBody.innerHTML = posts
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map(post => `
      <tr>
        <td class="py-4 font-medium text-slate-900">${escapeHTML(post.title)}</td>
        <td class="py-4 text-slate-600">Pastor Emmanuel</td>
        <td class="py-4 text-slate-600">${escapeHTML(post.category || '—')}</td>
        <td class="py-4 text-slate-600">${formatDate(post.date)}</td>
        <td class="py-4">
          <span class="text-xs px-3 py-1 rounded-full font-medium border ${statusStyles[post.status] || statusStyles.Draft}">
            ${escapeHTML(post.status)}
          </span>
        </td>
        <td class="py-4 text-right">
          <button onclick="editPost('${post.id}')" class="text-slate-400 hover:text-blue-600 transition mr-3">
            <i class="ri-edit-line"></i>
          </button>
          <button onclick="deletePost('${post.id}')" class="text-slate-400 hover:text-red-600 transition">
            <i class="ri-delete-bin-line"></i>
          </button>
        </td>
      </tr>
    `).join('');
}

/*====================================
    DOM ELEMENTS
====================================*/
const prayerListContainer = document.getElementById('prayer-list');
const prayerTabButtons = document.querySelectorAll('.prayer-tab');

/*====================================
    VARIABLES
====================================*/
let currentPrayerFilter = 'all';

/*====================================
    INITIALIZATION
====================================*/
document.addEventListener('DOMContentLoaded', () => {
  seedPrayerRequestsIfEmpty();
  setPrayerFilter('all');
});

/*====================================
    EVENT LISTENERS
====================================*/
/* Filter tab clicks handled inline via onclick="setPrayerFilter(...)" in the HTML */

/*====================================
    MAIN FUNCTIONS
====================================*/

/**
 * Switches the active filter tab and re-renders the list accordingly.
 */
function setPrayerFilter(filter) {
  currentPrayerFilter = filter;

  prayerTabButtons.forEach(btn => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle('bg-blue-600', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('text-slate-600', !isActive);
  });

  renderPrayerList();
}

/**
 * Toggles a request between "Pending" and "Prayed For".
 */
function markPrayerStatus(id, newStatus) {
  const requests = getData(STORAGE_KEYS.PRAYER_REQUESTS) || [];
  const index = requests.findIndex(r => r.id === id);
  if (index === -1) return;

  requests[index].status = newStatus;
  setData(STORAGE_KEYS.PRAYER_REQUESTS, requests);
  renderPrayerList();
  showToast(newStatus === 'Prayed For' ? 'Marked as prayed for.' : 'Marked as pending.');
}

function deletePrayerRequest(id) {
  const confirmed = confirm('Delete this prayer request? This cannot be undone.');
  if (!confirmed) return;

  const requests = (getData(STORAGE_KEYS.PRAYER_REQUESTS) || []).filter(r => r.id !== id);
  setData(STORAGE_KEYS.PRAYER_REQUESTS, requests);
  renderPrayerList();
  showToast('Prayer request deleted.', 'info');
}

/*====================================
    LOCAL STORAGE
====================================*/

/**
 * Seeds sample prayer requests on first run, matching the overview
 * page's "Recent Prayer Requests" preview data.
 */
function seedPrayerRequestsIfEmpty() {
  const existing = getData(STORAGE_KEYS.PRAYER_REQUESTS);
  if (existing && existing.length > 0) return;

  const seedRequests = [
    { id: generateId('prayer'), name: 'Grace A.', request: 'Prayer for healing.', status: 'Pending', submittedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString() },
    { id: generateId('prayer'), name: 'John K.', request: 'Prayer for job search.', status: 'Prayed For', submittedAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString() },
    { id: generateId('prayer'), name: 'Ifeoma O.', request: 'Prayer for family.', status: 'Pending', submittedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString() },
    { id: generateId('prayer'), name: 'Daniel U.', request: 'Prayer for guidance.', status: 'Prayed For', submittedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString() }
  ];

  setData(STORAGE_KEYS.PRAYER_REQUESTS, seedRequests);
}

/*====================================
    HELPER FUNCTIONS
====================================*/

function renderPrayerList() {
  const allRequests = getData(STORAGE_KEYS.PRAYER_REQUESTS) || [];

  const requests = currentPrayerFilter === 'all'
    ? allRequests
    : allRequests.filter(r => r.status === currentPrayerFilter);

  if (!prayerListContainer) return;

  if (requests.length === 0) {
    prayerListContainer.innerHTML = `
      <p class="text-sm text-slate-400 text-center py-10">No prayer requests found.</p>
    `;
    return;
  }

  const statusStyles = {
    Pending: 'text-amber-600 bg-amber-50 border-amber-100',
    'Prayed For': 'text-emerald-600 bg-emerald-50 border-emerald-100'
  };

  prayerListContainer.innerHTML = requests
    .slice()
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    .map(request => `
      <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex items-center justify-between gap-4">
        <div class="min-w-0">
          <p class="font-semibold text-slate-900 text-sm leading-tight">${escapeHTML(request.request)}</p>
          <p class="text-xs text-slate-400 mt-1">${escapeHTML(request.name)} — ${timeAgo(request.submittedAt)}</p>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <span class="text-xs px-3 py-1 rounded-full font-medium border ${statusStyles[request.status]}">
            ${escapeHTML(request.status)}
          </span>
          ${request.status === 'Pending'
            ? `<button onclick="markPrayerStatus('${request.id}', 'Prayed For')" class="text-slate-400 hover:text-emerald-600 transition" title="Mark as prayed for"><i class="ri-check-line text-lg"></i></button>`
            : `<button onclick="markPrayerStatus('${request.id}', 'Pending')" class="text-slate-400 hover:text-amber-600 transition" title="Mark as pending"><i class="ri-arrow-go-back-line text-lg"></i></button>`
          }
          <button onclick="deletePrayerRequest('${request.id}')" class="text-slate-400 hover:text-red-600 transition">
            <i class="ri-delete-bin-line text-lg"></i>
          </button>
        </div>
      </div>
    `).join('');
}

/**
 * Converts an ISO timestamp into a relative "X hours/days ago" string.
 */
function timeAgo(isoString) {
  const seconds = Math.floor((Date.now() - new Date(isoString)) / 1000);

  const intervals = [
    { label: 'day', secs: 86400 },
    { label: 'hour', secs: 3600 },
    { label: 'minute', secs: 60 }
  ];

  for (const { label, secs } of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label}${count > 1 ? 's' : ''} ago`;
  }

  return 'Just now';
}

/*====================================
    DOM ELEMENTS
====================================*/
const givingTableBody = document.getElementById('giving-table-body');
const givingFilterSelect = document.getElementById('giving-filter');
const statMonthEl = document.getElementById('stat-month');
const statAvgEl = document.getElementById('stat-avg');

/*====================================
    VARIABLES
====================================*/
/* No page-level state beyond the filter dropdown's own value */

/*====================================
    INITIALIZATION
====================================*/
document.addEventListener('DOMContentLoaded', () => {
  seedDonationsIfEmpty();
  renderGivingTable();
  renderGivingStats();
});

/*====================================
    EVENT LISTENERS
====================================*/
/* Filter change handled inline via onchange="filterGiving()" in the HTML */

/*====================================
    MAIN FUNCTIONS
====================================*/

function filterGiving() {
  const method = givingFilterSelect.value;
  const donations = getData(STORAGE_KEYS.DONATIONS) || [];

  const filtered = method === 'all'
    ? donations
    : donations.filter(d => d.method === method);

  renderGivingTable(filtered);
}

/**
 * Exports all donation records as a downloadable CSV file.
 */
function exportCSV() {
  const donations = getData(STORAGE_KEYS.DONATIONS) || [];

  if (donations.length === 0) {
    showToast('No donations to export yet.', 'error');
    return;
  }

  const header = ['Donor', 'Amount', 'Method', 'Fund', 'Date'];
  const rows = donations.map(d => [d.donor, d.amount, d.method, d.fund, d.date]);

  const csvContent = [header, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `donations-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();

  URL.revokeObjectURL(url);
  showToast('Donations report exported.');
}

/*====================================
    LOCAL STORAGE
====================================*/

/**
 * Seeds sample donations on first run, matching the overview page's
 * "Recent Donations" preview data.
 */
function seedDonationsIfEmpty() {
  const existing = getData(STORAGE_KEYS.DONATIONS);
  if (existing && existing.length > 0) return;

  const today = new Date();
  const seedDonations = [
    { id: generateId('donation'), donor: 'Chidinma Okafor', amount: 25000, method: 'Online Giving', fund: 'General', date: today.toISOString().slice(0, 10) },
    { id: generateId('donation'), donor: 'Emeka Nwosu', amount: 50000, method: 'Bank Transfer', fund: 'Missions', date: today.toISOString().slice(0, 10) },
    { id: generateId('donation'), donor: 'Amaka Eze', amount: 10000, method: 'Recurring Giving', fund: 'General', date: today.toISOString().slice(0, 10) },
    { id: generateId('donation'), donor: 'Uche Bello', amount: 15000, method: 'In Person', fund: 'Building Fund', date: today.toISOString().slice(0, 10) }
  ];

  setData(STORAGE_KEYS.DONATIONS, seedDonations);
}

/*====================================
    HELPER FUNCTIONS
====================================*/

function renderGivingTable(donationsToRender = null) {
  const donations = donationsToRender || getData(STORAGE_KEYS.DONATIONS) || [];

  if (!givingTableBody) return;

  if (donations.length === 0) {
    givingTableBody.innerHTML = `
      <tr><td colspan="5" class="py-6 text-center text-slate-400 text-sm">No donations found.</td></tr>
    `;
    return;
  }

  givingTableBody.innerHTML = donations
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map(donation => `
      <tr>
        <td class="py-4 font-medium text-slate-900">${escapeHTML(donation.donor)}</td>
        <td class="py-4 text-slate-900 font-semibold">${formatCurrency(donation.amount)}</td>
        <td class="py-4 text-slate-600">${escapeHTML(donation.method)}</td>
        <td class="py-4 text-slate-600">${escapeHTML(donation.fund || '—')}</td>
        <td class="py-4 text-slate-600">${formatDate(donation.date)}</td>
      </tr>
    `).join('');
}

function renderGivingStats() {
  const donations = getData(STORAGE_KEYS.DONATIONS) || [];
  const now = new Date();

  const thisMonthDonations = donations.filter(d => {
    const date = new Date(d.date);
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  });

  const monthTotal = thisMonthDonations.reduce((sum, d) => sum + Number(d.amount || 0), 0);
  const average = donations.length > 0
    ? donations.reduce((sum, d) => sum + Number(d.amount || 0), 0) / donations.length
    : 0;

  if (statMonthEl) statMonthEl.textContent = formatCurrency(monthTotal);
  if (statAvgEl) statAvgEl.textContent = formatCurrency(Math.round(average));
}

/*====================================
    DOM ELEMENTS
====================================*/
const settingsTabButtons = document.querySelectorAll('.settings-tab');
const settingsPanels = document.querySelectorAll('.settings-panel');

/*====================================
    VARIABLES
====================================*/
/* No page-level state — active tab is tracked via DOM classes */

/*====================================
    INITIALIZATION
====================================*/
document.addEventListener('DOMContentLoaded', () => {
  showTab('church');
});

/*====================================
    EVENT LISTENERS
====================================*/
/* Tab clicks handled inline via onclick="showTab(...)" in the HTML */

/*====================================
    MAIN FUNCTIONS
====================================*/

/**
 * Switches between the Church Info, Admin Account, and Notifications panels.
 */
function showTab(tabName) {
  settingsPanels.forEach(panel => {
    panel.classList.toggle('hidden', panel.id !== `panel-${tabName}`);
  });

  settingsTabButtons.forEach(btn => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle('bg-blue-50', isActive);
    btn.classList.toggle('text-blue-700', isActive);
    btn.classList.toggle('text-slate-600', !isActive);
  });
}

/**
 * Saves whichever settings form was submitted.
 * All three forms share this handler; `label` identifies which one for the toast.
 */
function saveSettings(event, label) {
  event.preventDefault();

  const form = event.target;
  const settings = getData(STORAGE_KEYS.SETTINGS) || {};

  const fieldData = {};
  form.querySelectorAll('input, textarea').forEach(field => {
    if (field.type === 'checkbox') {
      fieldData[field.name || field.id || field.previousElementSibling?.textContent?.trim()] = field.checked;
    } else if (field.type !== 'password' || field.value) {
      // Skip saving an empty password field so we don't overwrite the stored one with blank
      fieldData[field.id] = field.value;
    }
  });

  settings[form.id] = fieldData;
  setData(STORAGE_KEYS.SETTINGS, settings);

  showToast(`${label} saved.`);
  return false;
}

/*====================================
    LOCAL STORAGE
====================================*/
/* Reads/writes handled directly in saveSettings() above via storage.js */

/*====================================
    HELPER FUNCTIONS
====================================*/
/* None beyond the main functions above */

