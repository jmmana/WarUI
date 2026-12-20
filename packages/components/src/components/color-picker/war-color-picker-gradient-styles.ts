import { html } from 'lit';

export const STYLE = html`<style>
  .gradient {
    display: grid;
    gap: 8px;
  }
  .gradient button,
  .gradient select,
  .gradient input {
    font: inherit;
  }
  .gseg {
    display: flex;
    gap: 4px;
  }
  .gpreview {
    position: relative;
    min-block-size: 48px;
    border: 1px solid;
  }
  .gpreview[data-size='small'] {
    min-block-size: 32px;
  }
  .gpreview[data-size='large'] {
    min-block-size: 96px;
  }
  .gtrack {
    position: relative;
    block-size: 24px;
    margin-inline: 8px;
    cursor: copy;
  }
  .gtrack[data-ring] {
    inline-size: 96px;
    block-size: 96px;
    border-radius: 50%;
    margin: 12px auto;
  }
  .ghandle,
  .ghint {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: var(--p);
    inline-size: 16px;
    block-size: 16px;
    padding: 0;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    border: 2px solid;
  }
  .ghint {
    border-radius: 2px;
    transform: translate(-50%, -50%) rotate(45deg);
    inline-size: 10px;
    block-size: 10px;
  }
  .ghandle[aria-selected='true'] {
    outline: 2px solid;
    outline-offset: 2px;
  }
  .ghandle[data-removing] {
    opacity: 0.4;
  }
  [data-ring] .ghandle {
    inset-block-start: 50%;
    inset-inline-start: 50%;
    transform: translate(-50%, -50%) rotate(var(--a)) translateY(-48px);
  }
  .gbar {
    position: absolute;
    inset-block: 8px;
    inset-inline-start: var(--p);
    inline-size: var(--w);
    border: 1px solid;
  }
  .gdial {
    inline-size: 32px;
    block-size: 32px;
    border-radius: 50%;
    border: 2px solid;
    position: relative;
    touch-action: none;
  }
  .gdial::after {
    content: '';
    position: absolute;
    inset-inline-start: 50%;
    inset-block-start: 2px;
    inline-size: 0;
    block-size: 12px;
    border-inline-start: 2px solid;
    transform-origin: 50% 14px;
    transform: translateX(-50%) rotate(var(--r));
  }
  .gcenter {
    position: absolute;
    inset-inline-start: var(--cx);
    inset-block-start: var(--cy);
    inline-size: 14px;
    block-size: 14px;
    padding: 0;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    border: 2px solid;
  }
  .gangle,
  .grow {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
  }
  .gout {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .gsr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .gerr {
    margin: 0;
  }
  .gmarker {
    position: absolute;
    inset-inline-start: var(--p);
    inset-block: -6px;
    inline-size: 0;
    border-inline-start: 2px solid;
  }
  .gsample {
    display: inline-block;
    padding: 4px 12px;
    border: 1px solid;
  }
</style>`;
