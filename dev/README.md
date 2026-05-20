# dev/ — development & launch materials

Internal files that don't ship to production. Not part of the deployed site.

## Contents

| File | Purpose |
|---|---|
| `math_to_sound.py` | Original Python proof-of-concept. Run with `python3 math_to_sound.py` to regenerate WAV samples. Needs `numpy` (`pip install numpy`). |
| `samples/*.wav` | Pre-rendered audio samples from the Python POC. Reference outputs for sine, square, sawtooth, Fourier square approximation, FM bell, tamed sinh, happy chord. |
| `old-version.html` | Initial branding-less version of the app. Kept for diff reference. Safe to delete once you don't need it. |
| `SHARE.md` | Launch playbook — ready-to-post copy for Twitter, Reddit (6 subreddits), Hacker News, LinkedIn, TikTok/Instagram, plus a 7-day launch sequence. **Internal only — don't link from the public site.** |

## What's NOT here

The production app (`index.html`), the public README, deployment guide (`DEPLOY.md`), and `.gitignore` all live at the repo root.

## Notes

- `*.wav` is in the root `.gitignore`, so the samples in `dev/samples/` won't be committed by default. If you want to version them as reference files, add `!dev/samples/*.wav` as an exception in `.gitignore`.
- The Python POC and the browser app produce nearly identical audio — the Python script is just for reference / local experimentation. The browser app does everything live.
