/** Allows only web, mail and phone links. */
export const safeUrl = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  const scheme = /^\s*([a-z][a-z\d+.-]*):/i.exec(value)?.[1]?.toLowerCase();
  return !scheme || ['http', 'https', 'mailto', 'tel'].includes(scheme)
    ? value
    : undefined;
};
