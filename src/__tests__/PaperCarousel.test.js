import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import PaperCarousel, { thumbnailFor } from '../components/Site/PaperCarousel';

describe('thumbnailFor', () => {
  it('maps a self-hosted absolute PDF URL to its thumbnail', () => {
    expect(thumbnailFor('https://mariusmercier.github.io/files/Mercier-2026a.pdf'))
      .toBe('/images/papers/Mercier-2026a.png');
  });

  it('maps a root-relative PDF path to its thumbnail', () => {
    expect(thumbnailFor('/files/Mercier-2025b.pdf')).toBe('/images/papers/Mercier-2025b.png');
  });

  it('returns null for externally hosted PDFs', () => {
    expect(thumbnailFor('https://ars.els-cdn.com/content/image/1-s2.0-S0010027726001009-mmc1.pdf'))
      .toBeNull();
  });

  it('returns null when there is no PDF link', () => {
    expect(thumbnailFor(undefined)).toBeNull();
    expect(thumbnailFor('')).toBeNull();
  });
});

describe('PaperCarousel', () => {
  const paper = (title, name, selected, extra) => ({
    title,
    year: '2026',
    venue: 'Journal, 12, 345',
    selected,
    links: { pdf: `https://mariusmercier.github.io/files/${name}.pdf` },
    ...extra,
  });

  it('shows only entries with a `selected` rank, ordered by it', () => {
    const papers = [
      paper('Fourth', 'D', 4),
      paper('Second', 'B', 2),
      paper('Not selected', 'X'),
      paper('First', 'A', 1),
      paper('No pdf', 'Y', 3, { links: { preprint: 'https://osf.io/x' } }),
    ];
    render(<PaperCarousel papers={papers} />);
    const captions = screen.getAllByRole('link').map((a) => a.textContent);
    expect(captions).toEqual([
      'First. Journal, 2026',
      'Second. Journal, 2026',
      'Fourth. Journal, 2026',
    ]);
  });

  it('links each card to its PDF and shows the first page', () => {
    render(<PaperCarousel papers={[paper('First', 'A', 1)]} />);
    const card = screen.getByRole('link');
    expect(card).toHaveTextContent('First. Journal, 2026');
    expect(card).toHaveAttribute('href', 'https://mariusmercier.github.io/files/A.pdf');
    expect(card.querySelector('img')).toHaveAttribute('src', '/images/papers/A.png');
  });

  it('captions a card with the short venue name, and a working paper with its status', () => {
    const papers = [
      paper('Talk', 'A', 1, { venue: 'Proceedings of a Long Meeting, 48', venueShort: 'ShortConf' }),
      paper('Draft', 'B', 2, { venue: 'Under review', workingPaper: true }),
    ];
    render(<PaperCarousel papers={papers} />);
    const [talk, draft] = screen.getAllByRole('link');
    expect(talk).toHaveTextContent('Talk. ShortConf, 2026');
    expect(talk.querySelector('i')).toHaveTextContent('ShortConf');
    expect(draft).toHaveTextContent('Draft. Under review, 2026');
    expect(draft.querySelector('i')).toBeNull();
  });

  it('puts the buttons on the row of the heading it is given', () => {
    render(<PaperCarousel papers={[paper('First', 'A', 1)]} heading={<h2>Publications</h2>} />);
    const heading = screen.getByRole('heading', { name: 'Publications' });
    const next = screen.getByRole('button', { name: 'Next papers' });
    expect(heading.parentElement).toContainElement(next);
    expect(screen.getByRole('region', { name: 'First pages of selected papers' }))
      .not.toContainElement(next);
  });

  it('renders the heading alone when no entry is selected', () => {
    render(<PaperCarousel papers={[paper('X', 'X')]} heading={<h2>Publications</h2>} />);
    expect(screen.getByRole('heading', { name: 'Publications' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('renders nothing when no entry is selected and there is no heading', () => {
    const { container } = render(<PaperCarousel papers={[paper('X', 'X')]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
