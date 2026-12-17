import parseAbout from '../../lib/parseAbout';
import { splitVenue } from '../components/Site/Venue';

describe('parseAbout', () => {
  it('cuts the markdown into an intro, research blocks and the background', () => {
    const about = parseAbout([
      'Hello, [a link](https://example.org).',
      '',
      'Second intro paragraph.',
      '',
      '## First question?',
      '',
      'First answer.',
      '',
      '## Second question?',
      'Second answer.',
      '',
      '# Background',
      '',
      'Before.',
      '',
      'After.',
      '',
    ].join('\n'));
    expect(about).toEqual({
      intro: 'Hello, [a link](https://example.org).\n\nSecond intro paragraph.',
      blocks: [
        { title: 'First question?', body: 'First answer.' },
        { title: 'Second question?', body: 'Second answer.' },
      ],
      background: { title: 'Background', body: 'Before.\n\nAfter.' },
    });
  });

  it('copes with a text that has no headings', () => {
    expect(parseAbout('Just an intro.\n')).toEqual({
      intro: 'Just an intro.',
      blocks: [],
      background: null,
    });
  });
});

describe('splitVenue', () => {
  it('separates the journal from the volume and pages', () => {
    expect(splitVenue('Cognition, 273, 106533'))
      .toEqual({ journal: 'Cognition', rest: ', 273, 106533' });
  });

  it('keeps the commas of a journal name', () => {
    expect(splitVenue('Psychology of Aesthetics, Creativity, and the Arts (Advance online publication)'))
      .toEqual({
        journal: 'Psychology of Aesthetics, Creativity, and the Arts',
        rest: ' (Advance online publication)',
      });
  });

  it('takes the whole venue as the journal when nothing follows the name', () => {
    expect(splitVenue('Psychological Review')).toEqual({ journal: 'Psychological Review', rest: '' });
  });
});
