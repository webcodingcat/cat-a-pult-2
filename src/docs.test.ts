import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

const root = fileURLToPath(new URL('../', import.meta.url));
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

describe('docs', () => {
  test('DOC_01_ScriptsDescribed', () => {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
      scripts?: Record<string, string>;
    };
    const names = Object.keys(pkg.scripts ?? {});
    expect(names.length).toBeGreaterThan(0);
    const missing = names.filter(
      (name) => !new RegExp(`npm (run )?${escapeRegExp(name)}(?![\\w:-])`).test(readme),
    );
    expect(missing).toEqual([]);
  });

  test('DOC_02_RelativeLinksResolve', () => {
    const targets = [
      ...readme.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g),
      ...readme.matchAll(/^\s*\[[^\]]+\]:\s*<?(\S+?)>?(?:\s|$)/gm),
    ].map((m) => m[1]);
    const relative = targets
      .filter((t) => !/^[a-z][a-z0-9+.-]*:/i.test(t) && !t.startsWith('//'))
      .map((t) => decodeURIComponent(t.split('#')[0].split('?')[0]))
      .filter((t) => t !== '');
    const broken = relative.filter(
      (t) => !existsSync(t.startsWith('/') ? `${root}${t.slice(1)}` : `${root}${t}`),
    );
    expect(broken).toEqual([]);
  });
});
