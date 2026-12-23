export const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');


export const stripCtl = (s: string) =>
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');


export function treeSheetName(name: string): {
  name: string;
  changed: boolean;
} {
  let n = name.replace(/[\\/?*[\]:]/g, '_').replace(/^'+|'+$/g, '');
  if (!n) n = 'Sheet1';
  if (n.length > 31) n = n.slice(0, 31);
  return { name: n, changed: n !== name };
}


export function treeColLetter(i: number): string {
  let s = '';
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26))
    s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}


const FMT_OK = /^[#0?.,%$€£¥\s"'()\\/:\-+_*@\w;]*$/;

export const treeValidNumFmt = (code: string): boolean =>
  code === 'General' ||
  (FMT_OK.test(code.replace(/\[[^\]]*\]/g, '')) && code.length < 255);


export function treeExcelSerial(d: Date): number | undefined {
  const ms = d.getTime();
  if (Number.isNaN(ms)) return undefined;
  const serial = ms / 86400000 + 25569;
  return serial < 61 ? undefined : serial;
}
