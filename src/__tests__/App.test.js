/**
 * @jest-environment jsdom
 */

import fs from 'fs';
import path from 'path';
import React from 'react';
import { render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';

import SiteScroll from '../components/Site/SiteScroll';
import publications from '../data/publications';

// react-markdown ships ES modules only, which Jest does not transform here: show the source.
jest.mock('react-markdown', () => ({
  __esModule: true,
  default: ({ children }) => children,
}));

const aboutMarkdown = fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'about.md'), 'utf8');

const renderSite = (props) => render(
  <SiteScroll aboutMarkdown={aboutMarkdown} lastUpdated="2026-12-17" {...props} />,
);

describe('SiteScroll', () => {
  it('opens on the name, with the navigation above it', () => {
    renderSite();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^Marius\s*Mercier$/);
    const links = within(screen.getByRole('navigation')).getAllByRole('link');
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Research', '#research'],
      ['Publications', '#publications'],
      ['CV', '/cv/cv.pdf'],
      ['Contact', '#contact'],
    ]);
  });

  it('lays out about.md as research blocks and a Background section', () => {
    renderSite();
    const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(titles).toEqual([
      'Who knows what?',
      'Do first impressions tip the scales?',
      'Why do riddles captivate us?',
      'Publications',
      'Background',
      'Get in touch',
    ]);
    expect(screen.getByRole('region', { name: 'Research' }))
      .toHaveTextContent(/^Hello! I’m a PhD student/);
  });

  it('lists every publication once, working papers first', () => {
    renderSite();
    const rows = screen.getAllByRole('article');
    const titles = rows.map((row) => within(row).getByRole('heading', { level: 3 }).textContent);
    expect(titles).toEqual([
      ...publications.workingPapers.map((p) => p.title),
      ...publications.peerReviewed.map((p) => p.title),
    ]);
  });

  it('sets the journal in italics and names the links of a publication', () => {
    renderSite();
    const row = screen.getAllByRole('article')
      .find((r) => within(r).queryByText(/^Who knows what\?/));
    expect(within(row).getByText('Cognition').tagName).toBe('I');
    expect(row).toHaveTextContent('Cognition, 273, 106533');
    expect(within(row).getByText('Mercier, M.').tagName).toBe('B');
    expect(within(row).getAllByRole('link').map((a) => a.textContent))
      .toEqual(['pdf', 'supplement', 'code', 'doi', 'poster']);
  });

  it('ends on the contact links and the date of the last update', () => {
    renderSite();
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getAllByRole('link').map((a) => a.textContent))
      .toEqual(['mariusmercier1@gmail.com', 'GitHub', 'Bluesky', 'LinkedIn']);
    expect(footer).toHaveTextContent('Last updated 17 December 2026');
  });

  it('opens on the section a route asks for', () => {
    const scrollIntoView = jest.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderSite({ initialAnchor: 'contact' });
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole('contentinfo'));
    delete Element.prototype.scrollIntoView;
  });

  it('keeps nothing of the previous look', () => {
    const { container } = renderSite();
    // Section numbers ("§ 01"), arrows before links, bracketed indices.
    expect(container).not.toHaveTextContent(/[§→]|\[\d+\]/);
  });
});
