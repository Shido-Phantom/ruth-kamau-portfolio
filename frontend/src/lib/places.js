// Joins each place to the on-site roles held in that country in one pass over experience
// (O(E + P) via a Map), so years and roles are derived rather than duplicated in db.json.
export function buildPlaces(places, experience) {
  const byCountry = new Map();
  for (const job of experience) {
    if (job.mode === 'remote') continue;
    let agg = byCountry.get(job.country);
    if (!agg) {
      agg = { start: job.start, end: job.end, roles: [] };
      byCountry.set(job.country, agg);
    }
    if (job.start < agg.start) agg.start = job.start;
    if (job.end > agg.end) agg.end = job.end;
    agg.roles.push({ id: job.id, role: job.role, company: job.company });
  }

  const result = [];
  for (const place of places) {
    const agg = byCountry.get(place.country);
    if (!agg) continue;
    const from = agg.start.slice(0, 4);
    const to = agg.end.slice(0, 4);
    result.push({ ...place, years: from === to ? from : `${from} – ${to}`, roles: agg.roles });
  }
  return result;
}
