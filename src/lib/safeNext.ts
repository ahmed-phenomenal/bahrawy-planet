// Only allows paths inside our own website (no open redirect to other sites)
export function safeNext(value: string | null | undefined, fallback = "/") {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  // Browsers strip tabs/newlines and treat "\" like "/", so "/\t/evil.com" would become "//evil.com"
  if (/[\u0000-\u001F\u007F\\]/.test(value)) return fallback;
  return value;
}