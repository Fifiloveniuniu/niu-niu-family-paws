import { useEffect, useRef } from 'react';

/** A single measured indicator follows top-level links without changing their layout. */
export default function useNavigationIndicator(page: string, language: string) {
  const nav = useRef<HTMLElement>(null);
  const move = (target?: Element | null) => {
    const root = nav.current;
    if (!root) return;
    const candidate = target?.closest('a');
    const dropdown = target?.closest('.nav-dropdown');
    const link =
      dropdown?.parentElement === root
        ? dropdown.querySelector(':scope > a')
        : candidate?.parentElement === root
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
    const header = root.closest('header');
    const update = () => {
      if (header) {
        const bottom = header.getBoundingClientRect().bottom;
        for (const dropdown of root.querySelectorAll<HTMLElement>(':scope > .nav-dropdown')) {
          const bounds = dropdown.getBoundingClientRect();
          dropdown.style.setProperty('--nav-dropdown-top', `${bottom - bounds.top}px`);
          dropdown.style.setProperty(
            '--nav-dropdown-bridge',
            `${Math.max(0, bottom - bounds.bottom) + 1}px`,
          );
        }
      }
      move();
    };
    const observer = new ResizeObserver(update);
    observer.observe(root);
    if (header) observer.observe(header);
    const frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [page, language]);
  return { nav, move };
}
