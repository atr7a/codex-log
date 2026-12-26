<div align="center">

<img src="web/public/icon-192.png" width="104" alt="Codex log">

# Codex log

### كيف بنى غيرك ما تحاول بناءه؟

**محادثات حقيقية مع ChatGPT وClaude وGemini وDeepSeek وغيرها: الأمر الأول، الأخطاء، التصحيحات، والملفات.**

[**▶ افتح codexlog.cv**](https://codexlog.cv) · [English](#english)

<a href="https://codexlog.cv"><img src="web/public/og.png" width="720" alt="Codex log — real AI conversations"></a>

</div>

---

## هل تساءلت يوماً؟

- ما الأمر الذي جعل النموذج **يفهم أخيراً**؟
- كيف يفكّر DeepSeek **قبل** أن يجيبك؟
- لو طُرح سؤالك على Claude أو Gemini أو Grok، كيف كان سيرد؟

الإجابات في محادثات حقيقية نشرها أصحاب مجموعات بيانات مفتوحة. **اقرأ بنفسك.**

## ما الذي ستجده؟

| | |
|---|---|
| 💬 **أكثر من 23,000 محادثة** | نحو 478 ألف رسالة، آلاف منها تحوي أكواداً وملفات |
| 🎭 **واجهة لكل نموذج** | للقراءة فقط، بوضع داكن وفاتح |
| 🔎 **مكتبة حية** | بحث في أكثر من 3 ملايين محادثة مباشرة من ناشريها |
| 🌍 **8 لغات** | ترجمة المحادثة بضغطة (عبر Google Translate) |
| 📦 **خذ ما تحتاج** | نسخ، تنزيل Markdown وJSON وZIP، ومعاينة HTML |
| 🔓 **مجاني ومفتوح** | بلا حساب وبلا إعلانات |

## المصادر

| المصدر | الرخصة |
|---|---|
| [ShareChat](https://huggingface.co/datasets/sharechat-corpus/ShareChat) | CC BY-NC 4.0 |
| [TCA-004](https://huggingface.co/datasets/TheChatArchive/TCA-004) | مختلطة حسب السجل، غير تجارية |
| [WildChat-4.8M](https://huggingface.co/datasets/allenai/WildChat-4.8M) | ODC-BY |
| [DevGPT](https://github.com/NAIST-SE/DevGPT) | CC BY 4.0 |

تحمل كل محادثة اسم مصدرها ورخصتها. نحاول إخفاء كلمات المرور والمفاتيح آلياً، وقد يفوتنا بعضها: [أبلغنا](https://github.com/atr7a/ai-chats-archive/issues) لنحذفها. التفاصيل في [DATA-LICENSES.md](DATA-LICENSES.md).

## التشغيل محلياً

```bash
cd web
npm install
npm run build   # Node 22+ — ضع HF_TOKEN لاستيراد ShareChat (يتطلب قبول شروطه)
npm run preview
```

الموقع ثابت (Astro + TypeScript) ومنشور على Vercel، ويُعاد بناؤه أسبوعياً.

---

<a id="english"></a>

## English

**How did someone else build what you're trying to build?**

Codex log is a free, non-commercial, read-only library of real public AI conversations: 23,000+ curated chats with a dedicated view per model, live search across 3M+ more, translation into 8 languages, and exportable code and files. Every conversation keeps its source and license.

**→ [codexlog.cv](https://codexlog.cv)**

## License

Code: [MIT](LICENSE). Conversations keep their upstream licenses; MIT does not relicense them. Codex log is not affiliated with OpenAI or any model provider.
