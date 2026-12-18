import { chapters } from '../src/data/chapters.js';
import { walking } from '../src/data/walking.js';
import { UI_TEXT } from '../src/data/i18n.js';
import { STOPS } from '../src/data/stops.js';

// Expand dates, units and abbreviations for speech without changing the printed guide.
const readings = {
  en: {
    'stop 5': 'stop five',
    'stop 6': 'stop six',
    'stop 10': 'stop ten',
    'stop 15': 'stop fifteen',
    ' & ': ' and ',
    'AD 315': 'three hundred and fifteen AD',
    'AD 81': 'eighty one AD',
    'AD 308': 'three hundred and eight AD',
    'AD 161': 'one hundred and sixty one AD',
    'AD 608': 'six hundred and eight AD',
    'AD 203': 'two hundred and three AD',
    '15 March 44 BC': 'the fifteenth of March, forty four BC',
    '29 BC': 'twenty nine BC',
    '338 BC': 'three hundred and thirty eight BC',
    '78 BC': 'seventy eight BC',
    '161-metre': 'one hundred and sixty one metre',
    '12.5 metres': 'twelve and a half metres',
    '16th': 'sixteenth',
    '19th': 'nineteenth',
    '1820s': 'eighteen twenties',
    30: 'thirty',
    '300 senators': 'three hundred senators',
    '100 minutes': 'a hundred minutes',
    '80 for': 'eighty for',
    'stop 7': 'stop seven',
    'stop 9': 'stop nine',
    'St John': 'Saint John',
    // Match the surrounding phrase so a different sense of the same word
    // (a wound, a present-tense reading, or a decorative bow) stays intact.
    'wound through': '[[wˈaʊnd]] through',
    'herald read out': 'herald [[ɹˈɛd]] out',
    'bows of warships': '[[bˈaʊz]] of warships',
    'doorway records': 'doorway [[ɹɪkˈɔːɹdz]]',
    'usually use it': 'usually [[jˈuːz]] it',
    'Use the fountain': '[[jˈuːz]] the fountain',
    'Use the gap': '[[jˈuːz]] the gap',
    // Use explicit phonemes where American English would misread a name.
    Trajan: '[[tɹˈeɪdʒən]]',
    Caelian: '[[sˈiːliən]]',
    Statius: '[[stˈeɪʃəs]]',
    'Aula Regia': '[[ˈaʊlə ɹˈeɪdʒiə]]',
    Alessandro: '[[ɑːlɛsˈɑːndɹoʊ]]',
    Antoninus: '[[ˌæntənˈaɪnəs]]',
    Deified: '[[dˈiːəfˌaɪd]]',
    Suetonius: '[[swɪtˈoʊniəs]]',
    Pollux: '[[pˈɑːləks]]',
    Juturna: '[[dʒuːtˈɜːɹnə]]',
    Pliny: '[[plˈɪni]]',
    Severus: '[[səvˈɪɹəs]]',
    Caracalla: '[[kæɹəkˈælə]]',
    Antium: '[[ˈæntiəm]]',
    Farnese: '[[fɑːɹnˈeɪzɛ]]',
    Tiberiana: '[[tiːbɛɹiˈɑːnə]]',
    'Via di San Gregorio': '[[vˈiːə di sæn ɡɹɛɡˈɔːɹioʊ]]',
    'Via Sacra': '[[vˈiːə sˈɑːkɹə]]',
    Uscita: '[[uːʃˈiːtɑː]]'
  },
  pl: {
    'przystanek 5': 'przystanek pięć',
    'przystanek 6': 'przystanek sześć',
    'przystanek 7': 'przystanek siedem',
    'przystanek 9': 'przystanek dziewięć',
    'przystanek 10': 'przystanek dziesięć',
    'przystanek 15': 'przystanek piętnaście',
    '315 r. n.e.': 'trzysta piętnastym roku naszej ery',
    '81 r. n.e.': 'osiemdziesiątym pierwszym roku naszej ery',
    '308 r. n.e.': 'trzysta ósmym roku naszej ery',
    '161 r. n.e.': 'sto sześćdziesiątym pierwszym roku naszej ery',
    '608 r. n.e.': 'sześćset ósmym roku naszej ery',
    '203 r. n.e.': 'dwieście trzecim roku naszej ery',
    '15 marca 44 r. p.n.e.': 'piętnastego marca czterdziestego czwartego roku przed naszą erą,',
    '29 r. p.n.e.': 'dwudziestym dziewiątym roku przed naszą erą.',
    '338 r. p.n.e.': 'trzysta trzydziestym ósmym roku przed naszą erą',
    '78 r. p.n.e.': 'siedemdziesiątego ósmego roku przed naszą erą.',
    'XVI wieku': 'szesnastym wieku',
    '20. XIX wieku': 'dwudziestych dziewiętnastego wieku',
    'XIX wieku': 'dziewiętnastym wieku',
    '161 metrów': 'stu sześćdziesięciu jeden metrów',
    '12,5 metra': 'dwanaście i pół metra',
    '300 senatorów': 'trzystu senatorów',
    30: 'trzydzieści',
    '100 minut': 'stu minut',
    '80 minut': 'osiemdziesiąt minut',
    'przystanku 7': 'przystanku siódmym',
    'przystanku 9': 'przystanku dziewiątym',
    'Via di San Gregorio': 'Wi-a di San Gregorio',
    'Via Sacra': 'Wi-a Sakra',
    'Aqua Claudia': 'Akwa Klaudia',
    'Circus Maximus': '[[tsˈɨrkus mˈaksimus]]',
    'San Lorenzo': 'San Lorenco',
    Farnese: 'Farneze',
    Bazylika: '[[baˈzɨlʲika]]',
    bazyliki: '[[baˈzɨlʲikʲi]]',
    bazylikę: '[[baˈzɨlʲikɛ]]',
    Uscita: 'uszita'
  }
};

function spoken(text, lang) {
  let line = text
    .replaceAll(' · ', ', ')
    .replaceAll('SUPER', 'Super')
    .replaceAll('’', "'")
    .replace(/ \((\d+)\)/g, (_, n) => ', ' + (lang === 'pl' ? 'przystanek ' : 'stop ') + n)
    .replace(' (', ', ')
    .replace(')', '');
  for (const [written, read] of Object.entries(readings[lang]).sort(([a], [b]) => b.length - a.length)) {
    line = written === '30' ? line.replace(/(?<!\d)30(?!\d)/g, read) : line.replaceAll(written, read);
  }
  return /[.!?]$/.test(line) ? line : line + '.';
}

export function sectionsFor(id, lang) {
  const ui = UI_TEXT[lang];
  const names = chapters[lang];
  const {
    title,
    subtitle,
    story,
    facts = [],
    look,
    tip
  } = id === 0
    ? {
        title: ui.overviewTitle,
        subtitle: ui.overviewSubtitle,
        story: ui.overviewStory,
        look: ui.overviewLook,
        tip: ui.overviewTip
      }
    : STOPS.find((stop) => stop.id === id)[lang];
  const read = (lines) => lines.map((line) => spoken(line, lang));
  return {
    story: read([id ? names.story : names.overview, title, subtitle, ...story]),
    facts: facts.length ? read([names.facts, ...facts]) : [],
    visit: read([names.visit, walking[id][lang], look, tip])
  };
}

export function scriptFor(id, lang) {
  return Object.values(sectionsFor(id, lang)).flat();
}
