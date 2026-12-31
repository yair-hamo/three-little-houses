// בונה את כל המשחק לקובץ HTML אחד שנפתח בלחיצה כפולה, בלי אינטרנט ובלי שרת
import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'המשחק.html', WEB = process.argv.includes('--web'), DIR = 'web/'; // --web: גרסה לאתר, מחולקת לקבצים
const font = (name, file, w, range) => `@font-face{font-family:${name};font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync('assets/fonts/' + file).toString('base64')}) format('woff2');unicode-range:${range}}`;
const HE = 'U+0590-05FF,U+200C-2010,U+20AA,U+FB1D-FB4F', fonts = font('Fredoka', 'Fredoka-hebrew.woff2', '400 700', HE) + font('FrankRuhl', 'FrankRuhl-hebrew.woff2', '500', HE) + font('Fredoka', 'Fredoka-latin.woff2', '400 700', 'U+0000-00FF,U+2000-200B,U+2011-206F,U+2212');
const pack = {
  name: 'pack',
  setup(b) {
    // באתר ההקלטות נטענות רק כשצריך אותן: parasha לפי פרשה, והשאר קובץ שלם
    if (WEB) b.onLoad({ filter: /voice\.json$/ }, a => { const f = path.basename(a.path), par = f.startsWith('parasha'); return { loader: 'js', contents: `const o = {}, p = {}; Object.defineProperty(o, 'load', { value: i => (p[i = ${par ? 'Math.floor(i / 6)' : '0'}] ??= fetch(${par ? "'par/' + i + '.json'" : `'${f}'`}).then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => Object.assign(o, j)).catch(() => { delete p[i]; })) }); export default o;` }; });
    b.onEnd(r => {
      if (r.errors.length) return;
      const js = r.outputFiles.find(f => f.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script');
      const css = fs.readFileSync('src/style.css', 'utf8');
      const html = fs.readFileSync('src/index.html', 'utf8')
        .replace('/*CSS*/', () => fonts + css).replace('/*JS*/', () => js);
      if (WEB) {
        fs.mkdirSync(DIR, { recursive: true });
        fs.writeFileSync(DIR + 'index.html', fs.readFileSync('src/index.html', 'utf8').replace('<title>', '<title>').replace('</title>', '</title>\n<meta name="robots" content="noindex">\n<meta name="description" content="משחק תלת־ממד בעברית לילדות: שלושה בתים, חידות חשבון, אנגלית, טבע ופרשת השבוע">\n<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Cpath fill=%27%23e2487d%27 d=%27M16 28C2 18 3 6 10 6c3 0 5 2 6 4 1-2 3-4 6-4 7 0 8 12-6 22z%27/%3E%3C/svg%3E">').replace(',viewport-fit=cover', '').replace('/*CSS*/', () => fonts + css).replace('<script>/*JS*/</script>', '<script src="game.js"></script>'));
        for (const f of r.outputFiles) if (!f.path.endsWith('.js')) { fs.mkdirSync(DIR + 'a', { recursive: true }); fs.writeFileSync(DIR + 'a/' + path.basename(f.path), f.contents); }
        fs.writeFileSync(DIR + 'game.js', js); fs.mkdirSync(DIR + 'par', { recursive: true });
        for (const f of fs.readdirSync('assets').filter(f => f.endsWith('voice.json') && !f.startsWith('parasha'))) fs.copyFileSync('assets/' + f, DIR + f);
        const P = JSON.parse(fs.readFileSync('assets/parasha_voice.json')); for (let i = 0; i < 9; i++) fs.writeFileSync(`${DIR}par/${i}.json`, JSON.stringify(Object.fromEntries(Object.entries(P).filter(([k]) => Math.floor(parseInt(k) / 6) === i))));
        return console.log(`web/game.js  ${(js.length / 1e6).toFixed(2)} MB`);
      }
      fs.writeFileSync(OUT, html);
      console.log(`${OUT}  ${(html.length / 1e6).toFixed(2)} MB`);
    });
  },
};
const opts = {
  entryPoints: ['src/main.js'], bundle: true, write: false, minify: true, format: 'iife',
  charset: WEB ? 'ascii' : 'utf8', outfile: 'game.js', assetNames: 'a/[name]', publicPath: '', loader: Object.fromEntries(['.jpg', '.webp', '.hdr', '.mp3'].map(e => [e, WEB && e !== '.hdr' ? 'file' : 'dataurl'])), plugins: [pack], logLevel: 'warning',
};
if (process.argv.includes('--watch')) (await esbuild.context(opts)).watch();
else await esbuild.build(opts);
