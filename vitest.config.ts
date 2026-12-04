import { defineConfig } from 'vitest/config';
import swc from 'unplugin-swc';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  // SWC emite la metadata de decoradores (emitDecoratorMetadata) que NestJS
  // necesita para la inyección de dependencias; esbuild (el compilador por
  // defecto de Vite) no la emite.
  plugins: [swc.vite({ module: { type: 'es6' } }), tsconfigPaths()],
  test: {
    globals: true,
    root: './',
    include: ['src/**/*.spec.ts'],
  },
});
