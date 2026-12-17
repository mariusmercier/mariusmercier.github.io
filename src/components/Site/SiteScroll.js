'use client';

import React, { useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import ReactMarkdown from 'react-markdown';

import publications from '../../data/publications';
import contacts from '../../data/contact';
import { event as gaEvent } from '../../../lib/gtag';
import parseAbout from '../../../lib/parseAbout';
import PaperCarousel from './PaperCarousel';
import Venue from './Venue';
import { COLORS, FONTS } from './tokens';

const CV_PDF = '/cv/cv.pdf';
const NEW_TAB = { target: '_blank', rel: 'noopener noreferrer' };

// One list, working papers first. Module scope so the carousel's memoised cards stay
// stable across re-renders; the carousel picks and orders entries by their `selected` field.
const PAPERS = [
  ...publications.workingPapers.map((p) => ({ ...p, key: `wp-${p.n}`, workingPaper: true })),
  ...publications.peerReviewed.map((p) => ({ ...p, key: `pub-${p.n}` })),
];

const LINK_LABELS = { esm: 'supplement' };

const WRAP = { maxWidth: 1184, margin: '0 auto' };
const DISPLAY = { fontFamily: FONTS.display, fontOpticalSizing: 'auto', fontWeight: 500 };
// The section titles (Publications, Background, Get in touch) are bold; the name and the
// years stay at the regular display weight.
const TITLE_WEIGHT = 600;
const SECTION_TITLE = {
  ...DISPLAY,
  fontWeight: TITLE_WEIGHT,
  margin: 0,
  fontSize: 'clamp(44px, 5.4vw, 68px)',
  lineHeight: 1,
  letterSpacing: '-0.01em',
  color: COLORS.accent,
};
const PUB_LINE = { margin: 0, fontSize: 16, lineHeight: 1.45 };
// Breathing room above a section reached through the navigation or a route.
const SCROLL_MARGIN = 32;

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

// '2026-12-17' -> '17 December 2026'
const formatDate = (isoDate) => DATE_FORMAT.format(new Date(`${isoDate}T00:00:00Z`));

const CvLink = ({ children }) => (
  <a
    href={CV_PDF}
    {...NEW_TAB}
    onClick={() => gaEvent({
      action: 'cv_download',
      category: 'cv',
      label: 'cv.pdf',
    })}
  >
    {children}
  </a>
);

CvLink.propTypes = { children: PropTypes.node.isRequired };

const MarkdownLink = ({ href, children }) => {
  if (href === CV_PDF) return <CvLink>{children}</CvLink>;
  const samePage = href && (href.startsWith('/') || href.startsWith('#'));
  if (samePage) return <a href={href}>{children}</a>;
  return (
    <a
      href={href}
      {...NEW_TAB}
      onClick={() => gaEvent({
        action: 'outbound_click',
        category: 'about_markdown',
        label: href,
      })}
    >
      {children}
    </a>
  );
};

MarkdownLink.propTypes = {
  href: PropTypes.string,
  children: PropTypes.node,
};

MarkdownLink.defaultProps = { href: undefined, children: null };

const MarkdownParagraph = ({ children }) => <p style={{ margin: 0 }}>{children}</p>;

MarkdownParagraph.propTypes = { children: PropTypes.node };

MarkdownParagraph.defaultProps = { children: null };

const MARKDOWN_COMPONENTS = { a: MarkdownLink, p: MarkdownParagraph };

// Paragraphs come out without margins: the parent spaces them with `gap`.
const Prose = ({ children }) => (
  <ReactMarkdown components={MARKDOWN_COMPONENTS}>{children}</ReactMarkdown>
);

Prose.propTypes = { children: PropTypes.string.isRequired };

const Header = () => (
  <header
    className="on-field"
    style={{
      background: COLORS.field,
      color: COLORS.onField,
      padding: '28px 5vw 0',
      overflow: 'hidden',
    }}
  >
    <div
      style={{
        ...WRAP,
        display: 'flex',
        flexDirection: 'column',
        gap: 'clamp(28px, 4.4vw, 56px)',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px 28px',
          fontSize: 16,
        }}
      >
        <span className="affiliation-wide">
          Institut Jean Nicod, École normale supérieure, Paris
        </span>
        <nav className="tap-targets" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 28px' }}>
          <a href="#research">Research</a>
          <a href="#publications">Publications</a>
          <CvLink>CV</CvLink>
          <a href="#contact">Contact</a>
        </nav>
      </div>
      {/* Gaps, the portrait size and the narrow affiliation switch at 640px: see main.scss. */}
      <div
        className="hero-row"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
        }}
      >
        <div
          className="hero-text"
          style={{
            flex: '999 1 480px',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 'clamp(22px, 2.4vw, 30px)',
          }}
        >
          <h1
            style={{
              ...DISPLAY,
              margin: 0,
              fontSize: 'clamp(80px, 14vw, 184px)',
              lineHeight: 0.84,
              letterSpacing: '-0.02em',
            }}
          >
            Marius<br />Mercier
          </h1>
          <p
            style={{
              margin: 0,
              maxWidth: 560,
              fontSize: 'clamp(20px, 1.9vw, 24px)',
              lineHeight: 1.32,
              fontWeight: 500,
              textWrap: 'balance',
            }}
          >
            PhD student in social cognition, studying how people infer others’ beliefs,
            skills and knowledge from limited information.
          </p>
        </div>
        <p className="affiliation-narrow" style={{ margin: 0, fontSize: 15, lineHeight: 1.4 }}>
          Institut Jean Nicod,<br />École normale supérieure,<br />Paris
        </p>
        {/* Screen blending makes the dark areas of the photo take the field colour. */}
        <img
          className="hero-portrait"
          src="/images/me.jpg"
          alt="Portrait of Marius Mercier"
          width={400}
          height={400}
          style={{
            height: 'auto',
            aspectRatio: '1 / 1',
            objectFit: 'cover',
            display: 'block',
            filter: 'grayscale(1) contrast(1.2) brightness(1.05)',
            mixBlendMode: 'screen',
          }}
        />
      </div>
    </div>
  </header>
);

