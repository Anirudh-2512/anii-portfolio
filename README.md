# ANII / Anirudh Singh

Campus placement portfolio built with the Next.js App Router, TypeScript, Tailwind CSS, React Three Fiber, Three.js, Drei, and Motion. The home, three case studies, and résumé are prerendered. Fonts and car assets are bundled locally.

## Run locally

Use Node.js 22.18 or later and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. For a production build and server:

```sh
npm run build
npm run start
```

The contact form builds a prefilled email draft in the browser. Hosting the portfolio requires no database, mail service, or API key.

The uploaded F1 soundtrack is bundled at `public/audio/apex-f1-background.mp3`. Each fresh page load starts playback as soon as the browser allows it, before the page’s React code runs. The browser can require a click before audible playback. The header’s Music button pauses or resumes playback during the visit, and Recruiter mode keeps playback paused.

## Edit the portfolio

- `content/portfolio.ts` holds the candidate, project, skills, credential, and participation data. Case studies are generated from the project entries.
- Put an original portrait in `public/images/` and set `assets.portrait` to its URL to replace the AS monogram.
- Put original résumé and CV PDFs in `public/resume/`. Set `assets.resume` and `assets.cv` after validating the files. The printable `/resume` route works with the current data.
- With publication consent, put the supplied Deloitte original at `public/certificates/deloitte-technology-job-simulation.pdf` and set `assets.deloitte`. The credential currently appears without a PDF link.
- The project illustrations are labeled diagrams. Public source and live URLs were matched to all three projects. LexiChat's linked source uses Next.js API routes, and the case study follows the linked implementation. The supplied LinkedIn URL encountered a human-verification challenge during the audit.

## Regenerate the original car

Blender 4.3.2 at `/usr/bin/blender` generated the web model and studio poster in the Cloud workspace. The editable scene is `assets/source/apex-car.blend`. Blender is only needed to regenerate assets.

```sh
blender -b --python scripts/blender/build_car.py -- \
  --out public/models/apex-car.glb \
  --poster public/images/apex-car.webp
python3 scripts/build_social.py
```

The image script uses Pillow and the DejaVu Sans fonts to create the mobile poster and social card. The Blender script detects OpenImageDenoise and uses extra samples when it is unavailable. Add `--model-only` to skip rendering when a poster already exists.

On Windows PowerShell, resolve the locally installed Blender executable and run the script from the repository root.

```powershell
$blender = (Get-Command blender -ErrorAction SilentlyContinue).Source
if (-not $blender) {
    $blender = Get-ChildItem 'C:\Program Files\Blender Foundation\Blender*\blender.exe' |
        Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
}
& $blender --version
& $blender -b --python scripts/blender/build_car.py -- --out public/models/apex-car.glb --poster public/images/apex-car.webp
```

The live model uses pointer-responsive motion on desktops and starts from the poster on touch devices. The inspect control allows drag and button-based rotation. Recruiter mode, reduced-motion preferences, and WebGL failure all keep the content accessible.

## Verify

```sh
npm run lint
npm run typecheck
npm run check:assets
npm run audit:links
npx playwright install chromium
npm run build
npm test
```

Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use an existing Chromium binary. Playwright can reuse a production server on port 3000. The link audit checks page identity and credential titles, and reports LinkedIn separately when blocked. The asset check validates local file presence, image formats and dimensions, GLB structure, and wheel pivots.

The responsive checks covered Chromium viewports from 280 to 2560 px, Firefox at phone, tablet, and desktop widths, and WebKit with iPhone, iPad, and desktop profiles. Touch checks covered the short landscape menu, the Music button, and vertical scrolling while inspecting the 3D car. Captures and Lighthouse JSON reports are in `work/qa/`. An earlier Lighthouse run measured 85 mobile and 99 desktop for performance, with accessibility scores of 100 on both. LCP was 2.6 s mobile and 0.8 s desktop. These are lab measurements.

The car GLB is 3.01 MB with 119,728 triangles. Its desktop poster is 397 KB, the mobile poster is 89 KB, and the Open Graph card is 55 KB.

## Deploy to Vercel

Import a Git repository containing these files into Vercel. Choose the Next.js framework preset, set Node.js 22 or later to match local development, and keep the default `npm ci` install and `next build` build settings. After assigning the actual public domain, set `NEXT_PUBLIC_SITE_URL` to its HTTPS origin and redeploy. This enables absolute sitemap and social image URLs. Local previews use relative navigation and serve with no public URL configured.
