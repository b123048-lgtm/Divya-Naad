import { useEffect, useMemo, useRef, useState } from 'react';
import { AudioLines, CircleHelp, Flower2, Headphones, Minus, Moon, Pause, Play, Plus, RotateCcw, Settings2, Volume2, VolumeX } from 'lucide-react';

const MANTRAS = [
  { id: 'sita', name: 'Sita Ram', script: '॥ सीताराम ॥', spoken: 'Sita Ram', subtitle: 'A name filled with love and grace', theme: 'lotus' },
  { id: 'shiva', name: 'Om Namah Shivaya', script: 'ॐ नमः शिवाय', spoken: 'Om Namah Shivaya', subtitle: 'A prayer to the auspicious one', theme: 'shiva' },
  { id: 'vishnu', name: 'Om Namo Bhagavate Vasudevaya', script: 'ॐ नमो भगवते वासुदेवाय', spoken: 'Om Namo Bhagavate Vasudevaya', subtitle: 'A prayer of surrender and devotion', theme: 'cosmic' },
  { id: 'hare', name: 'Hare Krishna', script: 'हरे कृष्ण हरे कृष्ण', spoken: 'Hare Krishna, Hare Krishna', subtitle: 'A melody of devotion', theme: 'cosmic' },
  { id: 'ganesh', name: 'Om Gan Ganapataye Namah', script: 'ॐ गं गणपतये नमः', spoken: 'Om Gam Ganapataye Namah', subtitle: 'A prayer for an auspicious beginning', theme: 'lotus' },
];