const Research = ({ intro, blocks }) => (
  <section
    id="research"
    aria-label="Research"
    style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 'clamp(36px, 4.4vw, 56px)',
      scrollMarginTop: SCROLL_MARGIN,
    }}
  >
    <div
      style={{
        maxWidth: 780,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.8em',
        fontSize: 'clamp(19px, 1.75vw, 22px)',
        lineHeight: 1.48,
      }}
    >
      <Prose>{intro}</Prose>
    </div>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
        gap: '36px 48px',
      }}
    >
      {blocks.map(({ title, body }) => (
        <div key={title} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2
            style={{
              margin: 0,
              fontSize: 28,
              lineHeight: 1.15,
              fontWeight: 700,
              letterSpacing: '-0.015em',
              color: COLORS.accent,
              textWrap: 'balance',
            }}
          >
            {title}
          </h2>
          <Prose>{body}</Prose>
        </div>
      ))}
    </div>
  </section>
);

const sectionShape = PropTypes.shape({
  title: PropTypes.string.isRequired,
  body: PropTypes.string.isRequired,
});

Research.propTypes = {
  intro: PropTypes.string.isRequired,
  blocks: PropTypes.arrayOf(sectionShape).isRequired,
};

const AuthorsList = ({ authors }) => (
  <>
    {authors.map((a, i) => (
      // eslint-disable-next-line react/no-array-index-key
      <React.Fragment key={i}>
        {a.bold ? <b style={{ fontWeight: 600 }}>{a.name}</b> : a.name}
        {a.mark}
        {i < authors.length - 1 ? ', ' : ''}
      </React.Fragment>
    ))}
  </>
);

AuthorsList.propTypes = {
  authors: PropTypes.arrayOf(PropTypes.shape({
    name: PropTypes.string.isRequired,
    bold: PropTypes.bool,
    mark: PropTypes.string,
  })).isRequired,
};

// Year, then title / authors / venue, then links: one row on a wide screen, stacked on a
// narrow one (the three parts wrap).
const PubRow = ({ entry }) => {
  const {
    year,
    authors,
    title,
    note,
    links,
  } = entry;
  const actions = Object.entries(links || {}).filter(([, href]) => href);
  return (
    <article
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'baseline',
        gap: '6px 32px',
        padding: '22px 0',
        borderTop: `1px solid ${COLORS.rule}`,
      }}
    >
      <span
        style={{
          ...DISPLAY,
          flex: '0 0 76px',
          fontSize: 28,
          lineHeight: 1,
          color: COLORS.accent,
          fontVariantNumeric: 'lining-nums',
        }}
      >
        {year}
      </span>
      <div
        style={{
          flex: '999 1 420px',
          minWidth: 0,
          maxWidth: 720,
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: 19,
            lineHeight: 1.3,
            fontWeight: 600,
          }}
        >
          {title}
        </h3>
        <p style={PUB_LINE}>
          <AuthorsList authors={authors} />
          {note ? ` ${note}` : null}
        </p>
        <p style={PUB_LINE}>
          <Venue paper={entry} />
        </p>
      </div>
      {actions.length > 0 && (
        <div
          className="tap-targets"
          style={{
            flex: '1 1 200px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '2px 16px',
            fontSize: 16,
          }}
        >
          {actions.map(([key, href]) => (
            <a
              key={key}
              href={href}
              {...NEW_TAB}
              onClick={() => gaEvent({
                action: 'publication_link_click',
                category: 'publication',
                label: `${title} — ${key}`,
              })}
            >
              {LINK_LABELS[key] || key}
            </a>
          ))}
        </div>
      )}
    </article>
  );
};

PubRow.propTypes = {
  entry: PropTypes.shape({
    year: PropTypes.string.isRequired,
    authors: PropTypes.arrayOf(PropTypes.shape({
      name: PropTypes.string.isRequired,
      bold: PropTypes.bool,
      mark: PropTypes.string,
    })).isRequired,
    title: PropTypes.string.isRequired,
    venue: PropTypes.string.isRequired,
    workingPaper: PropTypes.bool,
    note: PropTypes.string,
    links: PropTypes.objectOf(PropTypes.string),
  }).isRequired,
};

