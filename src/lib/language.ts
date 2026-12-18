// Page language, like the live site (GTranslate): the visitor picks a language, we set Google's
// "googtrans" cookie and reload, and Google Translate translates the page in the browser.
// Free, no API key. English (the default) loads nothing.

export const LANGUAGES: { code: string; name: string; english: string }[] = [
  { code: "en", name: "English", english: "English" },
  { code: "de", name: "Deutsch", english: "German" },
  { code: "fr", name: "Français", english: "French" },
  { code: "es", name: "Español", english: "Spanish" },
  { code: "it", name: "Italiano", english: "Italian" },
  { code: "nl", name: "Nederlands", english: "Dutch" },
  { code: "pt", name: "Português", english: "Portuguese" },
  { code: "ru", name: "Русский", english: "Russian" },
  { code: "pl", name: "Polski", english: "Polish" },
  { code: "cs", name: "Čeština", english: "Czech" },
  { code: "da", name: "Dansk", english: "Danish" },
  { code: "sv", name: "Svenska", english: "Swedish" },
  { code: "et", name: "Eesti", english: "Estonian" },
  { code: "tr", name: "Türkçe", english: "Turkish" },
  { code: "ar", name: "العربية", english: "Arabic" },
  { code: "hi", name: "हिन्दी", english: "Hindi" },
  { code: "zh-CN", name: "中文 (简体)", english: "Chinese" },
  { code: "ja", name: "日本語", english: "Japanese" },
  { code: "ko", name: "한국어", english: "Korean" },
  { code: "si", name: "සිංහල", english: "Sinhala" },
  { code: "ta", name: "தமிழ்", english: "Tamil" },
];

const KNOWN = new Set(LANGUAGES.map((l) => l.code));

/** Language chosen by the visitor ("en" when none). Browser only. */
export function readLanguage(): string {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/;]+\/([^;]+)/);
  const code = m ? decodeURIComponent(m[1]) : "en";
  return KNOWN.has(code) ? code : "en";
}

/** Short label for the header button, e.g. "EN", "DE", "ZH". */
export const languageLabel = (code: string) => code.split("-")[0].toUpperCase();

function cookieDomains(): (string | null)[] {
  const host = location.hostname.replace(/^www\./, "");
  // Google sets the cookie on the host and on ".domain"; clear/set both so they never disagree.
  return host.includes(".") ? [null, `.${host}`] : [null];
}

/** Save the language and reload so Google Translate picks it up. */
export function chooseLanguage(code: string) {
  if (!KNOWN.has(code)) return;
  for (const domain of cookieDomains()) {
    const d = domain ? `;domain=${domain}` : "";
    document.cookie =
      code === "en" ? `googtrans=;path=/${d};max-age=0` : `googtrans=/en/${code};path=/${d};max-age=31536000;SameSite=Lax`;
  }
  location.reload();
}
