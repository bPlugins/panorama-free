const path = require("path");
const webpack = require("webpack");
const defaultConfig = require("@wordpress/scripts/config/webpack.config");
const ESLintPlugin = require('eslint-webpack-plugin');
const TerserPlugin = require("terser-webpack-plugin");

const plugins = defaultConfig.plugins.filter(p => {
  if (Object.values(p).length === 2 && Object.values(p)?.[1]['filename'] && Object.values(p)?.[1]['filename'] === '[name]-rtl.css') {
    return false;
  }
  return true;
});

// Shared styles (bpl-tools) @import Google Fonts. WordPress.org does not allow loading fonts from Google without
// consent, so the import is removed from every CSS file this plugin ships; the dashboard falls back to system fonts.
class StripRemoteFontImports {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("StripRemoteFontImports", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "StripRemoteFontImports", stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1 }, (assets) => {
        Object.keys(assets).filter((name) => name.endsWith(".css")).forEach((name) => {
          const css = assets[name].source().toString();
          const cleaned = css.replace(/@import\s+url\(\s*["']?https?:\/\/fonts\.(googleapis|gstatic)\.com[^)]*\)\s*;?/g, "");
          if (cleaned !== css) {
            compilation.updateAsset(name, new sources.RawSource(cleaned));
          }
        });
      });
    });
  }
}

// Immer's minified error message points to a bit.ly short link. The built files point to the same page on GitHub
// instead, so no URL shortener is shipped.
class ReplaceShortLinks {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("ReplaceShortLinks", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "ReplaceShortLinks", stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1 }, (assets) => {
        Object.keys(assets).filter((name) => name.endsWith(".js")).forEach((name) => {
          const js = assets[name].source().toString();
          let cleaned = js.replace(/https:\/\/bit\.ly\/3cXEKWf/g, "https://github.com/immerjs/immer/blob/main/src/utils/errors.ts");
          // The editor script uses the prefixed spacing class names that the editor CSS has (see ScopeSharedEditorCss).
          if (isEditorBundle(name)) {
            cleaned = cleaned.replace(/"([\w .-]*)"/g, (match, str) => {
              const out = prefixClassString(str);
              return out === str ? match : `"${out}"`;
            });
          }
          if (cleaned !== js) {
            compilation.updateAsset(name, new sources.RawSource(cleaned));
          }
        });
      });
    });
  }
}

// wp-scripts writes the *.asset.php files without a direct-access check. WordPress.org asks for one in every
// PHP file, so it is added to each of them (WordPress includes these files, where ABSPATH is always set).
class AssetPhpAbspathGuard {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("AssetPhpAbspathGuard", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "AssetPhpAbspathGuard", stage: Compilation.PROCESS_ASSETS_STAGE_REPORT }, (assets) => {
        Object.keys(assets).filter((name) => name.endsWith(".asset.php")).forEach((name) => {
          const php = assets[name].source().toString();
          if (!php.includes("ABSPATH")) {
            compilation.updateAsset(name, new sources.RawSource(php.replace(/^<\?php\s*/, "<?php if ( ! defined( 'ABSPATH' ) ) { exit; } ")));
          }
        });
      });
    });
  }
}

// The shared bPlugins components (bpl-tools) are bundled into this plugin, and many of their strings have no text
// domain. This rule adds "panorama" to them while bundling, so WordPress.org can translate them (see the loader).
const bplToolsTextDomainRule = {
  test: /\.jsx?$/,
  include: path.resolve(__dirname, "../bpl-tools"),
  exclude: /node_modules/,
  enforce: "pre",
  use: [require.resolve("./bin/add-text-domain-loader.js")],
};

// Removes the Google Fonts address and "Unlock" wording from this plugin's copy of the bpl-tools code (see the loader).
const bplToolsFreeTextRule = {
  test: /\.jsx?$/,
  include: path.resolve(__dirname, "../bpl-tools"),
  exclude: /node_modules/,
  enforce: "pre",
  use: [require.resolve("./bin/free-text-loader.js")],
};

