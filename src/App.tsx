import React, { useState, useRef, useEffect } from 'react';
import logo from './images/logo_v1.png';
import { CATEGORIES, MIN_CATEGORIES, type CategoryKey } from './components/categories';
import SpeakerButton from './speaker/SpeakerButton';
import { useAdminAuth } from './adminPageFiles/adminPage';
import { getMatchingTerms, shuffle } from './matching/question';
import { SAMPLE_DRUGS } from './matching/sampleDrugs';
import { uploadMultiColumnCsv } from './adminPageFiles/csvParser';

type Screen = 'menu' | 'game' | 'admin';
const TRANSITION_MS = import.meta.env.MODE === 'test' ? 0 : 450;

// Game is its own component, defined outside App
function Game({
  categories,
  onBack,
  animClass,
}: {
  categories: Set<CategoryKey>;
  onBack: () => void;
  animClass: string;
}) {
  const [chosen] = useState(() =>
    CATEGORIES.filter(({ key }) => categories.has(key)).map(({key,label}) => ({
      key,
      label,
      terms: shuffle(new Set(SAMPLE_DRUGS.map(drug => drug[key]))),
    })),
  );

  const [picked, setPicked] = useState<string[]>([]);
  const [result, setResult] = useState('');

  function handleTileClick(key: CategoryKey, id: string) {
    setPicked((prev) => {
      // Clicking the already-selected tile deselects it
      if (prev.includes(id)) {
        return prev.filter((p) => p !== id);
      }
      // Otherwise, drop any other pick from this column, then add the new one
      return [...prev.filter((p) => !p.startsWith(`${key}-`)), id];
    });
  }

  function matchFeedback(){
  //Read the terms from the tiles the click handler has highlighted
  const selections = chosen.map(({ key, terms }) => ({
    key,
    selected: terms.filter((_, i) => picked.includes(`${key}-${i}`)),
  }));

  if (selections.some(({ selected }) => selected.length !== 1)) {
    return 'Select one term in each column.';
  }

  const [first, second, ...extra] = selections;

  // With three or four columns, all picks must fit the same drug record.
  const pairs = SAMPLE_DRUGS
    .filter(drug => extra.every(({ key, selected }) => drug[key] === selected[0]))
    .map(drug => [drug[first.key], drug[second.key]] as const);

  const validMatches = getMatchingTerms(pairs, first.selected[0]);
  return validMatches.has(second.selected[0]) ? 'Match!' : 'Try again.';
}

  return (
    <div id="main" className={animClass || undefined}>
      <div id="cards">
        {chosen.map(({ key, label, terms }) => (
          <div key={key} id={`card-${key}`} className="card">
            {label}
            {terms.map((text, i) => {
              const tileId = `${key}-${i}`;
              return (
                <div key={i} className="tile_wrap">
                  <button
                    id={`tile-${tileId}`}
                    className={picked.includes(tileId) ? 'match_tile selected' : 'match_tile'}
                    data-category={key}
                    data-index={i}
                    onClick={() => handleTileClick(key, tileId)}
                  >
                    {text}
                  </button>
                  <SpeakerButton text={text} />
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p role="status">{result}</p>
      <div id="game_actions">
        <button id="check_btn" type="button" onClick={() => setResult(matchFeedback())}>
          Check
        </button>
        <button id="quit_btn" type="button" onClick={onBack}>
          Quit
        </button>
      </div>
    </div>
  );
}

//Admin screen UI
function AdminView({ onBack }: { onBack: () => void }) {
  const {
    user,
    email,
    setEmail,
    password,
    setPassword,
    statusText,
    handleLogin,
    handleLogout,
  } = useAdminAuth();

  //function for connecting csvParser
  const [uploadStatus, setUploadStatus] = useState('');
  //uploadStatus holds current message string
  //setUploadStatus is the where the text gets updated/shows progress

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>){ //passes file to e
    const file = e.target.files?.[0]; 
    if (!file) return; 
    uploadMultiColumnCsv(file, setUploadStatus); 
    e.target.value = '';
  }

  //Admin login
  return (
    <div id="main">
      <h1>Admin Login</h1>

      {!user ? (
        <form id="admin_form" onSubmit={handleLogin}>
          <p>Sign in with your Supabase account</p>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button id="login_btn" type="submit">
            Log In
          </button>
        </form>
      ) : (
        <div id="upload_section">
          <p>Logged in as: {user.email}</p>
          <p>Upload Drug Terms CSV</p>
          <input
            id="csv_upload"
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
          />
          {uploadStatus && <p>{uploadStatus}</p>}
          <button id="logout_btn" type="button" onClick={handleLogout}>
            Log Out
          </button>
        </div>
      )}

      {statusText && <p>{statusText}</p>}

      <button id="quit_btn" type="button" onClick={onBack}>
        Back
      </button>
    </div>
  );
}

export default function App() {
  // 1. state (always at the top)
  const [selected, setSelected] = useState<Set<CategoryKey>>(new Set());
  const [screen, setScreen] = useState<Screen>('menu');
  const [phase, setPhase] = useState<'idle' | 'leaving' | 'entering'>('idle');
  const timers = useRef<number[]>([]);

  // Clear pending timers if App unmounts mid-transition
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      document.body.classList.remove('transitioning');
    };
  }, []);

  // Hide scrollbars while the screen is off-screen
  useEffect(() => {
    document.body.classList.toggle('transitioning', phase !== 'idle');
  }, [phase]);

  const animClass =
    phase === 'leaving' ? 'fall_out' : phase === 'entering' ? 'rise_in' : '';

  function goTo(next: Screen) {
    if (phase !== 'idle') return; // ignore clicks mid-animation

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const animated =
      TRANSITION_MS > 0 && !reduceMotion && screen !== 'admin' && next !== 'admin';

    if (!animated) {
      setScreen(next);
      return;
    }

    setPhase('leaving');
    timers.current.push(
      window.setTimeout(() => {
        setScreen(next);
        setPhase('entering');
        timers.current.push(window.setTimeout(() => setPhase('idle'), TRANSITION_MS));
      }, TRANSITION_MS),
    );
  }

  // 2. helper functions
  function toggle(key: CategoryKey) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }
  // 3. admin screen
  if (screen === 'admin') {
    return <AdminView onBack={() => goTo('menu')} />;
  }

  // 4. menu and game screens share the Admin button
  return (
    <>
      <button
        id="admin_btn"
        type="button"
        onClick={() => goTo('admin')}
      >
        Admin
      </button>

      {screen === 'game' ? (
        <Game
          categories={selected}
          onBack={() => goTo('menu')}
          animClass={animClass}
        />
      ) : (
        <div id="main" className={animClass || undefined}>
          <img src={logo} alt="Pharmacy Matching Game logo" />
          <h1>Pharmacy Matching Game</h1>
          <p>Pick at least {MIN_CATEGORIES} categories</p>
          <div id="buttons">
            {CATEGORIES.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={selected.has(key) ? 'selected' : undefined}
                aria-pressed={selected.has(key)}
                onClick={() => toggle(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            id="start_btn"
            type="button"
            disabled={selected.size < MIN_CATEGORIES}
            onClick={() => goTo('game')}
          >
            Play
          </button>
        </div>
      )}
    </>
  );
}
