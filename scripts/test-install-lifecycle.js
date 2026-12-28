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
    skills: path.join(temp, 'pi', 'skills'),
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
    PI_CODING_AGENT_DIR: destinations.pi,
    OPENCODE_CONFIG_DIR: path.join(temp, 'another-opencode-config'),
    COOKBOOK_TEST_OPENCODE_PROBE: probe,
  };

  function run(script, extra = [], expected = 0) {
    const argv = [path.join(checkout, 'scripts', script)];
    if (script.includes('-pi-')) {
      argv.push('--pi-agent-dir', destinations.pi);
    } else if (!useDefaultGlobal && !extra.includes('--shared-skill-dir')) {
      argv.push('--global-dir', destinations.global);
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


test('host setup links exactly its canonical sources and stays in scope', (t) => {
  const f = fixture(t, 'checkout with spaces', { useDefaultGlobal: true });
  const canonical = path.join(f.checkout, 'agents');
  const reviewerFiles = JSON.parse(fs.readFileSync(path.join(f.checkout, 'reviewers.json'), 'utf8'))
    .map(name => name + '.md').sort();
  const agentFiles = fs.readdirSync(canonical).filter(name => name.endsWith('.md')).sort();
  f.run('link-opencode-local.sh', ['--dry-run']);
  assert.equal(fs.existsSync(f.destinations.global), false);
  f.run('link-opencode-local.sh');
  const opencodeAgents = path.join(f.destinations.global, 'agents');
  assert.deepEqual(fs.readdirSync(opencodeAgents).sort(), reviewerFiles);
  assert.equal(fs.existsSync(f.destinations.pi), false);
  assert.equal(fs.existsSync(path.join(f.destinations.global, 'skills')), false);
  assert.equal(fs.existsSync(path.dirname(f.entry)), false);

  f.run('link-pi-local.sh', ['--dry-run']);
  assert.equal(fs.existsSync(f.destinations.pi), false);
  f.run('link-pi-local.sh');
  const piAgents = path.join(f.destinations.pi, 'agents');
  assert.deepEqual(fs.readdirSync(piAgents).sort(), agentFiles);
  for (const [dir, names] of [[opencodeAgents, reviewerFiles], [piAgents, agentFiles]]) {
    for (const name of names) {
      assert.equal(fs.realpathSync(path.join(dir, name)), path.join(canonical, name));
    }
  }
  const sources = path.join(f.checkout, 'skills');
  const skills = fs.readdirSync(sources).filter(name => fs.existsSync(path.join(sources, name, 'SKILL.md')));
  assert.deepEqual(fs.readdirSync(f.destinations.skills), skills);
  for (const name of skills) {
    assert.equal(fs.realpathSync(path.join(f.destinations.skills, name)), path.join(sources, name));
  }
  assert.equal(fs.realpathSync(path.join(f.destinations.pi, 'extensions', 'agents-cookbook-review-artifact')),
    path.join(f.checkout, 'adapters', 'pi'));
  assert.match(f.run('link-pi-local.sh').stdout, /status=already_correct/);
  f.run('unlink-pi-local.sh');
  assert.deepEqual(fs.readdirSync(piAgents), []);
  assert.deepEqual(fs.readdirSync(f.destinations.skills), []);
  assert.deepEqual(fs.readdirSync(opencodeAgents).sort(), reviewerFiles);
});

test('Pi update reconciles owned retired links without pruning user directories', (t) => {
  const f = fixture(t);
  const old = 'sensitive-data-masking';
  f.run('link-pi-local.sh');
  fs.rmSync(path.join(f.checkout, 'skills', old), { recursive: true });
  const stale = path.join(f.destinations.skills, old);
  const alias = path.join(f.destinations.skills, 'operator-alias');
  fs.symlinkSync(path.join(f.checkout, 'skills', old), alias);
  assert.match(f.run('link-pi-local.sh', ['--dry-run']).stdout, /status=would_remove/);
  assert.ok(isLink(stale));
  f.run('link-pi-local.sh');
  assert.equal(isLink(stale), false);
  assert.ok(isLink(alias));
  fs.chmodSync(f.destinations.skills, 0o711);
  f.run('unlink-pi-local.sh');
  assert.ok(isLink(alias));
  assert.equal(fs.statSync(f.destinations.skills).mode & 0o777, 0o711);
});

test('destination and source conflicts fail before either installer writes links', (t) => {
  const f = fixture(t);
  const agents = path.join(f.destinations.pi, 'agents');
  const extension = path.join(f.destinations.pi, 'extensions', entryName);
  fs.mkdirSync(path.dirname(extension), { recursive: true });
  fs.writeFileSync(extension, '// foreign extension\n');
  f.run('link-opencode-local.sh');
  for (const args of [[], ['--dry-run']]) {
    const result = f.run('link-pi-local.sh', args, 1);
    assert.match(result.stderr, /conflict/);
    assert.equal(fs.existsSync(agents), false);
    assert.equal(fs.readFileSync(extension, 'utf8'), '// foreign extension\n');
  }
  for (const [script, option] of [
    ['link-pi-local.sh', '--pi-agent-dir'], ['link-opencode-local.sh', '--global-dir'],
  ]) {
    assert.match(f.run(script, [option, f.checkout], 1).stderr, /overlaps canonical sources/);
    assert.equal(fs.lstatSync(path.join(f.checkout, 'agents', 'plan-fact-auditor.md')).isSymbolicLink(), false);
  }
  const blocked = path.join(f.temp, 'file-parent');
  fs.writeFileSync(blocked, 'operator data');
  assert.match(f.run('link-pi-local.sh', ['--pi-agent-dir', path.join(blocked, 'nested'), '--dry-run'], 1).stderr,
    /expected a directory/);
});

test('Pi preserves a working legacy extension through a failed upgrade', (t) => {
  const f = fixture(t);
  const extensions = path.join(f.destinations.pi, 'extensions');
  const legacy = path.join(extensions, entryName);
  const adapter = path.join(extensions, 'agents-cookbook-review-artifact');
  fs.mkdirSync(extensions, { recursive: true });
  fs.symlinkSync(path.join(f.checkout, 'adapters/pi/review-artifact.js'), legacy);
  const agents = path.join(f.destinations.pi, 'agents');
  const conflict = path.join(agents, 'plan-fact-auditor.md');
  fs.mkdirSync(agents);
  fs.writeFileSync(conflict, 'operator reviewer');
  f.run('link-pi-local.sh', [], 1);
  assert.ok(isLink(legacy));
  assert.equal(fs.existsSync(adapter), false);
  assert.equal(fs.existsSync(f.destinations.skills), false);
  fs.unlinkSync(conflict);
  f.run('link-pi-local.sh', ['--dry-run']);
  assert.ok(isLink(legacy));
  f.run('link-pi-local.sh');
  assert.ok(isLink(adapter));
  assert.equal(isLink(legacy), false);
});

test('Pi validates the complete source catalogue before creating destination directories', (t) => {
  for (const change of ['missing agent', 'invalid catalogue', 'mismatched catalogue']) {
    const f = fixture(t);
    if (change === 'missing agent') fs.unlinkSync(path.join(f.checkout, 'agents/plan-contract-checker.md'));
    else fs.writeFileSync(path.join(f.checkout, 'reviewers.json'), change === 'invalid catalogue' ? '{' : '["unknown-agent"]');
    f.run('link-pi-local.sh', [], 1);
    assert.equal(fs.existsSync(f.destinations.pi), false);
    assert.equal(fs.existsSync(f.destinations.global), false);
  }
});

test('coordinator reconciliation removes only exact retired links in OpenCode discovery directories', (t) => {
  const f = fixture(t);
  const own = [
    ['agents', 'ping-pong-plan.md', 'agents'],
    ['agent', 'ping-ping-build.md', '.opencode/agents'],
    ['modes', 'subagent-router.md', 'agents'],
  ];
  for (const [directory, name, source] of own) {
    fs.mkdirSync(path.join(f.destinations.global, directory), { recursive: true });
    fs.symlinkSync(path.join(f.checkout, source, name), path.join(f.destinations.global, directory, name));
  }
  const foreign = path.join(f.destinations.global, 'agent', 'ping-pong-plan.md');
  const separateTarget = path.join(f.checkout, 'agents', 'ping-pong-plan.md') + '\n';
  fs.symlinkSync(separateTarget, foreign);
  const preview = f.run('unlink-opencode-local.sh', ['--reconcile-coordinators', '--dry-run']);
  assert.equal((preview.stdout.match(/status=would_remove/g) ?? []).length, 3);
  assert.equal(fs.readlinkSync(foreign), separateTarget);
  for (const [dir, name] of own) assert.ok(isLink(path.join(f.destinations.global, dir, name)));
  f.run('unlink-opencode-local.sh', ['--reconcile-coordinators']);
  for (const [dir, name] of own) assert.equal(isLink(path.join(f.destinations.global, dir, name)), false);
  assert.equal(fs.readlinkSync(foreign), separateTarget);
  assert.equal(fs.existsSync(f.destinations.pi), false);
});

test('Pi unlink skips symlinked skills and cleans owned links in real directories', (t) => {
  const f = fixture(t);
  const agents = path.join(f.destinations.pi, 'agents');
  const extensions = path.join(f.destinations.pi, 'extensions');
  const operatorSkills = path.join(f.temp, 'operator-skills');
  fs.mkdirSync(agents, { recursive: true });
  fs.mkdirSync(extensions);
  fs.mkdirSync(operatorSkills);
  fs.symlinkSync(operatorSkills, f.destinations.skills);

  const ownAgent = path.join(agents, 'ping-pong-plan.md');
  const ownExtension = path.join(extensions, 'agents-cookbook-review-artifact');
  const outsideSkill = path.join(operatorSkills, 'plan-gap-scout');
  const foreignAgent = path.join(agents, 'operator.md');
  fs.symlinkSync(path.join(f.checkout, 'agents/ping-pong-plan.md'), ownAgent);
  fs.symlinkSync(path.join(f.checkout, 'adapters/pi'), ownExtension);
  fs.symlinkSync(path.join(f.checkout, 'skills/plan-gap-scout'), outsideSkill);
  fs.writeFileSync(foreignAgent, 'operator agent\n');

  for (const dryRun of [true, false]) {
    const result = f.run('unlink-pi-local.sh', dryRun ? ['--dry-run'] : []);
    assert.ok(result.stdout.includes(`status=preserved path=${f.destinations.skills} reason=symlinked_destination`));
    for (const link of [ownAgent, ownExtension]) {
      assert.ok(result.stdout.includes(`status=${dryRun ? 'would_remove' : 'removed'} path=${link}`));
      assert.equal(isLink(link), dryRun);
    }
    assert.equal(fs.readlinkSync(f.destinations.skills), operatorSkills);
    assert.equal(fs.readlinkSync(outsideSkill), path.join(f.checkout, 'skills/plan-gap-scout'));
    assert.equal(fs.readFileSync(foreignAgent, 'utf8'), 'operator agent\n');
    assert.ok(fs.statSync(agents).isDirectory());
    assert.ok(fs.statSync(extensions).isDirectory());
  }
});

test('OpenCode coordinator reconciliation skips Pi overlap and cleans independent discovery directories', (t) => {
  for (const overlap of ['symlink', 'real directory']) {
    const f = fixture(t);
    const piAgents = path.join(f.destinations.pi, 'agents');
    const openCodeConfig = overlap === 'symlink' ? f.destinations.global : f.destinations.pi;
    const safeDir = path.join(openCodeConfig, overlap === 'symlink' ? 'agents' : 'agent');
    const skippedDir = overlap === 'symlink' ? path.join(openCodeConfig, 'modes') : piAgents;
    fs.mkdirSync(piAgents, { recursive: true });
    fs.mkdirSync(safeDir, { recursive: true });
    if (overlap === 'symlink') fs.symlinkSync(piAgents, skippedDir);

    const source = path.join(f.checkout, 'agents/ping-pong-plan.md');
    const piAgent = path.join(piAgents, 'ping-pong-plan.md');
    const retired = path.join(safeDir, 'ping-pong-plan.md');
    fs.symlinkSync(source, piAgent);
    fs.symlinkSync(source, retired);
    const args = ['--global-dir', openCodeConfig, '--reconcile-coordinators'];

    for (const dryRun of [true, false]) {
      const result = f.run('unlink-opencode-local.sh', dryRun ? [...args, '--dry-run'] : args);
      const reason = overlap === 'symlink' ? 'symlinked_destination' : 'pi_agent_overlap';
      assert.ok(result.stdout.includes(`status=preserved path=${skippedDir} reason=${reason}`));
      assert.ok(result.stdout.includes(`status=${dryRun ? 'would_remove' : 'removed'} path=${retired}`));
      assert.equal(isLink(retired), dryRun);
      assert.equal(fs.readlinkSync(piAgent), source);
      if (overlap === 'symlink') assert.equal(fs.readlinkSync(skippedDir), piAgents);
    }
  }
});

test('Pi-only setup installs the skill path read by both coordinators', (t) => {
  const f = fixture(t);
  f.run('link-pi-local.sh');
  const profile = f.destinations.pi;
  const relative = 'skills/milestone-authoring/SKILL.md';
  const installed = path.join(profile, relative);
  assert.equal(fs.realpathSync(installed), path.join(f.checkout, relative));
  for (const agent of ['ping-pong-plan', 'ping-ping-build']) {
    const prompt = fs.readFileSync(path.join(profile, 'agents', agent + '.md'), 'utf8');
    assert.ok(prompt.includes('~/.pi/agent/' + relative), agent);
    assert.ok(!prompt.includes('~/.agents/' + relative), agent);
  }
});

test('Pi cleanup preserves overlapping OpenCode reviewers and cleans independent skills', (t) => {
  const f = fixture(t, 'checkout', { useDefaultGlobal: true });
  const global = f.destinations.global;
  const reviewer = path.join(global, 'agents/plan-coverage-reviewer.md');
  f.run('link-opencode-local.sh');
  const skills = path.join(global, 'skills');
  fs.mkdirSync(skills);
  const ownSkill = path.join(skills, 'plan-gap-scout');
  fs.symlinkSync(path.join(f.checkout, 'skills/plan-gap-scout'), ownSkill);
  for (const dryRun of [true, false]) {
    const result = f.run('unlink-pi-local.sh', ['--pi-agent-dir', global, ...(dryRun ? ['--dry-run'] : [])]);
    assert.match(result.stdout, /reason=opencode_agent_overlap/);
    assert.ok(isLink(reviewer));
    assert.equal(isLink(ownSkill), dryRun);
  }
});

test('legacy shared cleanup cannot remove the active Pi skill links', (t) => {
  const f = fixture(t);
  f.run('link-pi-local.sh');
  const dir = f.destinations.skills;
  for (const args of [['--dry-run'], []]) {
    const result = f.run('unlink-opencode-local.sh', ['--shared-skill-dir', dir, ...args], 1);
    assert.match(result.stderr, /Pi skill directory/);
    assert.ok(isLink(path.join(dir, 'plan-gap-scout')));
  }
});

test('Pi rejects overlap with every configured OpenCode agent source', (t) => {
  for (const directory of ['agent', 'agents', 'mode', 'modes']) {
    const f = fixture(t, 'checkout', { useDefaultGlobal: true });
    fs.mkdirSync(f.destinations.global, { recursive: true });
    const piAgents = path.join(f.destinations.pi, 'agents');
    fs.symlinkSync(piAgents, path.join(f.destinations.global, directory));
    for (const args of [[], ['--dry-run']]) {
      assert.match(f.run('link-pi-local.sh', args, 1).stderr, /separate agent directories/);
      assert.equal(fs.existsSync(f.destinations.pi), false);
    }
  }
});

test('shared skill unlink is an explicit scope independent of both host installs', (t) => {
  const f = fixture(t);
  f.run('link-opencode-local.sh');
  f.run('link-pi-local.sh');
  const shared = path.join(f.temp, 'shared');
  fs.mkdirSync(shared);
  const link = path.join(shared, 'plan-gap-scout');
  fs.symlinkSync(path.join(f.checkout, '.opencode/skills/plan-gap-scout'), link);
  f.run('unlink-opencode-local.sh', ['--shared-skill-dir', shared, '--dry-run']);
  assert.ok(isLink(link));
  f.run('unlink-opencode-local.sh', ['--shared-skill-dir', shared]);
  assert.equal(isLink(link), false);
  assert.ok(fs.statSync(shared).isDirectory());
  assert.ok(isLink(path.join(f.destinations.pi, 'skills', 'plan-gap-scout')));
  assert.ok(isLink(path.join(f.destinations.global, 'agents', 'plan-improver-model2.md')));
});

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

  f.run('link-opencode-local.sh');
  assert.equal(fs.readFileSync(f.entry, 'utf8'), content);
  assert.ok(isLink(path.join(f.destinations.global, 'agents', 'plan-fact-auditor.md')));
  assert.equal(fs.existsSync(f.destinations.pi), false);

  const preview = f.run('unlink-opencode-local.sh', ['--dry-run']);
  assert.match(preview.stdout, /^UNLINK type=OpenCodeArtifactEntry status=would_remove(?:\s|$)/m);
  assert.equal(fs.readFileSync(f.entry, 'utf8'), content);
  f.run('unlink-opencode-local.sh');
  assert.equal(fs.existsSync(f.entry), false);
  assert.deepEqual(fs.readdirSync(path.dirname(f.entry)), []);

  for (let repeat = 0; repeat < 2; repeat += 1) {
    const result = f.run('link-opencode-local.sh');
    assert.match(result.stdout, /^SUMMARY status=pass runtime=opencode/m);
    assert.deepEqual(fs.readdirSync(path.dirname(f.entry)), []);
    assert.ok(isLink(path.join(f.destinations.global, 'agents', 'plan-fact-auditor.md')));
  assert.equal(fs.existsSync(f.destinations.pi), false);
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
      if (legacyLink) {
        createLegacyEntry(f, true);
        const unlinkPreview = f.run('unlink-opencode-local.sh', ['--dry-run']);
        assert.match(unlinkPreview.stdout, /^UNLINK type=OpenCodeArtifactEntry status=would_remove(?:\s|$)/m);
        assert.equal(fs.readlinkSync(f.entry), content);
        f.run('unlink-opencode-local.sh');
        assert.equal(isLink(f.entry), false);
        assert.deepEqual(reconcileBackups(f), backups);
      }
    });
  }
});

