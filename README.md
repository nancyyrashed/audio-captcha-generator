# Audio CAPTCHA Generator

A browser-based **audio CAPTCHA** built with p5.js, the Web Speech API (via `p5.speech`), and p5.sound. It speaks a randomly generated alphanumeric code over a low-volume background noise track, distorts the voice slightly, and asks the user to type back what they heard — a human-verification mechanism designed with accessibility (audio, not just visual, distortion-based CAPTCHAs) in mind.

## Live Demo

Open `index.html` in a browser (served over HTTP — see [Usage](#usage)).

## Features

- **Randomized CAPTCHA generation** — a 5-character code alternating between spoken digits (`zero`–`nine`) and letters (`a`–`z`), e.g. "one-b-three-d-seven" → `1b3d7`.
- **Text-to-speech playback** — the code is read aloud using the Web Speech API, with the rate slowed and pitch raised slightly for a more robotic/alien tone.
- **Audio distortion for anti-bot resistance** — a high-pass filter (`p5.HighPass`) and distortion effect (`p5.Distortion`) are set up alongside a looping background noise track (`background-noise.mp3`) played quietly under the speech, making the audio harder for simple bots to transcribe while still (ideally) intelligible to a human listener.
- **Live frequency visualization** — while the CAPTCHA audio is playing, an FFT (`p5.FFT`) draws a real-time bar-style frequency spectrum on the canvas; when idle, a static line is shown instead.
- **Input validation** — the user's typed answer is checked against the generated code (case-insensitive, digits + letters only) and given clear pass/fail feedback.
- **New Code button** — instantly regenerates and plays a fresh CAPTCHA.

## Contents

| File | Description |
|---|---|
| `index.html` | Page shell — loads p5.js, p5.sound, and p5.speech from CDNs, then `sketch.js`. |
| `sketch.js` | All CAPTCHA logic: UI construction, code generation, speech playback, background noise, FFT visualization, and answer validation. |
| `background-noise.mp3` | Looping ambient noise mixed quietly under the spoken code. |

## How It Works

1. **`setup()`** builds the entire UI programmatically (container, canvas, heading, instructions, buttons, input box, status message), then initializes:
   - `p5.Speech` for text-to-speech
   - `p5.HighPass` and `p5.Distortion` audio effects
   - `p5.SoundFile` for the background noise track
   - `p5.FFT` for the live spectrum visualization
2. **`generateCaptcha()`** builds a 5-character sequence, alternating digit words and random letters, and stores both the spoken form (`captchaText`) and the expected typed answer (`generatedCaptcha`).
3. **`playCaptcha()` / `generateAndPlayCaptcha()`** start the background noise at low volume, then after a short delay speak the code at a slowed rate (`0.7`) and raised pitch (`1.4`) through the high-pass filter, stopping the background noise once speech ends.
4. **`draw()`** continuously renders the canvas: an animated FFT bar spectrum while audio plays, or a flat static line while idle.
5. **`validateCaptcha()`** compares the user's typed input (lowercased, trimmed, and format-checked) against the generated answer and updates the status message accordingly.
   
## Usage

1. Serve the folder locally, for example:
   ```bash
   python3 -m http.server 8000
   ```
2. Open `http://localhost:8000/index.html` in your browser.
3. Click **Play Code** to hear the CAPTCHA (e.g. "one b three d seven").
4. Type what you heard into the input box (e.g. `1b3d7`) and click **Submit**.
5. Click **New Code** at any time to generate and play a fresh CAPTCHA.

## Skills Demonstrated

- Speech synthesis and audio effects with the Web Speech API and p5.sound
- Real-time audio visualization (FFT / frequency spectrum)
- Dynamic, programmatic UI construction with p5.js DOM functions
- Input validation and user feedback design
- Accessibility-oriented human-verification design
