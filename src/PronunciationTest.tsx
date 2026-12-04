// THROWAWAY dev tool for the pronunciation analysis. Do not merge to main.
// Uses the app's real SpeakerButton and toSpeakable, so what you hear here is
// exactly what a student hears on a card.
import { useEffect, useState } from 'react';
import SpeakerButton from './SpeakerButton';
import { toSpeakable } from './speak';

type Score = 0 | 1 | 2;
type Entry = { score?: Score; note?: string };
type Pass = 'asis' | 'fixed';
type Results = Record<Pass, Record<string, Entry>>;

const GROUPS: { name: string; terms: string[]; umich?: boolean }[] = [
  {
    name: 'A',
    terms: [
      'Acetazolamide',
      'Amiodarone',
      'Amoxicillin',
      'Aspirin',
      'Atenolol',
      'Atorvastatin',
      'Azithromycin',
      'Aztreonam',
      'Angiotensin II receptor blocker',
    ],
    umich: true,
  },
  {
    name: 'B',
    terms: [
      'Bendroflumethiazide',
    ],
    umich: true,
  },
  {
    name: 'C',
    terms: [
      'Carvedilol',
      'Cefazolin',
      'Cefepime',
      'Ceftriaxone',
      'Chloramphenicol',
      'Cholestyramine',
      'COPD',
    ],
    umich: true,
  },
  {
    name: 'D',
    terms: [
      'Demeclocycline',
      'Digoxin',
      'Diltiazem',
    ],
    umich: true,
  },
  {
    name: 'F',
    terms: [
      'Flecainide',
    ],
    umich: true,
  },
  {
    name: 'G',
    terms: [
      'GLP-1 agonist',
      'Griseofulvin',
    ],
    umich: true,
  },
  {
    name: 'H',
    terms: [
      'Hydrochlorothiazide',
    ],
    umich: true,
  },
  {
    name: 'I',
    terms: [
      'Ibutilide',
      'Isoniazid',
      'Isoproterenol',
      'Itraconazole',
    ],
    umich: true,
  },
  {
    name: 'L',
    terms: [
      'Labetalol',
      'Levofloxacin',
      'Lidocaine',
      'Linezolid',
      'Lisinopril',
      'Losartan',
    ],
    umich: true,
  },
  {
    name: 'M',
    terms: [
      'Meropenem',
      'Milrinone',
    ],
    umich: true,
  },
  {
    name: 'N',
    terms: [
      'Nifedipine',
      'Nitrofurantoin',
    ],
    umich: true,
  },
  {
    name: 'P',
    terms: [
      'Piperacillin',
      'Procainamide',
      'Propafenone',
      'Pyrazinamide',
    ],
    umich: true,
  },
  {
    name: 'S',
    terms: [
      'Simvastatin',
      'Sotalol',
      'Spironolactone',
      'Sulfamethoxazole',
    ],
    umich: true,
  },
  {
    name: 'T',
    terms: [
      'Tazobactam',
      'Tirofiban',
      'Type II Diabetes',
    ],
    umich: true,
  },
  {
    name: 'V',
    terms: [
      'Valsartan',
      'Vancomycin',
      'Voriconazole',
    ],
    umich: true,
  },
  {
    name: 'W',
    terms: [
      'Warfarin',
    ],
    umich: true,
  },
  {
    name: 'O',
    terms: [
      'Angiotensin II receptor blocker',
      'COPD',
      'GLP-1 agonist',
      'Type II Diabetes',
    ],
  },
];

const UMICH_URL = 'https://pharmacy.umich.edu/pharmacy-student-experience/resources/drug-pronunciations/';
const STORAGE_KEY = 'pronunciation-test-results-v1';
const SCORE_LABELS: { score: Score; label: string }[] = [
  { score: 2, label: '2 Correct' },
  { score: 1, label: '1 Understandable' },
  { score: 0, label: '0 Wrong' },
];

// Scores live in localStorage so saving speak.ts (hot reload) never loses them.
function loadResults(): Results {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Results;
  } catch {
    // ignore: fall through to empty results
  }
  return { asis: {}, fixed: {} };
}

function readVoices(): string[] {
  if (!('speechSynthesis' in window)) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.startsWith('en-US'))
    .map((v) => v.name);
}

function summarize(entries: Record<string, Entry>, terms: string[]) {
  const scored = terms.filter((t) => entries[t]?.score !== undefined);
  const total = scored.reduce((sum, t) => sum + (entries[t].score as number), 0);
  const wrong = scored.filter((t) => entries[t].score === 0).length;
  return {
    scored: scored.length,
    wrong,
    percent: scored.length ? Math.round((total / (2 * scored.length)) * 100) : null,
  };
}

