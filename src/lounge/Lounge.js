import React, { useCallback, useEffect, useRef, useState } from 'react';
import { artwork, bots, community, experience, posts, projects, resumeUrl } from './portfolio';
import { cueForPrint, cueReady, cues, seenCount, unlockedCues, wallPrints } from './cues';
import { reply, scenes, topicFor, shotComment } from './bartender';
import { goal, newMatch } from './match';
import teamPhoto from './connect.webp';
import career from './career.json';
import '@fontsource/oswald/latin-600.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/yellowtail/latin-400.css';
import './lounge.css';

const icons = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  mute: 'M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6',
  sound: 'M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8M18 4q8 8 0 16',
  close: 'm5 5 14 14M19 5 5 19',
  gallery: 'M3 4h18v16H3zM3 16l6-6 6 6 3-3 3 3M16 8h.1v.1H16z',
  talk: 'M21 11a9 8 0 0 1-12 7.5L4 21l1-5a9 8 0 1 1 16-5ZM8 11h.1m3.9 0h.1m3.9 0h.1',
  mouse: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zm7-3v4',
  reset: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  back: 'M21 12H3m8-8-8 8 8 8',
  next: 'M3 12h18m-8-8 8 8-8 8',
  up: 'M5 15l7-7 7 7',
  down: 'M5 9l7 7 7-7',
};

function Icon({ name }) {
  if (name === 'pool') return <span className="eight" aria-hidden="true">8</span>;
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>;
}

const tabs = ['About', 'Projects', 'Experience', 'Community', 'Contact'];
const actions = { talk: 'Talk to Taqi', pool: 'Play Taqi', gallery: 'Gallery', cues: 'Cue rack' };
const questions = ['about', 'work', 'bots', 'sports', 'projects', 'plane', 'farewell', 'community', 'hire'];

function Resume() {
  return <a className="resume" href={resumeUrl} target="_blank" rel="noreferrer">Résumé (PDF) ↗</a>;
}

function Contact() {
  return <div className="links">
    <a href="mailto:ttazwar@mun.ca">ttazwar@mun.ca ↗</a>
    <a href="https://www.linkedin.com/in/ttazwar/">LinkedIn ↗</a>
    <a href="https://github.com/taqitazwar">GitHub ↗</a>
  </div>;
}

function Portfolio({ tab, select }) {
  return <>
    <div className="identity">
      <img src="./profile-picture.jpg" alt="Taqi holding a custom keyboard" />
      <div><small>Software developer</small><h2 id="title">Taqi Tazwar</h2></div>
      <Resume />
    </div>
    <nav aria-label="Portfolio sections">
      {tabs.map(name => <button key={name} aria-pressed={name === tab} onClick={() => select(name)}>{name}</button>)}
    </nav>
    <section key={tab} className="entries" tabIndex="0" aria-label={tab}>
      {tab === 'About' && <>
        <p>I’m Taqi, a software developer in St. John’s, Newfoundland. I spent 2026 at <strong>CoLab Software</strong> building tools for engineers. Outside work, I collect stamps, love cars and play softball and footy.</p>
        <p>I’m looking for a full-time software development role after graduation and I’m open to relocating.</p>
        <Contact />
        <h3>Memorial University of Newfoundland</h3>
        {career.education.map(({ program, dates }) => <div className="degree" key={program}>{program}<span>{dates}</span></div>)}
        <h3>Tools I use</h3>
        <dl>{Object.entries(career.skills).map(([name, skills]) => <div key={name}><dt>{name}</dt><dd>{skills}</dd></div>)}</dl>
        <h3>Awards</h3>
        <p>2025 · Amazon Robotics Hackathon winner<br />2025 · NL Eats Food Forward Innovation Challenge, second prize<br />2019 · Daily Star High Achievers Award</p>
        <h3>Languages</h3><p>Bengali, English, Hindi, Urdu and intermediate Arabic.</p>
      </>}
      {tab === 'Projects' && <>
        <small>Commerce bots · Canada</small>
        <div className="bots">{bots.map(([name, value, text]) => <article key={name}>
          <h3>{name}</h3><strong>{value}</strong><p>{text}</p>
        </article>)}</div>
        <h3>Watch the demos</h3>
        <div className="demos">{projects.filter(project => project[3]).map(([name, , , demo]) =>
          <a key={demo} href={demo} target="_blank" rel="noreferrer" aria-label={`Watch ${name} on YouTube`}>
            <img loading="lazy" width="320" height="180" alt="" src={`./demos/${demo.split('/').pop()}.webp`} />
            <span>▶ &nbsp;{name}</span>
          </a>)}</div>
        <h3>Project notes &amp; code</h3>
      </>}
      {tab === 'Projects' && career.highlights.map(({ name, recognition, text, stack, repo }) => <article key={repo}>
        <small>{recognition}</small><h3>{name}</h3><p>{text}</p><p className="stack">{stack}</p>
        <a href={`https://github.com/taqitazwar/${repo}`}>{repo === 'AmazonRoboticsHackathon2025' ? 'Challenge kit' : 'GitHub'} ↗</a>
        {repo === 'AmazonRoboticsHackathon2025' && <a href={posts.robotics}>Team post ↗</a>}
        {repo === 'produceperfect' && <a href={posts.produce}>Award post ↗</a>}
      </article>)}
      {tab === 'Projects' && projects.map(([name, text, repo, demo]) => <article key={name}>
        <h3>{name}</h3><p>{text}</p>
        <a href={`https://github.com/taqitazwar/${repo}`}>GitHub ↗</a>
        {demo && <a href={demo}>Watch demo ↗</a>}
      </article>)}
      {tab === 'Experience' && career.roles.map(({ company, role, dates, location, bullets }) => <article key={company}>
        <small>{dates} · {location}</small><h3>{company}</h3><strong>{role}</strong>
        <ul>{bullets.map(item => <li key={item}>{item}</li>)}</ul>
      </article>)}
      {['Experience', 'Community'].includes(tab) && (tab === 'Experience' ? experience : community)
        .map(([name, sub, text]) => <article key={name}><small>{sub}</small><h3>{name}</h3><p>{text}</p></article>)}
      {tab === 'Contact' && <><h3>Let’s talk</h3><p>Based in St. John’s, NL, Canada. Open to relocating for a full-time software role after graduation. Email me about a team, a project or a game of pool.</p><Contact /></>}
    </section>
  </>;
}

