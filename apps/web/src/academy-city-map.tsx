import { useEffect, useRef, useState } from 'react';

export default function AcademyCityMap({
  label,
  resetLabel,
  unavailableLabel,
}: {
  label: string;
  resetLabel: string;
  unavailableLabel: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resetRef = useRef<() => void>(() => {});
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    let active = true;
    let dispose: (() => void) | undefined;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const start = () => {
      observer?.disconnect();
      void import('./academy-town-world')
        .then(({ createTown }) => {
          if (!active) return;
          const town = createTown(canvas);
          resetRef.current = town.reset;
          dispose = town.dispose;
        })
        .catch(() => {
          if (active) setUnavailable(true);
        });
    };
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) start();
            },
            { rootMargin: '300px' },
          );
    if (observer) observer.observe(canvas);
    else start();
    return () => {
      active = false;
      observer?.disconnect();
      resetRef.current = () => {};
      dispose?.();
    };
  }, []);
  return (
    <div className="academy-city-world">
      <canvas
        ref={canvasRef}
        className="academy-city-map"
        tabIndex={0}
        role="region"
        aria-label={label}
        hidden={unavailable}
      />
      {unavailable ? (
        <p role="status">{unavailableLabel}</p>
      ) : (
        <button className="academy-city-reset" type="button" onClick={() => resetRef.current()}>
          {resetLabel}
        </button>
      )}
    </div>
  );
}
