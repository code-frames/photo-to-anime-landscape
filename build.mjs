import {build} from 'esbuild';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
process.chdir(root);
const license = readFileSync('THREE-LICENSE.txt', 'utf8');
for (const [entry, layout, output] of [['viewer.ts', 'layout.html', 'viewer.html'], ['photo.ts', 'photo-layout.html', 'photo.html']]) {
  const result = await build({absWorkingDir: root, entryPoints: [entry], bundle: true, minify: true, write: false});
  const js = result.outputFiles[0].text.replaceAll('</script', '<\\/script');
  const template = readFileSync(layout, 'utf8');
  if (!template.includes('<!--app-->')) throw Error('Missing viewer script slot');
  writeFileSync(output, template.replace('<!--app-->', () => '<script>/*\n' + license + '\n*/\n' + js + '</script>'));
}
