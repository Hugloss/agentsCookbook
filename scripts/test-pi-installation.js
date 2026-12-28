'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { supportedOpenAgents, inspectPackage, agentCollisions } = require('./check-pi-installation.js');

function homeRelativePath(file) {
  return `~/${path.relative(os.homedir(), file)}`;
}

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cookbook-pi-installation-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const agentDir = path.join(root, 'pi agent');
  const cwd = path.join(root, 'target repo');
  const sourceDir = path.join(root, 'source');
  for (const dir of [agentDir, cwd, sourceDir]) fs.mkdirSync(dir, { recursive: true });
  function write(file, content) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
  function install(base, version = '0.1.26', declaration = `npm:pi-open-agents@${version}`) {
    write(path.join(base, 'settings.json'), JSON.stringify({ packages: [declaration] }));
    write(path.join(base, 'npm/node_modules/pi-open-agents/package.json'), JSON.stringify({ name: 'pi-open-agents', version }));
  }
  return { root, agentDir, cwd, sourceDir, write, install };
}

test('version gate accepts the checked extension and rejects untested, known incompatible, and prerelease extensions', () => {
  assert.equal(supportedOpenAgents('0.1.26'), true);
  for (const value of ['0.1.19', '0.1.20', '0.1.25', '0.1.27', '0.1.28', '1.0.0', '0.1.26-beta.1', '0.1.260', '']) assert.equal(supportedOpenAgents(value), false);
});

test('native packages string and enabled object declarations pass; local extension strings do not masquerade as packages', (t) => {
  const f = fixture(t);
  for (const declaration of ['npm:pi-open-agents@0.1.26', { source: 'npm:pi-open-agents@0.1.26' }, { source: 'npm:pi-open-agents@0.1.26', extensions: ['./index.ts'] }]) {
    f.install(f.agentDir, '0.1.26', declaration);
    assert.equal(inspectPackage(f.agentDir, f.cwd).version, '0.1.26');
  }
  f.write(path.join(f.agentDir, 'settings.json'), JSON.stringify({ extensions: ['npm:pi-open-agents@0.1.26'] }));
  assert.throws(() => inspectPackage(f.agentDir, f.cwd), /not declared in settings.packages/);
});

test('disabled/unknown package filters and inconsistent pins fail instead of claiming enabled', (t) => {
  const f = fixture(t);
  for (const filter of [{ extensions: [] }, { extensions: ['!index.ts'] }, { autoload: false }, { extensions: ['unrelated.ts'] }]) {
    f.install(f.agentDir, '0.1.26', { source: 'npm:pi-open-agents@0.1.26', ...filter });
    assert.throws(() => inspectPackage(f.agentDir, f.cwd), /qualification|entry point/);
  }
  f.install(f.agentDir, '0.1.26', 'npm:pi-open-agents@0.1.27');
  assert.throws(() => inspectPackage(f.agentDir, f.cwd), /differs from installed/);
});

test('the supported installed version still requires an exact npm declaration', (t) => {
  const f = fixture(t);
  for (const declaration of ['npm:pi-open-agents', 'npm:pi-open-agents@latest', { source: 'npm:pi-open-agents@^0.1.26' }]) {
    f.install(f.agentDir, '0.1.26', declaration);
    assert.throws(() => inspectPackage(f.agentDir, f.cwd), /expected exact package source npm:pi-open-agents@0\.1\.26/);
  }
});

test('duplicate pi-open-agents declarations within either scope are ambiguous', (t) => {
  const f = fixture(t);
  const projectBase = path.join(f.cwd, '.pi');
  f.install(f.agentDir);
  f.install(projectBase);
  for (const base of [f.agentDir, projectBase]) {
    f.write(path.join(base, 'settings.json'), JSON.stringify({
      packages: ['npm:pi-open-agents@0.1.26', { source: 'npm:pi-open-agents@latest' }],
    }));
    assert.throws(() => inspectPackage(f.agentDir, f.cwd), /multiple pi-open-agents declarations/);
    f.install(base);
  }
  assert.equal(inspectPackage(f.agentDir, f.cwd).scope, 'project');
});

test('project package precedence cannot hide a missing or incompatible active package behind a valid user install', (t) => {
  const f = fixture(t);
  f.install(f.agentDir);
  const projectBase = path.join(f.cwd, '.pi');
  f.install(projectBase, '0.1.27');
  assert.throws(() => inspectPackage(f.agentDir, f.cwd), /native inherited wildcard deny/);
  f.install(projectBase, '0.1.26');
  assert.equal(inspectPackage(f.agentDir, f.cwd).scope, 'project');
  fs.unlinkSync(path.join(projectBase, 'npm/node_modules/pi-open-agents/package.json'));
  assert.throws(() => inspectPackage(f.agentDir, f.cwd), /ENOENT/);
});

