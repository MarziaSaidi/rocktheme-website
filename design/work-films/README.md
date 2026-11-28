# Work banner films

Remotion project for the short looping films on the Work index. 1920×1080, 30 fps, 14 s, muted; each starts and ends on its wordmark.

- `npm run dev` — Studio. Compositions: `Quill` (finished film), `SurvueBoard`, `FormaBoard`, `KairoBoard` (styleframes, one beat per 30 frames).
- `node scripts/stills.mjs <id> <dir> <frames> [scale]` — render stills with one bundle.
- `storyboard/index.html` — the storyboard page (serve this folder, open /storyboard/).

Export Quill to the site:

    npx remotion render Quill out/quill.mp4 --codec h264 --crf 16
    ffmpeg -i out/quill.mp4 -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -an -movflags +faststart ../../public/media/projects/quill-and-pigeon/work-motion.mp4

Fonts are the site's own (PP Frama, Ivar) from `public/fonts`. Screens and logos in `public/` are copies of the case-study assets.
