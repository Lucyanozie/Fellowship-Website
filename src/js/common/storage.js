/*====================================
    DOM ELEMENTS
====================================*/
/* No DOM elements — this is a shared utility module */

/*====================================
    VARIABLES
====================================*/
const STORAGE_KEYS = {
  SERMONS: 'hod_sermons',
  EVENTS: 'hod_events',
  BLOG_POSTS: 'hod_blog_posts',
  PRAYER_REQUESTS: 'hod_prayer_requests',
  DONATIONS: 'hod_donations',
  SETTINGS: 'hod_settings',
  ADMIN_SESSION: 'hod_admin_session'
};

/*====================================
    INITIALIZATION
====================================*/
/* No initialization needed */

/*====================================
    EVENT LISTENERS
====================================*/
/* None — pure utility module */

/*====================================
    MAIN FUNCTIONS
====================================*/
/* None — see Local Storage section below */

/*====================================
    LOCAL STORAGE
====================================*/

/**
 * Reads and parses a JSON value from localStorage.
 * Returns null if the key doesn't exist or parsing fails.
 * This is the ONLY place storage reads should happen from —
 * page files should always go through this function.
 */
function getData(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error(`Storage read failed for "${key}":`, error);
    return null;
  }
}

/**
 * Stringifies and writes a value to localStorage.
 * Returns true on success, false on failure (e.g. storage full).
 */
function setData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Storage write failed for "${key}":`, error);
    return false;
  }
}

/**
 * Removes a single key from localStorage.
 */
function removeData(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Storage removal failed for "${key}":`, error);
    return false;
  }
}

/*====================================
    HELPER FUNCTIONS
====================================*/

/**
 * Generates a reasonably unique ID for new records.
 * Swap this for a database-generated ID when moving off localStorage.
 */
function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}