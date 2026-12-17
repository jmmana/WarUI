// Formatting helpers shared by the catalog outputs.

export const TOP = 60;
export const AREA_TITLES = {
  form: 'Form', icon: 'Icons', keyboard: 'Keyboard', popup: 'Popup', intl: 'Intl (text, numbers, dates)', theme: 'Theming',
  layout: 'Layout and motion', data: 'Data', a11y: 'Accessibility', events: 'Events', dom: 'DOM', misc: 'Misc (developer tooling)',
};

export const kb = (bytes) => (bytes / 1024).toFixed(1);
export const csvCell = (v) => {
  const s = Array.isArray(v) ? v.join(' ') : v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCsv = (columns, rows) => [columns.join(','), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n';
export const mdCell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
export const code = (s) => '`' + String(s).replace(/`/g, "'") + '`';
export const shortName = (fn) => fn.name.replace(/^.*\.(static )?/, '');
export const anchor = (g) => g.group_id.toLowerCase();
