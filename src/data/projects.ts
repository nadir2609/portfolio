import type { FeaturedProject, MoreProject } from './types'

// Text is taken from each repository's README (and the CV). No invented metrics.
export const featuredProjects: FeaturedProject[] = [
  {
    slug: 'claimlens',
    title: 'ClaimLens',
    oneLiner:
      'AI insurance damage estimator: vehicle photos in, a quality-checked assessment with damage boxes, severity, repair cost, fraud risk and a recommended action out.',
    summary:
      'Upload 4–10 photos of a damaged vehicle and get an assessment report: vehicle identification, damaged regions drawn on the photos, a 0–100 severity score, an itemised repair estimate, a fraud risk score and a recommended action. An adjuster portal lists every claim.',
    howItWorks: [
      'Quality gate: blur (variance of the Laplacian) and brightness checks run in the browser for instant feedback and again on the server, which is authoritative.',
      'Vision step: Gemini or Claude identifies make, model, year and body type, plus per-photo viewing angle, visible parts and damage boxes.',
      'Coverage check asks for re-uploads when front, side or rear views or key parts are missing.',
      'Replaced parts are priced from real listings on Azerbaijani marketplaces, then RockAuto and PartSouq, with links to every source.',
      'Fraud signals (reused photos, editing software in EXIF, far-apart capture dates, unusually high totals) feed a final recommendation: fast-track, standard review or manual adjuster review.',
    ],
    highlights: [
      'Deterministic demo mode when no API key is set, clearly badged in the UI.',
      'A failed model call marks the claim failed with a Retry button; it never falls back to simulated data.',
      'Unit and API tests, type-checked server and client.',
    ],
    stack: ['TypeScript', 'React', 'Express', 'SQLite', 'Gemini / Claude vision', 'Firecrawl'],
    repoUrl: 'https://github.com/nadir2609/claimlens',
  },
  {
    slug: 'ai-meeting-assistant',
    title: 'AI Meeting & Lecture Assistant',
    oneLiner:
      '100% local meeting and lecture assistant: diarized transcripts, summaries, chapters, action items and a Q&A copilot that cites clickable timestamps.',
    summary:
      'Turns recordings of meetings, lectures and talks into a searchable knowledge base. Every model runs on your own machine (Whisper, pyannote, an Ollama LLM and an embedding model): no paid APIs, and no audio or text leaves the computer.',
    howItWorks: [
      'A separate worker process runs resumable stages: extract (ffmpeg) → transcribe (faster-whisper) → diarize (pyannote) → read the screen (Qwen2.5-VL) → index → analyze.',
      'Long recordings are analyzed map-reduce style with JSON-schema-constrained output; every timestamp the model returns is checked and snapped to a real transcript segment.',
      'Grounded chat (RAG): BM25 keyword and vector search merged by reciprocal rank fusion, with streamed answers whose [n] citations jump the video to that moment.',
      'A vision model reads slides, whiteboards (including handwriting), code and diagrams at every screen change.',
    ],
    highlights: [
      'Fits an 8 GB GPU by unloading models between stages.',
      'Graceful degradation: works without diarization or embeddings.',
      '114 backend tests with heavy models replaced by fakes.',
    ],
    stack: ['Python', 'FastAPI', 'faster-whisper', 'pyannote', 'Ollama (Qwen 2.5)', 'React', 'SQLite FTS5'],
    codeOnRequest: true,
  },
  {
    slug: 'azvoice',
    title: 'Azerbaijani TTS & Voice Assistant',
    oneLiner:
      'Fine-tuned StyleTTS2 on 3.15 h of Azerbaijani speech, plus a real-time voice assistant that answers in that voice.',
    summary:
      'Fine-tunes the English StyleTTS2 LibriTTS checkpoint on about 3.15 hours of single-speaker Azerbaijani speech, on a single 8 GB Windows GPU, and wraps it in a voice assistant you can talk to.',
    howItWorks: [
      'Assistant pipeline: microphone → Silero VAD → faster-whisper (Azerbaijani Whisper large-v3-turbo) → Gemini → StyleTTS2 → speakers.',
      'Sentence streaming: each sentence is synthesized (about 0.4 s) and played while the next is still arriving from the LLM.',
      'Text normalization rewrites numbers, times, percentages and ordinals into spoken Azerbaijani words.',
      'An evaluation script compares synthesized and real recordings on duration and pitch-range ratios to tune inference defaults.',
    ],
    highlights: [
      'Web demo for up to 5 simultaneous visitors, streaming audio from a local GPU.',
      'Runs on CPU for inference; the trained voice ships with the repo.',
    ],
    stack: ['PyTorch', 'StyleTTS2', 'faster-whisper', 'Silero VAD', 'Gemini API'],
    repoUrl: 'https://github.com/nadir2609/AzVoice',
  },
  {
    slug: 'upwork-job-alert-bot',
    title: 'Upwork Job Alert Telegram Bot',
    oneLiner:
      'Telegram bot that watches Upwork job search through a stealth browser and delivers each new keyword-matching job exactly once.',
    summary:
      'Monitors Upwork job search through a stealth browser session and sends new jobs matching your keywords to Telegram, with a token-protected settings page for keywords and search scope.',
    howItWorks: [
      'Scrapling stealth browser session solves the Cloudflare check once and reuses the saved browser profile on later checks.',
      'Each new job is deduplicated in SQLite so it is delivered exactly once; only jobs posted after /run are sent.',
      'After repeated failures (usually the server being blocked) the bot alerts the owner and retries with exponential back-off.',
    ],
    highlights: [
      'Cloudflare-challenge detection and optional residential proxy support.',
      'Async architecture (asyncio, aiogram, aiohttp) with a pytest suite.',
    ],
    stack: ['Python', 'asyncio', 'aiogram', 'aiohttp', 'Scrapling', 'SQLite', 'pytest'],
    repoUrl: 'https://github.com/nadir2609/upwork-job-alert-bot',
  },
  {
    slug: 'email-agent',
    title: 'AI Email Support Agent',
    oneLiner:
      'A support inbox that answers itself, grounded only in a PDF knowledge base, running every 5 minutes on GitHub Actions.',
    summary:
      'Customers email in, the agent checks their question against a PDF knowledge base and replies, grounded only in what is actually in the docs and never a guess. It runs on a schedule via GitHub Actions, so it works whether a PC is on or off.',
    howItWorks: [
      'Triage: bulk mail is skipped without an LLM call; everything else gets a Gemini yes/no "real support question" verdict and is labelled.',
      'Answer: the question is embedded and matched against the knowledge base by cosine similarity; below the score threshold the agent sends a fixed fallback instead of inventing an answer.',
      'Reply: sent threaded with the subject preserved, then the original is marked read and labelled Answered so it is never processed twice.',
    ],
    highlights: [
      'Pause/resume by emailing PAUSE or RESUME from the owner address, with no redeploy.',
      'Knowledge-base index cached between runs and rebuilt only when the PDFs change.',
    ],
    stack: ['Python', 'Gemini', 'Embeddings / RAG', 'Gmail API', 'GitHub Actions'],
    repoUrl: 'https://github.com/nadir2609/Email-Agent',
  },
  {
    slug: 'ai-research-assistant',
    title: 'AI Research Assistant',
    oneLiner:
      'Async research pipeline that fetches Wikipedia, arXiv and web search in parallel and synthesizes cited answers with an LLM.',
    summary:
      'An async question-answering system: it fetches Wikipedia, arXiv and web search results in parallel, synthesizes an answer with numbered citations using an LLM, and caches results. Available as a CLI and a FastAPI HTTP API.',
    howItWorks: [
      'Parallel source fetching with per-source timeouts and a shared httpx AsyncClient, so latency is roughly the slowest source plus synthesis, not the sum.',
      'Retries with exponential backoff and jitter, plus token-bucket rate limiting per provider.',
      'Two-tier cache: filesystem JSON plus PostgreSQL, with research history stored as JSONB.',
    ],
    highlights: [
      'Pluggable LLM (Anthropic, OpenAI, Gemini) and web-search providers.',
      'Docker Compose stack with health checks; offline tests with mocked HTTP and DB.',
    ],
    stack: ['Python', 'asyncio', 'httpx', 'FastAPI', 'PostgreSQL', 'Docker'],
    repoUrl: 'https://github.com/nadir2609/AI-Research-Assistant',
  },
]

