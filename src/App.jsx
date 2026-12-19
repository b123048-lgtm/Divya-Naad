import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AudioLines, Check, Flower2, Headphones, Minus, Pause, Play, Plus, RotateCcw, Settings2, Square, Volume2, VolumeX } from 'lucide-react';

const MANTRAS = [
  { id: 'sita', name: 'Sita Ram', script: '॥ सीताराम ॥', spoken: 'Sita Ram', subtitle: 'A name filled with love and grace', theme: 'lotus' },
  { id: 'shiva', name: 'Om Namah Shivaya', script: 'ॐ नमः शिवाय', spoken: 'Om Namah Shivaya', subtitle: 'A prayer to the auspicious one', theme: 'shiva' },
  { id: 'vishnu', name: 'Om Namo Bhagavate Vasudevaya', script: 'ॐ नमो भगवते वासुदेवाय', spoken: 'Om Namo Bhagavate Vasudevaya', subtitle: 'A prayer of surrender and devotion', theme: 'cosmic' },
  { id: 'hare', name: 'Hare Krishna', script: 'हरे कृष्ण हरे कृष्ण', spoken: 'Hare Krishna, Hare Krishna', subtitle: 'A melody of devotion', theme: 'cosmic' },
  { id: 'ganesh', name: 'Om Gan Ganapataye Namah', script: 'ॐ गं गणपतये नमः', spoken: 'Om Gam Ganapataye Namah', subtitle: 'A prayer for an auspicious beginning', theme: 'lotus' },
];

const STORAGE_KEY = 'divya-naad-preferences-v2';
const TARGETS = [11, 27, 54, 108, 216];

function readSaved() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      selectedId: MANTRAS.some(m => m.id === value.selectedId) ? value.selectedId : 'sita',
      count: Number.isInteger(value.count) && value.count >= 0 ? value.count : 0,
      target: Number.isInteger(value.target) && value.target > 0 ? Math.min(value.target, 100000) : 108,
      rate: Number.isFinite(value.rate) ? Math.min(1.1, Math.max(.65, value.rate)) : .82,
      muted: Boolean(value.muted),
    };
  } catch {
    return { selectedId: 'sita', count: 0, target: 108, rate: .82, muted: false };
  }
}

