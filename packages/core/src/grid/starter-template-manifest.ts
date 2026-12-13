export interface WarGridStarterTemplate {
  readonly framework: string;
  readonly typescript: boolean;
  readonly withTests: boolean;
  readonly files: Readonly<Record<string, string>>;
}

const FRAMEWORK_ENTRY: Readonly<Record<string, string>> = {
  vanilla: 'main',
  react: 'App',
  vue: 'App',
  angular: 'app.component',
  svelte: 'App',
};

/** Resolves starter template files for create-wargrid flags. */
export function resolveGridStarterTemplate(options: {
  framework: string;
  typescript?: boolean;
  withTests?: boolean;
}): WarGridStarterTemplate {
  const entry = FRAMEWORK_ENTRY[options.framework];
  if (!entry) throw new Error(`Unknown framework: ${options.framework}`);
  const ext = options.typescript === false ? 'js' : 'ts';
  const files: Record<string, string> = {
    [`src/${entry}.${ext}`]: `// ${options.framework} WarGrid starter`,
    'package.json': '{}',
  };
  if (options.withTests) files[`src/${entry}.test.${ext}`] = '// starter test';
  return {
    framework: options.framework,
    typescript: ext === 'ts',
    withTests: !!options.withTests,
    files,
  };
}