export const moreProjects: MoreProject[] = [
  {
    title: 'Customer Retention Engine',
    oneLiner:
      'Churn prediction plus a counterfactual engine that recommends the smallest change to retain a customer (scikit-learn, FastAPI, Streamlit).',
    repoUrl: 'https://github.com/nadir2609/Customer-Retention-Engine',
  },
  {
    title: 'YouTube Video AI Assistant',
    oneLiner:
      'Ask questions about any YouTube video and get answers grounded in its transcript (LangChain, FAISS, Hugging Face embeddings, Streamlit, AWS EC2).',
    repoUrl: 'https://github.com/nadir2609/YouTube-Video-AI-Assistant',
  },
  {
    title: 'Virtual Keyboard',
    oneLiner:
      'Type without touching a keyboard: webcam hand tracking with pinch and dwell clicks (OpenCV, MediaPipe, pynput).',
    repoUrl: 'https://github.com/nadir2609/Virtual-Keyboard',
  },
  {
    title: 'Interactive Insurance Policy Mapping',
    oneLiner:
      'Upload an Excel file of policies and get a Google map coloured by sum insured, plus a report of unlocated addresses; runs free on Cloud Run.',
    repoUrl: 'https://github.com/nadir2609/Interactive-Insurance-Policy-Mapping-Web-App',
  },
]
