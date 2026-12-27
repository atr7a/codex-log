<div align="center">

<img src="web/public/icon-192.png" width="104" alt="Codex log">

# Codex log

### How did someone else build what you're trying to build?

**Real conversations with ChatGPT, Claude, Gemini, DeepSeek and more: the first prompt, the errors, the fixes and the files.**

[**▶ Open codexlog.cv**](https://codexlog.cv)

<a href="https://codexlog.cv"><img src="web/public/og.png" width="720" alt="Codex log — real AI conversations"></a>

</div>

---

## Ever wondered?

- Which prompt finally made the model **understand**?
- How does DeepSeek think **before** it answers you?
- How would Claude, Gemini or Grok have answered your question?

The answers are in real conversations published by the owners of open datasets. **Read them yourself.**

## What's inside

| | |
|---|---|
| 💬 **23,000+ conversations** | About 478K messages, thousands with code and files |
| 🎭 **A view per model** | Read-only, in dark and light |
| 🔎 **Live library** | Search 3M+ more, read directly from publishers |
| 🌍 **8 languages** | One-tap translation (via Google Translate) |
| 📦 **Take what you need** | Copy, export Markdown, JSON and ZIP, preview HTML |
| 🔓 **Free and open** | No account, no ads |

## Sources

| Source | License |
|---|---|
| [ShareChat](https://huggingface.co/datasets/sharechat-corpus/ShareChat) | CC BY-NC 4.0 |
| [TCA-004](https://huggingface.co/datasets/TheChatArchive/TCA-004) | Mixed per record, non-commercial |
| [WildChat-4.8M](https://huggingface.co/datasets/allenai/WildChat-4.8M) | ODC-BY |
| [DevGPT](https://github.com/NAIST-SE/DevGPT) | CC BY 4.0 |

Every conversation carries its source and license. Passwords and keys are redacted automatically, but some may slip through: [tell us](https://github.com/atr7a/codex-log/issues) and we will remove them. Details in [DATA-LICENSES.md](DATA-LICENSES.md).

## Run locally

```bash
cd web
npm install
npm run build   # Node 22+. Set HF_TOKEN to import ShareChat (accept its terms first)
npm run preview
```

A static Astro + TypeScript site on Vercel, rebuilt weekly.

## License

Code: [MIT](LICENSE). Conversations keep their upstream licenses; MIT does not relicense them. Codex log is not affiliated with OpenAI or any model provider.
