import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Motion is client-only: the no-JS / SSR state must already contain the final content.
vi.mock('@/lib/motion/use-gsap', () => ({ useGsap: () => {} }));

import Marquee from './Marquee';
import RevealSection from './RevealSection';
import RollLink from './RollLink';
import Shape, { SHAPE_KINDS } from './Shape';
import SplitWords from './SplitWords';

afterEach(cleanup);

describe('motion primitives (static / no-JS state)', () => {
  it('SplitWords exposes the full text to assistive tech and renders every word', () => {
    render(<SplitWords text="Looking for a web solution" />);
    expect(screen.getByRole('heading', { name: 'Looking for a web solution' })).toBeInTheDocument();
    expect(document.querySelectorAll('[data-split-word]')).toHaveLength(5);
  });

  it('RevealSection renders children and the data-bg hook', () => {
    render(
      <RevealSection id="about" bg="red">
        <p>hello</p>
      </RevealSection>,
    );
    expect(screen.getByText('hello')).toBeInTheDocument();
    expect(document.getElementById('about')).toHaveAttribute('data-bg', 'red');
  });

  it('Marquee renders every item twice (loop clone) with a decorative shape between them', () => {
    render(<Marquee items={['React', 'Next.js', 'GSAP']} />);
    expect(screen.getAllByText('React')).toHaveLength(2);
    expect(document.querySelectorAll('svg[data-shape]')).toHaveLength(6);
  });

  it('Shape supports the four geometric kinds and is aria-hidden', () => {
    SHAPE_KINDS.forEach((kind) => {
      const { container, unmount } = render(<Shape kind={kind} />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveAttribute('data-shape', kind);
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      unmount();
    });
    expect(SHAPE_KINDS).toEqual(['circle', 'half-circle', 'plus', 'ring']);
  });

  it('RollLink renders an accessible link with a decorative clone', () => {
    render(<RollLink href="#about">About</RollLink>);
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '#about');
  });
});
