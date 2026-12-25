import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const srcDir = path.join(root, 'src');
const globalCssPath = path.join(srcDir, 'styles', 'global.css');
const componentsDir = path.join(srcDir, 'components');
const dsPagePath = path.join(srcDir, 'pages', 'ds.astro');

const localVars = new Set([
  '--ar',
  '--overlay',
  '--shot-w',
  '--pw',
  '--pw-m',
  '--panel-py',
  '--panel-py-m',
  '--panel-gap',
  '--plx-y',
  '--fw',
  '--fw-m',
  '--frow-gap',
  '--frow-gap-m',
  '--frow-bg',
  '--frow-pad',
  '--frow-pad-m',
  '--frow-w',
  '--frow-w-m',
  '--intro-w',
  '--cover-w',
  '--cover-maxw',
  '--cover-pad',
  '--cover-bg-m',
  '--cover-pad-m',
]);

function walk(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, exts));
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(full);
  }
  return out.sort();
}

function rel(file) {
  return path.relative(root, file);
}

function parseRootTokens(css) {
  const lines = css.split('\n');
  let inRoot = false;
  let depth = 0;
  let currentStart = -1;
  const rootRanges = [];
  const defs = new Map();

  lines.forEach((line, idx) => {
    if (!inRoot && /:root\s*\{/.test(line)) {
      inRoot = true;
      currentStart = idx + 1;
      depth = 0;
      for (const ch of line) {
        if (ch === '{') depth += 1;
        if (ch === '}') depth -= 1;
      }
      const m = line.match(/(--[a-z0-9-]+)\s*:\s*([^;}]+)/i);
      if (m) defs.set(m[1], m[2].trim());
      if (depth <= 0) {
        inRoot = false;
        rootRanges.push([currentStart, idx + 1]);
      }
      return;
    }
    if (inRoot) {
      for (const ch of line) {
        if (ch === '{') depth += 1;
        if (ch === '}') depth -= 1;
      }
      const m = line.match(/(--[a-z0-9-]+)\s*:\s*([^;]*)/i);
      if (m) defs.set(m[1], m[2].trim());
      if (depth <= 0) {
        inRoot = false;
        rootRanges.push([currentStart, idx + 1]);
      }
    }
  });

  const primitives = new Map();
  const rolesByPrimitive = new Map();
  const rolesByHex = new Map();

  for (const [name, val] of defs.entries()) {
    if (/^#[0-9a-f]{3,8}$/i.test(val)) {
      primitives.set(name, val.toUpperCase());
    }
  }

  for (const [name, val] of defs.entries()) {
    const vm = val.match(/^var\((--[a-z0-9-]+)\)$/i);
    if (vm && primitives.has(vm[1])) {
      const prim = vm[1];
      const list = rolesByPrimitive.get(prim) || [];
      list.push(name);
      rolesByPrimitive.set(prim, list);
      const hex = primitives.get(prim);
      const hlist = rolesByHex.get(hex) || [];
      hlist.push(name);
      rolesByHex.set(hex, hlist);
    }
  }

  return { defs, primitives, rolesByPrimitive, rolesByHex, rootRanges };
}

function normalizeHex(hex) {
  const up = hex.toUpperCase();
  if (up.length === 4) {
    return `#${up[1]}${up[1]}${up[2]}${up[2]}${up[3]}${up[3]}`;
  }
  return up;
}

const errors = [];
function fail(loc, problem, fix) {
  errors.push(`${loc} | ${problem} | fix: ${fix}`);
}

const globalCss = fs.readFileSync(globalCssPath, 'utf8');
const tokens = parseRootTokens(globalCss);

const metaFiles = fs.readdirSync(componentsDir).filter((f) => f.endsWith('.meta.js')).sort();
const metas = new Map();
for (const file of metaFiles) {
  const mod = await import(pathToFileURL(path.join(componentsDir, file)).href);
  metas.set(mod.meta.name, mod.meta);
}

