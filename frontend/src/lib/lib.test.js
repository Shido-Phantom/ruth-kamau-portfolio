import { describe, expect, it } from 'vitest';
import { durationLabel, formatMonth, formatPeriod, initials, monthsBetween } from './format';
import { buildSkillIndex, searchSkills } from './skills';
import { ALL, buildExperienceIndex } from './experience';
import { firstErrors, validateMessage } from './validation';
import { formatTime, msUntilNextMinute } from './time';
import { buildPlaces } from './places';
import { portfolio } from '../test/fixtures';

describe('format', () => {
  it('formats months and years', () => {
    expect(formatMonth('2023-03')).toBe('Mar 2023');
    expect(formatMonth('2012')).toBe('2012');
    expect(formatMonth('')).toBe('');
  });

  it('formats periods, including open-ended ones', () => {
    expect(formatPeriod('2023-03', '2025-02')).toBe('Mar 2023 – Feb 2025');
    expect(formatPeriod('', '2011-11')).toBe('Nov 2011');
    expect(formatPeriod('2012', '2016')).toBe('2012 – 2016');
  });

  it('counts months inclusively', () => {
    expect(monthsBetween('2023-03', '2025-02')).toBe(24);
    expect(monthsBetween('2018-02', '2018-09')).toBe(8);
    expect(monthsBetween('2012', '2016')).toBe(60);
  });

  it('labels durations', () => {
    expect(durationLabel(24)).toBe('2 yrs');
    expect(durationLabel(21)).toBe('1 yr 9 mos');
    expect(durationLabel(13)).toBe('1 yr 1 mo');
    expect(durationLabel(8)).toBe('8 mos');
  });

  it('builds initials', () => {
    expect(initials('Ruth Kamau')).toBe('RK');
    expect(initials('  ruth   wanjiru kamau ')).toBe('RW');
    expect(initials()).toBe('');
  });
});

describe('time', () => {
  it("formats the time in Ruth's time zone regardless of the visitor's", () => {
    const instant = new Date('2026-11-03T10:05:30Z');
    expect(formatTime(instant, 'Africa/Nairobi')).toBe('1:05 PM');
    expect(formatTime(instant, 'America/New_York')).toBe('5:05 AM');
  });

  it('schedules the next tick on the minute boundary', () => {
    expect(msUntilNextMinute(new Date('2026-11-03T10:05:30Z'))).toBe(30_000);
    expect(msUntilNextMinute(new Date('2026-11-03T10:05:00Z'))).toBe(60_000);
  });
});

describe('skill index', () => {
  const index = buildSkillIndex(portfolio.skills);

  it('indexes every skill from db.json', () => {
    expect(index.total).toBe(36);
  });

  it('returns the precomputed result for an empty query', () => {
    expect(searchSkills(index, '')).toBe(index.all);
    expect(searchSkills(index, '   ')).toBe(index.all);
  });

  it('matches items case-insensitively', () => {
    const result = searchSkills(index, 'sql');
    expect(result.count).toBe(1);
    expect(result.groups).toHaveLength(1);
    expect(result.groups[0].items).toEqual(['Database management (SQL)']);
  });

  it('matching a category returns its whole group', () => {
    const result = searchSkills(index, 'remote readiness');
    expect(result.groups.map((g) => g.id)).toEqual(['remote-readiness']);
    expect(result.count).toBe(4);
  });

  it('keeps group order and spans groups', () => {
    const result = searchSkills(index, 'manage');
    expect(result.groups.map((g) => g.id)).toEqual(['executive-admin', 'data-tech']);
    expect(result.count).toBe(3);
  });

  it('returns nothing when there is no match', () => {
    expect(searchSkills(index, 'zzz')).toEqual({ groups: [], count: 0 });
  });

  it('does not mutate the source data', () => {
    searchSkills(index, 'sql');
    expect(portfolio.skills[2].items).toHaveLength(17);
  });
});

