import { internalClassesPlugin } from './manifest-internal-classes.js';

export default {
  globs: ['src/**/*.ts'],
  exclude: ['src/**/*.test.ts', 'src/**/__fixtures__/**'],
  outdir: 'dist',
  litelement: true,
  packagejson: false,
  plugins: [
    internalClassesPlugin(),
    {
      name: 'warui-public-element-api',
      packageLinkPhase({ customElementsManifest }) {
        for (const module of customElementsManifest.modules) {
          for (const declaration of module.declarations ?? []) {
            if (!declaration.tagName) continue;
            const internal = new Set(
              (declaration.members ?? [])
                .filter(
                  ({ privacy }) =>
                    privacy === 'private' || privacy === 'protected',
                )
                .map(({ name }) => name),
            );
            // The analyzer can infer synthetic attributes and unnamed inherited events.
            declaration.attributes = declaration.attributes?.filter(
              ({ fieldName }) => !internal.has(fieldName),
            );
            declaration.events = declaration.events?.filter(({ name }) => name);
          }
        }
      },
    },
  ],
};
