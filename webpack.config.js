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

const blocksConfig = {
  ...defaultConfig,
  entry: {
    ...defaultConfig.entry(),
    // The shared editor bundle for every block; block.json files load it by the "bppiv-blocks-editor" handle.
    "blocks/index": "./src/blocks/index.js",
    "dashboardBlockEditor": "./src/woocommerce/dashboardBlockEditor.js",
    "admin-dashboard": "./src/bplugins-admin/dashboard.js",
    "admin-post": "./src/bplugins-admin/post.js",
  },
  plugins: [
    ...plugins,
    new ESLintPlugin(),
    new StripRemoteFontImports(),
    new AssetPhpAbspathGuard()
  ],
  resolve: {
    ...defaultConfig.resolve,
    alias: {
      ...(defaultConfig.resolve ? defaultConfig.resolve.alias : {}),
      // One copy of dnd-kit for our sortable lists and the bpl-tools ones.
      "@dnd-kit": path.resolve(__dirname, "node_modules/@dnd-kit"),
    },
  },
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
    new AssetPhpAbspathGuard(),
  ],
};

module.exports = [blocksConfig, elementorConfig];
