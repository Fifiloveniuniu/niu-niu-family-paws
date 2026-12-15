import React from 'react';
import { useTranslation } from 'react-i18next';
import { apiJson } from './api-client';
import { uiText, localeFor } from './i18n';
import { type AnalyticsReport, type AnalyticsRow } from '../../../packages/discovery/analytics';
import CustomDateInput from './custom-date-input';
import Button from './button';
import SegmentedTabs from './segmented-tabs';
import MetricChart from './metric-chart';
const text = (key: string) => uiText('ui.analytics.' + key);
const namedSources = {
  google: 'Google',
  bing: 'Bing',
  chatgpt: 'ChatGPT',
  claude: 'Claude',
  pinterest: 'Pinterest',
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  x: 'X / Twitter',
  tiktok: 'TikTok',
};
const sourceName = (source: string) =>
  namedSources[source as keyof typeof namedSources] ?? text(source);
export default function SiteAnalyticsPanel() {
  const { i18n } = useTranslation();
  const today = new Date().toISOString().slice(0, 10),
    initialFrom = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
  const [from, setFrom] = React.useState(initialFrom),
    [through, setThrough] = React.useState(today),
    [data, setData] = React.useState<AnalyticsReport | null>(null),
    [error, setError] = React.useState(false),
    [revision, setRevision] = React.useState(0);
  const [surface, setSurface] = React.useState<'all' | AnalyticsRow['surface']>('all');
  const valid =
    !!from &&
    !!through &&
    from <= through &&
    through <= today &&
    Date.parse(through) - Date.parse(from) <= 89 * 86400000 &&
    from >= new Date(Date.now() - 90 * 86400000).toISOString().slice(0, 10);
  React.useEffect(() => {
    setData(null);
    setError(false);
    if (!valid) return;
    const abort = new AbortController();
    void apiJson<AnalyticsReport>('/site-analytics?' + new URLSearchParams({ from, through }), {
      signal: abort.signal,
    })
      .then((report) => {
        if (!abort.signal.aborted) setData(report);
      })
      .catch(() => {
        if (!abort.signal.aborted) setError(true);
      });
    return () => abort.abort();
  }, [from, through, revision, valid]);
  const number = new Intl.NumberFormat(localeFor(i18n.language));
  const rows = (data?.rows ?? []).filter((row) => surface === 'all' || row.surface === surface);
  const sum = (predicate: (row: AnalyticsRow) => boolean) =>
    rows.filter(predicate).reduce((total, row) => total + row.count, 0);
  const days: string[] = [];
  if (valid)
    for (let at = Date.parse(from); at <= Date.parse(through); at += 86400000)
      days.push(new Date(at).toISOString().slice(0, 10));
  const table = (field: 'page' | 'source') => {
    const counts = new Map<string, number>();
    for (const row of rows)
      if (row.event === 'page_view')
        counts.set(row[field], (counts.get(row[field]) ?? 0) + row.count);
    return (
      <div className="analytics-table">
        <table>
          <caption>{text(field === 'page' ? 'pages' : 'sources')}</caption>
          <thead>
            <tr>
              <th>{text(field)}</th>
              <th>{text('views')}</th>
            </tr>
          </thead>
          <tbody>
            {[...counts]
              .sort((a, b) => b[1] - a[1])
              .map(([name, count]) => (
                <tr key={name}>
                  <td>
                    {name.startsWith('app-')
                      ? name === 'app-profile'
                        ? '/app/account/profile/'
                        : name === 'app-other'
                          ? '/app/…'
                          : '/app/' + name.slice(4) + '/'
                      : field === 'page'
                        ? name === 'error404'
                          ? '/errors/404/'
                          : name === 'error500'
                            ? '/errors/500/'
                            : '/' + name + '/'
                        : sourceName(name)}
                  </td>
                  <td>{number.format(count)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    );
  };
  const acquisitionMetrics = [
    { label: 'views', matches: (row: AnalyticsRow) => row.event === 'page_view' },
    {
      label: 'pricingViews',
      matches: (row: AnalyticsRow) => row.event === 'page_view' && row.page === 'pricing',
    },
    { label: 'estimates', matches: (row: AnalyticsRow) => row.event === 'estimate_open' },
    { label: 'contacts', matches: (row: AnalyticsRow) => row.event === 'contact_click' },
  ];
  const acquisitionSources = [...new Set(rows.map((row) => row.source))].sort(
    (a, b) =>
      sum((row) => row.source === b && row.event === 'page_view') -
      sum((row) => row.source === a && row.event === 'page_view'),
  );
  return (
    <section className="site-analytics-panel">
      <h2>{text('title')}</h2>
      <p className="business-metrics-note">{text('privacy')}</p>
      <SegmentedTabs
        label={text('surface')}
        mode="buttons"
        value={surface}
        onChange={setSurface}
        items={[
          { value: 'all', label: text('combined') },
          { value: 'marketing', label: text('marketingSite') },
          { value: 'app', label: text('app') },
        ]}
      />
      <div className="business-period-fields">
        <label>
          {text('from')}
          <CustomDateInput value={from} timeZone="UTC" onChange={setFrom} />
        </label>
        <label>
          {text('through')}
          <CustomDateInput value={through} timeZone="UTC" onChange={setThrough} />
        </label>
        <Button variant="secondary" onClick={() => setRevision((v) => v + 1)}>
          {text('refresh')}
        </Button>
      </div>
      {!valid && <p role="alert">{text('range')}</p>}
      {error && <p role="alert">{text('error')}</p>}
      {valid && !data && !error && <p role="status">{text('loading')}</p>}
      {data && (
        <>
          {!data.enabled && <p role="status">{text('disabled')}</p>}
          <dl className="business-metric-grid">
            {[
              [
                'marketingViews',
                sum((row) => row.surface === 'marketing' && row.event === 'page_view'),
              ],
              ['appViews', sum((row) => row.surface === 'app' && row.event === 'page_view')],
              ['contacts', sum((row) => row.event === 'contact_click')],
              ['estimates', sum((row) => row.event === 'estimate_open')],
              ['signIns', sum((row) => row.event === 'sign_in_start')],
              ['downloads', sum((row) => row.event === 'card_download')],
            ]
              .filter(
                ([key]) =>
                  surface === 'all' ||
                  (surface === 'marketing' ? key !== 'appViews' : key !== 'marketingViews'),
              )
              .map(([key, value]) => (
                <div className="business-metric" key={key}>
                  <dt>{text(String(key))}</dt>
                  <dd>{number.format(Number(value))}</dd>
                </div>
              ))}
          </dl>
          {!rows.length && <p>{text('empty')}</p>}
          <div className="business-chart-grid">
            <MetricChart
              id="site-views"
              title={text('daily')}
              hint={text('utc')}
              unit={text('views')}
              points={days.map((day) => ({
                label: day,
                shortLabel: day.slice(5),
                value: sum((row) => row.day === day && row.event === 'page_view'),
              }))}
            />
            {table('page')}
            {surface === 'marketing' ? (
              <div className="analytics-table">
                <table>
                  <caption>{text('acquisition')}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{text('source')}</th>
                      {acquisitionMetrics.map(({ label }) => (
                        <th key={label} scope="col">
                          {text(label)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {acquisitionSources.map((source) => (
                      <tr key={source}>
                        <th scope="row">{sourceName(source)}</th>
                        {acquisitionMetrics.map(({ label, matches }) => (
                          <td key={label}>
                            {number.format(sum((row) => row.source === source && matches(row)))}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              table('source')
            )}
          </div>
          <p className="business-metrics-note">{text('limits')}</p>
        </>
      )}
    </section>
  );
}
