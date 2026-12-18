/** Media type of every built-in export format. */
export const MIME: Record<string, string> = {
  csv: 'text/csv;charset=utf-8',
  json: 'application/json',
  txt: 'text/plain;charset=utf-8',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pdf: 'application/pdf',
};

/** Waits one timer turn so a long export lets the page breathe. */
export const tick = () => new Promise<void>((r) => setTimeout(r, 0));
