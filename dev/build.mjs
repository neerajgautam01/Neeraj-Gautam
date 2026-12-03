// Bundles dev/src into assets/js/app.min.js (tree-shaken three.js, minified).
// Usage: cd dev && npm install && npm run bundle   (add --watch to rebuild on save)
import * as esbuild from 'esbuild';

const watch = process.argv.includes('--watch');
const options = {
  entryPoints: [ 'src/app.js' ],
  outfile: '../assets/js/app.min.js',
  bundle: true,
  format: 'esm',
  minify: true,
  target: [ 'es2020' ],
  legalComments: 'eof',
  logLevel: 'info',
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
} else {
  await esbuild.build(options);
}
