# Shape of Writing

A standalone website: two 3D holograms (AI vs human writing), a research page, and a Claude-powered humanizer.

| File | What it is |
|---|---|
| `index.html` | Home: the two holograms and the Humanize button. Clicking a hologram opens the research/lab page. |
| `humanize.html` | The humanizer: paste text, watch it break down and rebuild word by word. |
| `lib.js` | Shared sentence/word analysis and the heuristic AI score. |
| `api/humanize.py` | The backend. Sends the text to Claude (`claude-opus-5-5`) with a random "voice card", gets back a sentence-by-sentence breakdown plus the rebuilt text. |
| `server.py` | Runs everything on your own computer. |
| `vercel.json`, `requirements.txt` | Hosting config. |

The API key lives only on the server, never in the web page.

## Put it online (Vercel, free tier)

1. Get a Claude API key: sign in at https://console.anthropic.com, add billing, then API Keys > Create key.
2. Create a free GitHub account and a new repository, then upload every file in this folder (drag and drop works on github.com).
3. Create a free Vercel account at https://vercel.com, sign in with GitHub, click **Add New > Project**, and import the repository.
4. Before deploying, open **Environment Variables** and add `ANTHROPIC_API_KEY` with your key.
5. Click **Deploy**. You get a link like `your-project.vercel.app`. Add your own domain later under Settings > Domains if you want one.

Every push to the repository redeploys the site.

## Run it on your computer

```bash
pip install -r requirements.txt
export ANTHROPIC_API_KEY=your-key-here
python3 server.py
```

Then open http://localhost:8765. To test the page without spending anything: `HUMANIZER_MOCK=1 python3 server.py` (fake rewrites).

## Costs and limits

- Each humanize run is one Claude Opus 5.5 call ($4 per million input tokens, $20 per million output). A few paragraphs costs roughly a few cents to about ten cents.
- The page is public, so anyone with the link can spend your credits. Set a monthly spend limit in the Anthropic Console (Settings > Limits).
- Input is capped at 8,000 characters per run (`MAX_CHARS` in `api/humanize.py`).
- If Claude declines a request on safety grounds, the API retries it on a fallback model automatically (`fallbacks: "default"`).