// The bpl-tools editor styles bundled into this plugin use generic names (spacing helpers such as .mt10 and .gap5,
// the "open" animation, bPl* animations) and a few rules for WordPress's own editor. In this plugin's copy the spacing
// helpers get a "bppiv-" prefix in the editor CSS and in the editor script that uses them, the animations are renamed
// with "bppiv-", the button rule applies only inside this plugin's panels and the editor rules only to Panorama
// blocks. Rules for boxes this plugin never shows are dropped. bpl-tools itself is not changed.
const PANORAMA_BLOCK_TYPES = '[data-type^="panorama/"],[data-type="bpgb/panorama"],[data-type="psb/product-spot"]';
const DROP_SELECTOR = /bPlBlockIcon|\.onSale|\.bPlNotice\.premium|bPlVideoModal|bPlDashboardButtons|bPlDashboardContainer|pricingLicenseSwitcher|pricingMultiPlanFeatures|pricingFeatureCheck|bPlDashboardDemosGallery|CalendarDay|DayPicker/;
// The loading spinner is used by the block editor only, not by the dashboard.
const DROP_SELECTOR_DASHBOARD = /bPlLoading/;
const PREFIX_CLASS = /^(?:gap|m[tblr])\d+$/;
const PREFIX_CLASS_IN_CSS = /\.((?:gap|m[tblr])\d+)(?![\w-])/g;
const isEditorBundle = (name) => /^blocks\/(index\.js|(style-)?index(-rtl)?\.css)$/.test(name.replace(/\\/g, "/"));
const isDashboardCss = (name) => /^admin-dashboard(-rtl)?\.css$/.test(name.replace(/\\/g, "/"));
// "mt20 mb5" -> "bppiv-mt20 bppiv-mb5" in a string of class names; other strings are not changed.
const prefixClassString = (str) => str.split(" ").map((token) => (PREFIX_CLASS.test(token) ? `bppiv-${token}` : token)).join(" ");
const scopeSharedSelector = (selector, editorBundle) => {
  const s = selector.trim();
  if (editorBundle && PREFIX_CLASS_IN_CSS.test(s)) {
    PREFIX_CLASS_IN_CSS.lastIndex = 0;
    return s.replace(PREFIX_CLASS_IN_CSS, ".bppiv-$1");
  }
  PREFIX_CLASS_IN_CSS.lastIndex = 0;
  if (s === ".components-button.has-icon .dashicon") {
    return `:where(.bPlPanelBody,.bplPanelBody) ${s}`;
  }
  if (s === ".edit-post-visual-editor .editor-styles-wrapper") {
    return `${s}:has(${PANORAMA_BLOCK_TYPES})`;
  }
  if (s === ".block-editor-block-list__block[data-align=full]" || s === ".wp-block[data-align=full]") {
    return `${s}:is(${PANORAMA_BLOCK_TYPES})`;
  }
  return selector;
};
const KEYFRAMES_BLOCK = (name) => new RegExp(`@keyframes\\s+${name}\\s*\\{(?:[^{}]*\\{[^{}]*\\})*[^{}]*\\}`, "g");
class ScopeSharedEditorCss {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("ScopeSharedEditorCss", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "ScopeSharedEditorCss", stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 2 }, (assets) => {
        Object.keys(assets).filter((name) => name.endsWith(".css")).forEach((name) => {
          const css = assets[name].source().toString();
          const drop = (sel) => DROP_SELECTOR.test(sel) || (isDashboardCss(name) && DROP_SELECTOR_DASHBOARD.test(sel));
          let scoped = css
            // A rule list whose selectors are all dropped goes away; otherwise only the dropped selectors go.
            .replace(/(?<=^|[{};])([^{};@]+)\{([^{}]*)\}/g, (match, selectors, body) => {
              const kept = selectors.split(",").filter((sel) => !drop(sel));
              if (!kept.length) {
                return "";
              }
              return kept.map((sel) => scopeSharedSelector(sel, isEditorBundle(name))).join(",") + "{" + body + "}";
            })
            .replace(/@keyframes\s+open(?![\w-])/g, "@keyframes bppiv-open")
            .replace(/animation(-name)?:\s*open(?![\w-])/g, "animation$1:bppiv-open");
          // bPl* animations: renamed with "bppiv-"; an animation no rule uses any more is removed.
          const names = [...new Set([...scoped.matchAll(/@keyframes\s+(b[Pp]l[\w-]+)/g)].map((m) => m[1]))];
          names.forEach((kf) => {
            const uses = scoped.replace(KEYFRAMES_BLOCK(kf), "");
            if (!new RegExp(`(?<![\\w.#-])${kf}(?![\\w-])`).test(uses)) {
              scoped = scoped.replace(KEYFRAMES_BLOCK(kf), "");
              return;
            }
            scoped = scoped.replace(new RegExp(`(?<![\\w.#-])${kf}(?![\\w-])`, "g"), `bppiv-${kf}`);
          });
          if (scoped !== css) {
            compilation.updateAsset(name, new sources.RawSource(scoped));
          }
        });
      });
    });
  }
}

