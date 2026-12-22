/** Turns every line ending of a text into LF. */
export function formatLineEndings(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}