export function Bartender({ score, portfolio, open }) {
  const [input, setInput] = useState('');
  const visits = useRef({ hello: 1 });
  const [current, setCurrent] = useState({ id: 'hello', answer: reply('hello', 0, score) });
  const scene = scenes[current.id];
  function ask(id) {
    const count = visits.current[id] || 0;
    visits.current[id] = count + 1;
    setCurrent({ id, answer: reply(id, count, score) });
    setInput('');
  }
  return <>
    <div><small>Ask me anything</small><h2 id="title">Taqi Tazwar</h2></div>
    <div className="transcript" key={current.id} aria-live="polite">
      <p className="answer">{current.answer}</p>
      {scene.contact && <div className="links">
        <Resume /><a href="mailto:ttazwar@mun.ca">Email Taqi ↗</a>
      </div>}
      {scene.tab && <button className="gold" onClick={() => portfolio(scene.tab)}>See {scene.tab.toLowerCase()} ↗</button>}
      {scene.photo !== undefined && <button className="gold" onClick={() => open('gallery', scene.photo)}>See the photo ↗</button>}
      {scene.play && <button className="gold" onClick={() => open('pool')}>Play pool</button>}
    </div>
    <div className="suggestions">
      {scene.next.map(id => <button key={id} onClick={() => ask(id)}>{scenes[id].label}</button>)}
      {current.id !== 'hello' && <button onClick={() => ask('hello')}>More topics</button>}
    </div>
    <form className="ask" onSubmit={e => {
      e.preventDefault();
      if (input.trim()) ask(topicFor(input));
    }}>
      <input aria-label="Ask the bartender" value={input} onChange={e => setInput(e.target.value)}
        autoComplete="off" maxLength="180" placeholder="Try “what’s on tap?”" />
      <button aria-label="Send" className="round" disabled={!input.trim()}><Icon name="next" /></button>
    </form>
  </>;
}