test('current native discovery finds every project family, nested flattened names, and explicit frontmatter aliases', (t) => {
  const f = fixture(t);
  const name = 'plan-improver-model2';
  const canonical = path.join(f.sourceDir, `${name}.md`);
  f.write(canonical, `---\nname: ${name}\n---\nCanonical`);
  const roots = ['.pi/agents', '.opencode/agent', '.opencode/agents', '.opencode/mode', '.opencode/modes', '.agents/agents'];
  for (const relative of roots) {
    const candidate = path.join(f.cwd, relative, 'different/nested-name.md');
    f.write(candidate, `---\n"name": '${name}'\n---\nOverride`);
    const collisions = agentCollisions(f.agentDir, f.cwd, f.sourceDir);
    assert.equal(collisions.length, 1, relative);
    assert.equal(collisions[0].file, candidate);
    fs.unlinkSync(candidate);
  }
  const flattened = path.join(f.cwd, '.opencode/agents/plan/improver-model2.md');
  f.write(flattened, 'A filename-derived identity.');
  assert.equal(agentCollisions(f.agentDir, f.cwd, f.sourceDir).length, 1);
  fs.unlinkSync(flattened);
  const coerced = path.join(f.cwd, '.pi/agents/array-name.md');
  // The native schema string-coerces this parsed single-element YAML array.
  f.write(coerced, `---\nname: ['${name}']\n---\nOverride`);
  assert.equal(agentCollisions(f.agentDir, f.cwd, f.sourceDir).length, 1);
});

test('canonical links, disabled definitions, and obsolete loose shared files do not cause current false shadows', (t) => {
  const f = fixture(t);
  const name = 'plan-improver-model2';
  const canonical = path.join(f.sourceDir, `${name}.md`);
  f.write(canonical, `---\nname: ${name}\n---\nCanonical`);
  const installed = path.join(f.agentDir, 'agents', `${name}.md`);
  fs.mkdirSync(path.dirname(installed), { recursive: true });
  fs.symlinkSync(canonical, installed);
  f.write(path.join(f.cwd, '.agents', `${name}.md`), 'Legacy override');
  f.write(path.join(f.cwd, '.pi/agents/disabled.md'), `---\nname: ${name}\ndisable: true\n---\nDisabled`);
  assert.deepEqual(agentCollisions(f.agentDir, f.cwd, f.sourceDir), []);
  f.write(path.join(f.agentDir, 'agents/z-alias.md'), `---\nname: ${name}\n---\nGlobal Pi override`);
  assert.equal(agentCollisions(f.agentDir, f.cwd, f.sourceDir).length, 1);
});

