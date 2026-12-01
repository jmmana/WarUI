const entities: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};

/**
 * Escapes text for use in an HTML context. Built-in renderers never need it
 * because they write with textContent. Use it only when you must build markup.
 * Null and undefined give an empty string, objects use JSON without calling toString.
 */
export function escapeHtml(value: unknown): string {
  let text: string;
  if (value === null || value === undefined) text = '';
  else if (typeof value === 'string') text = value;
  else if (typeof value === 'object') {
    try {
      text = JSON.stringify(value) ?? '';
    } catch {
      text = '';
    }
  } else if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  ) {
    text = String(value);
  } else text = '';
  return text.replace(/[&<>"'`]/g, (char) => entities[char] ?? char);
}
