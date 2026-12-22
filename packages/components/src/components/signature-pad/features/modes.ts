import { html, nothing } from 'lit';

import type { SignaturePadHost as Host } from '../signature-pad-host.js';

/** Renders the surface where the name is typed. */
function renderTypedSurface(host: Host) {
  return html`<div class="surface" part="canvas">
    <input
      part="name-input"
      aria-label=${host.text('signatureTyped')}
      placeholder=${host.text('signatureTyped')}
      .value=${host.typedName}
      ?disabled=${host.locked}
      @input=${(e: Event) => {
        const name = (e.target as HTMLInputElement).value;
        if (host.assisted) host.assist(name, 'typed');
        else host.type_(name);
      }}
    />
    <span class="script" part="typed" style="font-family:${host.font}"
      >${host.typedName}</span
    >
  </div>`;
}

/** Renders the surface where a picture of the signature is uploaded. */
function renderUploadSurface(host: Host) {
  return html`<div class="surface" part="canvas">
    <input
      type="file"
      accept="image/*"
      aria-label=${host.text('signatureUpload')}
      ?disabled=${host.locked}
      @change=${(e: Event) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) host.useImage(file);
      }}
    />
    ${host.uploaded
      ? html`<img src=${host.uploaded} alt=${host.label} width="200" />`
      : nothing}
  </div>`;
}

/** Renders the surface of the type or upload mode. */
export function render(host: Host) {
  return host.mode === 'type'
    ? renderTypedSurface(host)
    : renderUploadSurface(host);
}

/** Reads a picture of a signature and takes it as the value. */
export function applyImage(host: Host, file: Blob): void {
  const reader = new FileReader();
  reader.onload = () => {
    host.uploaded = reader.result as string;
    host.value = host.uploaded;
    host.dirty = true;
    host.send('change', { strokes: 0, empty: false });
  };
  reader.readAsDataURL(file);
}
