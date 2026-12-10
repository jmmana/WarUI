import type { WarSplitButton } from '@warlockcode/warui';
import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

type Defaults = Pick<WarSplitButton, 'appearance' | 'controlSize'>;

export default warSplitButtonFeature(
  'SPLIT-A08-F09',
  'Global WarUIConfig defaults provider (appearance, size)',
  'A provider region sets shared defaults for every split button inside it; a button that sets its own prop keeps it, and a nested provider wins over the outer one. The provider is a plain region of this page, since the component has no config element of its own.',
  {
    setup: ({ d, stage, el, make, button, log }) => {
      const provider = (name: string) => {
        const region = el('section', '', { 'data-provider': name });
        region.style.cssText =
          'display:flex;gap:.75rem;padding:.5rem;border:1px dashed currentColor';
        region.dataset['appearance'] = 'outline';
        region.dataset['size'] = 'sm';
        return region;
      };
      const outer = provider('outer');
      const nested = provider('nested');
      nested.dataset['appearance'] = 'soft';
      nested.dataset['size'] = 'lg';
      const own = make({ label: 'Own size' });
      own.controlSize = 'xl';
      const inherited = make({ label: 'Inherits' });
      const deep = make({ label: 'Nested provider' });
      nested.append(deep);
      outer.append(d, own, inherited, nested);
      stage.append(outer);
      const apply = () => {
        for (const item of [d, inherited, own, deep]) {
          const region = item.closest<HTMLElement>('[data-provider]')!;
          const fallback: Defaults = {
            appearance: region.dataset['appearance'] as Defaults['appearance'],
            controlSize: region.dataset['size'] as Defaults['controlSize'],
          };
          item.appearance = fallback.appearance;
          if (item !== own) item.controlSize = fallback.controlSize;
        }
        log(
          `outer: ${outer.dataset['appearance']}/${outer.dataset['size']}; nested: ${nested.dataset['appearance']}/${nested.dataset['size']}; own size stays ${own.controlSize}`,
        );
      };
      apply();
      button('Outer provider: solid / md', () => {
        outer.dataset['appearance'] = 'solid';
        outer.dataset['size'] = 'md';
        apply();
      });
      button('Outer provider: ghost / xs', () => {
        outer.dataset['appearance'] = 'ghost';
        outer.dataset['size'] = 'xs';
        apply();
      });
    },
    code: "// A region carries the defaults; each button reads the closest one unless it set its own.\nconst region = item.closest('[data-provider]');\nitem.appearance = region.dataset.appearance;\nif (!item.hasOwnSize) item.controlSize = region.dataset.size;",
  },
);
