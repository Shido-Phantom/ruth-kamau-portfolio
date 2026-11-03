import { memo, useMemo } from 'react';
import Section from './Section';
import { useTilt } from '../hooks/useTilt';
import { buildPlaces } from '../lib/places';

function PlaceCard({ place, index }) {
  const tiltRef = useTilt(10);
  return (
    <div className="col-md-6 col-lg-4" style={{ '--i': index }}>
      <article ref={tiltRef} className="place-card">
        <img
          className="place-card__media"
          src={place.image.src}
          alt={place.image.alt}
          width="640"
          height="680"
          loading="lazy"
          decoding="async"
        />
        <div className="place-card__shade" aria-hidden="true" />
        <div className="place-card__body">
          <span className="place-card__years">{place.years}</span>
          <h3 className="place-card__country font-display">{place.country}</h3>
          <p className="place-card__city">{place.city}</p>
          <ul className="list-unstyled mb-0 d-grid gap-1">
            {place.roles.map((r) => (
              <li key={r.id}>
                <strong className="text-gold">{r.role}</strong> · {r.company}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  );
}

function Places({ places, experience }) {
  const cards = useMemo(() => buildPlaces(places, experience), [places, experience]);
  if (!cards.length) return null;

  return (
    <Section
      id="places"
      eyebrow="Where I've worked"
      title="Three countries, one standard of service"
      lead="Hospitality, aviation and executive support for international guests, VIPs and corporate clients."
      icon="bi-globe-europe-africa"
      theme="dark"
      className="section-places"
    >
      <img className="places-globe" src="/images/3d/globe.webp" alt="" aria-hidden="true" width="160" height="160" loading="lazy" decoding="async" />
      <div className="row g-4 stagger">
        {cards.map((place, i) => (
          <PlaceCard key={place.id} place={place} index={i} />
        ))}
      </div>
    </Section>
  );
}

export default memo(Places);
