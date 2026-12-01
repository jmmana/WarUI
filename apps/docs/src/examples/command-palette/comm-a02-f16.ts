import type { Example } from '../../lib/examples';
import {
  DEFAULT_PREVIEW_MIN_SIZE,
  isPreviewCollapsedByWidth,
  previewSeparatorAttributes,
  resizePreviewByKey,
  resolvePreviewCollapsed,
  resolvePreviewPosition,
  sizeFromPointer,
  type PreviewPosition,
} from '../../../../../packages/core/src/command-palette/preview-pane.js';

/** Kept across control changes so the splitter does not jump back. */
let previewSize = 40;

const example: Example = {
  featureId: 'COMM-A02-F16',
  title: 'Resizable and responsive preview pane',
  description:
    'Drag the splitter to resize the preview pane, place it at the end or bottom, and let it collapse below a breakpoint.',
  expectedBehavior:
    'Dragging the splitter or using arrow keys on it resizes the panes (5% steps, Home and End jump to the limits). Below the breakpoint the preview collapses and a toggle button appears. The auto position switches to bottom when the container is narrow.',
  status: 'planned',
  element: 'war-command-palette',
  api: [
    { kind: 'property', name: 'previewPosition', type: "'end' | 'bottom' | 'auto'", description: 'Where the preview pane sits.' },
    { kind: 'property', name: 'resizablePreview', type: 'boolean', description: 'Show a draggable splitter.' },
    { kind: 'property', name: 'previewMinSize', type: 'number', description: 'Minimum size of each pane, in percent. Default 20.' },
    { kind: 'property', name: 'previewCollapseBelow', type: 'number', description: 'Container width in px below which the preview collapses. Default 480.' },
    { kind: 'property', name: 'previewCollapsed', type: 'boolean', description: 'Controlled collapsed state. It always wins over the automatic rule and the toggle button.' },
    { kind: 'event', name: 'war-preview-resize', type: '{ size: number }', description: 'Emitted with the final size when a drag ends or after a key press.' },
  ],
  controls: [
    {
      name: 'previewPosition',
      label: 'previewPosition',
      type: 'select',
      default: 'end',
      options: [
        { value: 'end', label: 'end' },
        { value: 'bottom', label: 'bottom' },
        { value: 'auto', label: 'auto' },
      ],
    },
    { name: 'resizablePreview', label: 'resizablePreview', type: 'checkbox', default: true },
    { name: 'previewCollapseBelow', label: 'previewCollapseBelow (px)', type: 'number', default: 480, min: 0, max: 1000 },
    { name: 'containerWidth', label: 'Container width (px)', type: 'number', default: 720, min: 280, max: 1000 },
  ],
  sources: {
    html: `<war-command-palette
  preview-position="end"
  resizable-preview
  preview-collapse-below="480"
></war-command-palette>
<script>
  document.querySelector('war-command-palette')
    .addEventListener('war-preview-resize', (e) => console.log(e.detail.size));
</script>`,
    react: `<WarCommandPalette
  previewPosition="end"
  resizablePreview
  previewCollapseBelow={480}
  onPreviewResize={(e) => console.log(e.detail.size)}
/>`,
    angular: `<war-command-palette
  previewPosition="end"
  [resizablePreview]="true"
  [previewCollapseBelow]="480"
  (previewResize)="onResize($event)"
></war-command-palette>`,
    vue: `<WarCommandPalette
  preview-position="end"
  resizable-preview
  :preview-collapse-below="480"
  @preview-resize="onResize"
/>`,
    blazor: `<WarCommandPalette PreviewPosition="end"
                   ResizablePreview="true"
                   PreviewCollapseBelow="480"
                   OnPreviewResize="OnResize" />`,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const width = Number(values.containerWidth);
    const resizable = values.resizablePreview === true;
    const minSize = DEFAULT_PREVIEW_MIN_SIZE;
    const position = resolvePreviewPosition(values.previewPosition as PreviewPosition, width);
    const autoCollapsed = isPreviewCollapsedByWidth(width, Number(values.previewCollapseBelow));
    let override: boolean | undefined;
    let dragging = false;

    const make = <K extends keyof HTMLElementTagNameMap>(tag: K, css: string) => {
      const el = doc.createElement(tag);
      el.style.cssText = css;
      return el;
    };

    const frame = make(
      'div',
      `display:flex;flex-direction:${position === 'bottom' ? 'column' : 'row'};width:${width}px;max-width:100%;height:16rem;border:1px solid currentColor;overflow:hidden`,
    );
    const list = make('div', 'flex:1 1 0;min-width:0;min-height:0;overflow:auto;padding:0.5rem');
    list.textContent = 'Results: Open file, Save all, Toggle theme, Go to line';
    const splitter = make(
      'div',
      `flex:0 0 6px;background:currentColor;opacity:0.35;touch-action:none;cursor:${position === 'bottom' ? 'row-resize' : 'col-resize'}`,
    );
    const preview = make('div', 'min-width:0;min-height:0;overflow:auto;padding:0.5rem');
    preview.id = 'war-demo-preview-f16';
    preview.textContent = 'Preview of the active result.';
    const toggle = make('button', 'margin-bottom:0.5rem');
    toggle.type = 'button';
    toggle.setAttribute('aria-controls', preview.id);
    const status = make('p', 'margin:0.5rem 0 0');
    status.setAttribute('aria-live', 'polite');

    const announce = (): void => {
      status.textContent = `previewResize: ${Math.round(previewSize)}%`;
    };

    const paint = (): void => {
      const collapsed = resolvePreviewCollapsed(undefined, override, autoCollapsed);
      preview.hidden = collapsed;
      splitter.hidden = collapsed || !resizable;
      toggle.hidden = !autoCollapsed;
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.textContent = collapsed ? 'Show preview' : 'Hide preview';
      preview.style.flex = `0 0 ${previewSize}%`;
      for (const [name, value] of Object.entries(
        previewSeparatorAttributes(previewSize, { label: 'Resize preview', minSize, position }),
      )) {
        splitter.setAttribute(name, value);
      }
    };

    const isRtl = (): boolean =>
      doc.defaultView?.getComputedStyle(frame).direction === 'rtl';

    toggle.addEventListener('click', () => {
      override = !resolvePreviewCollapsed(undefined, override, autoCollapsed);
      paint();
    });
    splitter.addEventListener('pointerdown', (event) => {
      dragging = true;
      splitter.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    splitter.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const rect = frame.getBoundingClientRect();
      const options = { minSize, position, rtl: isRtl() };
      const next =
        position === 'bottom'
          ? sizeFromPointer(event.clientY, rect.top, rect.height, options)
          : sizeFromPointer(event.clientX, rect.left, rect.width, options);
      if (next === undefined) return;
      previewSize = next;
      paint();
    });
    const endDrag = (): void => {
      if (!dragging) return;
      dragging = false;
      announce();
    };
    splitter.addEventListener('pointerup', endDrag);
    splitter.addEventListener('pointercancel', endDrag);
    splitter.addEventListener('keydown', (event) => {
      const next = resizePreviewByKey(previewSize, event.key, {
        minSize,
        position,
        rtl: isRtl(),
      });
      if (next === undefined) return;
      event.preventDefault();
      previewSize = next;
      paint();
      announce();
    });

    frame.append(list, splitter, preview);
    target.replaceChildren(toggle, frame, status);
    paint();
    announce();
  },
};

export default example;