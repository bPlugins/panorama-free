/**
 * Webpack loader for the shared bPlugins components (bpl-tools) that are bundled into this plugin.
 *
 * The bpl-tools source files are shared by several plugins and are never changed here. This loader only changes
 * the copy that goes into this plugin's build:
 * - The Google Fonts address in the typography helpers is removed, so no file of this plugin contains a request
 *   to fonts.googleapis.com (the plugin never loads fonts from Google; the dashboard uses system fonts).
 * - The Welcome page heading of the Pro box and the default Feature Compare texts say what Pro adds, without
 *   "Unlock" wording.
 * - The upgrade links show an arrow and a star instead of a padlock and a crown.
 */
const REPLACEMENTS = [
  // `https://fonts.googleapis.com/css2?family=...` template literals become an empty string.
  [/`https:\/\/fonts\.googleapis\.com[^`]*`/g, "''"],
  [/'https:\/\/fonts\.googleapis\.com[^']*'/g, "''"],
  [/"https:\/\/fonts\.googleapis\.com[^"]*"/g, "''"],
  ["'Go %s Pro & Unlock Everything!'", "'What %s Pro adds'"],
  // Default texts of the Feature Compare page (this plugin passes its own, see compareHero and compareCta).
  ["'Ready to unlock everything?'", "'Want the Pro features?'"],
  ["'See exactly what unlocks when you upgrade.'", "'The Pro column lists what the Pro version adds.'"],
  // Admin/utils/icons.js: the "Upgrade Pro" padlock becomes an up arrow, the crown a star.
  [/(export const upgradeProIcon = <svg[^>]*>\s*<path d=')[^']*(' \/>)/, "$1M5.5 12.5V1.5M1 6l4.5-4.5L10 6$2"],
  [/(export const crownIcon = <svg[^>]*>\s*)<path d='M3 17l3-9 4 5 2-7 2 7 4-5 3 9' \/>\s*<line x1='3' y1='21' x2='21' y2='21' \/>/, "$1<path d='M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z' />"],
];

module.exports = function freeTextLoader(source) {
  let result = source;
  REPLACEMENTS.forEach(([search, replace]) => {
    result = typeof search === "string" ? result.split(search).join(replace) : result.replace(search, replace);
  });
  return result;
};
