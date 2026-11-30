#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');
const { pathToFileURL } = require('node:url');

const sourceRoot = path.resolve(__dirname, '..');
const entryName = 'agents-cookbook-review-artifact.js';

function fixture(t, checkoutName = 'checkout', { useDefaultGlobal = false } = {}) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'cookbook-install-lifecycle-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const checkout = path.join(temp, checkoutName);
  fs.mkdirSync(checkout);
  for (const name of ['scripts', 'agents', 'skills', 'adapters', 'reviewers.json']) {
    fs.cpSync(path.join(sourceRoot, name), path.join(checkout, name), { recursive: true });
  }
  const xdg = path.join(temp, 'xdg');
  const destinations = {
    global: path.join(useDefaultGlobal ? xdg : temp, 'opencode'),
    pi: path.join(temp, 'pi'),
    skills: path.join(temp, 'skills'),
  };
  const bin = path.join(temp, 'bin');
  const opencode = path.join(bin, 'opencode');
  fs.mkdirSync(bin);
  fs.writeFileSync(opencode, '#!/bin/sh\n[ "$1" = --version ] || exit 2\nprintf \'%s\\n\' "$COOKBOOK_TEST_OPENCODE_VERSION"\n', { mode: 0o755 });
  const env = {
    ...process.env,
    PATH: `${bin}${path.delimiter}${process.env.PATH}`,
    XDG_CONFIG_HOME: xdg,
    OPENCODE_CONFIG_DIR: destinations.global,
    COOKBOOK_TEST_OPENCODE_VERSION: '1.19.5',
  };
  if (useDefaultGlobal) delete env.OPENCODE_CONFIG_DIR;

  function omitOpenCode() {
    for (const program of ['bash', 'basename', 'cat', 'dirname', 'find', 'ln', 'mkdir', 'realpath', 'sort', 'xargs']) {
      const lookup = spawnSync('bash', ['-c', 'command -v -- "$1"', 'fixture', program], { encoding: 'utf8' });
      assert.equal(lookup.status, 0, lookup.stderr);
      fs.symlinkSync(lookup.stdout.trim(), path.join(bin, program));
    }
    fs.symlinkSync(process.execPath, path.join(bin, 'node'));
    fs.unlinkSync(opencode);
    env.PATH = bin;
  }

  function run(script, extra = [], expected = 0) {
    const result = spawnSync('bash', [path.join(checkout, 'scripts', script),
      ...(useDefaultGlobal ? [] : ['--global-dir', destinations.global]), '--pi-agent-dir', destinations.pi,
      '--shared-skill-dir', destinations.skills, ...extra], {
      cwd: checkout, env, encoding: 'utf8', timeout: 30000, maxBuffer: 4 * 1024 * 1024,
    });
    assert.ifError(result.error);
    if (expected === 0) assert.equal(result.status, 0, result.stdout + result.stderr);
    else assert.notEqual(result.status, 0, result.stdout + result.stderr);
    return result;
  }
  return {
    temp, checkout, destinations, env, omitOpenCode, run,
    entry: path.join(destinations.global, 'plugins', entryName),
  };
}

function isLink(file) {
  try { return fs.lstatSync(file).isSymbolicLink(); }
  catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}

test('installation discovers every canonical skill from a checkout with spaces', (t) => {
  const f = fixture(t, 'checkout with spaces', { useDefaultGlobal: true });
  f.run('link-opencode-local.sh');
  assert.equal(fs.lstatSync(f.entry).isFile(), true);
  const skills = fs.readdirSync(path.join(f.checkout, 'skills')).filter((name) =>
    fs.existsSync(path.join(f.checkout, 'skills', name, 'SKILL.md')));
  assert.ok(skills.length > 0);
  for (const name of skills) {
    assert.equal(fs.realpathSync(path.join(f.destinations.skills, name)), path.join(f.checkout, 'skills', name));
  }
  f.run('unlink-opencode-local.sh');
  assert.equal(fs.existsSync(f.destinations.skills), false);
});

