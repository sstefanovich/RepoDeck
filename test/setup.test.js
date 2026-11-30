// Setting up a new repo from a plain folder (git init, .gitignore, first commit, server, first send).
// A fixed identity, set before src/git.js reads the environment, so commits work on any machine.
Object.assign(process.env, {
  GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.com',
});
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { ops } = require('../src/git');
const { sandbox } = require('./helpers');

const sb = sandbox();
after(() => sb.cleanup());

const folder = (name) => { const d = path.join(sb.root, name); fs.mkdirSync(d); return d; };

test('newRepoInfo suggests a .gitignore and refuses risky folders', async () => {
  const f = folder('info');
  sb.write(f, 'package.json', '{}');
  sb.write(f, 'index.js', '');
  const info = await ops.newRepoInfo(f);
  assert.equal(info.name, 'info');
  assert.equal(info.items, 2);
  assert.equal(info.suggested, 'node');
  assert.equal(info.hasGitignore, false);
  assert.equal(info.risky, false);
  assert.ok(info.templates.some((t) => t.id === 'dotnet'));

  sb.write(f, 'App.csproj', '');
  fs.rmSync(path.join(f, 'package.json'));
  assert.equal((await ops.newRepoInfo(f)).suggested, 'dotnet');
  assert.equal((await ops.newRepoInfo(os.homedir())).risky, true);
  assert.equal((await ops.newRepoInfo(path.parse(sb.root).root)).risky, true);
});

test('setupRepo: init, .gitignore, first commit, server, and send', async () => {
  const f = folder('fresh');
  sb.write(f, 'package.json', '{}');
  sb.write(f, 'node_modules/x/index.js', 'ignored');
  const srv = sb.server('fresh');
  await ops.setupRepo(f, { branch: 'main', gitignore: 'node', message: 'Start', remote: srv });

  const st = await ops.status(f);
  assert.equal(st.branch, 'main');
  assert.equal(st.initial, false);
  assert.equal(st.hasRemote, true);
  assert.equal(st.untracked.length + st.unstaged.length + st.staged.length, 0, 'everything committed or ignored');
  assert.match(fs.readFileSync(path.join(f, '.gitignore'), 'utf8'), /^node_modules\/$/m);
  const files = sb.sh(f, 'ls-files').trim().split('\n');
  assert.deepEqual(files.sort(), ['.gitignore', 'package.json']);
  assert.equal(sb.sh(f, 'log', '-1', '--format=%s').trim(), 'Start');

  const p = await ops.push(f);
  assert.ok(p.published);
  assert.equal((await ops.status(f)).upstream, 'origin/main');
});

test('setupRepo keeps an existing .gitignore, works on an empty folder, and checks the branch name', async () => {
  const keep = folder('keep');
  sb.write(keep, '.gitignore', 'secret.txt\n');
  sb.write(keep, 'secret.txt', 'x');
  await ops.setupRepo(keep, { branch: 'trunk', gitignore: 'node' });
  assert.equal(fs.readFileSync(path.join(keep, '.gitignore'), 'utf8'), 'secret.txt\n');
  assert.equal((await ops.status(keep)).branch, 'trunk');
  assert.equal((await ops.status(keep)).hasRemote, false);

  const empty = folder('empty');
  await ops.setupRepo(empty, {});
  const st = await ops.status(empty);
  assert.equal(st.initial, false, 'an empty folder still gets a first commit');
  assert.equal(sb.sh(empty, 'log', '-1', '--format=%s').trim(), 'Initial commit');

  const bad = folder('bad');
  await assert.rejects(ops.setupRepo(bad, { branch: 'no spaces' }), (e) => e.code === 'BAD_NAME');
  assert.equal(fs.existsSync(path.join(bad, '.git')), false, 'nothing is done for a bad branch name');
});

test('joinServerHistory combines a server repo created with a README', async () => {
  const srv = sb.server('readme');
  const other = sb.clone(srv, 'readme-web');
  sb.write(other, 'README.md', '# hi\n');
  sb.sh(other, 'add', '-A');
  sb.sh(other, 'commit', '-q', '-m', 'Initial commit');
  sb.sh(other, 'push', '-q', 'origin', 'HEAD:main');

  const f = folder('readme-local');
  sb.write(f, 'app.txt', 'mine\n');
  await ops.setupRepo(f, { remote: srv });
  assert.equal((await ops.push(f)).rejected, true);
  const m = await ops.joinServerHistory(f);
  assert.equal(m.ok, true);
  assert.ok(fs.existsSync(path.join(f, 'README.md')));
  assert.ok((await ops.push(f)).ok);
});

