"use client";

import { useState, type ReactNode } from "react";

/**
 * XP gallery: three columns that run forever (the middle one in reverse) inside
 * a shell that grows from a rounded card to full screen while scrolling
 * (scroll part lives in use-xp-motion). Pause button for accessibility.
 */
export default function XpGallery({ id, label, columns, caption }: {
  id?: string;
  label: string;
  columns: ReactNode[][];
  caption: ReactNode;
}) {
  const [paused, setPaused] = useState(false);
  return (
    <section className={`xp-gallery${paused ? " is-paused" : ""}`} id={id} aria-label={label}>
      <div className="xp-gallery-shell">
        <div className="xp-gallery-columns">
          {columns.map((column, index) => (
            <div className="xp-gallery-column" key={index}>
              <div className={`xp-gallery-track${index === 1 ? " is-reverse" : ""}`}>
                {[0, 1].map(copy => (
                  <div className="xp-gallery-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
                    {column.map((tile, i) => <div className="xp-tile" key={i}>{tile}</div>)}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="xp-gallery-caption">
          {caption}
          <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused} aria-label={paused ? "Retomar o movimento da galeria" : "Pausar o movimento da galeria"}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
              {paused ? <path d="M4 2.5v11l9-5.5z" /> : <><rect x="3" y="2.5" width="3.4" height="11" rx="1" /><rect x="9.6" y="2.5" width="3.4" height="11" rx="1" /></>}
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
