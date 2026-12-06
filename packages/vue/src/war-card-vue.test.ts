import { mount } from '@vue/test-utils';
import {
  defineComponent,
  h,
  KeepAlive,
  nextTick,
  ref,
  shallowRef,
  type Ref,
} from 'vue';
import { expect, test } from 'vitest';
import { WarCard } from './generated/WarCard.js';
import { WarCardGroup } from './generated/WarCardGroup.js';

class NativeCard extends HTMLElement {
  expanded = false;
  collapsible = false;
  heading = '';
  validationFor = '';
  expand(): void {
    this.expanded = true;
    this.dispatchEvent(
      new CustomEvent('war-expand-change', {
        detail: { expanded: true },
        bubbles: true,
        composed: true,
      }),
    );
  }
}
class NativeGroup extends HTMLElement {
  columns = 1;
  columnBreakpoints: unknown[] = [];
}
if (!customElements.get('war-card'))
  customElements.define('war-card', NativeCard);
if (!customElements.get('war-card-group'))
  customElements.define('war-card-group', NativeGroup);

/** Composable shape a Vue app writes around the generated component: a typed template ref. */
function useCard(card: Ref<{ $el: HTMLElement } | null>) {
  return {
    expand: () => (card.value?.$el as NativeCard | undefined)?.expand(),
  };
}

test('CARD-A10-F03: reactive props drive the element properties', async () => {
  const expanded = ref(false);
  const Host = defineComponent({
    setup: () => () =>
      h(WarCard, { heading: 'Vue', collapsible: true, expanded: expanded.value }),
  });
  const wrapper = mount(Host);
  try {
    const element = wrapper.get('war-card').element as NativeCard;
    await nextTick();
    expect(element.heading).toBe('Vue');
    expect(element.expanded).toBe(false);
    expanded.value = true;
    await nextTick();
    expect(element.expanded).toBe(true);
  } finally {
    wrapper.unmount();
  }
});

test('CARD-A10-F03: named and default slots project into the light DOM with their slot attribute', () => {
  const wrapper = mount(WarCard, {
    props: { heading: 'Slots' },
    slots: {
      default: () => h('p', 'Body'),
      actions: () => h('button', 'Go'),
      footer: () => h('em', 'Foot'),
    },
  });
  try {
    expect(wrapper.get('war-card > p').text()).toBe('Body');
    expect(wrapper.get('[slot=actions] > button').text()).toBe('Go');
    expect(wrapper.get('[slot=footer] > em').text()).toBe('Foot');
  } finally {
    wrapper.unmount();
  }
});

test('CARD-A10-F03: a composable gets typed access to the imperative methods through the component ref', async () => {
  const seen: boolean[] = [];
  const Host = defineComponent({
    setup() {
      const card = shallowRef<{ $el: HTMLElement } | null>(null);
      const api = useCard(card);
      return () =>
        h('div', [
          h(WarCard, {
            ref: card,
            collapsible: true,
            onExpandChange: (event: CustomEvent<{ expanded: boolean }>) =>
              seen.push(event.detail.expanded),
          }),
          h('button', { onClick: api.expand }, 'open'),
        ]);
    },
  });
  const wrapper = mount(Host);
  try {
    await wrapper.get('button').trigger('click');
    expect((wrapper.get('war-card').element as NativeCard).expanded).toBe(true);
    expect(seen).toEqual([true]);
  } finally {
    wrapper.unmount();
  }
});

test('CARD-A10-F09: an unset expanded prop leaves the element alone while default-expanded and validation props pass through', async () => {
  const wrapper = mount(WarCard, {
    props: { collapsible: true, defaultExpanded: true, validationFor: 'f' },
  });
  try {
    await nextTick();
    const element = wrapper.get('war-card').element as NativeCard & {
      defaultExpanded?: boolean;
    };
    expect(element.defaultExpanded).toBe(true);
    expect(element.validationFor).toBe('f');
    expect(element.expanded).toBe(false);
  } finally {
    wrapper.unmount();
  }
});

test('CARD-A10-F03: keep-alive deactivation and reactivation keep one element and its listeners', async () => {
  const shown = ref(true);
  const seen: boolean[] = [];
  const Card = defineComponent({
    setup: () => () =>
      h(WarCard, {
        onExpandChange: (event: CustomEvent<{ expanded: boolean }>) =>
          seen.push(event.detail.expanded),
      }),
  });
  const Host = defineComponent({
    setup: () => () =>
      h(KeepAlive, null, shown.value ? [h(Card)] : []),
  });
  const wrapper = mount(Host);
  try {
    shown.value = false;
    await nextTick();
    shown.value = true;
    await nextTick();
    const elements = wrapper.findAll('war-card');
    expect(elements).toHaveLength(1);
    (elements[0]!.element as NativeCard).expand();
    expect(seen).toEqual([true]);
  } finally {
    wrapper.unmount();
  }
});

test('CARD-A10-F11: war events emit as Vue events with the original CustomEvent payload', () => {
  const wrapper = mount(WarCard);
  try {
    (wrapper.get('war-card').element as NativeCard).expand();
    const emitted = wrapper.emitted('expand-change');
    expect(emitted).toHaveLength(1);
    expect((emitted?.[0]?.[0] as CustomEvent).detail).toEqual({ expanded: true });
  } finally {
    wrapper.unmount();
  }
});

test('CARD-A10-F10: group props columns and columnBreakpoints reach the element', async () => {
  const wrapper = mount(WarCardGroup, {
    props: { columns: 4, columnBreakpoints: [{ minWidth: 500, columns: 2 }] },
  });
  try {
    await nextTick();
    const element = wrapper.get('war-card-group').element as NativeGroup;
    expect(element.columns).toBe(4);
    expect(element.columnBreakpoints).toEqual([{ minWidth: 500, columns: 2 }]);
  } finally {
    wrapper.unmount();
  }
});
