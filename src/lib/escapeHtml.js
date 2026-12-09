// Makes typed text safe to place inside an HTML email.
export function escapeHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

export function escapeFields(obj) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, typeof v === 'string' ? escapeHtml(v) : v]))
}

// Exactly one address, so a form cannot send our email to a list of people.
export const isSingleEmail = v => /^[^\s@,;<>"()]+@[^\s@,;<>"()]+\.[^\s@,;<>"()]+$/.test(String(v || '').trim())
