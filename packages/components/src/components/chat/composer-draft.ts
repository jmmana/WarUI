/** The draft a composer with `draft-key` keeps while the tab lives. */
const PREFIX = 'war-chat-draft:';

/** The stored draft, or the empty text. */
export function loadDraft(key: string): string {
  try {
    return sessionStorage.getItem(PREFIX + key) ?? '';
  } catch {
    return ''; // storage blocked
  }
}

/** Stores the draft; an empty one is removed. */
export function setDraft(key: string, text: string): void {
  try {
    if (text) sessionStorage.setItem(PREFIX + key, text);
    else sessionStorage.removeItem(PREFIX + key);
  } catch {
    /* storage blocked */
  }
}
