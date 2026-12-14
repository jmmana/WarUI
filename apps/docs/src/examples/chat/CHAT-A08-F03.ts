import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A08-F03",
  title: "Citation and source cross-highlighting",
  description: "Hovering or focusing a citation marker highlights its source in the list, and the other way round.",
  expectedBehavior: "Pointing at marker 2 highlights source 2; pointing at a source highlights its markers.",
  tag: "war-chat-citations",
  attributes: [["scope","#answer"]] as const,
  render(target, values) {
    void values;
    const p = target.ownerDocument.createElement('p');
    p.id = 'answer';
    p.innerHTML = 'Web components are standard<sup tabindex="0" data-source="a">1</sup> and encapsulated<sup tabindex="0" data-source="b">2</sup>.';
    target.append(p);
    mount(target, 'war-chat-citations', { scope: '#answer', sources: [
      { id: 'a', title: 'MDN: Web Components', url: 'https://developer.mozilla.org/docs/Web/API/Web_components' },
      { id: 'b', title: 'Shadow DOM', url: 'https://developer.mozilla.org/docs/Web/API/Web_components/Using_shadow_DOM' },
    ] });
  },
});
