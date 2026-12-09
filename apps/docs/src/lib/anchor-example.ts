import type { WarAnchor, WarAnchorItem } from '@warlockcode/warui';
import { defineFeatureDemo, type FeatureExtras } from './feature-demo.js';

export const sections = (): WarAnchorItem[] =>
  ['Introduction', 'Install', 'Usage', 'Styling', 'Reference'].map((label) => ({
    id: label.toLowerCase(),
    label,
  }));

let next = 0;

const demo = defineFeatureDemo<WarAnchor>({
  tag: 'war-anchor',
  name: 'WarAnchor',
  attributes: [['label', 'On this page']],
  events: ['war-change', 'war-navigate', 'war-error'],
});

/**
 * Every anchor example reads a real scrolling article. Section ids carry a
 * per-render prefix so several demos can live in one document.
 */
export function warAnchorExample(
  featureId: string,
  title: string,
  description: string,
  extras: FeatureExtras<WarAnchor> = {},
) {
  return demo(featureId, title, description, {
    ...extras,
    setup: async (context) => {
      const { d, stage, el } = context;
      stage.style.flexWrap = 'nowrap';
      const article = el('article', '', {
        'data-article': `a${++next}`,
        style:
          'block-size:16rem;overflow:auto;flex:1;order:2;border:1px solid var(--war-color-border);padding:0 1rem;position:relative',
      });
      for (const item of sections()) {
        article.append(el('h2', item.label, { id: item.id }));
        article.append(
          el(
            'p',
            `${item.label}: ${'scroll this article and watch the list. '.repeat(8)}`,
          ),
        );
      }
      article.append(el('div', '', { style: 'block-size:6rem' }));
      d.style.inlineSize = '13rem';
      d.style.flex = 'none';
      d.container = article;
      d.items = sections();
      stage.append(article);
      await extras.setup?.(context);
    },
  });
}
