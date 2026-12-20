// Stellt jeder Seite ihre Texte als "t" bereit, passend zu "lang" (de oder en).
export default {
  t: (data) => (data.lang ? data.i18n[data.lang] : undefined),
};