describe('experience index', () => {
  const { buckets, filters } = buildExperienceIndex(portfolio.experience);

  it('builds filters with counts: all, modes, then countries', () => {
    expect(filters.map((f) => [f.label, f.count])).toEqual([
      ['All', 6],
      ['Remote', 3],
      ['On-site', 3],
      ['Jordan', 1],
      ['Kenya', 1],
      ['Kuwait', 1],
    ]);
  });

  it('buckets roles by filter key', () => {
    expect(buckets.get('mode:remote').map((e) => e.id)).toEqual(['freelance-ea-2026', 'freelance-executive', 'ecommerce-support']);
    expect(buckets.get('country:Kuwait').map((e) => e.id)).toEqual(['courtyard-marriott']);
  });

  it('derives period and duration once per role, shared across buckets', () => {
    const first = buckets.get(ALL).find((e) => e.id === 'movenpick');
    expect(first.period).toBe('Mar 2023 – Feb 2025');
    expect(first.duration).toBe('2 yrs');
    expect(buckets.get('country:Jordan')[0]).toBe(first);
  });
});

describe('places', () => {
  const places = buildPlaces(portfolio.places, portfolio.experience);

  it('derives years and on-site roles per country from experience', () => {
    expect(places.map((p) => [p.country, p.years, p.roles.map((r) => r.id)])).toEqual([
      ['Kenya', '2019 – 2021', ['honey-dough']],
      ['Jordan', '2023 – 2025', ['movenpick']],
      ['Kuwait', '2015 – 2018', ['courtyard-marriott']],
    ]);
  });

  it('ignores remote work and drops places with no matching roles', () => {
    const result = buildPlaces(
      [...portfolio.places, { id: 'x', country: 'Nowhere', city: '', image: { src: '/images/x.webp', alt: 'x' } }],
      portfolio.experience,
    );
    expect(result.map((p) => p.country)).toEqual(['Kenya', 'Jordan', 'Kuwait']);
    expect(result.flatMap((p) => p.roles).some((r) => r.id === 'freelance-executive')).toBe(false);
  });

  it('shows a single year when a stint starts and ends in the same year', () => {
    const [p] = buildPlaces(
      [{ id: 'k', country: 'Kuwait', city: '', image: { src: '/images/x.webp', alt: 'x' } }],
      [{ ...portfolio.experience.find((e) => e.id === 'courtyard-marriott'), start: '2018-02', end: '2018-09' }],
    );
    expect(p.years).toBe('2018');
  });
});

describe('message validation', () => {
  const valid = { name: 'Jane', email: 'jane@example.com', subject: '', message: 'Hello there, Ruth!' };

  it('accepts a valid message', () => {
    expect(validateMessage(valid)).toEqual({});
  });

  it('flags missing required fields', () => {
    expect(Object.keys(validateMessage({ name: '', email: '', subject: '', message: '' }))).toEqual([
      'name',
      'email',
      'message',
    ]);
  });

  it('trims before checking lengths', () => {
    expect(validateMessage({ ...valid, name: '  J  ' }).name).toMatch(/at least 2/);
    expect(validateMessage({ ...valid, message: '   short   ' }).message).toMatch(/at least 10/);
  });

  it('rejects bad emails and long subjects', () => {
    expect(validateMessage({ ...valid, email: 'jane@' }).email).toBeDefined();
    expect(validateMessage({ ...valid, subject: 'x'.repeat(151) }).subject).toBeDefined();
  });

  it('flattens server error lists', () => {
    expect(firstErrors({ email: ['Not a valid email address.', 'other'] })).toEqual({
      email: 'Not a valid email address.',
    });
  });
});

describe('present end dates', () => {
  it('shows Present and counts months up to this month', async () => {
    const { formatPeriod, monthsBetween } = await import('./format');
    expect(formatPeriod('2026-01', 'present')).toBe('Jan 2026 – Present');
    const now = new Date();
    const expected = (now.getFullYear() - 2026) * 12 + now.getMonth() + 1;
    expect(monthsBetween('2026-01', 'present')).toBe(expected);
  });
});
