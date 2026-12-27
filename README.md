<div align="center">

<img src="web/public/icon-192.png" width="104" alt="Codex log">

# Codex log

### Learn from real AI conversations — prompts, reasoning traces, fixes, code and files.

**A public, read-only archive of real conversations with ChatGPT, Claude, Gemini, DeepSeek, Grok and other AI systems. Explore searchable transcripts, compare model outputs, inspect project workflows, and follow source attribution.**

[**Explore Codex log →**](https://codexlog.cv) · [About](https://codexlog.cv/about/) · [Developers](https://codexlog.cv/developers/)

<img src="web/public/og.png" width="720" alt="Codex log — a searchable archive of real AI conversations">

</div>

---

## A global archive for AI conversations

Codex log helps developers, researchers and curious readers learn from publicly released AI conversations instead of relying only on polished examples. Read the original prompt, follow the conversation, inspect available code and files, and check where each record came from.

<img src="web/public/og/codex-log-research.svg" width="720" alt="Codex log research archive overview">

## Explore the archive

| Feature | What it provides |
|---|---|
| **23,000+ conversations** | About 478K messages, including records with code and files |
| **Model-specific views** | Read-only conversation views for supported AI model families |
| **Live public library** | Search millions of additional records directly from their publishers |
| **Multilingual reading** | Interface and translation support across 8 languages |
| **Portable exports** | Copy and export available content as Markdown, JSON and ZIP; preview HTML |
| **Open access** | Free to browse, no account required, no ads |

## How it works

<img src="web/public/og/codex-log-data-flow.svg" width="720" alt="Codex log data flow from public datasets to a searchable read-only archive">

Codex log organizes records from public datasets and publisher endpoints into a searchable reading experience. Each archived conversation retains source and license information where provided. The project is independent and is not affiliated with the AI providers represented in the archive.

## Data sources and licenses

| Source | License / terms |
|---|---|
| [ShareChat](https://huggingface.co/datasets/sharechat-corpus/ShareChat) | CC BY-NC 4.0 |
| [TCA-004](https://huggingface.co/datasets/TheChatArchive/TCA-004) | Mixed per record; non-commercial restrictions may apply |
| [WildChat-4.8M](https://huggingface.co/datasets/allenai/WildChat-4.8M) | ODC-BY |
| [DevGPT](https://github.com/NAIST-SE/DevGPT) | CC BY 4.0 |

Licenses can differ by source and by individual record. Check the attribution and license displayed with a conversation before reusing it. The repository's [DATA-LICENSES.md](DATA-LICENSES.md) explains the source-specific terms. Report an attribution or privacy issue through the [issue tracker](https://github.com/atr7a/codex-log); do not include secrets or sensitive personal information in public issues.

## For developers and AI agents

- Website: https://codexlog.cv/
- Search: https://codexlog.cv/search/
- Model views: https://codexlog.cv/m/chatgpt/ (replace `chatgpt` with a supported model slug)
- Developer notes and data files: https://codexlog.cv/developers/
- Machine-readable project overview: https://codexlog.cv/llms.txt
- Extended project context: https://codexlog.cv/llms-full.txt
- Sitemap: https://codexlog.cv/sitemap.xml
- Robots policy: https://codexlog.cv/robots.txt

The archive is read-only. It is not an API service and does not guarantee uptime or completeness of upstream datasets.

## Run locally

```bash
cd web
npm install
npm run build   # Node 22+. Set HF_TOKEN to import ShareChat (accept its terms first)
npm run preview
```

The site is built with Astro 5 and TypeScript and deployed on Vercel. The archive refresh workflow rebuilds the static site.

## Contributing

Issues and focused pull requests are welcome. Please include reproducible details, preserve upstream attribution and licensing, and avoid committing credentials or private conversation data.

## License

Code: [MIT](LICENSE). Conversation records retain their upstream licenses; this repository's MIT license does not relicense them. Codex log is an independent project and is not affiliated with OpenAI, Anthropic, Google, DeepSeek, xAI or other model providers.
