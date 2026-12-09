import type { estimatePublicService } from './public-estimate.ts';
/** Allocate the already-calculated holiday amounts so displayed cents reconcile exactly. */
export function itemizeEstimateHolidays(line: ReturnType<typeof estimatePublicService>) {
  const dates = line.holidayDates;
  if (line.issue || !line.boarding || !dates.length) return [];
  const share = (cents: number, index: number) =>
    Math.floor(cents / dates.length) + (index < cents % dates.length ? 1 : 0);
  return dates.map((date, index) => {
    const baseCents = share(line.boarding!.holidayCents!, index);
    const surchargeCents = share(line.boarding!.surchargeCents!, index);
    return { date, baseCents, surchargeCents, totalCents: baseCents + surchargeCents };
  });
}

/** Consecutive ordinary dates form ranges; every configured holiday keeps its own row. */
export function itemizeEstimateStay(
  line: ReturnType<typeof estimatePublicService>,
  firstDay: string,
) {
  if (line.issue || !line.boarding) return [];
  const holiday = new Map(itemizeEstimateHolidays(line).map((item) => [item.date, item]));
  const blocks: {
    kind: 'normal' | 'holiday';
    firstDay: string;
    lastDay: string;
    days: number;
    baseCents: number;
    surchargeCents: number;
    totalCents: number;
  }[] = [];
  let normalIndex = 0;
  const count = line.boarding.normalDays;
  const amount = line.boarding.normalCents!;
  for (let index = 0; index < line.boarding.days; index++) {
    const date = new Date(Date.parse(firstDay + 'T00:00:00Z') + index * 86400000)
      .toISOString()
      .slice(0, 10);
    const special = holiday.get(date);
    if (special) {
      blocks.push({ kind: 'holiday', firstDay: date, lastDay: date, days: 1, ...special });
      continue;
    }
    const cents = Math.floor(amount / count) + (normalIndex++ < amount % count ? 1 : 0);
    const last = blocks.at(-1);
    if (last?.kind === 'normal') {
      last.lastDay = date;
      last.days++;
      last.baseCents += cents;
      last.totalCents += cents;
    } else
      blocks.push({
        kind: 'normal',
        firstDay: date,
        lastDay: date,
        days: 1,
        baseCents: cents,
        surchargeCents: 0,
        totalCents: cents,
      });
  }
  return blocks;
}
