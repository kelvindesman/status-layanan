// Yuki Tera fork: Indonesian / English switch.
// The page is exported in the default language (config.i18n, Indonesian). On the client, before
// sapper starts, the chosen language's strings are copied into the shared config object, so every
// component renders in that language. Choice comes from ?lang=en|id, then localStorage, then "id".
import config from "../data/config.json";

export const LANGS = ["id", "en"];
const KEY = "status-lang";

const readStored = () => {
  try {
    return localStorage.getItem(KEY);
  } catch (error) {
    return null;
  }
};

export const currentLang = () => {
  if (typeof window === "undefined") return "id";
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (LANGS.includes(fromUrl)) return fromUrl;
  const stored = readStored();
  return LANGS.includes(stored) ? stored : "id";
};

export const applyLang = () => {
  const lang = currentLang();
  if (lang === "en" && config.i18nEn) {
    Object.assign(config.i18n, config.i18nEn);
    const site = config["status-website"] || {};
    // Any string key ending in "En" (introTitleEn, introMessageEn, contactTextEn, ...) replaces
    // its Indonesian counterpart.
    for (const key of Object.keys(site)) {
      if (key.endsWith("En") && typeof site[key] === "string") site[key.slice(0, -2)] = site[key];
    }
  }
  if (typeof document !== "undefined") document.documentElement.lang = lang;
  return lang;
};

export const setLang = (lang) => {
  if (!LANGS.includes(lang)) return;
  try {
    localStorage.setItem(KEY, lang);
  } catch (error) {}
  const url = new URL(window.location.href);
  url.searchParams.delete("lang");
  window.location.href = url.toString();
};

// Service names come from the monitor config (Indonesian). Translate them for display only;
// slugs, history files and issue labels keep the original names.
export const siteName = (name) => {
  if (currentLang() !== "en") return name;
  return ((config["status-website"] || {}).siteNamesEn || {})[name] || name;
};
