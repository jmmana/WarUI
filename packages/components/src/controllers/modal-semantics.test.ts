import { afterEach, describe, expect, it } from 'vitest';
import { type ControllerHost } from './focus-utils.js';
import { ModalSemanticsController } from './modal-semantics.js';

afterEach(() => {
  document.body.innerHTML = '';
});

function fakeHost(): ControllerHost {
  const element = document.createElement('div');
  Object.assign(element, {
    addController: () => undefined,
    requestUpdate: () => undefined,
  });
  return element as unknown as ControllerHost;
}

function page(): {
  main: HTMLElement;
  pre: HTMLElement;
  toast: HTMLElement;
  portal: HTMLElement;
  panel: HTMLElement;
} {
  document.body.innerHTML = `
    <main id="main"></main>
    <aside id="pre" inert></aside>
    <div id="toast" class="toast"></div>
    <div id="portal"><div id="panel"></div></div>`;
  const get = (id: string): HTMLElement => {
    const element = document.getElementById(id);
    if (!element) throw new Error(id);
    return element;
  };
  return {
    main: get('main'),
    pre: get('pre'),
    toast: get('toast'),
    portal: get('portal'),
    panel: get('panel'),
  };
}

describe('ModalSemanticsController', () => {
  it('sets dialog semantics and a label, then restores previous values', () => {
    const { panel } = page();
    panel.setAttribute('aria-label', 'Before');
    const modal = new ModalSemanticsController(fakeHost(), () => ({
      panel,
      ariaLabel: 'Palette',
    }));
    modal.activate();
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.getAttribute('aria-modal')).toBe('true');
    expect(panel.getAttribute('aria-label')).toBe('Palette');
    modal.deactivate();
    expect(panel.hasAttribute('role')).toBe(false);
    expect(panel.hasAttribute('aria-modal')).toBe(false);
    expect(panel.getAttribute('aria-label')).toBe('Before');
  });

  it('prefers aria-labelledby over aria-label', () => {
    const { panel } = page();
    new ModalSemanticsController(fakeHost(), () => ({
      panel,
      ariaLabel: 'Ignored',
      ariaLabelledby: 'title',
    })).activate();
    expect(panel.getAttribute('aria-labelledby')).toBe('title');
    expect(panel.hasAttribute('aria-label')).toBe(false);
  });

  it('marks siblings inert and removes only what it added', () => {
    const { main, pre, toast, portal, panel } = page();
    const modal = new ModalSemanticsController(fakeHost(), () => ({ panel }));
    modal.activate();
    expect(main.hasAttribute('inert')).toBe(true);
    expect(toast.hasAttribute('inert')).toBe(true);
    expect(portal.hasAttribute('inert')).toBe(false);
    expect(panel.hasAttribute('inert')).toBe(false);
    modal.deactivate();
    expect(main.hasAttribute('inert')).toBe(false);
    expect(toast.hasAttribute('inert')).toBe(false);
    expect(pre.hasAttribute('inert')).toBe(true);
  });

  it('keeps allowlisted overlays interactive', () => {
    const { main, toast, panel } = page();
    const modal = new ModalSemanticsController(fakeHost(), () => ({
      panel,
      allowlist: '.toast',
    }));
    modal.activate();
    expect(toast.hasAttribute('inert')).toBe(false);
    expect(main.hasAttribute('inert')).toBe(true);
  });

  it('keeps an ancestor of an allowlisted element interactive', () => {
    const { panel } = page();
    const wrapper = document.createElement('div');
    const note = document.createElement('p');
    const other = document.createElement('p');
    note.className = 'keep';
    wrapper.append(note, other);
    document.body.append(wrapper);
    new ModalSemanticsController(fakeHost(), () => ({
      panel,
      allowlist: '.keep',
    })).activate();
    expect(wrapper.hasAttribute('inert')).toBe(false);
    expect(note.hasAttribute('inert')).toBe(false);
    expect(other.hasAttribute('inert')).toBe(true);
  });

  it('leaves the background interactive when modal is off', () => {
    const { main, panel } = page();
    new ModalSemanticsController(fakeHost(), () => ({
      panel,
      modal: false,
    })).activate();
    expect(main.hasAttribute('inert')).toBe(false);
    expect(panel.hasAttribute('aria-modal')).toBe(false);
  });

  it('can mark the background modal without inert', () => {
    const { main, panel } = page();
    new ModalSemanticsController(fakeHost(), () => ({
      panel,
      inertBackground: false,
    })).activate();
    expect(panel.getAttribute('aria-modal')).toBe('true');
    expect(main.hasAttribute('inert')).toBe(false);
  });

  it('stops at the boundary', () => {
    const { main, panel, portal } = page();
    const boundary = document.createElement('div');
    boundary.append(portal);
    document.body.append(boundary);
    new ModalSemanticsController(fakeHost(), () => ({
      panel,
      boundary,
    })).activate();
    expect(main.hasAttribute('inert')).toBe(false);
  });

  it('restores on host disconnect', () => {
    const { main, panel } = page();
    const modal = new ModalSemanticsController(fakeHost(), () => ({ panel }));
    modal.activate();
    modal.hostDisconnected();
    expect(modal.isActive).toBe(false);
    expect(main.hasAttribute('inert')).toBe(false);
  });
});