const csvCell = (value: string | number | undefined) => `"${String(value ?? '').replace(/"/g, '""')}"`;

export default function PronunciationTest() {
  const [results, setResults] = useState<Results>(loadResults);
  const [pass, setPass] = useState<Pass>('asis');
  const [onlyFailures, setOnlyFailures] = useState(false);
  const [voices, setVoices] = useState<string[]>(readVoices);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
    } catch {
      // ignore: storage may be unavailable
    }
  }, [results]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const update = () => setVoices(readVoices());
    window.speechSynthesis.addEventListener('voiceschanged', update);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', update);
  }, []);

  function update(term: string, change: Entry) {
    setResults((prev) => ({
      ...prev,
      [pass]: { ...prev[pass], [term]: { ...prev[pass][term], ...change } },
    }));
  }

  // Click a score to select it; click the same score again to deselect it.
  function toggleScore(term: string, score: Score) {
    const current = results[pass][term]?.score;
    update(term, { score: current === score ? undefined : score });
  }

  function reset() {
    if (window.confirm('Delete ALL scores for both passes?')) setResults({ asis: {}, fixed: {} });
  }

  function exportCsv() {
    const rows = [['Group', 'Term', 'Spoken as', 'Pass 1 score', 'Pass 1 note', 'Pass 2 score', 'Pass 2 note']];
    GROUPS.forEach((g) =>
      g.terms.forEach((t) => {
        const a = results.asis[t];
        const b = results.fixed[t];
        rows.push([g.name, t, toSpeakable(t), String(a?.score ?? ''), a?.note ?? '', String(b?.score ?? ''), b?.note ?? '']);
      }),
    );
    const csv = rows.map((r) => r.map(csvCell).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    link.download = 'pronunciation-results.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  const allTerms = GROUPS.flatMap((g) => g.terms);
  const overall = summarize(results[pass], allTerms);

  return (
    <div className="pt">
      <style>{CSS}</style>
      <h1>Pronunciation test</h1>
      <p className="muted">
        Press the speaker, then score what you heard. Click a selected score again to clear it. Compare against the clip on the{' '}
        <a href={UMICH_URL} target="_blank" rel="noreferrer">UMich page</a> (letter links on each row). This is used for reference only, please
        do not copy their audio into the repo.
      </p>

      <section className="box">
        <strong>Test conditions (copy into your report)</strong>
        <div className="muted">Browser: {navigator.userAgent}</div>
        <div className="muted">
          en-US voices available: {voices.length ? voices.join(', ') : 'none listed yet (the browser picks the default)'}
        </div>
        <div className="muted">Rate: 0.9, language: en-US (set in speak.ts)</div>
      </section>

      <section className="bar">
        <div role="group" aria-label="Pass">
          <button type="button" aria-pressed={pass === 'asis'} onClick={() => setPass('asis')}>
            Pass 1: as-is
          </button>
          <button type="button" aria-pressed={pass === 'fixed'} onClick={() => setPass('fixed')}>
            Pass 2: after fixes
          </button>
        </div>
        {pass === 'fixed' && (
          <label>
            <input type="checkbox" checked={onlyFailures} onChange={(e) => setOnlyFailures(e.target.checked)} /> Only
            items that scored 0 or 1 in Pass 1
          </label>
        )}
        <span className="spacer" />
        <button type="button" onClick={exportCsv}>Download CSV</button>
        <button type="button" onClick={reset}>Reset all</button>
      </section>

      <section className="box">
        <strong>
          {pass === 'asis' ? 'Pass 1' : 'Pass 2'} summary: {overall.scored}/{allTerms.length} scored,{' '}
          {overall.percent === null ? 'no score yet' : `${overall.percent}% overall`}, {overall.wrong} wrong
        </strong>
        <table>
          <thead>
            <tr><th>Group</th><th>Pass 1</th><th>Pass 2</th></tr>
          </thead>
          <tbody>
            {GROUPS.map((g) => {
              const a = summarize(results.asis, g.terms);
              const b = summarize(results.fixed, g.terms);
              const fmt = (s: ReturnType<typeof summarize>) =>
                s.percent === null ? '-' : `${s.percent}% (${s.scored}/${g.terms.length})`;
              return (
                <tr key={g.name}><td>{g.name}</td><td>{fmt(a)}</td><td>{fmt(b)}</td></tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {GROUPS.map((g) => {
        const terms = g.terms.filter(
          (t) => !(pass === 'fixed' && onlyFailures && (results.asis[t]?.score ?? 0) === 2),
        );
        if (!terms.length) return null;
        return (
          <section key={g.name}>
            <h2>{g.name}</h2>
            <div className="panel">
            {terms.map((term) => {
              const entry = results[pass][term] ?? {};
              const spoken = toSpeakable(term, pass === 'fixed');
              return (
                <div className="row" key={term}>
                  <div className="speaker">
                    <SpeakerButton text={term} applyFixes={pass === 'fixed'} />
                  </div>
                  <div className="name">
                    <strong>{term}</strong>
                    {spoken !== term && <div className="muted">spoken as: {spoken}</div>}
                    {g.umich && (
                      <a className="muted" href={`${UMICH_URL}#${term[0].toUpperCase()}`} target="_blank" rel="noreferrer">
                        UMich, letter {term[0].toUpperCase()}
                      </a>
                    )}
                  </div>
                  <div className="scores" role="group" aria-label={`Score for ${term}`}>
                    {SCORE_LABELS.map(({ score, label }) => (
                      <button
                        key={score}
                        type="button"
                        aria-pressed={entry.score === score}
                        onClick={() => toggleScore(term, score)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <input
                    className="note"
                    type="text"
                    placeholder="What went wrong? (e.g. stressed the wrong syllable)"
                    aria-label={`Notes for ${term}`}
                    value={entry.note ?? ''}
                    onChange={(e) => update(term, { note: e.target.value })}
                  />
                </div>
              );
            })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

const CSS = `
body { margin: 0; background: linear-gradient(to bottom right, #D73F09, #d1714e) fixed; }
.pt { max-width: 980px; margin: 0 auto; padding: 32px 16px 80px; font-family: Arial, Helvetica, sans-serif; color: #000; }
.pt h1 { margin: 0 0 12px; text-align: center; font-size: 2.4rem; }
.pt h2 { margin: 32px 0 10px; text-align: center; font-size: 1.6rem; }
.pt > p.muted { color: #000; font-size: 1rem; text-align: center; max-width: 720px; margin: 0 auto 8px; }
.pt a { color: #1a3fb0; }
.pt .muted { color: #333; font-size: 0.85rem; }
.pt .panel, .pt .box { background: #f4f4f4; border: 3px solid #000; border-radius: 24px; padding: 14px 20px; margin: 14px 0; }
.pt .bar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin: 14px 0; }
.pt .bar [role="group"] { display: flex; gap: 10px; }
.pt .bar label { font-weight: bold; }
.pt .spacer { flex: 1; }
.pt button:not(.speaker_btn) { font: inherit; padding: 8px 18px; border: 3px solid #000; border-radius: 999px; background: #e0e0e0; color: #000; cursor: pointer; }
.pt button:not(.speaker_btn)[aria-pressed="true"] { background: #222; color: #fff; }
@media (hover: hover) {
  .pt button:not(.speaker_btn):hover { background: #cfcfcf; }
  .pt button:not(.speaker_btn)[aria-pressed="true"]:hover { background: #000; }
}
.pt button:focus-visible, .pt input:focus-visible, .pt a:focus-visible { outline: 3px solid #1a3fb0; outline-offset: 2px; }
.pt table { border-collapse: collapse; margin-top: 8px; width: 100%; font-size: 0.9rem; }
.pt th, .pt td { text-align: left; padding: 4px 8px; border-bottom: 1px solid #bbb; }
.pt .row { display: grid; grid-template-columns: 44px 190px auto 1fr; gap: 12px; align-items: center; padding: 10px 0; border-bottom: 1px solid #bbb; }
.pt .row:last-child { border-bottom: none; }
.pt .speaker { position: relative; box-sizing: border-box; width: 44px; height: 44px; border: 3px solid #000; border-radius: 50%; background: #e0e0e0; }
.pt .speaker .speaker_btn { top: 50%; right: 50%; transform: translate(50%, -50%); }
.pt .name a { display: block; }
.pt .scores { display: flex; gap: 8px; flex-wrap: wrap; }
.pt .scores button:not(.speaker_btn) { padding: 6px 14px; font-size: 0.9rem; }
.pt .note { padding: 8px 14px; border: 3px solid #000; border-radius: 999px; background: #fff; color: #000; font: inherit; min-width: 0; }
@media (max-width: 760px) { .pt .row { grid-template-columns: 44px 1fr; } .pt .scores, .pt .note { grid-column: 1 / -1; } }
`;
