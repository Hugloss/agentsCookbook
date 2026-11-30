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
  const probe = path.join(temp, 'opencode-probe');
  fs.mkdirSync(bin);
  fs.writeFileSync(opencode, '#!/bin/sh\nprintf "called\\n" > "$COOKBOOK_TEST_OPENCODE_PROBE"\nprintf "1.19.5\\n"\n', { mode: 0o755 });
  const env = {
    ...process.env,
    PATH: `${bin}${path.delimiter}${process.env.PATH}`,
    XDG_CONFIG_HOME: xdg,
    OPENCODE_CONFIG_DIR: path.join(temp, 'another-opencode-config'),
    COOKBOOK_TEST_OPENCODE_PROBE: probe,
  };

  function run(script, extra = [], expected = 0) {
    const argv = [path.join(checkout, 'scripts', script)];
    if (!useDefaultGlobal) argv.push('--global-dir', destinations.global);
    if (!extra.includes('--reconcile-opencode-v2')) {
      argv.push('--pi-agent-dir', destinations.pi, '--shared-skill-dir', destinations.skills);
    }
    const result = spawnSync('bash', [...argv, ...extra], {
      cwd: checkout, env, encoding: 'utf8', timeout: 30000, maxBuffer: 4 * 1024 * 1024,
    });
    assert.ifError(result.error);
    if (expected === 0) assert.equal(result.status, 0, result.stdout + result.stderr);
    else assert.notEqual(result.status, 0, result.stdout + result.stderr);
    assert.equal(fs.existsSync(probe), false, 'setup probed the retired OpenCode runtime');
    return result;
  }
  return {
    temp, checkout, destinations, run,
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
  assert.equal(fs.existsSync(path.dirname(f.entry)), false);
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

function createLegacyEntry(f, legacyLink = false) {
  const adapter = path.join(f.checkout, 'adapters', 'opencode', 'review-artifact.js');
  assert.equal(fs.existsSync(adapter), false, 'legacy ownership must survive source removal');
  fs.mkdirSync(path.dirname(f.entry), { recursive: true });
  if (legacyLink) {
    fs.symlinkSync(adapter, f.entry);
    return adapter;
  }
  // Frozen bytes from the retired installer, including the checkout's file URL.
  const content = [
    '// Generated by agentsCookbook. Behavior lives in the canonical adapter.',
    'import { tool } from "@opencode-ai/plugin";',
    'import { AgentsCookbookReviewArtifacts as createArtifacts } from ' + JSON.stringify(pathToFileURL(adapter).href) + ';',
    'export const AgentsCookbookReviewArtifacts = () => createArtifacts(tool);',
    '',
  ].join('\n');
  fs.writeFileSync(f.entry, content);
  return content;
}

function reconcileBackups(f) {
  return fs.readdirSync(f.destinations.global)
    .filter(name => name.startsWith(entryName + '.agents-cookbook-backup-'))
    .map(name => path.join(f.destinations.global, name));
}

test('uninstall and repeated relink never recreate the retired OpenCode plugin', (t) => {
  const f = fixture(t, 'checkout with spaces', { useDefaultGlobal: true });
  const content = createLegacyEntry(f);

  const firstInstall = f.run('link-opencode-local.sh');
  assert.match(firstInstall.stdout, /^ENTRY type=OpenCodeArtifactPlugin status=preserved(?:\s|$)/m);
  assert.equal(fs.readFileSync(f.entry, 'utf8'), content);
  assertPromptsAndPiInstalled(f);

  const preview = f.run('unlink-opencode-local.sh', ['--dry-run']);
  assert.match(preview.stdout, /^UNLINK type=OpenCodeArtifactEntry status=would_remove(?:\s|$)/m);
  assert.equal(fs.readFileSync(f.entry, 'utf8'), content);
  f.run('unlink-opencode-local.sh');
  assert.equal(fs.existsSync(f.entry), false);
  assert.deepEqual(fs.readdirSync(path.dirname(f.entry)), []);

  for (let repeat = 0; repeat < 2; repeat += 1) {
    const result = f.run('link-opencode-local.sh');
    assert.match(result.stdout, /^SUMMARY .*adapters=1 .*opencode_plugin=retired$/m);
    assert.deepEqual(fs.readdirSync(path.dirname(f.entry)), []);
    assertPromptsAndPiInstalled(f);
  }
});

test('one-time reconciliation previews and archives exact legacy entries without setting up links', async (t) => {
  for (const legacyLink of [false, true]) {
    await t.test(legacyLink ? 'dangling legacy symlink' : 'generated file', (t) => {
      const f = fixture(t, 'checkout with spaces');
      const content = createLegacyEntry(f, legacyLink);
      const userPlugin = path.join(path.dirname(f.entry), 'custom-plugin.js');
      fs.writeFileSync(userPlugin, '// user plugin\n');
      const reconcile = ['--reconcile-opencode-v2'];

      const preview = f.run('link-opencode-local.sh', [...reconcile, '--dry-run']);
      assert.match(preview.stdout, /^ENTRY type=OpenCodeArtifactPlugin status=would_archive(?:\s|$)/m);
      assert.equal(isLink(f.entry), legacyLink);
      assert.equal(legacyLink ? fs.readlinkSync(f.entry) : fs.readFileSync(f.entry, 'utf8'), content);
      assert.deepEqual(reconcileBackups(f), []);

      const result = f.run('link-opencode-local.sh', reconcile);
      assert.match(result.stdout, /^ENTRY type=OpenCodeArtifactPlugin status=archived(?:\s|$)/m);
      assert.equal(fs.existsSync(f.entry), false);
      assert.equal(isLink(f.entry), false);
      assert.deepEqual(fs.readdirSync(path.dirname(f.entry)), ['custom-plugin.js']);
      assert.equal(fs.readFileSync(userPlugin, 'utf8'), '// user plugin\n');
      const backups = reconcileBackups(f);
      assert.equal(backups.length, 1);
      const backup = backups[0];
      assert.equal(isLink(backup), legacyLink);
      assert.equal(legacyLink ? fs.readlinkSync(backup) : fs.readFileSync(backup, 'utf8'), content);

      const repeated = f.run('link-opencode-local.sh', reconcile);
      assert.match(repeated.stdout, /^ENTRY type=OpenCodeArtifactPlugin status=absent(?:\s|$)/m);
      assert.deepEqual(reconcileBackups(f), backups);
      for (const dir of [path.join(f.destinations.global, 'agents'), f.destinations.pi, f.destinations.skills]) {
        assert.equal(fs.existsSync(dir), false);
      }
    });
  }
});

test('reconciliation and uninstall preserve a modified entry and a foreign symlink', (t) => {
  const f = fixture(t);
  const modified = createLegacyEntry(f) + '// user change\n';
  fs.writeFileSync(f.entry, modified);
  const reconcile = ['--force', '--reconcile-opencode-v2'];
  const modifiedResult = f.run('link-opencode-local.sh', reconcile);
  assert.match(modifiedResult.stdout, /status=preserved .*reason=ownership_not_verified/);
  f.run('unlink-opencode-local.sh');
  assert.equal(fs.readFileSync(f.entry, 'utf8'), modified);
  assert.deepEqual(reconcileBackups(f), []);

  const foreign = path.join(f.temp, 'custom-plugin.js');
  fs.writeFileSync(foreign, '// custom plugin\n');
  fs.unlinkSync(f.entry);
  fs.symlinkSync(foreign, f.entry);
  const foreignResult = f.run('link-opencode-local.sh', reconcile);
  assert.match(foreignResult.stdout, /status=preserved .*reason=ownership_not_verified/);
  f.run('unlink-opencode-local.sh');
  assert.equal(fs.readlinkSync(f.entry), foreign);
  assert.deepEqual(reconcileBackups(f), []);
});

test('reconciliation and uninstall preserve the entries of a symlinked plugin directory', (t) => {
  const f = fixture(t);
  const content = createLegacyEntry(f);
  const plugins = path.dirname(f.entry);
  const storedPlugins = path.join(f.temp, 'stored-plugins');
  fs.renameSync(plugins, storedPlugins);
  fs.symlinkSync(storedPlugins, plugins);

  const result = f.run('link-opencode-local.sh', ['--reconcile-opencode-v2']);
  assert.match(result.stdout, /status=preserved .*reason=symlinked_destination/);
  f.run('unlink-opencode-local.sh');
  assert.equal(fs.readFileSync(f.entry, 'utf8'), content);
  assert.deepEqual(reconcileBackups(f), []);
});

test('destination options reject a missing directory instead of consuming dry-run', (t) => {
  const f = fixture(t);
  for (const script of ['link-opencode-local.sh', 'unlink-opencode-local.sh']) {
    const result = f.run(script, ['--global-dir', '--dry-run'], 1);
    assert.match(result.stderr, /--global-dir requires a directory argument/);
  }
  for (const dir of Object.values(f.destinations)) assert.equal(fs.existsSync(dir), false);
});
