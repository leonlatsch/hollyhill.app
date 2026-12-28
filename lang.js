const LANGUAGES = ["de", "en"];
const STORAGE_KEY = "preferredLanguage";

function storedLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeLanguage(language) {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    return;
  }
}

function detectLanguage() {
  const requested = new URLSearchParams(location.search).get("lang");
  if (LANGUAGES.includes(requested)) {
    storeLanguage(requested);
    return requested;
  }
  const stored = storedLanguage();
  if (LANGUAGES.includes(stored)) return stored;
  return navigator.language.toLowerCase().startsWith("de") ? "de" : "en";
}

function showLanguage(language) {
  document.documentElement.lang = language;
  const title = document.querySelector("title");
  document.title = title.dataset[language];
  const description = document.querySelector('meta[name="description"]');
  description.content = description.dataset[language];
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  });
}

document.documentElement.classList.add("js");
document.documentElement.lang = detectLanguage();

document.addEventListener("DOMContentLoaded", () => {
  showLanguage(document.documentElement.lang);
  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => {
      storeLanguage(button.dataset.lang);
      showLanguage(button.dataset.lang);
    });
  });
});
