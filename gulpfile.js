var gulp = require("gulp");
const zip = require("gulp-zip");

function bundle() {
  return gulp
    .src([
      "**/*",
      "!node_modules/**",
      "!**/*.map",
      "!zip/**",
      "!bundled/**",
      "!.git/**",
      "!gulpfile.js",
      "!package-lock.json",
      "!.gitignore",
      "!.gitattributes",
      "!.eslintrc.js",
      "!README.md",
      "!todo.txt",
      "!screenshot-assets/**",
      // English is the plugin's own language: no English translation files.
      "!languages/panorama-en_US*",
      "!vendor/freemius/README.md",
      "!vendor/freemius/composer.json",
      // Font Awesome in the Codestar framework: browsers use the woff2/woff files; the eot, svg and ttf copies are only for very old browsers.
      "!vendor/csf/assets/vendor/fontawesome/webfonts/*.{eot,svg,ttf}",
      // The source code is on GitHub (linked in readme.txt), so it is not shipped in the zip.
      "!src/**",
      "!bin/**",
      "!package.json",
      "!webpack.config.js",
      "!i18n.js",
    ])
    .pipe(gulp.dest("bundled/panorama"));
}

exports.bundle = bundle;

exports.zip = () => {
  return (
    gulp
      .src(["bundled/**"])
      .pipe(zip("panorama.zip"))
      .pipe(gulp.dest("zip"))
  );
};
