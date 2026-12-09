import { useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';

/** Native details semantics with interruptible height motion and a reduced-motion fallback. */
export default function AnimatedDisclosure({
  summary,
  children,
  className = '',
  ...props
}: Omit<HTMLAttributes<HTMLDetailsElement>, 'children'> & {
  summary: ReactNode;
  children: ReactNode;
}) {
  const root = useRef<HTMLDetailsElement>(null);
  const animation = useRef<Animation | null>(null);
  const requested = useRef(false);
  useEffect(() => () => animation.current?.cancel(), []);
  const toggle = () => {
    const details = root.current;
    if (!details) return;
    const next = !requested.current;
    requested.current = next;
    const start = details.getBoundingClientRect().height;
    animation.current?.cancel();
    animation.current = null;
    details.open = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      details.open = next;
      delete details.dataset.animating;
      return;
    }
    const style = getComputedStyle(details);
    const summaryHeight = details.querySelector('summary')!.getBoundingClientRect().height;
    const closed =
      summaryHeight +
      ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce(
        (sum, key) => sum + parseFloat(style[key as keyof CSSStyleDeclaration] as string),
        0,
      );
    const end = next ? details.getBoundingClientRect().height : closed;
    details.dataset.animating = '';
    const motion = details.animate([{ height: `${start}px` }, { height: `${end}px` }], {
      duration: 220,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    });
    animation.current = motion;
    motion.onfinish = () => {
      if (animation.current !== motion) return;
      details.open = next;
      delete details.dataset.animating;
      animation.current = null;
    };
  };
  return (
    <details
      {...props}
      ref={root}
      className={`animated-disclosure ${className}`}
      onToggle={() => {
        if (!animation.current && root.current) requested.current = root.current.open;
      }}
    >
      <summary
        onClick={(event) => {
          event.preventDefault();
          toggle();
        }}
      >
        {summary}
      </summary>
      <div className="animated-disclosure-content">{children}</div>
    </details>
  );
}