test('update reconciles removed skills and uninstall removes retired owned links only', (t) => {
  const f = fixture(t);
  f.run('link-opencode-local.sh');
  const removed = 'sensitive-data-masking';
  fs.rmSync(path.join(f.checkout, 'skills', removed), { recursive: true });
  const added = path.join(f.checkout, 'skills', 'new-install-example');
  fs.mkdirSync(added);
  fs.writeFileSync(path.join(added, 'SKILL.md'), '---\nname: new-install-example\ndescription: Example skill for installation discovery.\n---\n');
  const foreign = path.join(f.destinations.skills, 'foreign-skill');
  const alias = path.join(f.destinations.skills, 'custom-alias');
  const userFile = path.join(f.destinations.skills, 'user-notes');
  fs.symlinkSync(path.join(f.temp, 'another-checkout', 'skills', 'foreign-skill'), foreign);
  fs.symlinkSync(path.join(f.checkout, 'skills', removed), alias);
  fs.writeFileSync(userFile, 'preserve user content');

  f.run('link-opencode-local.sh', ['--dry-run']);
  assert.equal(isLink(path.join(f.destinations.skills, removed)), true);
  f.run('link-opencode-local.sh');
  assert.equal(isLink(path.join(f.destinations.skills, removed)), false);
  assert.equal(fs.realpathSync(path.join(f.destinations.skills, 'new-install-example')), added);

  // Retire another source after installation, without a reconciliation run.
  fs.rmSync(added, { recursive: true });
  const retiredAgent = path.join(f.destinations.global, 'agents', 'retired-example.md');
  fs.symlinkSync(path.join(f.checkout, 'agents', 'retired-example.md'), retiredAgent);
  f.run('unlink-opencode-local.sh', ['--dry-run']);
  assert.equal(isLink(retiredAgent), true);
  f.run('unlink-opencode-local.sh');
  assert.equal(isLink(retiredAgent), false);
  assert.equal(isLink(path.join(f.destinations.skills, 'new-install-example')), false);
  assert.equal(isLink(foreign), true);
  assert.equal(isLink(alias), true);
  assert.equal(fs.readFileSync(userFile, 'utf8'), 'preserve user content');
});

test('a missing required source is rejected before destination writes', (t) => {
  for (const source of ['agents/plan-contract-checker.md', 'reviewers.json']) {
    const f = fixture(t);
    fs.rmSync(path.join(f.checkout, source));
    f.run('link-opencode-local.sh', [], 1);
    for (const destination of Object.values(f.destinations)) assert.equal(fs.existsSync(destination), false);
  }
});

test('a malformed or inconsistent adapter reviewer catalog is rejected before writes', (t) => {
  for (const catalog of ['{', '["unknown-agent"]']) {
    const f = fixture(t);
    fs.writeFileSync(path.join(f.checkout, 'reviewers.json'), catalog);
    f.run('link-opencode-local.sh', [], 1);
    for (const destination of Object.values(f.destinations)) assert.equal(fs.existsSync(destination), false);
  }
});

test('installed OpenCode entry resolves the SDK from the host and canonical behavior from a spaced checkout', async (t) => {
  const f = fixture(t, 'checkout with spaces');
  f.run('link-opencode-local.sh');
  const entry = f.entry;
  assert.equal(fs.lstatSync(entry).isFile(), true);
  const sdk = path.join(f.destinations.global, 'node_modules', '@opencode-ai', 'plugin');
  fs.mkdirSync(sdk, { recursive: true });
  fs.writeFileSync(path.join(sdk, 'package.json'), '{"type":"module","exports":"./index.js"}\n');
  fs.writeFileSync(path.join(sdk, 'index.js'), 'const schema={describe(){return this},optional(){return this}};export const tool=Object.assign(value=>value,{schema:{string:()=>schema}});\n');
  assert.equal(fs.existsSync(path.join(f.checkout, 'node_modules')), false);
  const previousRunDir = process.env.AGENTS_COOKBOOK_RUN_DIR;
  process.env.AGENTS_COOKBOOK_RUN_DIR = path.join(f.temp, 'run');
  try {
    const loaded = await import(pathToFileURL(entry).href);
    assert.deepEqual(Object.keys(loaded), ['AgentsCookbookReviewArtifacts']);
    const { tool } = await loaded.AgentsCookbookReviewArtifacts();
    const reviewer = 'plan-coverage-reviewer';
    await tool.review_artifact.execute({ artifact_id: reviewer, summary: 'Entry check.', content: '# Entry check' }, { agent: reviewer, sessionID: 'entry-test' });
    assert.equal(await tool.review_artifact_read.execute({ artifact_id: reviewer }, { agent: 'ping-pong-plan' }), '# Entry check\n');
  } finally {
    if (previousRunDir === undefined) delete process.env.AGENTS_COOKBOOK_RUN_DIR;
    else process.env.AGENTS_COOKBOOK_RUN_DIR = previousRunDir;
  }
});

