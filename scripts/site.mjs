import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, mkdirSync, writeFileSync, mkdtempSync, rmSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const version = readFileSync('.hugo-version', 'utf8').trim();
const executable = process.platform === 'win32' ? 'hugo.exe' : 'hugo';
const local = resolve('.tools', executable);
const kinds = ['article', 'essay', 'book-review', 'movie-review', 'note', 'tutorial', 'recipe', 'project'];

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with ${result.status}`);
}

async function setup() {
  const platform = { win32: 'windows', linux: 'linux', darwin: 'darwin' }[process.platform];
  const arch = { x64: 'amd64', arm64: 'arm64' }[process.arch];
  if (!platform || !arch) throw new Error('Unsupported platform; install Hugo manually.');
  const archive = `hugo_extended_${version}_${platform}-${arch}.${platform === 'windows' ? 'zip' : 'tar.gz'}`;
  const base = `https://github.com/gohugoio/hugo/releases/download/v${version}/`;
  async function download(name) {
    const response = await fetch(base + name);
    if (!response.ok) throw new Error(`Download failed: ${response.status} ${name}`);
    return Buffer.from(await response.arrayBuffer());
  }
  const data = await download(archive);
  const checksums = (await download(`hugo_${version}_checksums.txt`)).toString();
  const expected = checksums.split(/\r?\n/).find(line => line.trim().endsWith(` ${archive}`))?.split(/\s+/)[0];
  if (!expected || createHash('sha256').update(data).digest('hex') !== expected) throw new Error('Hugo checksum mismatch.');
  const directory = mkdtempSync(join(tmpdir(), 'quiet-hugo-'));
  try {
    const source = join(directory, archive);
    writeFileSync(source, data);
    if (platform === 'windows') {
      const quote = value => `'${value.replaceAll("'", "''")}'`;
      run('powershell.exe', ['-NoProfile', '-Command', `Expand-Archive -LiteralPath ${quote(source)} -DestinationPath ${quote(directory)}`]);
    } else run('tar', ['-xzf', source, '-C', directory]);
    mkdirSync('.tools', { recursive: true });
    copyFileSync(join(directory, executable), local);
    if (platform !== 'windows') run('chmod', ['+x', local]);
  } finally { rmSync(directory, { recursive: true, force: true }); }
  run(local, ['version']);
}

try {
  const [command = 'help', ...args] = process.argv.slice(2);
  if (command === 'help') {
    console.log('npm run setup | dev | build | check\nnpm run <post|essay|book|movie|note|tutorial|recipe|project> -- slug [ru|en]\nnpm run new -- <kind> slug [ru|en]');
  } else if (command === 'setup') await setup();
  else {
    let hugoArgs;
    let mediaPaths;
    if (command === 'new') {
      const [kind, slug, lang = 'ru', ...extra] = args;
      if (!kinds.includes(kind) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug || '') || !['ru', 'en'].includes(lang) || extra.length) {
        throw new Error('Usage: npm run new -- <kind> <latin-slug> [ru|en]');
      }
      const section = kind === 'project' ? 'portfolio' : 'posts';
      const path = `content/${lang}/${section}/${slug}.md`;
      if (existsSync(path)) throw new Error(`Already exists: ${path}`);
      hugoArgs = ['new', 'content', '--kind', kind, path];
      const prefix = lang === 'ru' ? '' : `${lang}/`;
      mediaPaths = [`${prefix}images/${section}/${slug}`, `${prefix}media/${section}/${slug}`];
    } else if (command === 'dev') hugoArgs = ['server', '--buildDrafts', '--disableFastRender', '--bind', '127.0.0.1', '--baseURL', 'http://localhost:1313/'];
    else if (command === 'build') hugoArgs = ['--gc', '--minify', '--cleanDestinationDir'];
    else if (command === 'check') hugoArgs = ['--buildDrafts', '--destination', '.checks/site', '--panicOnWarning'];
    else throw new Error(`Unknown command: ${command}`);
    const binary = existsSync(local) ? local : 'hugo';
    const result = spawnSync(binary, ['version'], { encoding: 'utf8' });
    if (result.error || result.status !== 0 || !result.stdout.includes(`v${version}-`)) {
      throw new Error(`Hugo ${version} required. Run: npm run setup`);
    }
    run(binary, hugoArgs);
    if (mediaPaths) {
      for (const path of mediaPaths) {
        mkdirSync(join('static', path), { recursive: true });
        console.log(`Media folder: static/${path}/`);
      }
      console.log(`Markdown: ![Photo description](/${mediaPaths[0]}/photo.jpg)`);
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
