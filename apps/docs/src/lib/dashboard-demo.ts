import type { DashboardLayoutModel } from '@warlockcode/warui-core';

export function slider(
  doc: Document,
  label: string,
  min: number,
  max: number,
  value: number,
  onInput: (value: number) => void,
) {
  const input = doc.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.value = String(value);
  const output = doc.createElement('output');
  output.value = String(value);
  const element = doc.createElement('label');
  element.append(`${label} `, input, output);
  input.addEventListener('input', () => {
    output.value = String(input.valueAsNumber);
    onInput(input.valueAsNumber);
  });
  return {
    element,
    input,
    set(next: number) {
      input.value = String(next);
      output.value = String(next);
    },
  };
}

export function toggle(
  doc: Document,
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) {
  const input = doc.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  const element = doc.createElement('label');
  element.append(input, ` ${label}`);
  input.addEventListener('change', () => onChange(input.checked));
  return { element, input };
}

const colors = ['#dbeafe', '#dcfce7', '#fef9c3', '#fce7f3', '#ede9fe'];

/** Renders a dashboard model as absolutely positioned list items. */
export function dashboardView(
  doc: Document,
  model: DashboardLayoutModel,
  label: string,
) {
  const container = doc.createElement('div');
  container.setAttribute('role', 'region');
  container.setAttribute('aria-label', label);
  container.style.position = 'relative';
  container.style.width = '100%';
  container.style.background = '#f4f4f5';
  const guides = doc.createElement('div');
  guides.setAttribute('aria-hidden', 'true');
  guides.style.position = 'absolute';
  guides.style.inset = '0';
  guides.style.pointerEvents = 'none';
  const list = doc.createElement('ul');
  list.setAttribute('role', 'list');
  list.style.listStyle = 'none';
  list.style.margin = '0';
  list.style.padding = '0';
  container.append(guides, list);

  let showGuides = false;
  const paint = () => {
    const layout = model.resolve(container.clientWidth);
    container.style.height = `${layout.height}px`;
    guides.style.display = showGuides ? 'block' : 'none';
    guides.replaceChildren(
      ...Array.from({ length: layout.columns }, (_, index) => {
        const start = index * (layout.columnWidth + layout.gapX);
        const left = Math.round(start);
        const guide = doc.createElement('div');
        guide.style.position = 'absolute';
        guide.style.top = '0';
        guide.style.bottom = '0';
        guide.style.left = `${left}px`;
        guide.style.width = `${Math.round(start + layout.columnWidth) - left}px`;
        guide.style.background = 'rgba(239, 68, 68, 0.12)';
        return guide;
      }),
    );
    list.replaceChildren(
      ...layout.items.map((item, index) => {
        const node = doc.createElement('li');
        node.setAttribute('role', 'listitem');
        node.textContent = `${item.id} (${item.w}x${item.h})`;
        node.style.position = 'absolute';
        node.style.boxSizing = 'border-box';
        node.style.left = `${item.left}px`;
        node.style.top = `${item.top}px`;
        node.style.width = `${item.width}px`;
        node.style.height = `${item.height}px`;
        node.style.overflow = 'hidden';
        node.style.background = colors[index % colors.length] ?? '#dbeafe';
        node.style.border = '1px solid rgba(0, 0, 0, 0.2)';
        return node;
      }),
    );
  };
  model.on('layoutChange', paint);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(paint).observe(container);
  }
  return {
    container,
    paint,
    setGuides(next: boolean) {
      showGuides = next;
      paint();
    },
  };
}