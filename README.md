# BluePink Mood Music Hall · 蓝粉音乐心情馆

**BluePink Mood Music Hall is an open-source, browser-based smart music recommender.** Tell it how you feel, what colors you love, what's on your mind, who you're with, and what music style you like — it turns those fragments into a gentle playlist with a short mood analysis, recommendation reasons, and the right scenes to listen in.

**蓝粉音乐心情馆**是一款开源的智能音乐推荐网页应用。它把此刻的**心情、喜欢的颜色、关注的事物、陪伴对象、音乐风格与歌曲语种**综合起来，生成一份契合当下情绪的歌单——每首歌都附带推荐理由、适合场景，并有一段简短的情绪分析。内置 68 首覆盖中文 / 英文 / 韩文 / 日文的多语种曲库与 12 种主流曲风，提供 8 套浅色系主题、15 种粒子特效与可开关的氛围配乐。

[在线体验（GitHub Pages）](https://diana-mcc.github.io/BluePink-Mood-Music/) · [直接打开 index.html](index.html) · [运行方法](#how-do-i-run-it) · [功能介绍](#what-can-it-do) · [常见问题](#frequently-asked-questions)

---

## How do I get a playlist that matches my mood?

1. Open the app in your browser (or double-click `index.html` — no setup needed, no internet required).
2. Pick your current **mood** — this is the only required field. Add a color, a music style, a song language (Chinese / English / Korean / Japanese), and if you like, a thing you're thinking about and who you're with.
3. Click **开始推荐** (Start recommending). The app shows a spinning-record loading animation, then returns four songs in card form.
4. Each card shows the title, artist, style, why it was chosen, and when to listen. Switch the animation scene by hovering/clicking a card, save songs you love, or click **重新推荐** for another round.

Everything runs locally in the browser. There is no account, no backend, and no data upload.

---

## What can it do?

### Turn six small inputs into a playlist

Six inputs are combined, not judged one by one: **mood**, **color**, **focus**, **companion**, **music style**, and **song language**. Mood carries the strongest weight, then music style, language, focus, companion, and color. The built-in library holds 68 songs across Chinese, English, Korean, Japanese, and instrumental tracks, spanning 12 major genres (Pop, Folk, Instrumental, R&B, Rock, Jazz, Electronic, Classical, Hip-Hop, Chinese-style, City Pop, Blues). The result is at least three songs (the current build returns four), each with a recommendation reason and a suitable scene. Even a minimal input is filled up from the library, so you never land on an empty page.

### Read the mood behind your choices

Alongside the songs, the app writes a short **mood analysis** based on your emotional tone and all five inputs — a one-paragraph note explaining why this playlist fits right now. An **input summary** shows exactly what was captured, with unfilled fields clearly marked.

### Keep the songs you love

Click **收藏这首歌** on any card and the song lands in **我的收藏**. The list is stored in your browser's `localStorage`, so it survives a refresh and does not go to any server. You can remove individual songs or clear the whole list.

### Switch the atmosphere

Fifteen vivid particle scenes ride along with the songs: **飘花 / 飘雨 / 飘雪 / 小动物 / 植物 / 气泡 / 星光 / 流萤 / 音符 / 爱心 / 落叶 / 云朵 / 彩带 / 流星 / 蝴蝶**, with colors that follow the active theme. Hovering or clicking a result card switches the global scene to that song's theme. Eight light color schemes — **樱湖 / 薄荷 / 蜜桃 / 香芋 / 天云 / 柠檬 / 薰衣草 / 奶咖** — recolor the background glow, buttons, tags, particles, and cards. Turn on the **氛围配乐** button in the header for a gentle, procedurally synthesized ambient loop (built with the Web Audio API — no audio file, no copyright risk); its key changes with the color theme and the volume is adjustable. On desktop the app is a five-column landscape workspace; on phones it folds into a single scrolling column.

### Respect your device and your motion settings

All decorative motion uses only `transform` and `opacity`, and the app automatically disables animation when your system requests **reduced motion**. Text stays readable, buttons stay tappable, and no layout breaks at any width.

### Connect a real AI model when you're ready

The current build uses a transparent front-end rule engine, but the AI hook is already in place. Flip one flag and point it at your backend to switch to a real model; if the API fails or returns too few songs, the app falls back to the rules automatically. See [Connect a real AI](#connect-a-real-ai).

---

## Desktop layout

On screens wider than 1180px the app is a **single-screen landscape workspace** — no page-level vertical scrolling. Five panels sit side by side, each scrolling internally:

| # | Panel | What's inside |
| --- | --- | --- |
| 1 | 首页 | App name, intro, start button, scene & palette controls |
| 2 | 填写信息 | Five input fields with examples and live preview |
| 3 | 智能推荐 | Loading animation, mood analysis, input summary |
| 4 | 推荐结果 | Song cards with reasons, scenes, save & replay |
| 5 | 我的收藏 | Saved songs, remove & clear |

At 1180px and below, panels stack vertically and the favorites drawer remains available from the header.

---

## How do I run it?

No build tools, no dependencies, no network required.

**Option 1 — just open it.** Keep `index.html`, `styles.css`, and `app.js` in the same folder and double-click `index.html`.

**Option 2 — local server (useful when testing an AI backend).**

```bash
python -m http.server 8000
# or: npx serve .
```

Then visit `http://localhost:8000`.

---

## Connect a real AI

Everything you need to change lives in the `AIAdapter` object in `app.js` (with detailed Chinese comments in the source):

```js
const AIAdapter = {
  USE_REAL_AI: false,                          // change to true
  API_URL: 'https://your-domain.example/api/mood-music', // your backend endpoint
  TIMEOUT_MS: 12000,
  // ...
};
```

**Request body sent to your backend:**

```json
{
  "mood": "焦虑",
  "color": "浅蓝",
  "focus": "雨天",
  "companion": "自己",
  "style": "轻音乐",
  "retry": 0,
  "requirement": "至少返回 3 首歌曲，包含歌名、歌手、风格、推荐理由、适合场景，并附简短情绪分析。"
}
```

**Expected response:**

```json
{
  "insight": "你当前的情绪基调偏急促但需要安放……",
  "songs": [
    {
      "id": "ai-001",
      "title": "歌名",
      "artist": "歌手",
          "lang": "中文",
          "styles": ["轻音乐"],
          "theme": "rain",
          "reason": "推荐理由",
      "scene": "适合场景"
    }
  ]
}
```

`theme` accepts `flower`, `rain`, `snow`, `animal`, `plant`, `bubble`, `star`, `firefly`, `note`, `heart`, `leaf`, `cloud`, `confetti`, `meteor`, or `butterfly`; `lang` accepts `中文`, `英文`, `韩文`, `日文`, or `纯音乐`. Unknown values fall back to `flower` / `中文`. If your backend uses different field names, adjust only `AIAdapter.normalizeSong()`.

**Security note:** never put a model API key in front-end code. Keep the key on your backend, call the model there, and return the JSON above. If the API fails or returns fewer than three songs, the front-end rule engine takes over automatically.

---

## SEO, AEO and GEO

This project is built to be discoverable by both search engines and generative AI.

- **SEO (Search Engine Optimization):** descriptive `<title>`, meta description and keywords, canonical URL, Open Graph and Twitter Card tags, semantic HTML headings, `sitemap.xml`, `robots.txt`, and a `WebApplication` + `BreadcrumbList` JSON-LD graph.
- **AEO (Answer Engine Optimization):** a visible FAQ section whose questions and answers mirror a `FAQPage` JSON-LD block, so answer engines can quote accurate, structured responses.
- **GEO (Generative Engine Optimization):** `llms.txt` gives AI crawlers a concise, factual overview of what the app is, how it works, and its limitations; `robots.txt` explicitly allows major AI bots; the recommendation logic is documented in plain language for accurate citation.

---

## Frequently asked questions

**Does the app play the full songs?**
No. Out of copyright consideration, it only shows song information and offers a hint to search on legitimate music platforms. No full audio is streamed or embedded. The optional **氛围配乐** (ambient music) is a gentle melody synthesized in real time with the Web Audio API — it is original generated tone, not any copyrighted song, and starts only after you click the play button.

**Do I need to set up an account or a backend?**
No. The default build is pure front-end and works offline from a local file.

**What happens without a real AI model?**
A front-end rule engine matches tags against a built-in 68-song library across six inputs (including language), scores all songs, and sorts the results. The AI hook is preserved and takes over when configured.

**Where are my saved songs stored?**
In your browser's `localStorage`. They survive a refresh but are not synced across devices or after clearing browser data.

**Why is it called "BluePink"?**
The visual identity uses light cherry-blossom pink and light lake blue — soft, youthful colors that match the "mood + music" theme. The design also uses organic, irregular card shapes instead of standard rectangles.

---

## Project structure

```text
BluePink-Mood-Music/
├── index.html    # Page structure, SEO/AEO/GEO metadata, JSON-LD, FAQ
├── styles.css    # Design tokens, 8 light palettes, landscape layout, organic shapes, 15 particle scenes
├── app.js        # State, 68-song multilingual library, rule engine, AI hook, Web Audio ambient music, rendering, favorites, effects
├── README.md     # This file
├── sitemap.xml   # SEO sitemap
├── robots.txt    # Crawler policy (search engines + AI bots)
├── llms.txt      # GEO overview for generative engines
└── .gitignore
```

**Source modules in `app.js`:** `Recommender` (weighted scoring, keyword mapping, reason & mood analysis), `AIAdapter` (real AI hook with timeout and fallback), `Storage` (local favorites persistence).

---

## Course context

This project was built as a practice assignment for a branding / marketing course, under the theme **"music interest × artificial intelligence"**: a complete product experience — home → input → smart recommendation → card results → favorites — with a clearly marked path from simulated AI to a real model.

## License and credits

The code in this repository is released under the [MIT License](LICENSE). It uses no external runtime dependencies — plain HTML, CSS, and JavaScript only. Song titles and artists are shown as informational text for recommendation purposes; all music rights remain with their respective owners. The visual design (colors, particle scenes, organic card shapes) was created for this project.
