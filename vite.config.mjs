import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// BASE_PATH comes from the .env file (or the Docker build arg), e.g.
//   BASE_PATH=/extra-curricular/literary-club
// Empty means the site runs at the domain root.
const normalizeBasePath = (value) => {
  const p = (value || '').trim().replace(/^\/*/, '/').replace(/\/+$/, '');
  return p === '/' ? '' : p;
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const BASE_PATH = normalizeBasePath(env.BASE_PATH);

  const stripBase = (p) => p.slice(BASE_PATH.length);

  return {
    base: `${BASE_PATH}/`,
    plugins: [
      react(),
      tailwindcss()
    ],
    server: {
      port: 3000,
      host: true,
      // Dev: open http://localhost:3000<BASE_PATH>/
      proxy: {
        [`${BASE_PATH}/api`]: {
          target: 'http://localhost:5000',
          changeOrigin: true,
          rewrite: stripBase
        },
        [`${BASE_PATH}/uploads`]: {
          target: 'http://localhost:5000',
          changeOrigin: true,
          rewrite: stripBase
        }
      }
    }
  };
});
