import { memo, useMemo, useState } from 'react';
import Section from './Section';
import { ALL, buildExperienceIndex } from '../lib/experience';

const PREVIEW_COUNT = 2;

const TimelineItem = memo(function TimelineItem({ item, index }) {
  const [expanded, setExpanded] = useState(false);
  const hidden = item.highlights.length - PREVIEW_COUNT;
  const shown = expanded ? item.highlights : item.highlights.slice(0, PREVIEW_COUNT);
  const listId = `highlights-${item.id}`;

  return (
    <li className="timeline-item" style={{ '--i': index }}>
      <span className="timeline-dot" aria-hidden="true">
        <i className={`bi ${item.mode === 'remote' ? 'bi-laptop' : 'bi-building'}`} />
      </span>
      <article className="card timeline-card lift spotlight">
        <div className="card-body p-4">
          <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
            <div>
              <h3 className="h5 fw-bold mb-1">{item.role}</h3>
              <p className="mb-0 fw-semibold text-primary">{item.company}</p>
            </div>
            <span className={`mode-badge align-self-start ${item.mode === 'remote' ? 'mode-badge--remote' : ''}`}>
              {item.mode === 'remote' ? 'Remote' : 'On-site'}
            </span>
          </div>
          {item.impact.length > 0 && (
            <ul className="list-unstyled d-flex flex-wrap gap-2 mb-3 impact-list" aria-label="Key results">
              {item.impact.map((result) => (
                <li key={result} className="impact-badge">
                  <i className="bi bi-trophy-fill" aria-hidden="true" />
                  {result}
                </li>
              ))}
            </ul>
          )}
          <ul className="list-inline small text-body-secondary mb-3">
            <li className="list-inline-item me-3">
              <i className="bi bi-calendar3 me-1" aria-hidden="true" />
              {item.period}
            </li>
            <li className="list-inline-item me-3">
              <i className="bi bi-hourglass-split me-1" aria-hidden="true" />
              {item.duration}
            </li>
            <li className="list-inline-item">
              <i className="bi bi-geo-alt me-1" aria-hidden="true" />
              {item.location}
            </li>
          </ul>
          <ul id={listId} className="highlights mb-0">
            {shown.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          {hidden > 0 && (
            <button
              type="button"
              className="btn btn-link btn-sm px-0 mt-2 text-decoration-none"
              aria-expanded={expanded}
              aria-controls={listId}
              onClick={() => setExpanded((e) => !e)}
            >
              {expanded ? 'Show less' : `Show ${hidden} more`}
              <i className={`bi ${expanded ? 'bi-chevron-up' : 'bi-chevron-down'} ms-1`} aria-hidden="true" />
            </button>
          )}
        </div>
      </article>
    </li>
  );
});

function Experience({ experience }) {
  const { buckets, filters } = useMemo(() => buildExperienceIndex(experience), [experience]);
  const [filter, setFilter] = useState(ALL);
  const items = buckets.get(filter);

  return (
    <Section
      id="experience"
      eyebrow="Professional experience"
      title="Where I've made an impact"
      lead="Executive, client and VIP support across hospitality, aviation and remote work."
      icon="bi-briefcase"
    >
      <div className="d-flex flex-wrap justify-content-center gap-2 mb-5 filter-bar" role="group" aria-label="Filter experience">
        {filters.map((f) => {
          const active = f.key === filter;
          return (
            <button
              key={f.key}
              type="button"
              className={`filter-chip ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
              <span className="filter-chip__count">{f.count}</span>
            </button>
          );
        })}
      </div>
      {/* Keyed by filter so the new set remounts and replays the staggered slide-in. */}
      <ol key={filter} className="timeline list-unstyled mb-0">
        {items.map((item, i) => (
          <TimelineItem key={item.id} item={item} index={i} />
        ))}
      </ol>
    </Section>
  );
}

export default memo(Experience);
