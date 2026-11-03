import { memo } from 'react';

function ToolList({ tools, hidden }) {
  return (
    <ul className="marquee__list" aria-hidden={hidden || undefined}>
      {tools.map((tool) => (
        <li key={tool.name} className="marquee__item">
          <i className={`bi ${tool.icon}`} aria-hidden="true" />
          {tool.name}
        </li>
      ))}
    </ul>
  );
}

// The list is rendered twice and the track slides by -50% for a seamless CSS-only loop.
function ToolsMarquee({ tools }) {
  return (
    <section className="tools-strip" aria-label="Tools I work with">
      <div className="container">
        <p className="tools-strip__label">Fluent in the tools your team already uses</p>
      </div>
      <div className="marquee">
        <div className="marquee__track">
          <ToolList tools={tools} />
          <ToolList tools={tools} hidden />
        </div>
      </div>
    </section>
  );
}

export default memo(ToolsMarquee);
