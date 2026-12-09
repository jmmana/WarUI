/** Loaded on first use: builds a static, printable view of the panels. */
export function buildPrintView(
  doc: Document,
  sections: readonly { label: string; nodes: readonly Element[] }[],
): HTMLElement {
  const view = doc.createElement('div');
  view.dataset.warTabsPrint = '';
  sections.forEach(({ label, nodes }, index) => {
    const section = doc.createElement('section');
    if (index) section.style.setProperty('break-before', 'page');
    const heading = doc.createElement('h2');
    heading.textContent = label;
    section.append(heading, ...nodes.map((node) => node.cloneNode(true)));
    view.append(section);
  });
  return view;
}
