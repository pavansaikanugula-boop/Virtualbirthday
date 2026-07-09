# 🎂 Interactive Birthday Celebration

A fully interactive birthday web app featuring a 3D cake with number candles that match the user's age, face-recognition blow detection, and auto-playing background music.

✨ [**Live demo**](#) — Deploy to GitHub Pages in one click!

![Birthday Celebration](https://img.shields.io/badge/React-19-61dafb) ![Three.js](https://img.shields.io/badge/Three.js-R3F-049efc) ![MediaPipe](https://img.shields.io/badge/MediaPipe-Face%20Landmarker-ff6b9d) ![Vite](https://img.shields.io/badge/Vite-7-646cff)

## ✨ Features

- 🎯 **Landing page** with name + date-of-birth form (calculates age + days until next birthday)
- 🎂 **3D cake** built with React Three Fiber + drei
  - Three layers with colorful sprinkles, strawberry decorations, chocolate drizzle, candy hearts
  - Name plate with stars
  - "Happy Birthday" text on the top surface
- 🔢 **Number-shaped candles** matching the user's age (e.g., age 25 → candles "2" and "5")
- 💨 **Face-recognition blow detection** using MediaPipe FaceLandmarker's `mouthPucker` blendshape
  - Purse your lips → the candle flame flickers out with a smoke puff
  - No microphone needed — camera only
  - Works on any modern browser
- 🎵 **Background music** that auto-starts after all candles are blown out
  - Built-in synthesized "Happy Birthday to You" melody
  - Upload your own song (MP3 / WAV / OGG)
  - Volume control
- 🎊 **Confetti celebration** when all candles are out
- 📱 Responsive (mobile & desktop)
- 🌐 **GitHub Pages ready** — single-file output via `vite-plugin-singlefile`

## 🚀 Getting Started

### Local development

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for production

```bash
npm run build
```

The production build is emitted as a **single `dist/index.html` file** with all JS/CSS inlined.

## 📦 Deploy to GitHub Pages

Because the build produces a single self-contained HTML file, deployment is trivial:

### Option 1 — Static files (recommended)

1. **Push this repo to GitHub**
2. In your repo, go to **Settings → Pages**
3. Under "Build and deployment":
   - **Source:** select **Deploy from a branch**
   - **Branch:** select `main` (or `master`), folder `/ (root)`
4. Click **Save**
5. Visit `https://<your-username>.github.io/<repo-name>/`

Since the build is a single `dist/index.html`, you can either:

- Commit the entire `dist/` folder to the repo (simplest), or
- Use a GitHub Action to auto-build on push (see below).

### Option 2 — GitHub Actions auto-deploy

Add `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Then enable Pages via **Settings → Pages → Source: GitHub Actions**.

## 🎮 How to use

1. **Landing page** → Enter your name and date of birth
2. **Cake scene** → Click "📸 Enable Camera" and allow camera access
3. **Position your face** inside the dashed oval in the camera preview
4. **Purse your lips** (like blowing a kiss) and hold for ~0.3 seconds
5. Watch the orange ring fill → 🎉 a candle goes out with smoke!
6. When all candles are out → 🎊 confetti + 🎵 music starts automatically
7. Click "🕯️ Relight Candles" to play again, or "💨 Blow All (Manual)" if camera isn't available

## 🛠️ Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 7](https://vitejs.dev/) with [vite-plugin-singlefile](https://github.com/nicjansky/vite-plugin-singlefile)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Three.js](https://threejs.org/) via [React Three Fiber](https://r3f.docs.pmnd.rs/) + [drei](https://github.com/pmndrs/drei)
- [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker) for face blendshape detection
- [canvas-confetti](https://github.com/catdad/canvas-confetti) for celebration effects
- Web Audio API for synthesized music

## 📄 License

MIT
