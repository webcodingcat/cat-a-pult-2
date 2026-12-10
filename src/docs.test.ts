import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

const root = fileURLToPath(new URL('../', import.meta.url));
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Reads a file of the repository, given relative to its root; fails the test when it is missing. */
function readDoc(file: string): string {
  const path = join(root, file);
  expect(existsSync(path), `${file} exists`).toBe(true);
  return readFileSync(path, 'utf8');
}

function scriptNames(): string[] {
  const pkg = JSON.parse(readDoc('package.json')) as { scripts?: Record<string, string> };
  return Object.keys(pkg.scripts ?? {});
}

interface LinkTarget {
  target: string;
  image: boolean;
}

/** Collects Markdown links and images, reference definitions and HTML src/href targets. */
function linkTargets(text: string): LinkTarget[] {
  const found: LinkTarget[] = [];
  for (const m of text.matchAll(/(!?)\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
    found.push({ target: m[2], image: m[1] === '!' });
  }
  for (const m of text.matchAll(/^\s*\[[^\]]+\]:\s*<?(\S+?)>?(?:\s|$)/gm)) {
    found.push({ target: m[1], image: false });
  }
  for (const tag of text.matchAll(/<([a-z][a-z0-9]*)\b[^>]*>/gi)) {
    for (const attr of tag[0].matchAll(/\s(src|href)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      found.push({
        target: attr[2] ?? attr[3],
        image: tag[1].toLowerCase() === 'img' && attr[1].toLowerCase() === 'src',
      });
    }
  }
  return found;
}

/** Resolves a relative target to an absolute path, or returns undefined for URLs and pure anchors. */
function resolveTarget(file: string, target: string): string | undefined {
  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//')) return undefined;
  const path = decodeURIComponent(target.split('#')[0].split('?')[0]);
  if (path === '') return undefined;
  if (path.startsWith('/')) return join(root, path.slice(1));
  return join(root, dirname(file), path);
}

describe('docs', () => {
  test('DOC_01_ScriptsDescribed', () => {
    const names = scriptNames();
    expect(names.length).toBeGreaterThan(0);
    const development = readDoc('docs/DEVELOPMENT.md');
    const missing = names.filter(
      (name) => !new RegExp(`npm (run )?${escapeRegExp(name)}(?![\\w:-])`).test(development),
    );
    expect(missing).toEqual([]);
  });

  describe('DOC_02_RelativeLinksResolve', () => {
    test.each(['README.md', 'docs/DEVELOPMENT.md'])('%s', (file) => {
      const text = readDoc(file);
      const broken = linkTargets(text)
        .map(({ target }) => ({ target, path: resolveTarget(file, target) }))
        .filter(({ path }) => path !== undefined && !existsSync(path))
        .map(({ target }) => target);
      expect(broken).toEqual([]);
    });
  });

  test('DOC_04_ScreenshotShown', () => {
    const images = linkTargets(readDoc('README.md'))
      .filter(({ image }) => image)
      .map(({ target }) => resolveTarget('README.md', target))
      .filter((path): path is string => path !== undefined);
    const pngs = images.filter((path) => {
      if (!existsSync(path) || !statSync(path).isFile()) return false;
      const head = readFileSync(path).subarray(0, PNG_SIGNATURE.length);
      return PNG_SIGNATURE.every((byte, i) => head[i] === byte);
    });
    expect(pngs.length).toBeGreaterThan(0);
  });

  test('DOC_04_NoNpmScript', () => {
    const readme = readDoc('README.md');
    expect(readme).not.toMatch(/npm run \S/);
    const named = scriptNames().filter((name) =>
      new RegExp(`npm ${escapeRegExp(name)}(?![\\w:-])`).test(readme),
    );
    expect(named).toEqual([]);
  });
});
