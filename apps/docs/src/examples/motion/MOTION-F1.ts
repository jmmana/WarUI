import '@warlockcode/warui/components/drawer/war-drawer';
import '@warlockcode/warui/components/modal/war-modal';
import '@warlockcode/warui/components/popover/war-popover';
import '@warlockcode/warui/components/tooltip/war-tooltip';
import { choice } from '../../lib/element-example.js';
import { motionExample, motionSources, tag } from '../../lib/motion-example.js';

type Overlay = HTMLElement & { open: boolean };

/** A modal and a drawer with their open buttons. */
function dialogs(doc: Document, position: string, motion: string) {
  const modal = tag(
    doc,
    'war-modal',
    { heading: 'Zoom in, zoom out', transition: 'zoom', motion },
    'The dialog fades and zooms from 95 % both ways.',
  ) as Overlay;
  const drawer = tag(
    doc,
    'war-drawer',
    {
      position,
      heading: 'Slides from its side',
      ...(motion === 'reduce' && { animation: 'none' }),
    },
    'Press Escape to slide it back.',
  ) as Overlay;
  const open = (label: string, target: Overlay) => {
    const button = tag(doc, 'button', { type: 'button' }, label);
    button.addEventListener('click', () => (target.open = true));
    return button;
  };
  return [
    open('Open modal', modal),
    open('Open drawer', drawer),
    modal,
    drawer,
  ];
}

export default motionExample({
  featureId: 'MOTION-F1',
  title: 'Overlay enter and exit',
  description:
    'Modal, drawer, tooltip and popover fade, zoom or slide in and out with the WarUI motion tokens.',
  expectedBehavior:
    'Each overlay animates when it opens and closes. With reduced motion, on the system or with the switch, it appears and leaves at once. The modal exit fade needs a browser that supports the CSS overlay property.',
  controls: [
    choice('position', 'Drawer side', 'right', [
      'left',
      'right',
      'top',
      'bottom',
    ]),
  ],
  render(target, { position, reduce }) {
    const doc = target.ownerDocument;
    const motion = reduce ? 'reduce' : 'auto';
    const tip = tag(doc, 'war-tooltip', {
      content: 'Fade and scale',
      animation: 'scale',
      motion,
    });
    tip.append(tag(doc, 'button', { type: 'button' }, 'Tooltip'));
    const popover = tag(doc, 'war-popover', { transition: 'scale', motion });
    popover.append(
      tag(doc, 'button', { type: 'button', slot: 'trigger' }, 'Popover'),
      tag(doc, 'p', {}, 'Popover content'),
    );
    target.append(...dialogs(doc, String(position), motion), tip, popover);
  },
  sources: motionSources(
    `<WarModal transition="zoom" open={open}>…</WarModal>
<WarDrawer position="right" open={drawer}>…</WarDrawer>`,
    `<war-modal transition="zoom">…</war-modal>
<war-drawer position="right">…</war-drawer>
<war-tooltip animation="scale" content="Saved">…</war-tooltip>
<war-popover transition="scale">…</war-popover>`,
  ),
});