// A server repo with a few commits on main and one on a feature branch, to connect downloaded copies to.
function zipServer(name) {
  const srv = sb.server(name);
  const w = sb.clone(srv, `${name}-work`);
  sb.write(w, '.gitignore', 'node_modules/\n');
  sb.write(w, 'a.txt', 'one\n');
  sb.sh(w, 'add', '-A'); sb.sh(w, 'commit', '-qm', 'First');
  sb.write(w, 'b.txt', 'two\n');
  sb.sh(w, 'add', '-A'); sb.sh(w, 'commit', '-qm', 'Second');
  const second = sb.sh(w, 'rev-parse', 'HEAD').trim();
  sb.write(w, 'a.txt', 'one, changed\n');
  sb.sh(w, 'add', '-A'); sb.sh(w, 'commit', '-qm', 'Third');
  sb.sh(w, 'push', '-q', 'origin', 'HEAD:main');
  sb.sh(w, 'checkout', '-qb', 'feature/x', second);
  sb.write(w, 'c.txt', 'feature\n');
  sb.sh(w, 'add', '-A'); sb.sh(w, 'commit', '-qm', 'Feature');
  sb.sh(w, 'push', '-q', 'origin', 'feature/x');
  return { srv, second };
}

// What a .zip download of a commit unpacks to: its files, no .git.
function unzip(srv, rev, name) {
  const f = folder(name);
  for (const file of sb.sh(srv, 'ls-tree', '-r', '--name-only', rev).trim().split('\n')) sb.write(f, file, sb.sh(srv, 'show', `${rev}:${file}`));
  return f;
}

test('connectFolder links an older download to the commit it came from, without touching its files', async () => {
  const { srv, second } = zipServer('zip');
  const f = unzip(srv, second, 'zip-old');
  sb.write(f, 'node_modules/x.js', 'installed since');
  const r = await ops.connectFolder(f, srv);
  assert.equal(r.branch, 'main');
  assert.equal(r.exact, true);
  assert.equal(r.commit, second);
  assert.equal(r.subject, 'Second');
  assert.equal(r.behind, 1);
  const st = await ops.status(f);
  assert.equal(st.upstream, 'origin/main');
  assert.equal(st.behind, 1);
  assert.equal(st.untracked.length + st.unstaged.length + st.staged.length, 0, 'no changes');
  assert.equal(fs.readFileSync(path.join(f, 'a.txt'), 'utf8'), 'one\n', 'files untouched');
  await ops.pull(f);
  assert.equal(fs.readFileSync(path.join(f, 'a.txt'), 'utf8').replace(/\r/g, ''), 'one, changed\n');
});

test('connectFolder finds the closest commit for an edited copy, and copies of other branches', async () => {
  const { srv } = zipServer('zip2');
  const edited = unzip(srv, 'main', 'zip-edited');
  sb.write(edited, 'b.txt', 'my edit\n');
  const r = await ops.connectFolder(edited, srv);
  assert.equal(r.exact, false);
  assert.equal(r.behind, 0);
  assert.equal(r.differs, 1);
  const st = await ops.status(edited);
  assert.deepEqual(st.unstaged.map((x) => x.path), ['b.txt'], 'only the real edit shows as a change');

  const feat = unzip(srv, 'feature/x', 'zip-feature');
  const f = await ops.connectFolder(feat, srv);
  assert.equal(f.branch, 'feature/x');
  assert.equal(f.exact, true);
  assert.equal((await ops.status(feat)).upstream, 'origin/feature/x');
});

test('connectFolder fills an empty folder, and leaves the folder as it was when it fails', async () => {
  const { srv } = zipServer('zip3');
  const empty = folder('zip-empty');
  const r = await ops.connectFolder(empty, srv);
  assert.equal(r.empty, true);
  assert.equal(fs.readFileSync(path.join(empty, 'a.txt'), 'utf8').replace(/\r/g, ''), 'one, changed\n');

  const f = folder('zip-bad');
  sb.write(f, 'a.txt', 'x');
  await assert.rejects(ops.connectFolder(f, path.join(sb.root, 'nope.git')));
  assert.equal(fs.existsSync(path.join(f, '.git')), false);
  await assert.rejects(ops.connectFolder(f, sb.server('zip-blank')), (e) => e.code === 'EMPTY_REMOTE');
  assert.equal(fs.existsSync(path.join(f, '.git')), false);
  assert.equal(fs.readFileSync(path.join(f, 'a.txt'), 'utf8'), 'x');
});
