/*====================================
    DOM ELEMENTS
====================================*/
/* No DOM elements — this is a shared utility module */

/*====================================
    VARIABLES
====================================*/
/* None */

/*====================================
    INITIALIZATION
====================================*/
/* None */

/*====================================
    EVENT LISTENERS
====================================*/
/* None */

/*====================================
    MAIN FUNCTIONS
====================================*/
/* None — see Helper Functions below */

/*====================================
    LOCAL STORAGE
====================================*/
/* Not applicable to this module */

/*====================================
    HELPER FUNCTIONS
====================================*/

/**
 * Formats a date string (e.g. "2026-06-28") into a readable format.
 * Defaults to "Jun 28, 2026" style. Pass custom options for other formats.
 */
function formatDate(dateInput, options = { year: 'numeric', month: 'short', day: 'numeric' }) {
  const date = new Date(dateInput);
  if (isNaN(date)) return String(dateInput);
  return date.toLocaleDateString('en-US', options);
}

/**
 * Formats a number as Nigerian Naira currency, e.g. 25000 -> "₦25,000".
 */
function formatCurrency(amount) {
  const number = Number(amount) || 0;
  return '₦' + number.toLocaleString('en-NG', { maximumFractionDigits: 0 });
}

/**
 * Escapes a string for safe insertion into innerHTML,
 * preventing stored content from being interpreted as markup.
 */
function escapeHTML(str = '') {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Truncates text to a max length, adding an ellipsis if cut short.
 * Useful for table cells and preview cards.
 */
function truncateText(text = '', maxLength = 80) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '…';
}