const uiFiles = walk(srcDir, ['.css', '.astro']);
for (const file of uiFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  const isGlobalCss = file === globalCssPath;
  const isSectionComp = path.basename(file) === 'Section.astro';

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;
    const loc = `${rel(file)}:${lineNo}`;
    const inRootBlock = isGlobalCss && tokens.rootRanges.some(([s, e]) => lineNo >= s && lineNo <= e);

    if (!inRootBlock) {
      const isCasePanelBg = /bg=["']#[0-9a-f]{3,8}["']/i.test(line);
      if (!isCasePanelBg) {
        const hexMatches = line.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
        for (const hex of hexMatches) {
          const norm = normalizeHex(hex);
          const suggested = tokens.rolesByHex.get(norm);
          const fix = suggested
            ? `use ${suggested.join(' or ')}`
            : 'use a semantic role token from global.css :root / DESIGN.md';
          fail(loc, `raw hex color ${hex}`, fix);
        }
      }

      const varMatches = [...line.matchAll(/var\((--[a-z0-9-]+)/gi)];
      for (const m of varMatches) {
        const name = m[1];
        if (tokens.primitives.has(name)) {
          const roles = tokens.rolesByPrimitive.get(name);
          const fix = roles
            ? `use ${roles.join(' or ')}`
            : 'add a semantic role in global.css :root instead of using a primitive';
          fail(loc, `primitive token ${name} used directly`, fix);
        } else if (!tokens.defs.has(name) && !localVars.has(name)) {
          fail(loc, `unknown CSS variable ${name}`, 'define it in global.css :root or use an existing token');
        }
      }
    }

    if (/letter-spacing\s*:[^;]*\b[0-9.]+px\b/i.test(line)) {
      fail(
        loc,
        'hardcoded px in letter-spacing',
        'use em (-0.02em body, -0.03em display, -0.035em hero/send/footer, -0.045em case H1)'
      );
    }

    if (!inRootBlock) {
      const brMatch = line.match(/\bborder(?:-(?:top|bottom)-(?:left|right))?-radius\s*:\s*([^;}]+)/i);
      if (brMatch) {
        const val = brMatch[1].trim();
        if (val !== '0' && !val.startsWith('var(--')) {
          fail(
            loc,
            `hardcoded border-radius "${val}"`,
            'use var(--fig-radius), var(--radius-pill), var(--radius-full), or 0'
          );
        }
      }
    }

    if (!isSectionComp && /<section\b[^>]*class=["'][^"']*\bsection\b/.test(line)) {
      const sectionMeta = metas.get('Section');
      const example = sectionMeta ? sectionMeta.example : '<Section label="...">';
      fail(loc, 'raw <section class="section"> outside Section.astro', `use Section component (${example})`);
    }

    if (/<CasePanel\b/.test(line) || /\b(padY|padYMobile|gap)=["'][^"']*px/.test(line)) {
      const propMatch = line.match(/\b(padY|padYMobile|gap)=["']([^"']*\b[1-9][0-9.]*px[^"']*)["']/);
      if (propMatch) {
        fail(
          loc,
          `raw px in CasePanel ${propMatch[1]}="${propMatch[2]}"`,
          'use var(--space-N) or 0 (see CasePanel.meta.js)'
        );
      }
    }
  });
}

const { work } = await import(pathToFileURL(path.join(srcDir, 'data', 'work.js')).href);
const tileMeta = metas.get('Tile');
if (tileMeta) {
  const { maxBadgeChars, maxTitleChars, maxDescChars, maxRoleChars } = tileMeta.limits;
  for (const item of work) {
    const id = `src/data/work.js (${item.title})`;
    if (item.external && !item.href) {
      fail(id, 'external: true without href', 'remove external or provide a full URL in href');
    }
    if (item.badge && item.badge.length > maxBadgeChars) {
      fail(id, `badge length ${item.badge.length} exceeds ${maxBadgeChars}`, `shorten badge to <= ${maxBadgeChars} chars`);
    }
    if (item.title && item.title.length > maxTitleChars) {
      fail(id, `title length ${item.title.length} exceeds ${maxTitleChars}`, `shorten title to <= ${maxTitleChars} chars`);
    }
    if (item.desc && item.desc.length > maxDescChars) {
      fail(id, `desc length ${item.desc.length} exceeds ${maxDescChars}`, `shorten desc to <= ${maxDescChars} chars`);
    }
    if (item.role && item.role.length > maxRoleChars) {
      fail(id, `role length ${item.role.length} exceeds ${maxRoleChars}`, `shorten role to <= ${maxRoleChars} chars`);
    }
  }
}

const { cases } = await import(pathToFileURL(path.join(srcDir, 'data', 'cases', 'index.js')).href);
const sectionMeta = metas.get('Section');
const panelMeta = metas.get('CasePanel');
for (const cs of Object.values(cases)) {
  const id = `src/data/cases/${cs.slug}.js`;
  for (const s of cs.sections || []) {
    if (sectionMeta && s.label && s.label.length > sectionMeta.limits.maxLabelChars) {
      fail(
        `${id} (${s.label})`,
        `section label length ${s.label.length} exceeds ${sectionMeta.limits.maxLabelChars}`,
        `shorten label to <= ${sectionMeta.limits.maxLabelChars} chars`
      );
    }
    for (const f of s.figures || []) {
      if (panelMeta && f && typeof f === 'object' && f.panel && Array.isArray(f.images)) {
        const count = f.images.length;
        if (count < panelMeta.limits.minImages || count > panelMeta.limits.maxImages) {
          fail(
            `${id} (${s.label})`,
            `CasePanel image count ${count} outside ${panelMeta.limits.minImages}-${panelMeta.limits.maxImages}`,
            count < panelMeta.limits.minImages
              ? 'use { row: [file], bg, pad } in figures[] for a single image'
              : `split panel to at most ${panelMeta.limits.maxImages} images`
          );
        }
      }
    }
  }
}

if (fs.existsSync(dsPagePath)) {
  const dsContent = fs.readFileSync(dsPagePath, 'utf8');
  for (const [name, meta] of metas.entries()) {
    const fileName = path.basename(meta.file);
    if (!dsContent.includes(fileName)) {
      fail('src/pages/ds.astro', `missing ${name} (${fileName}) in kitchen sink`, `import ${name} from '../components/${fileName}' and render it on /ds`);
    }
  }
}

if (errors.length > 0) {
  console.error(`ds:check failed with ${errors.length} issue(s):\n`);
  for (const err of errors) console.error(`  ${err}`);
  process.exit(1);
}

console.log(
  `ds:check ok (${uiFiles.length} UI files, ${tokens.primitives.size} primitives, ${tokens.rolesByPrimitive.size} semantic roles, ${metas.size} component metas, ${work.length} work items, ${Object.keys(cases).length} cases)`
);
