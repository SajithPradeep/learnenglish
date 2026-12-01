# ABC Buddies

A tracing game that teaches kids to write the English alphabet (A–Z, a–z) and simple words, guided by Bloop,
a floating mascot with a talking voice, animations, sound effects and music.
Plain HTML/CSS/JS – no build step, no dependencies. Installable as a PWA and works offline.

## Worlds
- **ABC Hills** – big letters A–Z
- **abc Beach** – little letters a–z
- **Word Woods** – 26 simple words (cat, dog, fish, …), traced letter by letter
- **Letter Pop** – a balloon game for letter recognition
- **Sticker book** – a sticker for every level, plus badges and ranks

## Run it
Open `index.html`, or serve the folder: `python -m http.server 8000` and visit http://localhost:8000

## Files
- `strokes.js` – stroke shapes + order for every letter (edit this to change how a letter is written)
- `data.js` – words, worlds, levels, phrases, ranks
- `audio.js` – synthesised music/sound effects and the speech voice (uses the browser's built-in speech)
- `mascot.js` – Bloop
- `app.js` – game logic
- `tools/` – `selftest.js` (checks every letter can be traced), `verify.html` (preview strokes), `e2e.mjs` (browser smoke test)

Font: Fredoka (SIL Open Font License).
