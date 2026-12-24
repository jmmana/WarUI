import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const FIELDS = `${field('a03f05-mail', 'Email, like name@host.com', 'email', 'type="email"')}
${field('a03f05-site', 'Website, like https://host.com', 'website', 'type="url"')}`;

const example: Example = {
  featureId: 'FORM-A03-F05',
  title: 'Email and URL rules',
  description:
    "rules.email (allowInternational) and rules.url (protocols, requireTld) trim the text first. Practical, not the whole RFC: a name, @ and a domain with a top part, or an IP address in brackets; no trailing dot. javascript: is always refused and a refused protocol has params.detail 'protocol'.",
  expectedBehavior:
    'Bad samples show a format message. Taking http out of the list refuses http:// addresses; without requireTld, http://localhost passes.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'international',
      label: 'allowInternational',
      type: 'checkbox',
      default: false,
    },
    { name: 'http', label: 'protocol http', type: 'checkbox', default: true },
    { name: 'https', label: 'protocol https', type: 'checkbox', default: true },
    { name: 'ftp', label: 'protocol ftp', type: 'checkbox', default: false },
    { name: 'tld', label: 'requireTld', type: 'checkbox', default: true },
    {
      name: 'sample',
      label: 'Sample value',
      type: 'select',
      default: 'none',
      options: [
        { value: 'none', label: 'none' },
        { value: 'ana@@example', label: 'ana@@example' },
        { value: 'htp:/site', label: 'htp:/site' },
        { value: 'ana@example.com', label: 'ana@example.com' },
        { value: 'ána@bücher.de', label: 'ána@bücher.de' },
        { value: 'https://example.com', label: 'https://example.com' },
        { value: 'http://localhost', label: 'http://localhost' },
      ],
    },
  ],
  sources: demoSources(
    FIELDS,
    "form.fields = {\n  email: { rules: { email: true } },\n  website: { rules: { url: { protocols: ['https'] } } },\n};",
  ),
  async render(target, values) {
    const sample = String(values['sample'] ?? 'none');
    const protocols = ['http', 'https', 'ftp'].filter(
      (name) => values[name] ?? name !== 'ftp',
    );
    const form = await renderFormDemo(target, {
      fields: `${FIELDS}\n<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        fields: {
          email: {
            rules: {
              email: { allowInternational: values['international'] === true },
            },
          },
          website: {
            rules: { url: { protocols, requireTld: values['tld'] !== false } },
          },
        },
      },
      panel: (form) => ({ errors: form.getErrors() }),
    });
    if (sample === 'none') return;
    await form.setValue(sample.includes('@') ? 'email' : 'website', sample);
    await form.checkValidity();
  },
};

export default example;
