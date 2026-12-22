/** Arrows between linked events; loads with `links`. */
import { criticalPath as criticalPathOf } from '../timeline-core.js';
import type { TimelineHost } from '../timeline-host.js';

/** Draws one path per link between the events shown. */
export function renderLinks(host: TimelineHost): void {
  const svgNode = host.renderRoot.querySelector('[part~="links"]');
  if (!svgNode) return;
  const base = svgNode.getBoundingClientRect();
  const critical = host.criticalPath
    ? criticalPathOf(host.visible(), host.links ?? [])
    : [];
  const paths: string[] = [];
  for (const link of host.links ?? []) {
    const a = host.eventNode(link.from);
    const b = host.eventNode(link.to);
    if (a?.dataset['id'] !== link.from || b?.dataset['id'] !== link.to)
      continue;
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    const x1 = (link.type === 'start-start' ? ra.left : ra.right) - base.left;
    const x2 =
      (link.type === 'finish-finish' ? rb.right : rb.left) - base.left;
    const y1 = ra.top + ra.height / 2 - base.top;
    const y2 = rb.top + rb.height / 2 - base.top;
    const hot = critical.includes(link.from) && critical.includes(link.to);
    paths.push(
      `<path ${hot ? 'data-critical' : ''} d="M ${x1} ${y1} H ${x1 + 10} V ${y2} H ${x2}" marker-end="url(#${host.uid}-arrow)"/>`,
    );
  }
  svgNode.querySelector('g')!.innerHTML = paths.join('');
}