// bpl-tools sits next to this plugin and has no node_modules of its own in a clean checkout (readme.txt build steps).
// Its imports (immer, react-ace, select-pure, @dnd-kit ...) resolve from this plugin's packages, one copy each.
const sharedResolve = {
  ...defaultConfig.resolve,
  modules: [path.resolve(__dirname, "node_modules"), "node_modules"],
  alias: {
    ...(defaultConfig.resolve ? defaultConfig.resolve.alias : {}),
    "@dnd-kit": path.resolve(__dirname, "node_modules/@dnd-kit"),
    immer: path.resolve(__dirname, "node_modules/immer"),
  },
};

const blocksConfig = {
  ...defaultConfig,
  entry: {
    ...defaultConfig.entry(),
    // The shared editor bundle for every block; block.json files load it by the "bppiv-blocks-editor" handle.
    "blocks/index": "./src/blocks/index.js",
    "dashboardBlockEditor": "./src/woocommerce/dashboardBlockEditor.js",
    "admin-dashboard": "./src/bplugins-admin/dashboard.js",
    "admin-post": "./src/bplugins-admin/post.js",
    // Photo Sphere Viewer and three.js, shared by the panorama viewers (script and style handle "bppiv-photo-sphere-viewer").
    "photo-sphere-viewer": "./src/vendor/photo-sphere-viewer.js",
  },
  plugins: [
    ...plugins,
    new ESLintPlugin(),
    new StripRemoteFontImports(),
    new ScopeSharedEditorCss(),
    new ReplaceShortLinks(),
    new AssetPhpAbspathGuard()
  ],
  resolve: sharedResolve,
  module: {
    ...defaultConfig.module,
    rules: [
      // Force the large IconLibrary icon-set JSON files through the normal JS
      // pipeline as an object literal, instead of webpack's built-in JSON
      // module type (which always wraps big JSON as one JSON.parse('...')
      // string). Terser can line-wrap an object literal at each comma, but
      // it can never insert a line break inside a single string literal.
      {
        test: /\.json$/,
        include: path.resolve(__dirname, "../bpl-tools/Components/IconLibrary/icons"),
        type: "javascript/auto",
        use: [require.resolve("./bin/json-as-object-literal-loader.js")],
      },
      bplToolsTextDomainRule,
      bplToolsFreeTextRule,
      ...(defaultConfig.module ? defaultConfig.module.rules : []),
    ],
  },
  optimization: {
    ...defaultConfig.optimization,
    minimizer: [
      new TerserPlugin({
        terserOptions: {
          format: {
            max_line_len: 1000,
            // Keep the "translators:" comments, so the .pot file explains the placeholders to translators.
            comments: /translators:/i,
          },
        },
      }),
    ],
  },
};

// Elementor editor app (public/elementor/). Built separately from the blocks
// because it swaps the bpl-tools media components (which need the block
// editor) for versions that open wp.media directly, and because the block
// build's clean step empties build/.
const elementorConfig = {
  ...defaultConfig,
  entry: {
    'elementor-editor': path.resolve(__dirname, 'src/elementor/editor.js'),
  },
  output: {
    ...defaultConfig.output,
    path: path.resolve(__dirname, 'public/elementor'),
  },
  module: {
    ...defaultConfig.module,
    rules: [bplToolsTextDomainRule, bplToolsFreeTextRule, ...(defaultConfig.module ? defaultConfig.module.rules : [])],
  },
  plugins: [
    ...defaultConfig.plugins.filter((plugin) => plugin && !['PhpFilePathsPlugin', 'CopyPlugin', 'RtlCssPlugin', 'CleanWebpackPlugin'].includes(plugin.constructor.name)),
    new webpack.NormalModuleReplacementPlugin(
      /bpl-tools[\\/]Components([\\/]MediaControl[\\/]MediaControl)?$/,
      path.resolve(__dirname, 'src/elementor/shims/bpl-components.js')
    ),
    new ReplaceShortLinks(),
    new AssetPhpAbspathGuard(),
  ],
  resolve: sharedResolve,
  optimization: {
    ...defaultConfig.optimization,
    // Webpack's default minifier, but keep the "translators:" comments.
    minimizer: [new TerserPlugin({ terserOptions: { format: { comments: /translators:/i } } })],
  },
};

module.exports = [blocksConfig, elementorConfig];
