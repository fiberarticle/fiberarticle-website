# The product film

The film on the home page, made with [Remotion](https://www.remotion.dev). It
shows the real page code of the app (`public/screens`), saved from the running
app, with its own styles and fonts. The papers, numbers and citations are real.

- `src/timeline.ts`: when every part starts, the camera and the pointer
- `src/screens.ts`: what each screen does
- `src/EndCard.tsx`: the last picture

Composition: `Light`, 2560 x 1440 at 60 frames a second. A dark one needs the
same screens saved in the dark theme as `public/screens/dark.json`.

    npm install
    npx remotion studio
    npx remotion render Light light.mp4 --scale=1.7777777777777777 --crf=12
    bash ../scripts/encode-hero-demo.sh light.mp4 demo

Remotion is free for people and for companies with up to three employees;
larger companies need a licence.