test('modified OpenCode entries require backup for replacement and survive uninstall', (t) => {
  const f = fixture(t);
  f.run('link-opencode-local.sh');
  const entry = f.entry;
  const canonical = fs.readFileSync(entry, 'utf8');
  const modified = `${canonical}// user change\n`;
  fs.writeFileSync(entry, modified);
  f.run('link-opencode-local.sh', [], 1);
  assert.equal(fs.readFileSync(entry, 'utf8'), modified);
  f.run('link-opencode-local.sh', ['--force']);
  assert.equal(fs.readFileSync(entry, 'utf8'), canonical);
  const backups = fs.readdirSync(path.dirname(entry)).filter(name => name.startsWith(`${path.basename(entry)}.agents-cookbook-backup-`));
  assert.equal(backups.length, 1);
  assert.equal(fs.readFileSync(path.join(path.dirname(entry), backups[0]), 'utf8'), modified);
  fs.writeFileSync(entry, modified);
  f.run('unlink-opencode-local.sh');
  assert.equal(fs.readFileSync(entry, 'utf8'), modified);
  assert.equal(fs.readFileSync(path.join(path.dirname(entry), backups[0]), 'utf8'), modified);
});

function assertPluginSkipped(result) {
  assert.match(result.stdout, /^ENTRY type=OpenCodeArtifactPlugin status=skipped(?:\s|$)/m);
}

function assertPromptsAndPiInstalled(f) {
  assert.equal(fs.realpathSync(path.join(f.destinations.global, 'agents', 'ping-pong-plan.md')),
    path.join(f.checkout, 'agents', 'ping-pong-plan.md'));
  assert.equal(fs.realpathSync(path.join(f.destinations.pi, 'agents', 'ping-pong-plan.md')),
    path.join(f.checkout, 'agents', 'ping-pong-plan.md'));
  assert.equal(fs.realpathSync(path.join(f.destinations.pi, 'extensions', 'agents-cookbook-review-artifact')),
    path.join(f.checkout, 'adapters', 'pi'));
  assert.equal(fs.realpathSync(path.join(f.destinations.skills, 'plan-gap-scout')),
    path.join(f.checkout, 'skills', 'plan-gap-scout'));
}

test('skips the native OpenCode entry if host or destination compatibility is unverified', async (t) => {
  for (const [label, version, useDefaultGlobal] of [
    ['OpenCode 2', '2.4.3', true],
    ['unsupported later major', '3.0.0', true],
    ['unknown version', 'development build', true],
    ['missing binary', null, true],
    ['undiscovered custom destination', '1.19.5', false],
  ]) {
    await t.test(label, (t) => {
      const f = fixture(t, 'checkout', { useDefaultGlobal });
      delete f.env.OPENCODE_CONFIG_DIR;
      if (version === null) f.omitOpenCode();
      else f.env.COOKBOOK_TEST_OPENCODE_VERSION = version;
      assertPluginSkipped(f.run('link-opencode-local.sh'));
      assert.equal(fs.existsSync(path.dirname(f.entry)), false);
      assertPromptsAndPiInstalled(f);
    });
  }
});

test('uninstall and repeated relink on OpenCode 2 never recreate the V1 entry', (t) => {
  const f = fixture(t, 'checkout', { useDefaultGlobal: true });
  f.run('link-opencode-local.sh');
  assert.equal(fs.lstatSync(f.entry).isFile(), true);
  f.env.COOKBOOK_TEST_OPENCODE_VERSION = '2.4.3';
  f.run('unlink-opencode-local.sh');
  assert.equal(fs.existsSync(f.entry), false);

  for (let repeat = 0; repeat < 2; repeat += 1) {
    assertPluginSkipped(f.run('link-opencode-local.sh'));
    assert.equal(fs.existsSync(path.dirname(f.entry)), false);
    assertPromptsAndPiInstalled(f);
  }
});

function reconcileBackups(f) {
  return fs.readdirSync(f.destinations.global)
    .filter(name => name.startsWith(`${entryName}.agents-cookbook-backup-`))
    .map(name => path.join(f.destinations.global, name));
}

