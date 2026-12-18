// Démo autonome (données fictives dans le navigateur, sans compte ni serveur), publiée dans le sous-dossier /demo/.
// npx vite build -c vite.demo.config.ts → dist/demo/
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const real = fileURLToPath(new URL('./src/lib/supabase.ts', import.meta.url));
const fake = fileURLToPath(new URL('./src/demo/supabase.ts', import.meta.url));

const demo = (): Plugin => ({
  name: 'cap-emploi-demo',
  enforce: 'pre',
  async resolveId(source, importer, opts) {
    if (!importer || !/supabase$/.test(source) || source.startsWith('@')) return null;
    const r = await this.resolve(source, importer, { ...opts, skipSelf: true });
    return r && r.id === real ? fake : null;
  },
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace('/src/main.tsx', '/src/demo/main.tsx').replace(/<title>[^<]*<\/title>/, '<title>Cap Emploi – démo</title>') },
});

export default defineConfig({
  base: (process.env.VITE_BASE || '/') + 'demo/',
  plugins: [demo(), react()],
  build: { outDir: 'dist/demo', emptyOutDir: true },
});
