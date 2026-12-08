import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { canonicalUrl, currentRoute, updateQuery } from './routing';
import copy from '../../../packages/brand/marketing-copy.json';
import { resolveLanguage } from './i18n';
import './brand-documentation.css';
export type DocumentationGroup = { label: string; items: { id: string; label: string }[] };
export default function BrandDocumentation({
  groups,
  selected,
  section,
  children,
  outline = [],
}: {
  groups: DocumentationGroup[];
  selected: string;
  section: 'guide' | 'assets';
  children: ReactNode;
  outline?: { id: string; label: string }[];
}) {
  const { i18n } = useTranslation();
  const c = copy[resolveLanguage(i18n.language)];
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const navId = useId();
  const [filter, setFilter] = useState('');
  const article = useRef<HTMLElement>(null);
  const previous = useRef(selected);
  useEffect(() => {
    if (previous.current !== selected) {
      previous.current = selected;
      article.current?.focus({ preventScroll: true });
      article.current?.scrollIntoView({ block: 'start' });
    }
  }, [selected]);
  const link = (id: string) =>
    canonicalUrl(
      '/app/branding/?brand=' +
        section +
        '&' +
        (section === 'guide' ? 'guideTopic' : 'assetCategory') +
        '=' +
        id +
        '&lang=' +
        resolveLanguage(i18n.language),
    );
  return (
    <div className="brand-documentation" data-library={section}>
      <aside className="brand-doc-sidebar" data-open={navigatorOpen || undefined}>
        <button
          className="brand-doc-mobile-toggle"
          aria-expanded={navigatorOpen}
          aria-controls={navId}
          onClick={() => setNavigatorOpen(!navigatorOpen)}
        >
          {groups.flatMap((group) => group.items).find((item) => item.id === selected)?.label}
          <span aria-hidden="true">⌄</span>
        </button>
        <label className="brand-doc-filter">
          <span>{c.filter}</span>
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder={c.filter}
          />
        </label>
        <nav id={navId} aria-label={section === 'guide' ? c.title : c.library}>
          {groups.map((group) => (
            <section key={group.label}>
              <h2>{group.label}</h2>
              {group.items
                .filter((item) =>
                  item.label.toLocaleLowerCase().includes(filter.toLocaleLowerCase()),
                )
                .map((item) => (
                  <a
                    key={item.id}
                    href={link(item.id)}
                    aria-current={item.id === selected ? 'page' : undefined}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      event.preventDefault();
                      setNavigatorOpen(false);
                      updateQuery({
                        [section === 'guide' ? 'guideTopic' : 'assetCategory']: item.id,
                      });
                    }}
                  >
                    <span aria-hidden="true" className="brand-doc-topic-icon">
                      {item.id === selected ? '●' : '○'}
                    </span>
                    {item.label}
                  </a>
                ))}
            </section>
          ))}
        </nav>
      </aside>
      <article ref={article} tabIndex={-1} className="brand-doc-article" key={selected}>
        {children}
      </article>
      {outline.length > 0 && (
        <aside className="brand-doc-outline">
          <nav aria-label={c.onThisPage}>
            <h2>{c.onThisPage}</h2>
            {outline.map((item) => (
              <a key={item.id} href={locationLink(item.id)}>
                {item.label}
              </a>
            ))}
          </nav>
        </aside>
      )}
    </div>
  );
}
function locationLink(id: string) {
  const route = currentRoute();
  return canonicalUrl(route.path + route.search + '#' + id);
}