test('OpenCode 2 only retires exact owned V1 entries on explicit reconciliation', async (t) => {
  for (const legacy of [false, true]) {
    await t.test(legacy ? 'legacy symlink' : 'generated file', (t) => {
      const f = fixture(t, 'checkout', { useDefaultGlobal: true });
      const adapter = path.join(f.checkout, 'adapters', 'opencode', 'review-artifact.js');
      f.run('link-opencode-local.sh');
      const content = fs.readFileSync(f.entry, 'utf8');
      const userPlugin = path.join(path.dirname(f.entry), 'custom-plugin.js');
      fs.writeFileSync(userPlugin, '// user plugin\n');
      if (legacy) {
        fs.unlinkSync(f.entry);
        fs.symlinkSync(adapter, f.entry);
      }
      f.env.COOKBOOK_TEST_OPENCODE_VERSION = '2.4.3';
      const defaultInstall = f.run('link-opencode-local.sh');
      assert.match(defaultInstall.stdout, /^ENTRY type=OpenCodeArtifactPlugin status=preserved(?:\s|$)/m);
      const preview = f.run('link-opencode-local.sh', ['--reconcile-opencode-v2', '--dry-run']);
      assert.match(preview.stdout, /^ENTRY type=OpenCodeArtifactPlugin status=would_archive(?:\s|$)/m);
      assert.equal(isLink(f.entry), legacy);
      assert.equal(legacy ? fs.readlinkSync(f.entry) : fs.readFileSync(f.entry, 'utf8'), legacy ? adapter : content);
      assert.deepEqual(reconcileBackups(f), []);

      f.run('link-opencode-local.sh', ['--reconcile-opencode-v2']);
      assert.equal(fs.existsSync(f.entry), false);
      assert.equal(isLink(f.entry), false);
      assert.deepEqual(fs.readdirSync(path.dirname(f.entry)), ['custom-plugin.js']);
      assert.equal(fs.readFileSync(userPlugin, 'utf8'), '// user plugin\n');
      const backups = reconcileBackups(f);
      assert.equal(backups.length, 1);
      const backup = backups[0];
      assert.equal(isLink(backup), legacy);
      assert.equal(legacy ? fs.readlinkSync(backup) : fs.readFileSync(backup, 'utf8'), legacy ? adapter : content);
      assertPromptsAndPiInstalled(f);

      f.run('link-opencode-local.sh', ['--reconcile-opencode-v2']);
      assert.deepEqual(reconcileBackups(f), backups);
      assert.equal(fs.existsSync(f.entry), false);
    });
  }
});

test('reconciliation requires a V2 CLI and a discovered config destination', (t) => {
  const f = fixture(t);
  f.run('link-opencode-local.sh');
  const canonical = fs.readFileSync(f.entry, 'utf8');
  const extra = ['--reconcile-opencode-v2'];

  assert.match(f.run('link-opencode-local.sh', extra, 1).stderr, /requires OpenCode 2 on PATH/);
  f.env.COOKBOOK_TEST_OPENCODE_VERSION = '2.4.3';
  delete f.env.OPENCODE_CONFIG_DIR;
  assert.match(f.run('link-opencode-local.sh', extra, 1).stderr, /matching OPENCODE_CONFIG_DIR/);
  assert.equal(fs.readFileSync(f.entry, 'utf8'), canonical);
  assert.deepEqual(reconcileBackups(f), []);
});

test('OpenCode 2 reconciliation preserves a modified entry and a foreign symlink even with --force', (t) => {
  const f = fixture(t, 'checkout', { useDefaultGlobal: true });
  f.run('link-opencode-local.sh');
  const modified = `${fs.readFileSync(f.entry, 'utf8')}// user change\n`;
  fs.writeFileSync(f.entry, modified);
  f.env.COOKBOOK_TEST_OPENCODE_VERSION = '2.4.3';
  const extra = ['--force', '--reconcile-opencode-v2'];
  f.run('link-opencode-local.sh', extra);
  assert.equal(fs.readFileSync(f.entry, 'utf8'), modified);
  assert.deepEqual(reconcileBackups(f), []);

  const foreign = path.join(f.temp, 'custom-plugin.js');
  fs.writeFileSync(foreign, '// custom plugin\n');
  fs.unlinkSync(f.entry);
  fs.symlinkSync(foreign, f.entry);
  f.run('link-opencode-local.sh', extra);
  assert.equal(fs.readlinkSync(f.entry), foreign);
  assert.deepEqual(reconcileBackups(f), []);
});
