import { withLanguage, urlLanguage } from './language-url';
export function serviceUnavailable(publicAction = false) {
  if (location.pathname.startsWith('/app/')) {
    window.dispatchEvent(new Event('family-paws:service-unavailable'));
    return;
  }
  if (!publicAction) return;
  try {
    sessionStorage.setItem(
      'family-paws-recovery',
      location.pathname + location.search + location.hash,
    );
  } catch {
    /* recovery can still go home */
  }
  location.assign(withLanguage('/errors/500/', urlLanguage(location.href) ?? 'en'));
}
export function retryService() {
  let target: string | null = null;
  try {
    target = sessionStorage.getItem('family-paws-recovery');
    sessionStorage.removeItem('family-paws-recovery');
  } catch {
    /* reload */
  }
  if (
    target?.startsWith('/') &&
    !target.startsWith('//') &&
    !/[\\\r\n]/.test(target) &&
    !target.startsWith('/errors/')
  )
    location.assign(target);
  else location.reload();
}
export const authServiceFailure = (cause: unknown) =>
  ['auth/network-request-failed', 'auth/internal-error'].includes(
    (cause as { code?: string })?.code ?? '',
  );
