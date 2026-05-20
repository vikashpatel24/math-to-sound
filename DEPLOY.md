# Deployment guide

`index.html` is a fully self-contained static page. You can host it anywhere that serves static files. Here are the three best options ranked by ease.

---

## Option 1 — Vercel (recommended, fastest)

**Why:** Free, fast global CDN, automatic HTTPS, free custom domain.

### Steps

1. **Sign up** at [vercel.com](https://vercel.com) (use GitHub login).
2. **Push your code to GitHub** first:
   ```bash
   cd "D:/PROJECTS/New folder"
   git init
   git add index.html style.css app.js og.png og.svg robots.txt sitemap.xml vercel.json LICENSE README.md DEPLOY.md .gitignore dev/
   git commit -m "Initial commit: Math to Sound"
   git branch -M main
   # Create a new repo on github.com first, then:
   git remote add origin https://github.com/vikashpatel24/math-to-sound.git
   git push -u origin main
   ```
   The `dev/` folder is for your launch notes and the Python POC — it lives alongside the code but doesn't affect what gets served. Vercel/Netlify will only serve `index.html` from the root.
3. **In Vercel dashboard:** "Add New → Project" → import your GitHub repo → deploy. No build settings needed.
4. **You'll get a URL** like `math-to-sound.vercel.app` immediately.
5. **Connect your custom domain:**
   - Buy `mathtosound.com` from [Porkbun](https://porkbun.com) or [Namecheap](https://namecheap.com) (~$10/year)
   - In Vercel: Project → Settings → Domains → Add `mathtosound.com`
   - Vercel will show you the DNS records to set at your registrar
   - SSL/HTTPS is automatic — done in ~5 minutes

---

## Option 2 — Netlify (drag-and-drop, no Git needed)

**Why:** Easiest possible deploy. Just drag the folder onto their dashboard.

### Steps

1. Sign up at [netlify.com](https://netlify.com).
2. Drag your project folder (containing `index.html`) onto the Netlify dashboard.
3. Done — you get a random URL like `joyful-pasta-abc123.netlify.app`.
4. Custom domain: Site Settings → Domain management → Add custom domain.

---

## Option 3 — GitHub Pages (free, requires Git)

**Why:** Free forever, lives next to your code.

### Steps

1. Push your code to a GitHub repo (see step 2 above).
2. Go to repo Settings → Pages.
3. Source: `main` branch, root folder → Save.
4. Your site goes live at `https://vikashpatel24.github.io/math-to-sound/` in ~1 minute.
5. Custom domain: add a `CNAME` file containing `mathtosound.com`, set DNS at registrar.

---

## Before you go live — checklist

- [ ] Buy `mathtosound.com` (or your chosen domain)
- [x] OG image (`og.png`, 1200×630px) — **already in repo root.** Source SVG (`og.svg`) is editable in any browser/Figma. Regenerate with `python3 -c "import cairosvg; cairosvg.svg2png(url='og.svg', write_to='og.png', output_width=1200, output_height=630)"`.
- [x] LICENSE (MIT), `robots.txt`, `sitemap.xml`, `vercel.json` — all in place.
- [ ] Verify the GitHub URL in `index.html` (nav + footer) and `README.md` matches your actual handle. Defaults to `vikashpatel24` based on your email — find-replace if different.
- [ ] Add Google Analytics or [Plausible](https://plausible.io) if you want traffic stats.
- [ ] Test on mobile (iPhone Safari has historically blocked auto-play audio — already handled in our code via user-gesture `play` button).

---

## Optional: custom domain via Cloudflare (advanced)

If you want a CDN + DDoS protection + analytics for free, point your domain's nameservers to Cloudflare, then use Cloudflare Pages instead of Vercel/Netlify. Same drag-and-drop deploy but Cloudflare's free tier is more generous on bandwidth.

---

## Cost summary

| Item | Cost |
|---|---|
| Hosting (Vercel / Netlify / GH Pages) | **$0** |
| `mathtosound.com` domain | **~$10/year** |
| HTTPS / SSL | **$0** (automatic) |
| **Total to launch** | **~$10/year** |
