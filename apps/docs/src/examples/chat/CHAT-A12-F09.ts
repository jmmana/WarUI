import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A12-F09",
  title: "Locale-aware dates, numbers and sizes",
  description: "Dates, numbers and file sizes follow the locale. Day names use the translated Today and Yesterday.",
  expectedBehavior: "Switching the locale changes separators and day names.",
  tag: "war-chat-format",
  attributes: [["kind","number"],["value","1234567.5"]] as const,
  controls: [{"name":"locale","label":"Locale","type":"select","default":"en","options":[{"value":"en","label":"en"},{"value":"es","label":"es"},{"value":"de","label":"de"}]}],
  render(target, values) {
    void values;
    const loc = String(values.locale);
    mount(target, 'war-chat-format', { kind: 'number', value: 1234567.5, locale: loc });
    mount(target, 'war-chat-format', { kind: 'bytes', value: 1536000, locale: loc });
    mount(target, 'war-chat-format', { kind: 'date', value: Date.now() - 86400000, locale: loc });
  },
});
