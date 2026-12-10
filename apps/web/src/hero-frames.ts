export function heroFrameUrl(frame: number) {
  return `/images/marketing/hero/frame-${String(frame).padStart(3, '0')}.png`;
}
