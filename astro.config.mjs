import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

function swiezyCss() {
  return {
    name: 'portfolio:swiezy-css',
    hotUpdate: {
      order: 'post',
      async handler({ file, server, timestamp }) {
        if (this.environment.name !== 'client' || !file.endsWith('.astro')) return;
        const ssr = server.environments.ssr;
        const mods = ssr.moduleGraph.getModulesByFile(file);
        if (!mods) return;
        for (const mod of mods) {
          if (!mod.id || mod.id.includes('?')) continue;
          ssr.moduleGraph.invalidateModule(mod, new Set(), timestamp, true);
          try { await ssr.transformRequest(mod.url); } catch {}
        }
      },
    },
  };
}

export default defineConfig({
  site: 'https://areksobczyk.com',
  integrations: [sitemap({ filter: (page) => !page.includes('/ds') })],
  vite: { plugins: [swiezyCss()] },
});