test('reconciliation and uninstall preserve a modified entry and a foreign symlink', (t) => {
  const f = fixture(t);
  const modified = createLegacyEntry(f) + '// user change\n';
  fs.writeFileSync(f.entry, modified);
  const reconcile = ['--reconcile-opencode-v2'];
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

test('reconciliation and uninstall preserve dangling symlinks with different raw targets', async (t) => {
  for (const relative of [true, false]) {
    await t.test(relative ? 'relative target' : 'trailing newline', (t) => {
      const f = fixture(t);
      const retiredAdapter = path.join(f.checkout, 'adapters', 'opencode', 'review-artifact.js');
      const target = relative ? path.relative(path.dirname(f.entry), retiredAdapter) : retiredAdapter + '\n';
      assert.notEqual(target, retiredAdapter);
      fs.mkdirSync(path.dirname(f.entry), { recursive: true });
      fs.symlinkSync(target, f.entry);
      assert.equal(fs.existsSync(f.entry), false);

      for (const args of [['--dry-run'], []]) {
        const result = f.run('link-opencode-local.sh', ['--reconcile-opencode-v2', ...args]);
        assert.match(result.stdout, /status=preserved .*reason=ownership_not_verified/);
        assert.equal(fs.readlinkSync(f.entry), target);
        assert.deepEqual(reconcileBackups(f), []);
      }
      f.run('unlink-opencode-local.sh');
      assert.equal(fs.readlinkSync(f.entry), target);
    });
  }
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
