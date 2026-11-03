import { durationLabel, formatPeriod, monthsBetween } from './format';

export const ALL = 'all';

const MODE_LABELS = { remote: 'Remote', onsite: 'On-site' };

// Pre-buckets every role by filter key so switching filters is an O(1) Map lookup
// instead of re-scanning and re-deriving dates on every click.
export function buildExperienceIndex(experience) {
  const buckets = new Map([[ALL, []]]);
  const modeKeys = [];
  const countryKeys = [];

  const add = (key, keys, label, item) => {
    if (!buckets.has(key)) {
      buckets.set(key, []);
      keys.push({ key, label });
    }
    buckets.get(key).push(item);
  };

  for (const raw of experience) {
    const item = {
      ...raw,
      period: formatPeriod(raw.start, raw.end),
      duration: durationLabel(monthsBetween(raw.start, raw.end)),
    };
    buckets.get(ALL).push(item);
    add(`mode:${raw.mode}`, modeKeys, MODE_LABELS[raw.mode] ?? raw.mode, item);
    if (raw.mode !== 'remote') add(`country:${raw.country}`, countryKeys, raw.country, item);
  }

  const filters = [{ key: ALL, label: 'All' }, ...modeKeys, ...countryKeys].map((f) => ({
    ...f,
    count: buckets.get(f.key).length,
  }));

  return { buckets, filters };
}
