import React from 'react';
import { useDropdownState } from './dropdown-state';
import useAnchoredPopover from './use-anchored-popover';
import Icon from './icons';
import IconButton from './icon-button';
import Button from './button';
import { uiText } from './i18n';
import type { CardDownloadFormat } from './card-downloads';
const text = (key: string) => uiText('ui.branding.' + key);
export default function CardDownloadMenu({
  disabled,
  onDownload,
  collection = false,
}: {
  disabled: boolean;
  collection?: boolean;
  onDownload: (format: CardDownloadFormat) => Promise<void>;
}) {
  const Trigger = collection ? Button : IconButton;
  const [open, setOpen] = useDropdownState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const popup = React.useRef<HTMLDivElement>(null);
  const id = React.useId();
  const close = React.useCallback(() => setOpen(false), [setOpen]);
  const focusTrigger = () =>
    root.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
  useAnchoredPopover({ open, close, root, anchor: root, popup, width: 250, maxHeight: 240 });
  React.useEffect(() => {
    if (open)
      popup.current
        ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
        ?.focus({ preventScroll: true });
  }, [open]);
  return (
    <div
      className="branding-download-menu"
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) close();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation();
          close();
          focusTrigger();
        }
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
          event.preventDefault();
          if (!open) return setOpen(true);
          const items = [
            ...popup.current!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'),
          ];
          const index = items.indexOf(document.activeElement as HTMLButtonElement);
          const next =
            event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? items.length - 1
                : (index + (event.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length;
          items[next]?.focus({ preventScroll: true });
        }
      }}
    >
      <Trigger
        aria-label={text(collection ? 'exportAll' : 'downloadBoth')}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          focusTrigger();
          setOpen(!open);
        }}
      >
        <Icon name="download" />
        {collection && text('exportAll')}
      </Trigger>
      {open && (
        <div
          id={id}
          ref={popup}
          popover="manual"
          role="menu"
          aria-label={text('downloadFormat')}
          className="branding-download-options"
        >
          {(collection ? (['pdf', 'png'] as const) : (['pdf', 'png', 'svg'] as const)).map(
            (format) => (
              <button
                key={format}
                type="button"
                role="menuitem"
                onClick={() => {
                  close();
                  focusTrigger();
                  void onDownload(format);
                }}
              >
                {text((collection ? 'collectionFormat' : 'format') + format)}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
