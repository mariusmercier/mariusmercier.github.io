'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import PropTypes from 'prop-types';

import { event as gaEvent } from '../../../lib/gtag';
import { COLORS } from './tokens';
import Venue from './Venue';

const CARD_WIDTH = 300;
const CARD_HEIGHT = 400; // 3:4 — a Letter page loses ~1.5% on each side, A4 the bottom ~6%
// Cards shrink below CARD_WIDTH on narrow columns, always leaving a peek of the next card.
const CARD_BASIS = `min(${CARD_WIDTH}px, 72%)`;
const GAP = 24;
const ARROW_SIZE = 44;
const EDGE_TOLERANCE = 2;

// Only self-hosted PDFs (public/files/<name>.pdf) get a thumbnail, produced by
// scripts/make-paper-thumbnails.sh as public/images/papers/<name>.png (1080px wide).
const SELF_HOSTED_PDF = /^(?:https?:\/\/mariusmercier\.github\.io)?\/files\/([^/]+)\.pdf$/;

export const thumbnailFor = (pdfUrl) => {
  const match = SELF_HOSTED_PDF.exec(pdfUrl || '');
  return match ? `/images/papers/${match[1]}.png` : null;
};

const arrowStyle = {
  width: ARROW_SIZE,
  height: ARROW_SIZE,
  padding: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: `1px solid ${COLORS.accent}`,
  borderRadius: '50%',
  // background / color / cursor / opacity change on :hover and :disabled, so they live in
  // .paper-carousel-arrow in src/static/css/main.scss (inline styles would override them).
};

const Chevron = ({ d }) => (
  <svg
    aria-hidden="true"
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);

Chevron.propTypes = { d: PropTypes.string.isRequired };

// The first pages of the selected papers, as a horizontal strip. `heading` is the title of
// the section the strip belongs to: the two buttons sit on the same row, to its right.
const PaperCarousel = ({ papers, heading }) => {
  const scrollerRef = useRef(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });

  // Entries with a numeric `selected` (1 = first) and a self-hosted PDF, in that order.
  const cards = useMemo(() => papers
    .filter((p) => Number.isFinite(p.selected))
    .sort((a, b) => a.selected - b.selected)
    .flatMap((paper) => {
      const pdf = paper.links && paper.links.pdf;
      const thumbnail = thumbnailFor(pdf);
      return thumbnail ? [{ paper, pdf, thumbnail }] : [];
    }), [papers]);

  const updateEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxLeft = el.scrollWidth - el.clientWidth;
    const atStart = el.scrollLeft <= EDGE_TOLERANCE;
    const atEnd = el.scrollLeft >= maxLeft - EDGE_TOLERANCE;
    setEdges((prev) => (
      prev.atStart === atStart && prev.atEnd === atEnd ? prev : { atStart, atEnd }
    ));
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return undefined;
    updateEdges();
    el.addEventListener('scroll', updateEdges, { passive: true });
    window.addEventListener('resize', updateEdges);
    return () => {
      el.removeEventListener('scroll', updateEdges);
      window.removeEventListener('resize', updateEdges);
    };
  }, [updateEdges, cards.length]);

  const scrollByCards = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    const first = el.firstElementChild;
    const step = first ? first.getBoundingClientRect().width + GAP : el.clientWidth;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: direction * step, behavior: still ? 'auto' : 'smooth' });
  };

  if (cards.length === 0) return heading;

  return (
    <>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        {heading}
        <div className="paper-carousel-arrows">
          <button
            type="button"
            className="paper-carousel-arrow"
            aria-label="Previous papers"
            disabled={edges.atStart}
            onClick={() => scrollByCards(-1)}
            style={arrowStyle}
          >
            <Chevron d="M11 3.5 5.5 9l5.5 5.5" />
          </button>
          <button
            type="button"
            className="paper-carousel-arrow"
            aria-label="Next papers"
            disabled={edges.atEnd}
            onClick={() => scrollByCards(1)}
            style={arrowStyle}
          >
            <Chevron d="M7 3.5 12.5 9 7 14.5" />
          </button>
        </div>
      </div>
      <div
        ref={scrollerRef}
        className="paper-carousel"
        role="region"
        aria-label="First pages of selected papers"
        style={{
          display: 'flex',
          gap: GAP,
          overflowX: 'auto',
          overscrollBehaviorX: 'contain',
          scrollSnapType: 'x proximity',
          paddingBottom: 4,
        }}
      >
        {cards.map(({ paper, pdf, thumbnail }) => (
          <a
            key={thumbnail}
            className="paper-card"
            href={pdf}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => gaEvent({
              action: 'publication_link_click',
              category: 'publication',
              label: `${paper.title} — thumbnail`,
            })}
            style={{
              flex: `0 0 ${CARD_BASIS}`,
              scrollSnapAlign: 'start',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              color: COLORS.ink,
              textDecoration: 'none',
            }}
          >
            {/* The caption names the link; the page image adds nothing to read out. */}
            <img
              src={thumbnail}
              alt=""
              width={CARD_WIDTH}
              height={CARD_HEIGHT}
              loading="lazy"
              decoding="async"
              draggable={false}
              style={{
                display: 'block',
                width: '100%',
                height: 'auto',
                aspectRatio: `${CARD_WIDTH} / ${CARD_HEIGHT}`,
                objectFit: 'cover',
                objectPosition: 'top',
                background: '#fff',
                border: `1px solid ${COLORS.rule}`,
              }}
            />
            <span style={{ fontSize: 15, lineHeight: 1.38 }}>
              {paper.title}. <Venue paper={paper} short />, {paper.year}
            </span>
          </a>
        ))}
      </div>
    </>
  );
};

PaperCarousel.propTypes = {
  papers: PropTypes.arrayOf(PropTypes.shape({
    title: PropTypes.string.isRequired,
    year: PropTypes.string.isRequired,
    venue: PropTypes.string.isRequired,
    venueShort: PropTypes.string,
    workingPaper: PropTypes.bool,
    selected: PropTypes.number,
    links: PropTypes.objectOf(PropTypes.string),
  })).isRequired,
  heading: PropTypes.node,
};

PaperCarousel.defaultProps = { heading: null };

export default PaperCarousel;
