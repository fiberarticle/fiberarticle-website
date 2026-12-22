/**
 * The official lists behind the finder, and the only place their logos are
 * used from. The marks belong to their owners; to take one off the site,
 * remove its `logo` here and the name is shown as text instead.
 */
const LOGOS = '/journals/logos'

export const SOURCES = {
  scopus: {
    name: 'Scopus',
    logo: { src: `${LOGOS}/scopus.svg`, width: 240, height: 70 },
    url: 'https://www.scopus.com/sources',
    gives: 'Which journals and conferences are indexed today, and which were removed.',
  },
  scimago: {
    name: 'SCImago Journal Rank',
    logo: { src: `${LOGOS}/scimago.svg`, width: 215, height: 32 },
    url: 'https://www.scimagojr.com/journalrank.php',
    gives: 'The quartile, Q1 to Q4, in every subject the journal belongs to.',
  },
  doaj: {
    name: 'DOAJ',
    logo: { src: `${LOGOS}/doaj.svg`, width: 1854, height: 400 },
    url: 'https://doaj.org',
    gives: 'Author fees, usual waiting time and author guides of open access journals.',
  },
  wos: {
    name: 'Web of Science Master Journal List',
    logo: { src: `${LOGOS}/clarivate.png`, width: 284, height: 49 },
    url: 'https://mjl.clarivate.com/home',
    gives: 'Its list is not open to reuse, so each journal has a button to check it there.',
  },
}

/** Where the finder learned what each journal publishes. Not one of the lists
    a fact is checked against, so it is kept apart from them. */
export const LEARNED_FROM = {
  openalex: { name: 'OpenAlex', logo: { src: `${LOGOS}/openalex.webp`, width: 900, height: 164 } },
}
