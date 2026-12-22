/** Small helpers that turn the finder's facts into words. */

export const number = (value) => Number(value).toLocaleString('en-US')

export function plural(count, one, many = `${one}s`) {
  return `${number(count)} ${count === 1 ? one : many}`
}

export function listWords(words) {
  if (words.length < 2) return words.join('')
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`
}

export function feeWords(venue) {
  if (venue.fee === 'none') return 'No author fee'
  if (venue.fee === 'yes') return venue.fee_amount ? venue.fee_amount : 'Charges a fee'
  if (venue.fee === 'other') return 'No publishing fee, but it has other charges'
  return venue.kind === 'conference' ? 'See the conference website' : 'Not listed in DOAJ'
}

export function weeksWords(weeks) {
  return weeks ? `About ${plural(weeks, 'week')}` : 'Not listed'
}

export function scopusWords(venue, month) {
  if (venue.scopus) return `Active, ${month}`
  if (venue.scopus_year) return `Papers indexed in ${venue.scopus_year}`
  return `Not in the ${month} list`
}

export const FIT = {
  close: 'Very close fit',
  good: 'Good fit',
  possible: 'Possible fit',
}

/** The metal a grade is shown in: gold, silver, bronze, stone. */
export function metal(grade) {
  return { Q1: 'gold', 'A*': 'gold', Q2: 'silver', A: 'silver', Q3: 'bronze', B: 'bronze' }[grade] || 'stone'
}
