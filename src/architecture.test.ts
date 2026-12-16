import { describe, expect, it } from 'vitest';

/**
 * Keeps the architecture honest: reads the imports of every source file and
 * checks the dependency rule app -> features -> shared.
 */
const files = import.meta.glob<string>('./**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** The complete list of allowed dependencies between features. */
const allowedFeatureDependencies: Record<string, string[]> = {
  analytics: ['schedule'],
};

const imports = Object.entries(files).flatMap(([path, source]) =>
  [...source.matchAll(/(?:from|import)\s*\(?\s*'(@\/[^']+)'/g)].map(([, target]) => ({
    file: path.replace('./', 'src/'),
    target,
  })),
);

describe('module boundaries', () => {
  it('finds imports to check', () => {
    expect(imports.length).toBeGreaterThan(50);
  });

  it('shared never imports features or app', () => {
    const broken = imports.filter(
      ({ file, target }) => file.startsWith('src/shared/') && !target.startsWith('@/shared/'),
    );
    expect(broken).toEqual([]);
  });

  it('features are used only through their index.ts', () => {
    const broken = imports.filter(({ target }) => /^@\/features\/[^/]+\/./.test(target));
    expect(broken).toEqual([]);
  });

  it('features never import app and depend only on the allowed features', () => {
    const broken = imports.filter(({ file, target }) => {
      const owner = /^src\/features\/([^/]+)\//.exec(file)?.[1];
      if (!owner) return false;
      const used = /^@\/features\/([^/]+)/.exec(target)?.[1];
      return (
        target.startsWith('@/app/') ||
        (used !== undefined && !allowedFeatureDependencies[owner]?.includes(used))
      );
    });
    expect(broken).toEqual([]);
  });
});
