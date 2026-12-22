import { describe, expect, it } from 'vitest';
import { en } from './en';
import { es } from './es';
import { getDictionary } from './index';

type Tree = { [key: string]: Tree | string | string[] };

function parity(a: Tree, b: Tree, path = ''): string[] {
  const problems: string[] = [];
  for (const key of Object.keys(a)) {
    const here = path ? `${path}.${key}` : key;
    if (!(key in b)) {
      problems.push(`missing in es: ${here}`);
      continue;
    }
    const av = a[key];
    const bv = b[key];
    if (typeof av === 'string') {
      if (typeof bv !== 'string' || bv.trim() === '') problems.push(`bad string: ${here}`);
    } else if (Array.isArray(av)) {
      if (!Array.isArray(bv) || bv.length !== av.length) problems.push(`array length mismatch: ${here}`);
    } else if (typeof bv === 'object' && !Array.isArray(bv)) {
      problems.push(...parity(av, bv as Tree, here));
    } else {
      problems.push(`shape mismatch: ${here}`);
    }
  }
  for (const key of Object.keys(b)) {
    if (!(key in a)) problems.push(`extra in es: ${path ? `${path}.${key}` : key}`);
  }
  return problems;
}

describe('dictionaries', () => {
  it('es has every en key recursively (and nothing extra)', () => {
    expect(parity(en as unknown as Tree, es as unknown as Tree)).toEqual([]);
  });

  it('getDictionary falls back to en for unknown locales', () => {
    expect(getDictionary('es')).toBe(es);
    expect(getDictionary('en')).toBe(en);
    expect(getDictionary('xx')).toBe(en);
    expect(getDictionary(undefined)).toBe(en);
  });
});