function Panel({ mode, close, portfolio, tab, select, prints, firstPrint, score, open, seen, see, take }) {
  const dialog = useRef(null);
  const [index, setIndex] = useState(wallPrints.includes(firstPrint) ? firstPrint : wallPrints[0]);
  const shown = artwork[index] || artwork[0];
  const { details: [title, subtitle, story], photo, alt, credit } = shown;
  const cue = cues[firstPrint];
  const wallCue = cueForPrint(index);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    if (mode === 'gallery') see(index);
    if (mode === 'resume') see(9);
  }, [mode, index, see]);
  return <dialog ref={dialog} className={mode} aria-labelledby="title" onCancel={e => { e.preventDefault(); close(); }}
    onClick={e => { if (e.target === dialog.current) close(); }}>
    <div className="paper">
      <button aria-label="Close" className="round close" onClick={close}><Icon name="close" /></button>
      {mode === 'portfolio' && <Portfolio tab={tab} select={select} />}
      {mode === 'talk' && <Bartender score={score} portfolio={portfolio} open={open} />}
      {mode === 'reward' && score.winner === 'you' && <>
        <small>Game won · CoLab Software</small>
        <h2 id="title">The OG Connect team</h2>
        <p>As promised! These are the people I worked with during my year at CoLab.</p>
        <img className="print" src={teamPhoto} alt="The original CoLab Connect team on a video call" />
      </>}
      {mode === 'rack' && <>
        <small>Right wall</small>
        <h2 id="title">Cue rack</h2>
        <p>Each cue stays locked until you view its walls. The résumé frees Tide. Both hackathons free Dragon.</p>
        <div className="rack">{cues.map((item, i) => {
          const ready = cueReady(item, seen);
          return <button key={item.id} className={ready ? '' : 'locked'} onClick={() => take(i)}>
            <i style={{ background: item.swatch }} />
            <span><b>{item.name}</b><small>{ready ? `Use at the table · ${item.unlocks}` : `Locked · ${item.unlocks}`}</small></span>
          </button>;
        })}</div>
      </>}
      {mode === 'locked' && cue && <>
        <small>Locked cue</small>
        <h2 id="title">{cue.name}</h2>
        <p>View {cue.unlocks} on the walls to unlock this cue. {seenCount(cue, seen)} of {cue.prints.length} seen.</p>
      </>}
      {mode === 'resume' && <>
        <small>Back wall · Résumé</small>
        <h2 id="title">Taqi Tazwar</h2>
        <img className="print resume-sheet" src={prints[9]} alt="Taqi Tazwar software developer résumé" />
        <p>Viewing this wall unlocks the Tide cue.</p>
        <a href={resumeUrl} target="_blank" rel="noreferrer">Open the PDF ↗</a>
      </>}
      {mode === 'gallery' && <>
        <img className="print" src={prints[index]} alt={alt || `${title} — illustrated print`} />
        <section aria-live="polite">
          <small>{wallPrints.indexOf(index) + 1} of {wallPrints.length}{wallCue ? ` · ${wallCue.name}` : ''}</small>
          <h2 id="title">{title}</h2><strong>{subtitle}</strong><p>{story}</p>
          {wallCue && <p>{cueReady(wallCue, seen) ? `The ${wallCue.name} cue is unlocked.` : `View ${wallCue.unlocks} to unlock the ${wallCue.name} cue.`}</p>}
          {photo && photo !== 'resume' && <a href={posts[photo]}>{credit || 'My LinkedIn post'} ↗</a>}
          <button className="wall-link" onClick={() => portfolio(index === 0 ? 'Experience' :
            [1, 2, 5, 6].includes(index) ? 'Projects' : 'Community')}>
            {index === 0 ? 'Work experience' : [1, 2, 5, 6].includes(index) ? 'Projects & video demos' : 'Volunteering & sports'} ↗
          </button>
          <div className="row">
            <button className="round" aria-label="Previous print" onClick={() => setIndex(wallPrints[(wallPrints.indexOf(index) + wallPrints.length - 1) % wallPrints.length])}><Icon name="back" /></button>
            <button className="round" aria-label="Next print" onClick={() => setIndex(wallPrints[(wallPrints.indexOf(index) + 1) % wallPrints.length])}><Icon name="next" /></button>
          </div>
        </section>
      </>}
    </div>
  </dialog>;
}

