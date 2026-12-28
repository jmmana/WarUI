import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f25-name', 'Name', 'name', 'value="Ana"')}
<button type="submit">Save profile</button>
<p>Heard: <span data-mirror></span></p>`;

/** Shows what the live regions say, for those who do not hear them. */
const renderMirror = (target: HTMLElement) => {
  const observer = new MutationObserver(() => {
    const mirror = target.querySelector('[data-mirror]');
    if (!mirror) return observer.disconnect();
    for (const region of target.ownerDocument.querySelectorAll(
      '[data-war-live-region]',
    )) {
      const text = region.textContent;
      const line = `${region.getAttribute('aria-live')}: ${text}`;
      // Written only when it changes: this write is a change too.
      if (text && mirror.textContent !== line) mirror.textContent = line;
    }
  });
  observer.observe(target.ownerDocument.body, {
    subtree: true,
    childList: true,
    characterData: true,
  });
};

const example: Example = {
  featureId: 'FORM-A12-F25',
  title: 'Accessible lifecycle announcements',
  description:
    'A send that takes a moment says "Saving…", then "Changes saved.", politely. A failure is said once, assertively, with the errors; cancel and retry are said too. `announcementMessages` changes the words, the registered locale translates them and `announceSubmit = false` keeps them quiet.',
  expectedBehavior:
    'Save: the line shows "Saving…" and then "Changes saved.". With the failing outcome it shows the error, assertive.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'announce',
      label: 'announceSubmit',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'fails',
      label: 'The save fails',
      type: 'checkbox',
      default: false,
    },
    { name: 'saved', label: 'Words for saved', type: 'text', default: '' },
    { name: 'latency', label: 'Latency (ms)', type: 'number', default: 1000 },
  ],
  sources: demoSources(
    fields,
    "form.announcementMessages = { saved: 'Your profile is saved.' };\nform.onSubmit = (values) => save(values);",
  ),
  async render(target, values) {
    const saved = String(values['saved'] ?? '');
    await renderFormDemo(target, {
      fields,
      properties: {
        announceSubmit: values['announce'] !== false,
        announcementMessages: saved ? { saved } : {},
        afterSuccess: 'keep',
        onSubmit: async () => {
          await sleep(Number(values['latency'] ?? 1000));
          if (values['fails'] === true) throw new Error('Not saved');
        },
      },
      panel: (form) => ({ submitStatus: form.formState.submitStatus }),
    });
    renderMirror(target);
  },
};

export default example;
