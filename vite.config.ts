import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// base './' permite publicar o build em qualquer subcaminho
// (por exemplo, GitHub Pages em utilizador.github.io/repositorio/).
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
