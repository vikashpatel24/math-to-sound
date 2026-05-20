# Launch & share copy

Ready-to-post content for getting your first 1,000 users. Pick the platforms that match your style.

---

## 🐦 Twitter / X — Launch tweet

**Option A (hook-driven):**
> What does `sin(x) + sin(3x)/3` sound like?
>
> I built a thing where you type any math function and hear it. Fourier series literally *sound* like harmonics stacking. Square waves sound buzzy because of their sharp edges. Math = audio, same data.
>
> 🔊 mathtosound.com
>
> [attach 10s screen recording of you typing + clicking play]

**Option B (curiosity-gap):**
> Every math function has a sound.
>
> `sin(x)` → pure tone
> `sign(sin(x))` → buzzy square wave
> `sin(x + 3·sin(2x))` → bell
>
> Built a browser tool to hear any equation you type 👇
> mathtosound.com

**Option C (visual-first):**
> [attach a clean 15-second clip showing the waveform animating + sound playing]
>
> made a thing: type math, hear math
> mathtosound.com

### Twitter tips
- **Always include a video/GIF.** A static screenshot of a math UI does not stop the scroll. A waveform animating with audio does.
- Post **Tuesday–Thursday, 9–11am IST** for max EU+US overlap.
- Tag/reply to people in the niche: @3blue1brown, @stevenstrogatz, @desmos, @manim_community.
- Pin the launch tweet.

---

## 🔴 Reddit — Best subreddits to post

Post the **same tool with different framing** in each. Don't cross-post — each community has different vibes.

### r/InternetIsBeautiful (1.7M members, perfect fit)
> **Title:** Math to Sound — type any equation, hear what it sounds like
> **Body:** none needed, the link sells itself. Include a 10-15s video in the comments.
> **Note:** This sub is *the* place for "neat browser tools." Best single shot at virality.

### r/math (3M members)
> **Title:** I built a browser tool that turns math functions into audio — Fourier series literally sound like their harmonic decomposition
> **Body:** Walk through 2-3 examples: how `sign(sin(x))` produces a square wave audibly, what FM synthesis sounds like (`sin(x + 3sin(2x))`), how stacking sines builds a sawtooth. End with the link.

### r/programming (6M members)
> **Title:** Show /r/programming: Math to Sound — single-file HTML, Web Audio API + math.js, no backend
> **Body:** Brief technical post. Talk about how user input is safely parsed (math.js compile, no eval), how the AudioBuffer is generated, how the spectrum analyzer works. Engineers love seeing the *how*.

### r/synthesizers (500K members)
> **Title:** Built a tool that turns math equations directly into audio — FM, AM, ring mod, distortion all just fall out of the function
> **Body:** Reframe it as "you can write any synthesis math by hand and hear it instantly." Show the FM bell preset specifically.

### r/dataisbeautiful (20M members)
> **Title:** [OC] Every math function has a sound — visualization of waveforms with live audio
> **Body:** Has to be an OC post, include a video of the waveform + spectrum side-by-side. Audio not allowed in main feed but you can put it in comments.

### r/learnmath, r/MathHelp, r/3Blue1Brown
> Mention as a learning aid for understanding Fourier series, harmonics, why a square wave sounds different from a sine wave at the same pitch.

### Reddit tips
- **Title is everything.** Spend 5 minutes A/B testing it in your head.
- Engage in comments for the first hour. Reddit algorithm massively rewards early engagement.
- Don't be salesy. Be a builder showing their thing.

---

## 🟠 Hacker News — Show HN post

**Title:** `Show HN: Math to Sound – type any equation, hear what it sounds like`

**First comment (you post this yourself, immediately after submitting):**

> Hi HN — I'm a B.Tech CS student and I built this because I got fascinated by Instagram accounts (like @lingualin_) that turn math functions into satisfying audio-visual reels. I wanted to actually *play with* the math, not just watch it.
>
> Tech: single HTML file, Web Audio API for synthesis, math.js to safely parse user-typed expressions (no eval), Canvas for waveform + spectrum visualizer. No backend.
>
> Try these presets to hear the math come alive:
> - "fourier square" — actually hear a Fourier series approximate a square wave
> - "FM bell" — `sin(x + 3·sin(2x))`, the math behind '80s synth bells
> - "ring mod" — multiplication of two sines = the metallic Dalek voice effect
>
> Built solo over a weekend. Would love feedback, especially on more interesting preset ideas or features.

### HN tips
- **Submit at 8am Eastern (5:30pm IST) on a Tuesday/Wednesday.** Best window for front page.
- The author's first comment is the most important comment. It frames everything.
- Reply to *every* comment in the first 2 hours, even the harsh ones, calmly.
- Don't beg for upvotes anywhere. HN bans accounts that ask.

---

## 📱 Instagram / TikTok / YouTube Shorts

The *content style* the project is inspired by also works to promote it.

**Format that works:**
> 1. Screen recording (vertical 9:16) of you typing an equation
> 2. Click play → audio + waveform animates
> 3. On-screen text: "what does sin(x) + sin(3x)/3 sound like?"
> 4. Caption: "every function has a sound 🔊 link in bio → mathtosound.com"

**Make 5-10 of these.** One per preset. Each video is 10-20 seconds. Post daily for a week.

**Hashtags:** `#math #mathematics #shorts #fourier #synthesis #webdev #soundofmath #visualasmr #satisfying #audioasmr`

Tag the inspiration accounts so they might repost.

---

## 💼 LinkedIn (portfolio play)

> Built a small thing this weekend: **Math to Sound** — a single-page web app that turns any math equation into audio.
>
> Why? I wanted to understand Fourier series in my bones, not just on paper. So I built a tool where you literally hear `sin(x) + sin(3x)/3 + sin(5x)/5` approximate a square wave, one harmonic at a time.
>
> Tech: Web Audio API, math.js for safe expression parsing, vanilla JS. Zero backend.
>
> Try it: mathtosound.com
> Code: github.com/vikashpatel24/math-to-sound
>
> Open to feedback and feature ideas 🙏
>
> #webdev #math #javascript #audioprogramming

---

## 📊 Track what works

Set up [Plausible](https://plausible.io) (free for hobby projects) or **Vercel Analytics** (free with deploy) so you can see:
- Where traffic is coming from
- Which presets people click most
- Bounce rate (are people leaving immediately or staying to play?)

Pick the channel that converts best and double down there.

---

## Launch sequence (recommended)

| Day | Action |
|---|---|
| **Day 0** | Deploy, verify everything works on mobile, add OG image |
| **Day 1** | Post on r/InternetIsBeautiful (best shot at virality) |
| **Day 2** | Tweet (with video). Tag @desmos and @3blue1brown |
| **Day 3** | Show HN |
| **Day 4** | r/math + r/synthesizers (different framings) |
| **Day 5** | Instagram/TikTok video #1 |
| **Day 6** | LinkedIn post |
| **Day 7** | r/programming + r/dataisbeautiful |
| **Week 2+** | Daily Instagram/TikTok videos, one per preset |

Good luck. 🚀
