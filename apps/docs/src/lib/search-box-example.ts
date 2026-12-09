import type { WarSearchBox } from '@warlockcode/warui';
import {
  demoProvider,
  manySuggestions,
  type SearchBoxExtras,
} from './search-box-features.js';
import {
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-search-box',
  names: {
    html: 'war-search-box',
    react: 'WarSearchBox',
    angular: 'war-search-box-angular',
    vue: 'WarSearchBox',
    blazor: 'WarSearchBox',
  },
});

/** Live example of one feature, with a light, dark and auto theme switch. */
export function warSearchBoxExample(
  featureId: string,
  title: string,
  description: string,
  attributes: readonly Attribute[],
  extras: SearchBoxExtras = {},
) {
  return example(
    {
      featureId,
      title,
      description,
      expectedBehavior: description,
      controls: [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
      render(target, values) {
        if (values.theme === 'light' || values.theme === 'dark')
          target.setAttribute('data-war-theme', values.theme);
        else target.removeAttribute('data-war-theme');
        const doc = target.ownerDocument;
        const count = extras.instances ?? 1;
        const boxes = Array.from({ length: count }, () => {
          const box = create(doc, '', attributes) as WarSearchBox;
          if (extras.lang) box.lang = extras.lang;
          if (extras.dir) box.dir = extras.dir;
          if (extras.provider) box.provider = demoProvider(extras.provider);
          if (extras.many) box.suggestions = manySuggestions(extras.many);
          if (extras.template)
            box.suggestionTemplate = (item) => `★ ${item.label}`;
          return box;
        });
        if (extras.copyTag) {
          const view = doc.defaultView!;
          const Base = boxes[0]!.constructor as CustomElementConstructor;
          if (!view.customElements.get(extras.copyTag))
            view.customElements.define(extras.copyTag, class extends Base {});
          const other = doc.createElement(extras.copyTag) as WarSearchBox;
          other.setAttribute('label', 'Second copy');
          boxes.push(other);
        }
        const log = doc.createElement('output');
        log.setAttribute('data-log', '');
        if (extras.log)
          boxes[0]?.addEventListener(extras.log, (event) => {
            log.textContent = `${event.type}: ${JSON.stringify((event as CustomEvent<unknown>).detail)}`;
          });
        const page = doc.createElement('div');
        page.innerHTML = extras.html ?? '';
        target.replaceChildren(...boxes, ...(extras.log ? [log] : []), page);
      },
    },
    (frame) => source(frame, '', attributes),
  );
}
