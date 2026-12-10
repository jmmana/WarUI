export type ClipboardStrategy = 'native-events' | 'async-api' | 'internal';

export interface ClipboardEnvironment {
  readonly preferred?: ClipboardStrategy;
  readonly secureContext: boolean;
  readonly hasAsyncApi: boolean;
  readonly permissionDenied?: boolean;
  /** Native copy and paste events are blocked, for example in a sandboxed frame. */
  readonly nativeBlocked?: boolean;
}

export interface ClipboardChoice {
  readonly strategy: ClipboardStrategy;
  /** Guidance for the user when the system clipboard cannot be used. */
  readonly notice?: string;
}

export function chooseClipboardStrategy(
  env: ClipboardEnvironment,
): ClipboardChoice {
  const preferred = env.preferred ?? 'native-events';
  if (preferred === 'internal')
    return {
      strategy: 'internal',
      notice: 'Copy and paste stay inside this grid.',
    };
  if (preferred === 'async-api') {
    if (!env.secureContext || !env.hasAsyncApi)
      return {
        strategy: 'internal',
        notice:
          'The system clipboard needs a secure page. Copy and paste stay inside this grid.',
      };
    if (env.permissionDenied)
      return {
        strategy: 'internal',
        notice:
          'Clipboard permission was denied. Copy and paste stay inside this grid.',
      };
    return { strategy: 'async-api' };
  }
  if (env.nativeBlocked) {
    if (env.secureContext && env.hasAsyncApi && !env.permissionDenied)
      return { strategy: 'async-api' };
    return {
      strategy: 'internal',
      notice:
        'The browser blocked the clipboard. Copy and paste stay inside this grid.',
    };
  }
  return { strategy: 'native-events' };
}

export interface InternalClipboard {
  write(text: string): void;
  read(): string;
  clear(): void;
}

export function createInternalClipboard(): InternalClipboard {
  let value = '';
  return {
    write: (text) => void (value = text),
    read: () => value,
    clear: () => void (value = ''),
  };
}

/** Writes with the async API when chosen and on any failure keeps the text in the internal clipboard. */
export async function copyWithFallback(
  text: string,
  choice: ClipboardChoice,
  internal: InternalClipboard,
  writeAsync?: (text: string) => Promise<void>,
  onError?: (error: unknown) => void,
): Promise<ClipboardStrategy> {
  internal.write(text);
  if (choice.strategy !== 'async-api' || !writeAsync)
    return choice.strategy === 'async-api' ? 'internal' : choice.strategy;
  try {
    await writeAsync(text);
    return 'async-api';
  } catch (error) {
    onError?.(error);
    return 'internal';
  }
}