export function CueControls({ engine, score, putDown, talk, reward, walk, held }) {
  const cue = cues.find(item => item.id === held);
  const [asked, setAsked] = useState(false);
  const waiting = score.turn === 'taqi' && !score.winner;
  const ready = !score.winner && !score.moving && !waiting;
  const topic = questions[(score.duel ? Math.floor(score.shots / 2) : score.shots) % questions.length];
  return <>
    <button className="comment" onClick={talk} title="Talk to Taqi">
      <small><Icon name="talk" /> Ask Taqi</small>
      <span role="status">{ready && asked ? reply(topic, 0, score) : shotComment(score)}</span>
    </button>
    <div className="cue-controls">
      <div className="cue-extras">
        {ready && <button onClick={asked ? talk : () => setAsked(true)}>{asked ? 'Ask something else ↗' : `Ask: ${scenes[topic].label}`}</button>}
        {(!score.shots || score.winner) && <button onClick={() => engine.reset(!score.duel)}>{score.duel ? 'Play solo' : 'Play Taqi'}</button>}
      </div>
      <div className="cue-hint">
        <b>{score.duel ? `You ${score.you} : ${score.taqi} Taqi · First to ${goal}` : `${score.count}/15 sunk · ${score.shots} shots`}</b>
        <span>{cue ? `${cue.name} cue` : 'House cue'}</span>
        <span>{score.winner ? (score.winner === 'you' ? 'You win!' : 'Taqi wins') : waiting ? 'Taqi’s shot' : score.moving ? 'Your shot' : 'Tap felt to aim'}</span>
      </div>
      <div className="cue-walk">
        {['KeyW', 'KeyS'].map((key, i) => <button key={key} className="round" aria-label={i ? 'Walk back' : 'Walk forward'}
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); walk(key, true); }}
          onLostPointerCapture={() => walk(key, false)}><Icon name={i ? 'down' : 'up'} /></button>)}
      </div>
      <div className="cue-row">
        {score.winner ? <>
          {score.winner === 'you' && <button className="gold" onClick={reward}>See team photo</button>}
          <button className="pill" onClick={() => engine.reset()}>Rack again</button>
        </> : <>
          <label>Power <input type="range" min="1" max="100" defaultValue={engine.getPower()}
            onChange={e => engine.power(Number(e.target.value))} /></label>
          <button className="gold" disabled={!ready} onClick={engine.strike} title="Shoot (Space)">
            {waiting ? 'Taqi…' : score.moving ? 'Rolling…' : 'Shoot'}
          </button>
          <button className="round" aria-label="Rack again" title="Rack again" disabled={score.moving} onClick={() => engine.reset()}><Icon name="reset" /></button>
        </>}
        <button className="round" aria-label="Put down cue" title="Put down cue (Esc)" onClick={putDown}><Icon name="close" /></button>
      </div>
    </div>
  </>;
}

