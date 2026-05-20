# Math to Sound

> Type any math function. Hear what it sounds like.

A pure-browser tool that turns mathematical equations into audio waveforms. Same math you'd plot on a graph — but instead of just *seeing* it, you *hear* it.

🌐 **Live:** [mathtosound.com](https://mathtosound.com) *(coming soon)*

---

## What it does

- **Type any function** of `x` (e.g. `sin(x) + sin(3x)/3`) and play it as audio
- **26 presets** spanning sine, square, sawtooth, Fourier series, FM synthesis, chords, distortion, chaos
- **Random generator** — discover new sounds by composing random math
- **Live visualizer** — see the waveform shape + real-time spectrum during playback
- **WAV download** — export any function as a `.wav` file
- **Zero backend** — runs entirely in your browser, no signup, no server

## How it works

Audio is just **air pressure over time** — a 1D signal sampled 44,100 times per second. So any function `f(t)` can literally *be* an audio signal:

```
sample[n] = f(n / sampleRate)
```

- `sin(x)` → a pure tone
- `sign(sin(x))` → a buzzy square wave (classic 8-bit sound)
- `sin(x) + sin(3x)/3 + sin(5x)/5` → a Fourier series — you *hear* the harmonics stack
- `sin(x + 3·sin(2x))` → FM synthesis (bell-like timbres)

The math *is* the audio. The visualizer shows the same data your speakers play.

## Tech stack

| Layer | Tech |
|---|---|
| Audio generation | Web Audio API (`AudioBuffer`) |
| Expression parsing | [math.js](https://mathjs.org) — safe, no `eval()` |
| Visualization | HTML5 Canvas + `AnalyserNode` for live spectrum |
| Build | None — single static HTML file |

## Run locally

```bash
# Just open the file in any modern browser
open index.html       # macOS
xdg-open index.html   # Linux
start index.html      # Windows
```

That's it. No `npm install`, no build step.

## Deploy

See [DEPLOY.md](./DEPLOY.md) for one-click deployment to Vercel, Netlify, or GitHub Pages.

## Repository layout

```
.
├── index.html       ← markup (hero, app, presets, how-it-works, footer)
├── style.css        ← design system: dark + light themes, animations
├── app.js           ← audio engine, theme toggle, scroll reveal
├── og.png           ← OpenGraph share image (1200×630)
├── og.svg           ← source for og.png
├── robots.txt       ← search crawler permissions
├── sitemap.xml      ← URL list for search engines
├── vercel.json      ← deployment & cache headers
├── LICENSE          ← MIT
├── README.md        ← you are here
├── DEPLOY.md        ← deployment guide
├── .gitignore
└── dev/             ← development & launch materials (not part of the site)
    ├── README.md
    ├── math_to_sound.py     ← original Python POC
    ├── v1-single-file.html  ← v1 archived snapshot
    ├── SHARE.md             ← launch playbook (internal)
    └── samples/             ← pre-rendered .wav references
```

No build step. Vercel/Netlify/GitHub Pages will serve `index.html` and the linked CSS/JS files directly.

## Contributing

Have a cool preset, a feature idea, or a bug? Open an issue or PR.

Ideas welcome:
- More presets (especially weird / beautiful ones)
- Stereo / parametric mode (two functions → left/right channels)
- ADSR envelope for note-style playback
- Sequencer (string functions into melodies)
- Shareable URLs (`mathtosound.com?f=sin(x)*cos(3x)`)
- Categorized preset library

## License

MIT — do anything you want with it.

## Credits

Built by [@vikashpatel24](https://github.com/vikashpatel24) · Inspired by the math-sonification corner of Instagram/TikTok where animated functions become satisfying ASMR.
