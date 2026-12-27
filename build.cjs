const fs = require('node:fs'),
  path = require('node:path')
process.chdir(__dirname)
const read = (p) => fs.readFileSync(p, 'utf8')
const data = (file, type) => 'data:' + type + ';base64,' + fs.readFileSync(file).toString('base64')
const font = (id) =>
  data('node_modules/@fontsource/' + id + '/files/' + id + '-latin-700-normal.woff2', 'font/woff2')
const names = [
  'actors',
  'furniture',
  'bungalow',
  'loft',
  'manor',
  'arcade',
  'observatory',
  'oddities',
  'fragile',
]
const source = ['world', 'physics', 'paint', 'control'].map((name) => read('src/' + name + '.js')).join('\n')
new (require('node:vm').Script)(source)
const inject = {
  DISPLAY_FONT: font('fredoka'),
  BODY_FONT: font('nunito'),
  NOTICES: [
    'NOTICE.md',
    'LICENSE',
    'node_modules/matter-js/LICENSE',
    'node_modules/@fontsource/fredoka/LICENSE',
    'node_modules/@fontsource/nunito/LICENSE',
    'vendor/shwimp-scores.LICENSE.txt',
  ]
    .map(read)
    .join('\n\n')
    .replaceAll('-->', '-- >'),
  PHYSICS: read('node_modules/matter-js/build/matter.min.js'),
  ARTWORK: JSON.stringify(names.map((n) => data('art/' + n + '.png', 'image/png'))),
  MUSIC: data('art/Pivot.mp3', 'audio/mpeg'),
  // Semicolons on both sides, or the lines around it would run into the library.
  GAME_CODE: ';\n' + read('vendor/shwimp-scores.js') + '\n;\n' + source,
}
let page = read('src/index.html')
for (let [key, val] of Object.entries(inject)) {
  if (!page.includes('@@' + key + '@@')) throw Error(key)
  page = page.replace('@@' + key + '@@', () => val)
}
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', page)
console.log('Built standalone game', Math.round(page.length / 1024) + ' KB')
