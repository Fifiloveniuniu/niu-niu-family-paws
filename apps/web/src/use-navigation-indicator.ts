import { useEffect, useRef } from 'react';

/** A single measured indicator follows top-level links without changing their layout. */
export default function useNavigationIndicator(page: string, language: string) {
  const nav = useRef<HTMLElement>(null);
  const move = (target?: Element | null) => {
    const root = nav.current;
    if (!root) return;
    const candidate = target?.closest('a');
    const link =
      candidate?.parentElement === root
        ? candidate
        : candidate?.parentElement?.classList.contains('nav-dropdown')
          ? candidate
          : root.querySelector('a[aria-current="page"]');
    if (!link) return;
    const bounds = link.getBoundingClientRect();
    const parent = root.getBoundingClientRect();
    root.style.setProperty('--nav-indicator-x', `${bounds.left - parent.left}px`);
    root.style.setProperty('--nav-indicator-width', `${bounds.width}px`);
  };
  useEffect(() => {
    const root = nav.current;
    if (!root) return;
    const update = () => move();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    const frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [page, language]);
  return { nav, move };
}
