// Cuts src/data/about.md into the parts the page lays out separately:
//
//   Intro paragraph(s)            -> lead of the Research section
//   ## Heading, then its text     -> one research block per heading
//   # Heading, then its text      -> the Background section (one paragraph per column)
const SECTION_START = /^(?=#{1,2} )/m;
const HEADING = /^(#{1,2}) +(.*)\n?/;

const parseAbout = (markdown) => {
  const about = { intro: '', blocks: [], background: null };
  markdown.split(SECTION_START).forEach((chunk) => {
    const heading = HEADING.exec(chunk);
    if (!heading) {
      about.intro = chunk.trim();
      return;
    }
    const section = {
      title: heading[2].trim(),
      body: chunk.slice(heading[0].length).trim(),
    };
    if (heading[1] === '##') about.blocks.push(section);
    else about.background = section;
  });
  return about;
};

export default parseAbout;
