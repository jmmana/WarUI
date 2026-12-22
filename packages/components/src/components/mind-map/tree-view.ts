/** The topics as a nested tree; the canvas places them afterwards. */
import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { getShownChildren } from '@warlockcode/warui-core/mind-map/layout';
import { getSafeLink, listTopics } from '@warlockcode/warui-core/mind-map/tree';
import type { WarMindMapTopic } from '@warlockcode/warui-core/mind-map/types';
import { getFeatureController } from '../../base/features.js';
import type { EditingController } from './features/editing.js';
import type { MindMapBase } from './mind-map-base.js';

interface TreeContext {
  host: MindMapBase;
  /** The topic that takes Tab focus. */
  active: string;
  /** Numbers for element ids, which cannot use the topic ids. */
  count: number;
}

/** The note and link marks of a topic. */
function renderMarks(host: MindMapBase, topic: WarMindMapTopic): unknown {
  const t = host.getText;
  const link = getSafeLink(topic.link);
  return html`${topic.note ? html`<span class="mark" title=${topic.note} aria-hidden="true">≡</span>` : nothing}${
    link
      ? html`<a
          class="mark"
          part="link"
          href=${link}
          target="_blank"
          rel="noopener noreferrer"
          tabindex="-1"
          title=${link}
          aria-label=${t('mindMapOpenLink')}
          >↗</a
        >`
      : nothing
  }`;
}

/** The box of one topic. */
function renderTopicBox(
  context: TreeContext,
  topic: WarMindMapTopic,
  id: string,
): TemplateResult {
  const { host } = context;
  const t = host.getText;
  const name = host.getName(topic);
  const editing =
    host.ui.editingId === topic.id &&
    getFeatureController<EditingController>(host, 'editing');
  const isSelected = host.selectedIds.includes(topic.id);
  const isRoot = topic === host.root;
  return html`<div
    class=${`topic${isRoot ? ' central' : ''}${isSelected ? ' selected' : ''}`}
    part=${`topic${isRoot ? ' central' : ''}${isSelected ? ' selected' : ''}`}
    data-id=${topic.id}
  >
    <span class="label" id=${id}>
      ${topic.icon ? html`<span class="icon" part="icon">${topic.icon}</span>` : nothing}
      ${editing ? editing.renderEditor(topic) : html`<span class="text" dir="auto">${name}</span>`}
    </span>
    ${renderMarks(host, topic)}
    ${
      topic.children
        ? html`<span
            class=${`toggle${topic.collapsed ? ' folded' : ''}`}
            part="toggle"
            aria-hidden="true"
            title=${t(topic.collapsed ? 'mindMapExpand' : 'mindMapCollapse', { name })}
            >${topic.collapsed ? listTopics(topic).length - 1 : '−'}</span
          >`
        : nothing
    }
  </div>`;
}

/** One topic and its shown subtopics. */
function renderItem(
  context: TreeContext,
  topic: WarMindMapTopic,
  place: { level: number; position: number; size: number },
): TemplateResult {
  const { host, active } = context;
  const id = `topic-label-${context.count++}`;
  const children = getShownChildren(topic);
  return html`<li
    role="treeitem"
    data-id=${topic.id}
    tabindex=${topic.id === active && !host.isInert ? 0 : -1}
    aria-labelledby=${id}
    aria-describedby=${topic.note ? `${id}-note` : nothing}
    aria-level=${place.level}
    aria-posinset=${place.position}
    aria-setsize=${place.size}
    aria-selected=${host.selectedIds.includes(topic.id)}
    aria-expanded=${topic.children ? String(!topic.collapsed) : nothing}
  >
    ${renderTopicBox(context, topic, id)}
    ${topic.note ? html`<span class="hidden" id=${`${id}-note`}>${host.getText('mindMapHasNote')}: ${topic.note}</span>` : nothing}
    ${
      children.length
        ? html`<ul role="group">
            ${renderItems(context, children, place.level + 1)}
          </ul>`
        : nothing
    }
  </li>`;
}

/** Sibling topics, kept by id so that the focus survives a change. */
function renderItems(
  context: TreeContext,
  topics: WarMindMapTopic[],
  level: number,
): unknown {
  return repeat(
    topics,
    (topic) => topic.id,
    (topic, i) =>
      renderItem(context, topic, {
        level,
        position: i + 1,
        size: topics.length,
      }),
  );
}

/** The whole tree of the map. */
export function renderTree(host: MindMapBase, active: string): unknown {
  return renderItems({ host, active, count: 0 }, [host.root], 1);
}