function useAmbientCanvas(canvasRef, theme) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0, width = 0, height = 0, tick = 0;
    let particles = [];
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = Array.from({ length: Math.min(65, Math.floor(width / 7)) }, () => ({
        x: Math.random() * width, y: Math.random() * height, r: Math.random() * 1.6 + .35,
        speed: Math.random() * .2 + .05, phase: Math.random() * Math.PI * 2, drift: Math.random() * .3 - .15,
      }));
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      tick += reduceMotion ? 0 : .004;
      const palette = theme === 'shiva' ? ['#071522', '#15344a', '#8dc7d0'] : theme === 'cosmic' ? ['#100d27', '#31234e', '#e3b978'] : ['#111326', '#392642', '#e7bf83'];
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, palette[0]); gradient.addColorStop(.55, palette[1]); gradient.addColorStop(1, '#080d18');
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 3; i++) {
        const x = width * (.2 + i * .3) + Math.sin(tick * 1.4 + i * 2) * 55;
        const y = height * (.34 + (i % 2) * .28) + Math.cos(tick + i) * 35;
        const radius = Math.min(width, height) * (.27 + Math.sin(tick * 2 + i) * .025);
        const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, palette[2] + '20'); glow.addColorStop(1, palette[2] + '00');
        ctx.fillStyle = glow; ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      particles.forEach(p => {
        if (!reduceMotion) {
          p.y -= p.speed; p.x += Math.sin(tick * 3 + p.phase) * .18 + p.drift * .12;
          if (p.y < -5) { p.y = height + 5; p.x = Math.random() * width; }
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = palette[2] + '70'; ctx.fill();
      });
      ctx.save(); ctx.translate(width / 2, height * .43); ctx.rotate(tick * .12);
      const radius = Math.min(width * .32, height * .22);
      ctx.strokeStyle = palette[2] + '13'; ctx.lineWidth = 1;
      for (let ring = 1; ring <= 4; ring++) { ctx.beginPath(); ctx.arc(0, 0, radius * ring / 4, 0, Math.PI * 2); ctx.stroke(); }
      for (let i = 0; i < 24; i++) { ctx.rotate(Math.PI / 12); ctx.beginPath(); ctx.ellipse(0, -radius * .57, radius * .12, radius * .39, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
      if (!reduceMotion) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [canvasRef, theme]);
}

export default function App() {
  const saved = useMemo(readSaved, []);
  const [selectedId, setSelectedId] = useState(saved.selectedId);
  const [count, setCount] = useState(saved.count);
  const countRef = useRef(saved.count);
  const [target, setTarget] = useState(saved.target);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [voice, setVoice] = useState('');
  const [rate, setRate] = useState(saved.rate);
  const [muted, setMuted] = useState(saved.muted);
  const [showSettings, setShowSettings] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [voices, setVoices] = useState([]);
  const [notice, setNotice] = useState('');
  const canvasRef = useRef(null);
  const timerRef = useRef(null);
  const utteranceRef = useRef(null);
  const playingRef = useRef(false);
  const pausedRef = useRef(false);
  const mantra = useMemo(() => MANTRAS.find(m => m.id === selectedId) || MANTRAS[0], [selectedId]);
  useAmbientCanvas(canvasRef, mantra.theme);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ selectedId, count, target, rate, muted })); } catch { /* Storage can be unavailable in private browsing. */ }
  }, [selectedId, count, target, rate, muted]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const load = () => {
      const available = window.speechSynthesis.getVoices();
      setVoices(available);
      setVoice(current => current || available.find(v => /^en-IN/i.test(v.lang))?.name || available.find(v => /^en/i.test(v.lang))?.name || available[0]?.name || '');
    };
    load();
    window.speechSynthesis.addEventListener?.('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', load);
  }, []);

  const stop = useCallback(() => {
    playingRef.current = false; pausedRef.current = false;
    clearTimeout(timerRef.current);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setPlaying(false); setPaused(false);
  }, []);

  const speakNext = useCallback(() => {
    if (!playingRef.current || pausedRef.current) return;
    const utterance = new SpeechSynthesisUtterance(mantra.spoken);
    const selectedVoice = window.speechSynthesis.getVoices().find(v => v.name === voice);
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = rate; utterance.pitch = .94; utterance.volume = muted ? 0 : 1;
    utterance.onend = () => {
      if (!playingRef.current || pausedRef.current) return;
      const next = Math.min(countRef.current + 1, target);
      countRef.current = next;
      setCount(next);
      if (next >= target) {
        playingRef.current = false; pausedRef.current = false;
        setPlaying(false); setPaused(false);
        setNotice('Your jaap sankalp is complete. May peace stay with you.');
        if (navigator.vibrate) navigator.vibrate([80, 60, 120]);
      } else {
        timerRef.current = window.setTimeout(speakNext, 650);
      }
    };
    utterance.onerror = event => {
      if (event.error !== 'canceled' && event.error !== 'interrupted') {
        playingRef.current = false; setPlaying(false); setPaused(false);
        setNotice('Voice playback stopped. Please tap play to try again.');
      }
    };
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [mantra, voice, rate, muted, target]);

  const start = () => {
    if (!('speechSynthesis' in window)) { setNotice('This browser does not support spoken chanting. Try a recent version of Chrome or Safari.'); return; }
    if (countRef.current >= target) { countRef.current = 0; setCount(0); }
    setNotice('');
    window.speechSynthesis.cancel();
    playingRef.current = true; pausedRef.current = false;
    setPlaying(true); setPaused(false);
    timerRef.current = window.setTimeout(speakNext, 120);
  };
  const togglePlayback = () => {
    if (!playing) { start(); return; }
    if (paused) {
      pausedRef.current = false; window.speechSynthesis.resume(); setPaused(false);
    } else {
      pausedRef.current = true; window.speechSynthesis.pause(); setPaused(true);
    }
  };
  const chooseMantra = id => { stop(); setSelectedId(id); countRef.current = 0; setCount(0); setNotice(''); setShowLibrary(false); };
  const adjustCount = amount => { const next = Math.max(0, Math.min(100000, countRef.current + amount)); countRef.current = next; setCount(next); setNotice(''); if (next >= target && playingRef.current) stop(); };
  const progress = Math.min(100, (count / target) * 100);

  useEffect(() => () => {
    clearTimeout(timerRef.current);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  return <main className="app-shell">
    <canvas className="ambient-canvas" ref={canvasRef} aria-hidden="true" />
    <div className="vignette" />
    <header className="topbar">
      <a className="brand" href="#home" aria-label="Divya Naad home"><span className="brand-mark">ॐ</span><span>DIVYA <b>NAAD</b><small>A MOMENT OF DEVOTION</small></span></a>
      <button className="icon-button" onClick={() => setShowSettings(v => !v)} aria-label="Open chanting settings" aria-expanded={showSettings}><Settings2 size={19}/></button>
    </header>

    <section className="main-content" id="home">
      <div className="eyebrow"><span className="eyebrow-line"/> YOUR QUIET SPACE <span className="eyebrow-line"/></div>
      <div className="deity-glow"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="lotus-symbol"><Flower2 size={48} strokeWidth={1}/></div><span className="om-symbol">ॐ</span></div>
      <p className="mantra-script" lang="hi">{mantra.script}</p>
      <h1>{mantra.name}</h1>
      <p className="mantra-subtitle">{mantra.subtitle}</p>

      <section className="count-panel" aria-label="Jaap progress">
        <div className="count-heading"><span>YOUR JAAP</span><span>TARGET · {target}</span></div>
        <div className="count-number" aria-live="polite">{count.toLocaleString('en-IN')}</div>
        <div className="progress-track" role="progressbar" aria-label="Jaap progress" aria-valuemin="0" aria-valuemax={target} aria-valuenow={Math.min(count, target)}><div className="progress-fill" style={{width: progress + '%'}}/></div>
        <div className="count-foot"><span>{Math.round(progress)}% complete</span><span>{Math.max(0, target-count).toLocaleString('en-IN')} remaining</span></div>
      </section>

      <div className="player">
        <button className="secondary-control" onClick={() => adjustCount(-1)} aria-label="Decrease count"><Minus size={17}/></button>
        <button className="play-control" onClick={togglePlayback} aria-label={playing ? (paused ? 'Resume chanting' : 'Pause chanting') : 'Start chanting'}>{playing && !paused ? <Pause size={25} fill="currentColor"/> : <Play size={25} fill="currentColor"/>}</button>
        <button className="secondary-control" onClick={() => adjustCount(1)} aria-label="Add one count"><Plus size={17}/></button>
      </div>
      <p className="player-status"><span className={playing && !paused ? 'status-dot active' : 'status-dot'}/>{playing ? (paused ? 'CHANTING PAUSED' : 'CHANTING IN PROGRESS') : count >= target ? 'JAAP TARGET COMPLETED' : 'TAKE A BREATH · BEGIN WHEN READY'}</p>

      <div className="session-actions">
        <button className="stop-control" onClick={stop} disabled={!playing}><Square size={13} fill="currentColor"/> Stop session</button>
        <button className="library-trigger" onClick={() => setShowLibrary(v => !v)} aria-expanded={showLibrary}><AudioLines size={17}/> Choose a mantra <span>⌄</span></button>
      </div>
      {showLibrary && <div className="mantra-library">{MANTRAS.map(item => <button key={item.id} className={'mantra-option ' + (item.id === selectedId ? 'selected' : '')} onClick={() => chooseMantra(item.id)}><span><b>{item.name}</b><small>{item.script}</small></span><span>{item.id === selectedId ? <Check size={16}/> : '›'}</span></button>)}</div>}

      <div className="bottom-tools">
        <button onClick={() => { stop(); countRef.current = 0; setCount(0); setNotice(''); }}><RotateCcw size={15}/> Reset count</button>
        <button onClick={() => setMuted(v => !v)}>{muted ? <VolumeX size={15}/> : <Volume2 size={15}/>} {muted ? 'Unmute' : 'Mute voice'}</button>
        <button onClick={() => setShowSettings(v => !v)}><Headphones size={15}/> Voice & target</button>
      </div>
      {showSettings && <section className="settings-panel" aria-label="Chanting settings">
        <div className="settings-title"><span>CHANTING SETTINGS</span><button onClick={() => setShowSettings(false)}>Close</button></div>
        <label>Jaap target<select value={TARGETS.includes(target) ? target : 'custom'} onChange={e => { stop(); if (e.target.value !== 'custom') setTarget(Number(e.target.value)); }}><option value="11">11 repetitions</option><option value="27">27 repetitions</option><option value="54">54 repetitions</option><option value="108">108 repetitions</option><option value="216">216 repetitions</option><option value="custom">Custom target…</option></select></label>
        {!TARGETS.includes(target) && <label>Custom repetitions<input type="number" min="1" max="100000" value={target} onChange={e => { stop(); setTarget(Math.max(1, Math.min(100000, Number(e.target.value) || 1))); }}/></label>}
        <label>Voice<select value={voice} onChange={e => { stop(); setVoice(e.target.value); }}><option value="">Device default</option>{voices.map(v => <option key={v.name + v.lang} value={v.name}>{v.name} · {v.lang}</option>)}</select></label>
        <label>Chanting pace <span>{rate.toFixed(2)}×</span><input type="range" min=".65" max="1.1" step=".05" value={rate} onChange={e => setRate(Number(e.target.value))}/></label>
        <p className="settings-note">Your mantra, count, target and preferences are saved on this device. Voice quality depends on the voices installed on your device. Keep this page open while chanting; mobile browsers may pause speech when the screen locks.</p>
      </section>}
      {notice && <p className="notice" role="status">{notice}</p>}
      <p className="gentle-note">Breathe in peace. Breathe out gratitude.</p>
    </section>
    <footer><span>ॐ शान्तिः शान्तिः शान्तिः</span><span>MADE FOR MINDFUL MOMENTS</span></footer>
  </main>;
}
