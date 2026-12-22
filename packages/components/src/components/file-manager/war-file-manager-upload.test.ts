import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarFileManager, WarUploadContext } from './war-file-manager.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function mount(props: Partial<WarFileManager> = {}) {
  const host = document.createElement('war-file-manager');
  Object.assign(host, { hideTree: true, ...props });
  document.body.append(host);
  await host.updateComplete;
  return host;
}

const $ = <T extends HTMLElement = HTMLElement>(
  host: WarFileManager,
  selector: string,
) => host.shadowRoot!.querySelector<T>(selector)!;
const listen = (host: WarFileManager, type: string) => {
  const spy = vi.fn<(detail: unknown) => void>();
  host.addEventListener(type, (event) =>
    spy((event as CustomEvent<unknown>).detail),
  );
  return spy;
};

describe('war-file-manager uploads', () => {
  const file = (name: string, size = 3) => new File(['x'.repeat(size)], name);

  it('checks type and size, shows progress and finishes', async () => {
    let done: () => void = () => {};
    const upload = vi.fn(
      (_f: File, _id: string, { onProgress }: WarUploadContext) =>
        new Promise<void>((resolve) => {
          onProgress(40);
          done = resolve;
        }),
    );
    const host = await mount({
      provider: { upload },
      accept: '.pdf',
      maxSize: 10,
    });
    const events = listen(host, 'war-upload-complete');
    host.upload([file('a.pdf'), file('b.exe'), file('c.pdf', 20)]);
    await vi.waitFor(() =>
      expect(host.shadowRoot!.querySelectorAll('[part="upload"]')).toHaveLength(
        3,
      ),
    );
    expect(upload).toHaveBeenCalledOnce();
    expect(host.shadowRoot!.textContent).toContain('40%');
    done();
    await vi.waitFor(() => expect(events).toHaveBeenCalled());
  });

  it('retries a failed upload and cancels one', async () => {
    let calls = 0;
    let signal: AbortSignal | undefined;
    const host = await mount({
      provider: {
        upload: (_f, _id, context) => {
          signal = context.signal;
          return calls++ ? new Promise(() => {}) : Promise.reject(new Error());
        },
      },
    });
    host.upload([file('a.txt')]);
    await vi.waitFor(() =>
      expect($(host, '[data-status="error"]')).not.toBeNull(),
    );
    $(host, '[aria-label="Retry upload of a.txt"]').click();
    await host.updateComplete;
    expect(calls).toBe(2);
    $(host, '[aria-label="Cancel upload of a.txt"]').click();
    expect(signal!.aborted).toBe(true);
  });
});