const Publications = () => (
  <section
    id="publications"
    style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 24,
      scrollMarginTop: SCROLL_MARGIN,
    }}
  >
    <PaperCarousel papers={PAPERS} heading={<h2 style={SECTION_TITLE}>Publications</h2>} />
    <div style={{ display: 'flex', flexDirection: 'column', marginTop: 12 }}>
      {PAPERS.map((p) => <PubRow key={p.key} entry={p} />)}
    </div>
  </section>
);

const Background = ({ title, body }) => (
  <section
    id="background"
    style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 24,
      scrollMarginTop: SCROLL_MARGIN,
    }}
  >
    <h2 style={SECTION_TITLE}>{title}</h2>
    {/* One paragraph per column. */}
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(380px, 100%), 1fr))',
        gap: '20px 48px',
      }}
    >
      <Prose>{body}</Prose>
    </div>
  </section>
);

Background.propTypes = {
  title: PropTypes.string.isRequired,
  body: PropTypes.string.isRequired,
};

const ContactLink = ({ entry }) => {
  const { link, label } = entry;
  const isEmail = link.startsWith('mailto:');
  return (
    <a
      href={link}
      {...(isEmail ? {} : NEW_TAB)}
      onClick={() => gaEvent({
        action: isEmail ? 'email_click' : 'contact_link_click',
        category: 'contact',
        label: label.toLowerCase(),
      })}
    >
      {isEmail ? link.replace('mailto:', '') : label}
    </a>
  );
};

ContactLink.propTypes = {
  entry: PropTypes.shape({
    link: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  }).isRequired,
};

const Footer = ({ lastUpdated }) => (
  <footer
    id="contact"
    className="on-field"
    style={{
      background: COLORS.field,
      color: COLORS.onField,
      padding: 'clamp(48px, 5.6vw, 72px) 5vw clamp(40px, 4.4vw, 56px)',
    }}
  >
    <div
      style={{
        ...WRAP,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: '28px 48px',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2
          style={{
            ...DISPLAY,
            fontWeight: TITLE_WEIGHT,
            margin: 0,
            fontSize: 'clamp(52px, 7vw, 92px)',
            lineHeight: 0.92,
            letterSpacing: '-0.015em',
          }}
        >
          Get in touch
        </h2>
        <p style={{ margin: 0, maxWidth: 460, fontSize: 19 }}>
          Happy to hear about potential collaborations.
        </p>
      </div>
      <div
        className="tap-targets"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 6,
          fontSize: 19,
        }}
      >
        {contacts.map((c) => <ContactLink key={c.label} entry={c} />)}
        {lastUpdated && (
          <span style={{ marginTop: 18, fontSize: 15 }}>
            Last updated <time dateTime={lastUpdated}>{formatDate(lastUpdated)}</time>
          </span>
        )}
      </div>
    </div>
  </footer>
);

Footer.propTypes = { lastUpdated: PropTypes.string.isRequired };

// The whole single-page site. Every route mounts it; `initialAnchor` is the id of the
// section a route opens on ('publications', 'background', 'contact'), 'top' for the home page.
const SiteScroll = ({ aboutMarkdown, lastUpdated, initialAnchor }) => {
  const about = useMemo(() => parseAbout(aboutMarkdown), [aboutMarkdown]);

  useEffect(() => {
    // A hash in the URL wins: the browser has already scrolled to it.
    if (initialAnchor === 'top' || window.location.hash) return;
    const target = document.getElementById(initialAnchor);
    // 'instant': the page should open on the section, not glide to it (html scrolls smoothly).
    if (target) target.scrollIntoView({ behavior: 'instant' });
  }, [initialAnchor]);

  return (
    <div
      style={{
        background: COLORS.ground,
        color: COLORS.ink,
        fontFamily: FONTS.text,
        fontSize: 17,
        lineHeight: 1.55,
      }}
    >
      <Header />
      <main style={{ padding: 'clamp(52px, 7vw, 88px) 5vw clamp(60px, 7.5vw, 96px)' }}>
        <div
          style={{
            ...WRAP,
            display: 'flex',
            flexDirection: 'column',
            gap: 'clamp(64px, 8vw, 104px)',
          }}
        >
          <Research intro={about.intro} blocks={about.blocks} />
          <Publications />
          {about.background && (
            <Background title={about.background.title} body={about.background.body} />
          )}
        </div>
      </main>
      <Footer lastUpdated={lastUpdated} />
    </div>
  );
};

SiteScroll.propTypes = {
  aboutMarkdown: PropTypes.string.isRequired,
  lastUpdated: PropTypes.string,
  initialAnchor: PropTypes.string,
};

SiteScroll.defaultProps = {
  lastUpdated: '',
  initialAnchor: 'top',
};

export default SiteScroll;