function useAmbientCanvas(canvasRef, theme) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf = 0, width = 0, height = 0, tick = 0;
    let particles = [];
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.7);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = width * dpr; canvas.height = height * dpr;
      canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = Array.from({ length: Math.min(75, Math.floor(width / 6)) }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        r: Math.random() * 1.8 + .35, speed: Math.random() * .23 + .06,
        phase: Math.random() * Math.PI * 2, drift: Math.random() * .35 - .17
      }));
    };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      tick += .004;
      const palette = theme === 'shiva' ? ['#071522', '#15344a', '#8dc7d0'] : theme === 'cosmic' ? ['#100d27', '#31234e', '#e3b978'] : ['#111326', '#392642', '#e7bf83'];
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, palette[0]); g.addColorStop(.55, palette[1]); g.addColorStop(1, '#080d18');
      ctx.fillStyle = g; ctx.fillRect(0, 0, width, height);
      // Soft, slowly breathing pools of light.
      for (let i = 0; i < 3; i++) {
        const x = width * (.2 + i * .3) + Math.sin(tick * 1.4 + i * 2) * 55;
        const y = height * (.34 + (i % 2) * .28) + Math.cos(tick + i) * 35;
        const radius = Math.min(width, height) * (.27 + Math.sin(tick * 2 + i) * .025);
        const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, palette[2] + '20'); glow.addColorStop(1, palette[2] + '00');
        ctx.fillStyle = glow; ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
      }
      // A fine field of drifting devotional light.
      particles.forEach(p => {
        p.y -= p.speed; p.x += Math.sin(tick * 3 + p.phase) * .18 + p.drift * .12;
        if (p.y < -5) { p.y = height + 5; p.x = Math.random() * width; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = palette[2] + Math.round((.25 + (Math.sin(tick * 5 + p.phase) + 1) * .24) * 255).toString(16).padStart(2, '0');
        ctx.fill();
      });
      // Delicate mandala rings.
      ctx.save(); ctx.translate(width / 2, height * .43); ctx.rotate(tick * .12);
      const radius = Math.min(width * .32, height * .22);
      ctx.strokeStyle = palette[2] + '13'; ctx.lineWidth = 1;
      for (let ring = 1; ring <= 4; ring++) {
        ctx.beginPath(); ctx.arc(0, 0, radius * ring / 4, 0, Math.PI * 2); ctx.stroke();
      }
      for (let i = 0; i < 24; i++) {
        ctx.rotate(Math.PI / 12); ctx.beginPath(); ctx.ellipse(0, -radius * .57, radius * .12, radius * .39, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [canvasRef, theme]);
}

export default function App() {
  const [selectedId, setSelectedId] = useState('sita');
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(108);
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState('');
  const [rate, setRate] = useState(0.82);
  const [muted, setMuted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);
  const canvasRef = useRef(null);
  const timerRef = useRef(null);
  const utteranceRef = useRef(null);
  const playingRef = useRef(false);
  const mantra = useMemo(() => MANTRAS.find(m => m.id === selectedId) || MANTRAS[0], [selectedId]);
  useAmbientCanvas(canvasRef, mantra.theme);

  useEffect(() => { playingRef.current = playing; }, [playing]);
  useEffect(() => {
    const load = () => {
      const voices = window.speechSynthesis?.getVoices() || [];
      setVoiceReady(voices.length > 0);
      if (!voice && voices.length) {
        const preferred = voices.find(v => /^en-IN/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang));
        if (preferred) setVoice(preferred.name);
      }
    };
    load(); window.speechSynthesis?.addEventListener?.('voiceschanged', load);
    return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', load);
  }, [voice]);

  const stop = () => {
    playingRef.current = false; setPlaying(false);
    clearTimeout(timerRef.current);
    window.speechSynthesis?.cancel();
  };
  const speakNext = () => {
    if (!playingRef.current) return;
    const utterance = new SpeechSynthesisUtterance(mantra.spoken);
    const selectedVoice = window.speechSynthesis.getVoices().find(v => v.name === voice);
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = rate; utterance.pitch = 0.94; utterance.volume = muted ? 0 : 1;
    utterance.onend = () => {
      if (!playingRef.current) return;
      setCount(c => c + 1);
      timerRef.current = window.setTimeout(speakNext, 650);
    };
    utterance.onerror = (event) => {
      if (event.error !== 'canceled' && event.error !== 'interrupted') stop();
    };
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };
  const start = () => {
    if (!('speechSynthesis' in window)) { alert('Speech playback is not supported in this browser. Please try Chrome or Safari.'); return; }
    window.speechSynthesis.cancel(); playingRef.current = true; setPlaying(true);
    timerRef.current = window.setTimeout(speakNext, 120);
  };
  const toggle = () => playing ? stop() : start();
  const chooseMantra = id => { stop(); setSelectedId(id); setCount(0); setShowLibrary(false); };
  useEffect(() => () => { clearTimeout(timerRef.current); window.speechSynthesis?.cancel(); }, []);
  const progress = Math.min(100, (count / target) * 100);
  const voices = typeof window !== 'undefined' && window.speechSynthesis ? window.speechSynthesis.getVoices() : [];

  return <main className="app-shell">
    <canvas className="ambient-canvas" ref={canvasRef} aria-hidden="true" />
    <div className="vignette" />
    <header className="topbar">
      <a className="brand" href="#" aria-label="Divya Naad home"><span className="brand-mark">ॐ</span><span>DIVYA <b>NAAD</b><small>A MOMENT OF DEVOTION</small></span></a>
      <button className="icon-button" onClick={() => setShowSettings(v => !v)} aria-label="Settings"><Settings2 size={19}/></button>
    </header>

    <section className="main-content">
      <div className="eyebrow"><span className="eyebrow-line"/> YOUR QUIET SPACE <span className="eyebrow-line"/></div>
      <div className="deity-glow"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="lotus-symbol"><Flower2 size={48} strokeWidth={1}/></div><span className="om-symbol">ॐ</span></div>
      <p className="mantra-script" lang="hi">{mantra.script}</p>
      <h1>{mantra.name}</h1>
      <p className="mantra-subtitle">{mantra.subtitle}</p>

      <div className="count-panel">
        <div className="count-heading"><span>YOUR JAAP</span><span>{target} REPETITIONS</span></div>
        <div className="count-number">{count.toLocaleString('en-IN')}</div>
        <div className="progress-track"><div className="progress-fill" style={{width: progress + '%'}}/></div>
        <div className="count-foot"><span>{Math.round(progress)}% complete</span><span>{Math.max(0, target-count)} remaining</span></div>
      </div>

      <div className="player">
        <button className="secondary-control" onClick={() => setCount(c => Math.max(0, c - 1))} aria-label="Decrease count"><Minus size={17}/></button>
        <button className="play-control" onClick={toggle} aria-label={playing ? 'Pause chanting' : 'Start chanting'}>{playing ? <Pause size={25} fill="currentColor"/> : <Play size={25} fill="currentColor"/>}</button>
        <button className="secondary-control" onClick={() => setCount(c => c + 1)} aria-label="Add one count"><Plus size={17}/></button>
      </div>
      <p className="player-status"><span className={playing ? 'status-dot active' : 'status-dot'}/>{playing ? 'CHANTING IN PROGRESS' : 'TAKE A BREATH · BEGIN WHEN READY'}</p>

      <button className="library-trigger" onClick={() => setShowLibrary(v => !v)}><AudioLines size={17}/> Choose a mantra <span>⌄</span></button>
      {showLibrary && <div className="mantra-library">{MANTRAS.map(item => <button key={item.id} className={'mantra-option ' + (item.id === selectedId ? 'selected' : '')} onClick={() => chooseMantra(item.id)}><span><b>{item.name}</b><small>{item.script}</small></span><span>{item.id === selectedId ? '✓' : '›'}</span></button>)}</div>}

      <div className="bottom-tools">
        <button onClick={() => setCount(0)}><RotateCcw size={15}/> Reset count</button>
        <button onClick={() => setMuted(v => !v)}>{muted ? <VolumeX size={15}/> : <Volume2 size={15}/>} {muted ? 'Unmute' : 'Mute voice'}</button>
        <button onClick={() => setShowSettings(v => !v)}><Headphones size={15}/> Voice</button>
      </div>
      {showSettings && <div className="settings-panel">
        <div className="settings-title"><span>CHANTING SETTINGS</span><button onClick={() => setShowSettings(false)}>Close</button></div>
        <label>Voice<select value={voice} onChange={e => setVoice(e.target.value)}>{voices.map(v => <option key={v.name} value={v.name}>{v.name} · {v.lang}</option>)}</select></label>
        <label>Chanting pace <span>{rate.toFixed(2)}×</span><input type="range" min=".65" max="1.1" step=".05" value={rate} onChange={e => setRate(Number(e.target.value))}/></label>
        <p className="settings-note">Voice quality depends on the voices installed on your device. Keep this page open while chanting; mobile browsers may pause speech when the screen locks.</p>
      </div>}
      <p className="gentle-note">Breathe in peace. Breathe out gratitude.</p>
    </section>
    <footer><span>ॐ शान्तिः शान्तिः शान्तिः</span><span>MADE FOR MINDFUL MOMENTS</span></footer>
  </main>;
}