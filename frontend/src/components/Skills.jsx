import { memo, useMemo, useState } from 'react';
import Section from './Section';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { buildSkillIndex, searchSkills } from '../lib/skills';

function Highlight({ text, query }) {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="px-0 rounded-1">{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

const SkillCard = memo(function SkillCard({ group, query }) {
  return (
    <div className="card skill-card h-100 lift spotlight">
      <div className="card-body p-4">
        <div className="d-flex align-items-center gap-3 mb-3">
          <span className="icon-tile" aria-hidden="true">
            <i className={`bi ${group.icon}`} />
          </span>
          <h3 className="h5 fw-bold mb-0">
            <Highlight text={group.category} query={query} />
          </h3>
        </div>
        <ul className="list-unstyled d-flex flex-wrap gap-2 mb-0">
          {group.items.map((item, i) => (
            <li key={item} className="skill-chip" style={{ '--i': i }}>
              <Highlight text={item} query={query} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
});

function Skills({ skills }) {
  const index = useMemo(() => buildSkillIndex(skills), [skills]);
  const [query, setQuery] = useState('');
  const debounced = useDebouncedValue(query, 150);
  const result = useMemo(() => searchSkills(index, debounced), [index, debounced]);

  return (
    <Section
      id="skills"
      eyebrow="Core competencies"
      title="What I bring to your team"
      lead="Search 31 skills across admin, operations, data and remote work."
      icon="bi-stars"
      className="section-alt"
    >
      <div className="row justify-content-center mb-4">
        <div className="col-md-8 col-lg-6">
          <div className="input-group input-group-lg search-box">
            <span className="input-group-text border-end-0">
              <i className="bi bi-search" aria-hidden="true" />
            </span>
            <input
              type="search"
              className="form-control border-start-0"
              placeholder="Search skills, e.g. calendar, SQL, Asana"
              aria-label="Search skills"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <p className="small text-body-secondary text-center mt-2 mb-0" aria-live="polite">
            Showing {result.count} of {index.total} skills
          </p>
        </div>
      </div>

      {result.groups.length ? (
        <div key={debounced} className="row g-4 skills-grid">
          {result.groups.map((group) => (
            <div className="col-md-6" key={group.id}>
              <SkillCard group={group} query={debounced} />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-body-secondary py-4">
          <i className="bi bi-emoji-neutral me-2" aria-hidden="true" />
          No skills match &ldquo;{debounced.trim()}&rdquo;.
        </p>
      )}
    </Section>
  );
}

export default memo(Skills);
