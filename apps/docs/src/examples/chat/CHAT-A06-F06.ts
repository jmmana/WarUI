import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A06-F06",
  title: "Branch picker",
  description: "Previous and next buttons to move between the versions of a regenerated or edited message.",
  expectedBehavior: "The label shows the version; the ends disable the matching button.",
  tag: "war-chat-branch-picker",
  attributes: [["index","0"],["count","3"]] as const,
  controls: [{"name":"count","label":"Versions","type":"number","default":3,"min":1,"max":8}],
  render(target, values) {
    void values;
    const versions = ['First answer.', 'Second answer.', 'Third answer.'];
    const out = status(target, versions[0]);
    const picker = mount(target, 'war-chat-branch-picker', { index: 0, count: Number(values.count) });
    picker.addEventListener('war-chat-branch', (e) => {
      out.textContent = versions[(e as CustomEvent<{ index: number }>).detail.index] ?? 'Another answer.';
    });
  },
});
