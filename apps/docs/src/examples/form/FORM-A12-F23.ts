import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f23-mail', 'Email', 'email', 'type="email" required')}
<button type="submit">Subscribe</button>`;

const example: Example = {
  featureId: 'FORM-A12-F23',
  title: 'Progressive enhancement',
  description:
    'Write a real `<form action method>` with named, `required` and typed fields: it works before any script. Once the form code runs it, `war-form` sets `data-warform-enhanced` and `isEnhanced`. `enhance = false` leaves the form to the browser. A submit made while the code arrives is held and sent once.',
  expectedBehavior:
    'Enhanced, the checks of war-form answer. Not enhanced, the browser checks and posts by itself.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'enhance', label: 'Enhance', type: 'checkbox', default: true },
  ],
  sources: demoSources(
    fields,
    'form.enhance = true; // <form action="/subscribe" method="post">',
  ),
  async render(target, values) {
    let posts = 0;
    const form = await renderFormDemo(target, {
      fields,
      properties: { enhance: values['enhance'] !== false },
      panel: (element) => ({
        isEnhanced: element.isEnhanced ?? false,
        attribute: element.hasAttribute('data-warform-enhanced'),
        posts,
      }),
    });
    // The demo stays on the page: it counts instead of posting.
    form.formElement!.addEventListener('submit', (event) => {
      if (event.defaultPrevented) return;
      event.preventDefault();
      posts += 1;
      form.querySelector('form')!.dataset['posts'] = String(posts);
    });
  },
};

export default example;
