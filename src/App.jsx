import { useEffect, useMemo, useRef, useState } from 'react';
import { AudioLines, Check, Flower2, Headphones, Minus, Pause, Play, Plus, RotateCcw, Settings2, Square } from 'lucide-react';

const MANTRAS = [
  { id: 'sita', name: 'Sita Ram', script: '॥ सीताराम ॥', spoken: 'Sita Ram', subtitle: 'A name filled with love and grace', theme: 'lotus' },
  { id: 'shiva', name: 'Om Namah Shivaya', script: 'ॐ नमः शिवाय', spoken: 'Om Namah Shivaya', subtitle: 'A prayer to the auspicious one', theme: 'shiva' },
  { id: 'vishnu', name: 'Om Namo Bhagavate Vasudevaya', script: 'ॐ नमो भगवते वासुदेवाय', spoken: 'Om Namo Bhagavate Vasudevaya', subtitle: 'A prayer of surrender and devotion', theme: 'cosmic' },
  { id: 'hare', name: 'Hare Krishna', script: 'हरे कृष्ण हरे कृष्ण', spoken: 'Hare Krishna, Hare Krishna', subtitle: 'A melody of devotion', theme: 'cosmic' },
  { id: 'ganesh', name: 'Om Gan Ganapataye Namah', script: 'ॐ गं गणपतये नमः', spoken: 'Om Gam Ganapataye Namah', subtitle: 'A prayer for an auspicious beginning', theme: 'lotus' },
];

const STORAGE_KEY = 'divya-naad-preferences-v3';
const TARGETS = [11, 27, 54, 64, 108, 216];
const DEFAULT_VIDEO_SETTINGS = { sita: { url: 'https://www.youtube.com/shorts/BteGkaDRUXg', japamsPerVideo: 1 }, shiva: { url: '', japamsPerVideo: 1 }, vishnu: { url: '', japamsPerVideo: 1 }, hare: { url: '', japamsPerVideo: 1 }, ganesh: { url: '', japamsPerVideo: 1 } };

function getYoutubeVideoId(value) {
  if (!value || typeof value !== 'string') return '';
  try {
    const url = new URL(value.trim());
    const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '');
    if (host === 'youtu.be') return url.pathname.split('/').filter(Boolean)[0] || '';
    if (host.endsWith('youtube.com')) {
      if (url.pathname === '/watch') return url.searchParams.get('v') || '';
      const parts = url.pathname.split('/').filter(Boolean);
      if (['shorts', 'embed', 'live'].includes(parts[0])) return parts[1] || '';
    }
  } catch { return ''; }
  return '';
}

