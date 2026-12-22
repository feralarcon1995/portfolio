import { describe, expect, it } from 'vitest';
import { contentWidth, fitFontSize } from './useFitText';

describe('fitFontSize', () => {
  it('scales the base size so the measured text fills the available width', () => {
    // 100px text is 400px wide, 800px available -> 200px (x0.99 safety)
    expect(fitFontSize(100, 400, 800, 1)).toBe(200);
    expect(fitFontSize(100, 400, 800)).toBeCloseTo(198);
  });

  it('refuses to size from unusable measurements', () => {
    expect(fitFontSize(100, 0, 800)).toBeNull();
    expect(fitFontSize(100, 400, 0)).toBeNull();
    expect(fitFontSize(100, NaN, 800)).toBeNull();
  });
});

describe('contentWidth', () => {
  it('subtracts horizontal padding from clientWidth', () => {
    const el = document.createElement('div');
    el.style.paddingLeft = '20px';
    el.style.paddingRight = '30px';
    Object.defineProperty(el, 'clientWidth', { value: 500 });
    document.body.appendChild(el);
    expect(contentWidth(el)).toBe(450);
    el.remove();
  });
});
