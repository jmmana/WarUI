/** Renders a labelled, accessible table into `parent`. */
export function textBoxTable(
  parent: Element,
  caption: string,
  headers: readonly string[],
  rows: readonly (readonly string[])[],
): HTMLTableElement {
  const doc = parent.ownerDocument;
  const table = doc.createElement('table');
  table.createCaption().textContent = caption;
  const head = table.createTHead().insertRow();
  for (const h of headers) {
    const th = doc.createElement('th');
    th.scope = 'col';
    th.textContent = h;
    head.append(th);
  }
  const body = table.createTBody();
  for (const r of rows) {
    const tr = body.insertRow();
    for (const c of r) tr.insertCell().textContent = c;
  }
  parent.append(table);
  return table;
}
/** A status line announced politely. */
export function textBoxStatus(parent: Element): HTMLElement {
  const p = parent.ownerDocument.createElement('p');
  p.setAttribute('role', 'status');
  parent.append(p);
  return p;
}
