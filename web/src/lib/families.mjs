// Shared by the build scripts and the browser: which product a model label belongs to.
export const FAMILIES = ["chatgpt", "claude", "gemini", "grok", "deepseek", "qwen", "perplexity", "llama", "mistral", "kimi", "copilot", "glm", "other"];
const RULES = [
  ["perplexity", /perplexity|sonar/], ["copilot", /copilot/], ["claude", /claude/], ["gemini", /gemini|bard|palm/],
  ["grok", /grok/], ["deepseek", /deepseek/], ["qwen", /qwen|qwq/], ["kimi", /kimi|moonshot/],
  ["glm", /\bglm|z\.ai|zai/], ["llama", /llama|vicuna/], ["mistral", /mistral|mixtral|magistral|codestral/],
  ["chatgpt", /gpt[-_ ]?(?!oss)[0-9]|chatgpt|^o[134]\b|gpt-image|openai/]
];
export function familyOf(label) {
  const s = String(label || "").toLowerCase();
  return RULES.find(([, re]) => re.test(s))?.[0] ?? "other";
}