function readSaved() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem('divya-naad-preferences-v2') || '{}');
    return {
      selectedId: MANTRAS.some(m => m.id === value.selectedId) ? value.selectedId : 'sita',
      count: Number.isInteger(value.count) && value.count >= 0 ? value.count : 0,
      target: Number.isInteger(value.target) && value.target > 0 ? Math.min(value.target, 100000) : 108,
      videoSettings: Object.fromEntries(MANTRAS.map(m => { const v = value.videoSettings?.[m.id] || {}; return [m.id, { url: typeof v.url === 'string' ? v.url : DEFAULT_VIDEO_SETTINGS[m.id].url, japamsPerVideo: Number.isInteger(v.japamsPerVideo) && v.japamsPerVideo > 0 ? Math.min(v.japamsPerVideo, 1000) : 1 }]; })),
    };
  } catch {
    return { selectedId: 'sita', count: 0, target: 108, videoSettings: DEFAULT_VIDEO_SETTINGS };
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
  const [videoSettings, setVideoSettings] = useState(saved.videoSettings || DEFAULT_VIDEO_SETTINGS);
  const targetRef = useRef(saved.target);
  targetRef.current = target;
  const playingRef = useRef(false);
  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const mantraRef = useRef(saved.selectedId);
  mantraRef.current = selectedId;
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [notice, setNotice] = useState('');
  const canvasRef = useRef(null);
  const youtubeFrameRef = useRef(null);
  const [youtubeReady, setYoutubeReady] = useState(false);
  const [listening, setListening] = useState(false);
  const [lastHeard, setLastHeard] = useState('');
  const mantra = useMemo(() => MANTRAS.find(m => m.id === selectedId) || MANTRAS[0], [selectedId]);
  useAmbientCanvas(canvasRef, mantra.theme);

  const stopRecognition = () => {
    shouldListenRef.current = false;
    try { recognitionRef.current?.stop(); } catch { /* Recognition may already be stopped. */ }
    setListening(false);
  };

  const startRecognition = () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      setNotice('Automatic counting is not supported in this browser. Please use the latest Google Chrome. You can still use the + button to count manually.');
      return false;
    }
    shouldListenRef.current = true;
    try {
      recognition.start();
      return true;
    } catch (error) {
      if (error?.name === 'InvalidStateError') return true;
      shouldListenRef.current = false;
      setNotice('Could not start microphone recognition. Please allow microphone access in your browser and try again.');
      return false;
    }
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return undefined;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;
    recognition.lang = 'en-IN';
    recognitionRef.current = recognition;

    recognition.onstart = () => setListening(true);
    recognition.onresult = event => {
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = Array.from(result).map(item => item.transcript || '').join(' | ').trim();
        if (transcript) setLastHeard(transcript.slice(0, 180));
        if (!result.isFinal) continue;
        const variants = {
          sita: ['sita ram', 'seeta ram', 'sita raam', 'seeta raam', 'sita rama', 'seeta rama', 'shri ram', 'shree ram'],
          shiva: ['om namah shivaya', 'om nama shivaya', 'om namaha shivaya', 'om namah shivay'],
          vishnu: ['om namo bhagavate vasudevaya', 'om namo bhagawate vasudevaya', 'om namo bhagavate basudevaya'],
          hare: ['hare krishna', 'hare krishna hare krishna', 'hare krishn'],
          ganesh: ['om gam ganapataye namah', 'om gan ganapataye namah', 'om gum ganapataye namah', 'om ganapataye namah'],
        };
        const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\\s+/g, ' ');
        const phraseOptions = Array.from(result).map(item => normalize(item.transcript || '')).filter(Boolean);
        const patterns = variants[mantraRef.current] || [];
        let matches = 0;
        for (const phrase of phraseOptions) {
          for (const pattern of patterns) {
            const occurrences = phrase.split(pattern).length - 1;
            matches = Math.max(matches, occurrences);
          }
        }
        if (matches > 0) {
          const next = Math.min(100000, countRef.current + matches);
          countRef.current = next;
          setCount(next);
          if (next >= targetRef.current) {
            playingRef.current = false;
            shouldListenRef.current = false;
            setPlaying(false);
            setPaused(false);
            setListening(false);
            try { youtubeFrameRef.current?.stopVideo?.(); } catch { /* Player may not be ready. */ }
            setNotice('Your ' + targetRef.current + '-jaap target is complete. ' + matches + ' chant(s) recognised in the final audio segment.');
          }
        }
      }
    };
    recognition.onerror = event => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        shouldListenRef.current = false;
        playingRef.current = false;
        setPlaying(false);
        setPaused(false);
        setListening(false);
        try { youtubeFrameRef.current?.pauseVideo?.(); } catch { /* Player may not be ready. */ }
        setNotice('Microphone access was blocked. Allow microphone access for this site, then press Play again.');
      } else if (event.error === 'no-speech') {
        setListening(false);
      } else if (event.error === 'network') {
        shouldListenRef.current = false;
        playingRef.current = false;
        setPlaying(false);
        setPaused(false);
        setListening(false);
        try { youtubeFrameRef.current?.pauseVideo?.(); } catch { /* Player may not be ready. */ }
        setNotice('The browser speech-recognition service is unavailable. Check your internet connection and try again.');
      } else if (event.error === 'audio-capture') {
        shouldListenRef.current = false;
        playingRef.current = false;
        setPlaying(false);
        setPaused(false);
        setListening(false);
        try { youtubeFrameRef.current?.pauseVideo?.(); } catch { /* Player may not be ready. */ }
        setNotice('No microphone was detected. Connect or enable a microphone to use automatic counting.');
      }
    };
    recognition.onend = () => {
      setListening(false);
      if (shouldListenRef.current && playingRef.current) {
        window.setTimeout(() => {
          if (!shouldListenRef.current || !playingRef.current) return;
          try { recognition.start(); } catch { /* A recognition session may still be winding down. */ }
        }, 350);
      }
    };
    return () => {
      shouldListenRef.current = false;
      try { recognition.stop(); } catch { /* Ignore teardown errors. */ }
      recognitionRef.current = null;
    };
  }, []);

  useEffect(() => {
    let disposed = false;
    const createPlayer = () => {
      if (disposed || !window.YT?.Player || youtubeFrameRef.current) return;
      const firstId = getYoutubeVideoId(videoSettings[selectedId]?.url) || getYoutubeVideoId(DEFAULT_VIDEO_SETTINGS.sita.url);
      youtubeFrameRef.current = new window.YT.Player('youtube-player', {
        width: '200', height: '200', videoId: firstId,
        playerVars: { controls: 1, playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: () => setYoutubeReady(true),
          onStateChange: event => {
            if (event.data === window.YT.PlayerState.PLAYING) { playingRef.current = true; setPlaying(true); setPaused(false); }
            if (event.data === window.YT.PlayerState.PAUSED) { playingRef.current = false; setPaused(true); stopRecognition(); }
            if (event.data === window.YT.PlayerState.ENDED) {
              if (countRef.current >= targetRef.current) {
                playingRef.current = false; setPlaying(false); setPaused(false); stopRecognition();
                setNotice('Your ' + targetRef.current + '-jaap target is complete.');
                event.target.stopVideo();
              } else event.target.playVideo();
            }
          },
          onError: () => { playingRef.current = false; setPlaying(false); setPaused(false); stopRecognition(); setNotice('This video cannot be played in the embedded player. Please check the link or choose another YouTube video.'); },
        },
      });
    };
    if (window.YT?.Player) createPlayer();
    else {
      let script = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!script) { script = document.createElement('script'); script.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(script); }
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { previous?.(); createPlayer(); };
    }
    return () => { disposed = true; };
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ selectedId, count, target, videoSettings })); } catch { /* Storage can be unavailable in private browsing. */ }
  }, [selectedId, count, target, videoSettings]);

  useEffect(() => {
    if (!youtubeReady || !youtubeFrameRef.current) return;
    const videoId = getYoutubeVideoId(videoSettings[selectedId]?.url);
    playingRef.current = false;
    stopRecognition();
    setPlaying(false); setPaused(false); setNotice('');
    if (videoId) youtubeFrameRef.current.cueVideoById(videoId);
    else youtubeFrameRef.current.stopVideo();
  }, [selectedId, videoSettings, youtubeReady]);

  const stop = () => { playingRef.current = false; stopRecognition(); youtubeFrameRef.current?.stopVideo?.(); setPlaying(false); setPaused(false); };
  const togglePlayback = () => {
    if (!youtubeReady || !youtubeFrameRef.current) { setNotice('The YouTube player is still loading. Please try again in a moment.'); return; }
    if (!getYoutubeVideoId(videoSettings[selectedId]?.url)) { setNotice('Add a valid YouTube video link for this mantra in Chanting Settings.'); setShowSettings(true); return; }
    setNotice('');
    if (!playing || paused) {
      if (!startRecognition()) return;
      youtubeFrameRef.current.playVideo();
    } else {
      stopRecognition();
      youtubeFrameRef.current.pauseVideo();
    }
  };
  const updateVideoSetting = (key, value) => setVideoSettings(current => ({ ...current, [selectedId]: { ...current[selectedId], [key]: value } }));
  const chooseMantra = id => { stop(); setSelectedId(id); countRef.current = 0; setCount(0); setNotice(''); setShowLibrary(false); };
  const adjustCount = amount => { const next = Math.max(0, Math.min(100000, countRef.current + amount)); countRef.current = next; setCount(next); setNotice(''); if (next >= target && playing) stop(); };
  const progress = Math.min(100, (count / target) * 100);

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
      <p className="player-status"><span className={listening ? 'status-dot active' : 'status-dot'}/>{listening ? 'MICROPHONE LISTENING · AUTO-COUNT ON' : playing ? (paused ? 'MUSIC PAUSED' : 'DEVOTIONAL MUSIC PLAYING') : 'TAP PLAY WHEN YOU ARE READY'}</p>
      {listening && <p className="settings-note" aria-live="polite">Heard: {lastHeard || 'Listening for the mantra…'}</p>}
      <div className="youtube-player-wrap"><div id="youtube-player" title="Divya Naad devotional music from YouTube" /></div>

      <div className="session-actions">
        <button className="stop-control" onClick={stop} disabled={!playing}><Square size={13} fill="currentColor"/> Stop session</button>
        <button className="library-trigger" onClick={() => setShowLibrary(v => !v)} aria-expanded={showLibrary}><AudioLines size={17}/> Choose a mantra <span>⌄</span></button>
      </div>
      {showLibrary && <div className="mantra-library">{MANTRAS.map(item => <button key={item.id} className={'mantra-option ' + (item.id === selectedId ? 'selected' : '')} onClick={() => chooseMantra(item.id)}><span><b>{item.name}</b><small>{item.script}</small></span><span>{item.id === selectedId ? <Check size={16}/> : '›'}</span></button>)}</div>}

      <div className="bottom-tools">
        <button onClick={() => { stop(); countRef.current = 0; setCount(0); setNotice(''); }}><RotateCcw size={15}/> Reset count</button>
        <button onClick={() => setShowSettings(v => !v)}><Headphones size={15}/> Video & target</button>
      </div>
      {showSettings && <section className="settings-panel" aria-label="Chanting settings">
        <div className="settings-title"><span>CHANTING SETTINGS</span><button onClick={() => setShowSettings(false)}>Close</button></div>
        <label>Jaap target<select value={TARGETS.includes(target) ? target : 'custom'} onChange={e => { stop(); if (e.target.value !== 'custom') setTarget(Number(e.target.value)); }}><option value="11">11 repetitions</option><option value="27">27 repetitions</option><option value="54">54 repetitions</option><option value="64">64 repetitions</option><option value="108">108 repetitions</option><option value="216">216 repetitions</option><option value="custom">Custom target…</option></select></label>
        <label>YouTube video link for {mantra.name}<input type="url" placeholder="Paste YouTube video or Shorts link" value={videoSettings[selectedId]?.url || ''} onChange={e => updateVideoSetting('url', e.target.value)} /></label>
        <p className="settings-note">Automatic counting listens through your device microphone and recognises the selected mantra while the video plays. Keep the speakers audible and place the device where the chanting can be heard clearly. The counter updates when a complete mantra phrase is recognised.</p>
        {!TARGETS.includes(target) && <label>Custom repetitions<input type="number" min="1" max="100000" value={target} onChange={e => { stop(); setTarget(Math.max(1, Math.min(100000, Number(e.target.value) || 1))); }}/></label>}
        <p className="settings-note">Microphone access is used only while an automatic Jaap session is running. Recognition is provided by your browser and may require an internet connection. Your mantra, count, target and video links are saved on this device.</p>
      </section>}
      {notice && <p className="notice" role="status">{notice}</p>}
      <p className="gentle-note">Breathe in peace. Breathe out gratitude.</p>
    </section>
    <footer><span>ॐ शान्तिः शान्तिः शान्तिः</span><span>MADE FOR MINDFUL MOMENTS</span></footer>
  </main>;
}