export default function Lounge() {
  const canvas = useRef(null), engine = useRef(null), pins = useRef({});
  const [mode, setMode] = useState('room');
  const [cueInHand, setCueInHand] = useState(false);
  const [prints, setPrints] = useState([]);
  const [firstPrint, setFirstPrint] = useState(0);
  const [failed, setFailed] = useState(false);
  const [sound, setSound] = useState(false);
  const [tab, select] = useState('About');
  const [score, setScore] = useState({ ...newMatch(), shots: 0, count: 0 });
  const [seen, setSeen] = useState([]);
  const [held, setHeld] = useState(null);
  const seenRef = useRef([]);
  const see = useCallback(index => {
    if (seenRef.current.includes(index)) return;
    seenRef.current = [...seenRef.current, index];
    setSeen(seenRef.current);
  }, []);
  const take = useCallback(index => {
    const cue = cues[index];
    if (!cue) return;
    if (!cueReady(cue, seenRef.current)) {
      setFirstPrint(index);
      setMode('locked');
      return;
    }
    setHeld(cue.id);
    setCueInHand(true);
    setMode('room');
  }, []);
  const open = useCallback((value, index = 0) => {
    if (value === 'pool') {
      setCueInHand(true);
      setMode('room');
      return;
    }
    if (value === 'cue') {
      take(index);
      return;
    }
    if (value === 'cues') {
      setMode('rack');
      return;
    }
    if (value === 'gallery' && index === 9) {
      see(9);
      setMode('resume');
      return;
    }
    if (value === 'gallery') see(wallPrints.includes(index) ? index : 0);
    setFirstPrint(value === 'gallery' && !wallPrints.includes(index) ? 0 : index);
    setMode(value);
  }, [see, take]);
  const portfolio = (name = 'About') => { select(name); open('portfolio'); };
  useEffect(() => {
    let active = true;
    function fallback(error) {
      if (!active) return;
      console.error('Pool hall unavailable; switching to the text portfolio.', error);
      engine.current?.dispose();
      engine.current = null;
      setFailed(true);
      setMode('room');
    }
    async function load() {
      try {
        if (!window.WebGL2RenderingContext) throw new Error('WebGL 2 is not available');
        const [module] = await Promise.all([
          import('./engine'), document.fonts.load('400 32px Yellowtail'), document.fonts.load('600 32px Oswald'),
        ]);
        if (!active) return;
        const pictures = await module.loadPictures();
        if (active) engine.current = module.mountRoom(canvas.current, pins.current, open, setScore, setPrints, fallback, pictures);
      } catch (error) {
        fallback(error);
      }
    }
    load();
    return () => { active = false; engine.current?.dispose(); };
  }, [open]);
  useEffect(() => {
    engine.current?.setMode(mode, cueInHand);
    function escape(e) {
      if (mode === 'room' && e.key === 'Escape') setCueInHand(false);
    }
    window.addEventListener('keydown', escape);
    engine.current?.unlock(unlockedCues(seen));
    engine.current?.equip(held);
    return () => window.removeEventListener('keydown', escape);
  }, [mode, cueInHand, prints, seen, held]);
  async function toggleSound() {
    try {
      await engine.current.audio.toggle(!sound);
      setSound(!sound);
    } catch (error) {
      console.warn('Audio unavailable on this device.', error);
    }
  }
  if (failed) return <main className="fallback"><div className="paper">
    <small>Text portfolio · 3D view unavailable</small><Portfolio tab={tab} select={select} />
  </div></main>;
  return <main className={cueInHand ? 'holding-cue' : ''}>
    <canvas ref={canvas} aria-label="Taqi’s billiards room. Drag to look, WASD to walk, E to interact. With the cue, aim on the felt or use left and right arrows, Space to shoot, Escape to put it down." />
    <div className="shade" />
    <div hidden={mode !== 'room'}>
      <header>
        <button className="brand" onClick={() => engine.current?.resetView()} aria-label="Taqi Tazwar — reset room view">
          <Icon name="pool" /><span><h1>Taqi Tazwar</h1><small>Software developer</small></span>
        </button>
        <div className="row">
          {!!prints.length && <button className="round" aria-label={sound ? 'Mute sound' : 'Enable sound'} aria-pressed={sound} onClick={toggleSound}><Icon name={sound ? 'sound' : 'mute'} /></button>}
          <button className="pill" onClick={() => portfolio()}><Icon name="menu" />About me</button>
          <Resume />
        </div>
      </header>
      {!prints.length && <div className="loading">Opening the pool hall…</div>}
      <div className="pins" hidden={cueInHand} style={{ visibility: prints.length ? 'visible' : 'hidden' }}>
        {Object.entries(actions).map(([name, label]) => <button key={name} ref={el => { pins.current[name] = el; }}
          className={`pin ${name}`} onClick={() => open(name)}><Icon name={name} />{name === 'pool' && (score.shots || !score.duel) ? 'Back to table' : label}</button>)}
      </div>
      <footer hidden={cueInHand}>
        <span>{[...'WASD'].map(k => <kbd key={k}>{k}</kbd>)} Move</span>
        <span><Icon name="mouse" /> Drag to look</span>
        <span><kbd>E</kbd> Interact</span>
      </footer>
      <div className="touch">
        <div className="row">{['KeyW', 'KeyS'].map((key, i) => <button key={key} className="round" aria-label={i ? 'Walk back' : 'Walk forward'}
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); engine.current?.hold(key, true); }}
          onLostPointerCapture={() => engine.current?.hold(key, false)}><Icon name={i ? 'down' : 'up'} /></button>)}</div>
        <span>{cueInHand ? 'Walk' : 'Drag to look'}</span>
        <button className="round" aria-label="Reset view" onClick={() => engine.current?.resetView()}><Icon name="reset" /></button>
      </div>
      {cueInHand && <CueControls key={`${score.duel}-${score.shots}`} engine={engine.current} score={score} held={held}
        putDown={() => setCueInHand(false)} talk={() => open('talk')} reward={() => open('reward')}
        walk={(key, pressed) => engine.current?.hold(key, pressed)} />}
    </div>
    {mode !== 'room' && <Panel key={`${mode}-${firstPrint}`} mode={mode} tab={tab} select={select} portfolio={portfolio} prints={prints} firstPrint={firstPrint} score={score} open={open} seen={seen} see={see} take={take} close={() => open('room')} />}
  </main>;
}
