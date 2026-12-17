import React from 'react';
import PropTypes from 'prop-types';

// 'Cognition, 273, 106533' -> { journal: 'Cognition', rest: ', 273, 106533' }
// The journal name ends where the volume (', 48') or a parenthesis
// (' (Advance online publication)') starts; without either, the whole venue is the journal.
const JOURNAL_AND_REST = /^(.+?)(,\s*\d.*|\s*\(.*)$/;

export const splitVenue = (venue) => {
  const match = JOURNAL_AND_REST.exec(venue);
  return match ? { journal: match[1], rest: match[2] } : { journal: venue, rest: '' };
};

// Journal name in italics, the rest in roman. `short` keeps the name alone (`venueShort`
// when the entry has one). A working paper's venue is a status ('Under review'), not a
// journal, so it stays in roman.
const Venue = ({ paper, short }) => {
  if (paper.workingPaper) return paper.venue;
  const { journal, rest } = splitVenue(paper.venue);
  if (short) return <i>{paper.venueShort || journal}</i>;
  return (
    <>
      <i>{journal}</i>
      {rest}
    </>
  );
};

Venue.propTypes = {
  paper: PropTypes.shape({
    venue: PropTypes.string.isRequired,
    venueShort: PropTypes.string,
    workingPaper: PropTypes.bool,
  }).isRequired,
  short: PropTypes.bool,
};

Venue.defaultProps = { short: false };

export default Venue;
