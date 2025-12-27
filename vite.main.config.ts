import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: 'src/main.ts',
      fileName: () => '[name].js',
      formats: ['cjs'],
    },
    rollupOptions: {
      external: ['better-sqlite3', 'electron', 'bindings', 'file-uri-to-path'],
    },
  },
  resolve: {
    mainFields: ['module', 'jsnext:main', 'jsnext'],
  },
});