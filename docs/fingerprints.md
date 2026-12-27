# Conversation fingerprints

Lets anyone check that an archived conversation's text has not changed. The reference
implementation is `web/src/lib/fingerprint.mjs`.

## `content_hash`

SHA-256 (lowercase hex) of the UTF-8 bytes of:

```js
JSON.stringify(["codexlog-v1", messages.map(m => [role, content, thinking, links])])
```

- `messages`: the original (untranslated) messages in order, after secret redaction.
- Every string is converted to `\n` line endings, then Unicode NFC.
- A missing `role`, `content` or `thinking` is `""`; missing `links` is `[]`.

## `corpus_version`

SHA-256 of `archive/fingerprints.txt`: one `id content_hash` line per conversation,
sorted, with a trailing newline. Any added, removed or edited conversation changes it.

## Checking

```sh
curl -s https://codexlog.cv/archive/fingerprints.txt | sha256sum
curl -s https://codexlog.cv/archive/manifest.json   # compare with corpus_version
```

Live-library results are not part of the archive and have no fingerprint.
A fingerprint shows the text is unchanged; it says nothing about whether the content is true.