test('Pi preflight binds the profile and defaults to Pi-local skill links', (t) => {
  const f = fixture(t);
  const checkout = path.resolve(__dirname, '..');
  const agentSource = path.join(checkout, 'agents');
  const skillSource = path.join(checkout, 'skills');
  const bin = path.join(f.root, 'bin');
  const skills = path.join(f.agentDir, 'skills');
  f.install(f.agentDir);
  f.write(path.join(bin, 'pi'), '#!/bin/sh\n[ "$1" = --version ] || exit 1\nprintf "1.4.0\\n"\n');
  fs.chmodSync(path.join(bin, 'pi'), 0o755);
  for (const dir of [skills, path.join(f.agentDir, 'agents'), path.join(f.agentDir, 'extensions')]) {
    fs.mkdirSync(dir);
  }
  for (const name of fs.readdirSync(agentSource).filter(name => name.endsWith('.md'))) {
    fs.symlinkSync(path.join(agentSource, name), path.join(f.agentDir, 'agents', name));
  }
  for (const name of fs.readdirSync(skillSource).filter(name => fs.existsSync(path.join(skillSource, name, 'SKILL.md')))) {
    fs.symlinkSync(path.join(skillSource, name), path.join(skills, name));
  }
  fs.symlinkSync(path.join(checkout, 'adapters', 'pi'), path.join(f.agentDir, 'extensions', 'agents-cookbook-review-artifact'));

  function run(args, profile = f.agentDir) {
    const result = spawnSync('bash', [path.join(__dirname, 'preflight-pi-ping-pong.sh'), ...args, f.cwd], {
      cwd: checkout, encoding: 'utf8', timeout: 30000,
      env: { ...process.env, PI_CODING_AGENT_DIR: profile, PATH: `${bin}${path.delimiter}${process.env.PATH}` },
    });
    assert.ifError(result.error);
    return result;
  }

  const mismatch = run(['--pi-agent-dir', path.join(f.root, 'another profile')]);
  assert.equal(mismatch.status, 1);
  assert.match(mismatch.stderr, /--pi-agent-dir must match Pi's agent directory/);

  const standard = run([], path.relative(f.cwd, f.agentDir));
  assert.equal(standard.status, 0, standard.stdout + standard.stderr);
  assert.ok(standard.stdout.includes(`CHECK name=pi_skill_plan-gap-scout status=pass path=${skills}/plan-gap-scout`));
  assert.match(standard.stdout, /^SUMMARY .*evidence=static_preflight$/m);

  const legacySkills = path.join(f.root, 'legacy skills');
  fs.renameSync(skills, legacySkills);
  const alias = path.join(f.root, 'profile alias');
  fs.symlinkSync(f.agentDir, alias);
  const legacy = run(['--pi-agent-dir', homeRelativePath(alias), '--shared-skill-dir', legacySkills],
    homeRelativePath(f.agentDir));
  assert.equal(legacy.status, 0, legacy.stdout + legacy.stderr);
  assert.ok(legacy.stdout.includes(`CHECK name=pi_skill_plan-gap-scout status=pass path=${legacySkills}/plan-gap-scout`));

  const unsupported = run([], pathToFileURL(f.agentDir).href);
  assert.equal(unsupported.status, 1);
  assert.match(unsupported.stderr, /Pi profile file URLs are unsupported/);
});

test('Pi installation expands profile paths before inspecting or writing destinations', (t) => {
  const f = fixture(t);
  const installer = path.join(__dirname, 'link-pi-local.sh');
  const uninstaller = path.join(__dirname, 'unlink-pi-local.sh');
  const cwd = f.cwd;
  const env = { ...process.env, XDG_CONFIG_HOME: path.join(f.root, 'xdg'), OPENCODE_CONFIG_DIR: '' };
  const tildeProfile = path.join(f.root, 'tilde profile');
  const explicitProfile = path.join(f.root, 'explicit profile');
  const cases = [
    { profile: homeRelativePath(tildeProfile), args: [], expected: tildeProfile },
    { profile: 'relative profile', args: [], expected: path.join(cwd, 'relative profile') },
    { profile: f.agentDir, args: ['--pi-agent-dir', homeRelativePath(explicitProfile)], expected: explicitProfile },
  ];
  for (const { profile, args, expected } of cases) {
    const options = { cwd, env: { ...env, PI_CODING_AGENT_DIR: profile }, encoding: 'utf8' };
    const result = spawnSync('bash', [installer, ...args], options);
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const installed = path.join(expected, 'agents', 'ping-pong-plan.md');
    assert.equal(fs.realpathSync(installed),
      path.resolve(__dirname, '../agents/ping-pong-plan.md'));
    const cleanup = spawnSync('bash', [uninstaller, ...args], options);
    assert.ifError(cleanup.error);
    assert.equal(cleanup.status, 0, cleanup.stdout + cleanup.stderr);
    assert.equal(fs.existsSync(installed), false);
    assert.ok(fs.statSync(path.dirname(installed)).isDirectory());
  }
  assert.equal(fs.existsSync(path.join(cwd, '~')), false);
  assert.equal(fs.existsSync(path.join(f.agentDir, 'agents')), false);

  const unwantedPath = path.join(f.root, 'unsupported profile');
  const fileUrl = pathToFileURL(unwantedPath).href;
  for (const args of [[], ['--pi-agent-dir', fileUrl]]) {
    const result = spawnSync('bash', [installer, ...args], {
      cwd, env: { ...env, PI_CODING_AGENT_DIR: args.length > 0 ? f.agentDir : fileUrl }, encoding: 'utf8',
    });
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Pi profile file URLs are unsupported/);
  }
  assert.equal(fs.existsSync(unwantedPath), false);
  assert.equal(fs.existsSync(path.join(cwd, 'file:')), false);
});

test('Pi session lookup uses the same home-relative and working-directory-relative profiles', (t) => {
  const f = fixture(t);
  const sessionId = 'path-lookup-fixture';
  const sessionFile = path.join(f.agentDir, 'sessions', 'target', 'session.jsonl');
  f.write(sessionFile, JSON.stringify({ type: 'session', version: 3, id: sessionId, cwd: f.cwd }) + '\n');

  function inspect(profile, target) {
    const result = spawnSync(process.execPath, [path.join(__dirname, 'check-pi-session.js'), target], {
      cwd: f.cwd, env: { ...process.env, PI_CODING_AGENT_DIR: profile }, encoding: 'utf8',
    });
    assert.ifError(result.error);
    return result;
  }

  for (const profile of [f.agentDir, homeRelativePath(f.agentDir), path.relative(f.cwd, f.agentDir)]) {
    const result = inspect(profile, sessionId);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.ok(result.stdout.includes(`PI_SESSION=${sessionFile}\n`));
  }
  const fileUrl = pathToFileURL(f.agentDir).href;
  const unsupported = inspect(fileUrl, sessionId);
  assert.equal(unsupported.status, 2);
  assert.match(unsupported.stderr, /Pi profile file URLs are unsupported/);
  const explicit = inspect(fileUrl, sessionFile);
  assert.equal(explicit.status, 1, explicit.stdout + explicit.stderr);
  assert.ok(explicit.stdout.includes(`PI_SESSION=${sessionFile}\n`));
});
