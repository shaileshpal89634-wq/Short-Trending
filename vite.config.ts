import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const configuredAdSense = (
    process.env.ADSENSE_CLIENT_ID ||
    process.env.VITE_ADSENSE_CLIENT_ID ||
    ''
  ).trim();
  const validClientId = /^ca-pub-\d{10,20}$/.test(configuredAdSense) ? configuredAdSense : '';

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'adsense-client-inject',
        transformIndexHtml(html) {
          return validClientId
            ? html.replace(/ca-pub-(?:XXXXXXXXXXXXXXXX|\d{10,20})/g, validClientId)
            : html;
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
