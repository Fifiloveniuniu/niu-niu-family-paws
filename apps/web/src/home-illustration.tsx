import { useTranslation } from 'react-i18next';
/** Website composition using the same approved illustration as the brand collection. */
export default function HomeIllustration() {
  const { t } = useTranslation();
  return (
    <svg viewBox="0 0 600 540" role="img" aria-label={t('illustration')}>
      <ellipse cx="300" cy="450" rx="224" ry="23" fill="#ead8bc" opacity=".55" />
      <image
        href="/images/marketing/illustrations/shihTzuGreeting.webp"
        x="30"
        y="68"
        width="540"
        height="392"
        preserveAspectRatio="xMidYMid meet"
      />
      <g fill="none" stroke="#b6814f" strokeWidth="2.5" strokeLinecap="round">
        <path d="m65 165 5-15m-15 5 15 5M508 244l12-5m-8-8 4 15" />
        <path d="M84 373q-14-18-25-4t25 32q38-18 25-32t-25 4Z" />
      </g>
    </svg>
  );
}
