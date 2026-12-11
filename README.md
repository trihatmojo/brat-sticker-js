# brat-sticker-js

Lightweight **zero-FFmpeg** Node.js (ESM) library for generating crisp, **anti-clip Brat stickers** and **word-by-word animated WebP stickers** using `sharp`.

## Features
- **Dynamic Pixel-Width Auto-Fit (`fitTextLayout`)** — Estimates width per character so text never clips off the 512x512 sticker edges.
- **Native Animated WebP (`createAnimatedBratSticker`)** — Word-by-word TikTok-style Brat animation using Sharp multi-frame raw RGBA stacking with zero FFmpeg binaries required.
- **Tested with `node:test` + GitHub Actions CI** — Automated layout assertions on every commit.

## Usage

```js
import { createBratSticker, createAnimatedBratSticker } from './index.js';

// Static Brat sticker (512x512 WebP Buffer)
const staticWebp = await createBratSticker('apa kabar lu?');

// Word-by-word Animated Brat sticker (512x512 Animated WebP Buffer)
const animWebp = await createAnimatedBratSticker('apa kabar lu?', {
  background: '#8ACE00',
  wordDelayMs: 420,
  finalDelayMs: 1800
});
```

## Run Tests
```bash
npm install
npm test
```

## License
MIT — Built by **Bagas Trihat (`@trihatmojo`)**.
