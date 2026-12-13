export interface WarGridLlmAdapter {
  readonly name: string;
  complete(prompt: string): Promise<string>;
}
export interface WarGridLocalLlmOptions {
  readonly model: string;
  readonly engine: {
    load(model: string, onProgress: (p: number) => void): Promise<void>;
    generate(prompt: string): Promise<string>;
  };
  readonly onProgress?: (p: number) => void;
}

/** Local adapter with the same interface as remote ones; the download starts only on load(). */
export function createLocalLlmAdapter(
  options: WarGridLocalLlmOptions,
): WarGridLlmAdapter & { load(): Promise<void>; readonly loaded: boolean } {
  let loaded = false;
  return {
    name: `local:${options.model}`,
    get loaded() {
      return loaded;
    },
    async load() {
      if (loaded) return;
      await options.engine.load(options.model, (p) => options.onProgress?.(p));
      loaded = true;
    },
    async complete(prompt: string) {
      if (!loaded)
        throw new Error('Model not loaded: start the download first');
      return options.engine.generate(prompt);
    },
  };
}
