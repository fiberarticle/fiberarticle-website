import { YEARLY_PRICE } from './plan.js'

/** Shown on the page and given to search engines (src/seo/head.js), from one
    copy, so the two can never say different things. */
export const FAQ = [
  {
    q: 'Is the journal finder free?',
    a: `No. It comes with the yearly plan of Fiberarticle, ${YEARLY_PRICE} a year. The monthly plan and lifetime access do not include it.`,
  },
  {
    q: 'Do you keep my abstract or my paper?',
    a: 'No. A PDF or Word file is read inside your browser and is never uploaded. Only the text in the box is sent to our server. It is used once to find the matches, and it is not saved, not logged and not passed to anyone.',
  },
  {
    q: 'Where do the quartile, Scopus status and fee come from?',
    a: 'Quartiles come from SCImago, Scopus status from the Scopus source list, and fees and waiting times from DOAJ. The source and its date are written beside every fact, with a button to check it on the official site.',
  },
  {
    q: 'What do Q1, Q2, Q3 and Q4 mean?',
    a: 'SCImago ranks the journals of a subject by how much they are cited and cuts the list into four equal parts. Q1 is the top quarter. A journal can be Q1 in one subject and Q2 in another, so we name the subject.',
  },
  {
    q: 'Can I trust the first result blindly?',
    a: 'No. The finder tells you where papers like yours get printed. It cannot tell you whether yours will be accepted. Read two or three recent papers from the journal and its guide for authors before you decide.',
  },
  {
    q: 'Does it show Web of Science journals?',
    a: 'Clarivate does not allow its list to be reused, so we do not show a Web of Science status. Each journal has a button that opens it on the Master Journal List, where you can check it free.',
  },
  {
    q: 'What about the UGC-CARE list?',
    a: 'UGC stopped the UGC-CARE list in February 2025, so there is no current list to check. Ask your university which journals it accepts now.',
  },
  {
    q: 'How do I avoid a fake copy of a real journal?',
    a: 'Cloned websites copy the name and ISSN of a real journal. Open the journal from its page on Scopus or DOAJ, not from an email or an advertisement, and never pay before your paper is accepted.',
  },
]
