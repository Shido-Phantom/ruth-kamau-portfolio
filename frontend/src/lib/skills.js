// Built once per dataset (O(N) over all skill items); every search is then a single O(N) pass
// with no re-lowercasing, and the empty query returns a precomputed result in O(1).
export function buildSkillIndex(groups) {
  const entries = [];
  const meta = groups.map((group, groupIndex) => {
    for (const item of group.items) {
      entries.push({ groupIndex, item, lower: item.toLowerCase() });
    }
    return { lowerCategory: group.category.toLowerCase() };
  });
  return {
    groups,
    meta,
    entries,
    total: entries.length,
    all: { groups, count: entries.length },
  };
}

export function searchSkills(index, query) {
  const q = query.trim().toLowerCase();
  if (!q) return index.all;

  const categoryHit = index.meta.map((m) => m.lowerCategory.includes(q));
  const buckets = index.groups.map(() => []);
  let count = 0;

  for (const entry of index.entries) {
    if (categoryHit[entry.groupIndex] || entry.lower.includes(q)) {
      buckets[entry.groupIndex].push(entry.item);
      count += 1;
    }
  }

  const groups = [];
  for (let i = 0; i < buckets.length; i += 1) {
    if (buckets[i].length) groups.push({ ...index.groups[i], items: buckets[i] });
  }
  return { groups, count };
}
