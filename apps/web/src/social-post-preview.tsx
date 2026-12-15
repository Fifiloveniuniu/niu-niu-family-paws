import React from 'react';
import { useTranslation } from 'react-i18next';
import Button from './button';
import { businessName } from './business-brand';
import { uiText } from './i18n';
import './social-post-preview.css';

const text = (key: string) => uiText('ui.socialPreview.' + key);
const channels = {
  youtube: 'YouTube',
  x: 'X / Twitter',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  rednote: '',
};
type Channel = keyof typeof channels;
const channelName = (channel: Channel) =>
  channel === 'rednote' ? uiText('ui.analytics.rednote') : channels[channel];
const channelFrame: Record<Channel, string> = {
  youtube: '16 / 9',
  x: '16 / 9',
  instagram: '4 / 5',
  tiktok: '9 / 16',
  rednote: '3 / 4',
};
const destinations = {
  '/services/': 'services',
  '/pricing/': 'pricing',
  '/contact/': 'contact',
} as const;

export default function SocialPostPreview() {
  const { i18n } = useTranslation();
  const [channel, setChannel] = React.useState<Channel>('youtube');
  const [language, setLanguage] = React.useState<'en' | 'zh'>(
    i18n.language.startsWith('zh') ? 'zh' : 'en',
  );
  const [captions, setCaptions] = React.useState({ en: '', zh: '' });
  const [destination, setDestination] = React.useState<keyof typeof destinations>('/pricing/');
  const [file, setFile] = React.useState<File>();
  const [mediaUrl, setMediaUrl] = React.useState('');
  const [mediaError, setMediaError] = React.useState(false);
  const [frame, setFrame] = React.useState('');
  React.useEffect(() => {
    if (!file) {
      setMediaUrl('');
      return;
    }
    const url = URL.createObjectURL(file);
    setMediaUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const params = new URLSearchParams({ lang: language, utm_source: channel });
  const link = destination + '?' + params.toString();
  return (
    <section className="social-post-preview">
      <h2>{text('title')}</h2>
      <p className="business-metrics-note">{text('localDraft')}</p>
      <div className="social-post-layout">
        <div className="social-post-fields">
          <label>
            {text('language')}
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value === 'zh' ? 'zh' : 'en')}
            >
              <option value="en">English</option>
              <option value="zh">{text('chinese')}</option>
            </select>
          </label>
          <label>
            {text('caption')}
            <textarea
              lang={language}
              value={captions[language]}
              onChange={({ target }) => setCaptions({ ...captions, [language]: target.value })}
              rows={5}
              maxLength={2200}
            />
          </label>
          <label>
            {text('destination')}
            <select
              value={destination}
              onChange={(event) => setDestination(event.target.value as keyof typeof destinations)}
            >
              {Object.entries(destinations).map(([path, label]) => (
                <option key={path} value={path}>
                  {text(label)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {text('media')}
            <input
              type="file"
              accept="image/*,video/*"
              onChange={({ currentTarget }) => {
                const next = currentTarget.files?.[0];
                setMediaError(!!next && !/^(image|video)\//.test(next.type));
                setFile(next && /^(image|video)\//.test(next.type) ? next : undefined);
                currentTarget.value = '';
              }}
            />
          </label>
          {file && (
            <Button
              className="social-post-remove"
              variant="secondary"
              onClick={() => {
                setFile(undefined);
                setMediaError(false);
              }}
            >
              {text('removeMedia')}
            </Button>
          )}
          {mediaError && <p role="alert">{text('mediaError')}</p>}
        </div>
        <div className="social-post-fields">
          <label>
            {text('channel')}
            <select value={channel} onChange={(event) => setChannel(event.target.value as Channel)}>
              {(Object.keys(channels) as Channel[]).map((value) => (
                <option key={value} value={value}>
                  {channelName(value)}
                </option>
              ))}
            </select>
          </label>
          {file && !mediaError && (
            <label>
              {text('frame')}
              <select value={frame} onChange={({ currentTarget }) => setFrame(currentTarget.value)}>
                <option value="">{text('channelFrame')}</option>
                <option value="16 / 9">16:9</option>
                <option value="9 / 16">9:16</option>
                <option value="4 / 5">4:5</option>
                <option value="3 / 4">3:4</option>
                <option value="1 / 1">1:1</option>
              </select>
            </label>
          )}
          <article className="social-post-card" aria-label={text('title')}>
            <div className="social-post-account">
              <strong>{businessName(language)}</strong>
              <span>{channelName(channel)}</span>
            </div>
            {file && mediaUrl && !mediaError && (
              <div
                className="social-post-media"
                style={{ aspectRatio: frame || channelFrame[channel] }}
              >
                {file.type.startsWith('video/') ? (
                  <video
                    key={mediaUrl}
                    src={mediaUrl}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={file.name}
                    onError={() => setMediaError(true)}
                  />
                ) : (
                  <img
                    key={mediaUrl}
                    src={mediaUrl}
                    alt={file.name}
                    onError={() => setMediaError(true)}
                  />
                )}
              </div>
            )}
            <p className="social-post-caption" lang={language}>
              {captions[language] || text('emptyCaption')}
            </p>
            <a href={link} target="_blank" rel="noreferrer" data-fixed-language>
              {text(destinations[destination])}
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
