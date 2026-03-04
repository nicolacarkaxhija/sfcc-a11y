#!/usr/bin/env node
/* c8 ignore file -- entry point tested via subprocess in bin.test.js */
'use strict';

const { Command } = require('commander');
const { lint } = require('../lib/linter');
const { formatText } = require('../lib/format/text');
const { formatJson } = require('../lib/format/json');
const { formatGithub } = require('../lib/format/github');

const DEFAULT_GLOBS = ['**/*.isml', '**/libraries/**/*.xml'];

// Auto-detect GitHub Actions environment and default to annotations format
const defaultFormat = process.env.GITHUB_ACTIONS === 'true' ? 'github' : 'text';

const program = new Command();
program
  .name('sfcc-a11y')
  .description('Zero-config WCAG accessibility checker for SFCC ISML and XML files')
  .version(require('../package.json').version)
  .argument('[paths...]', 'Files, directories, or globs to check (default: cwd)')
  .option('-f, --format <format>', 'Output format: text, json, github', defaultFormat)
  .option('--exit-zero', 'Always exit with code 0, even when violations are found')
  .action(async (paths, opts) => {
    try {
      const patterns = paths.length ? paths : DEFAULT_GLOBS;
      const results = await lint(patterns);
      const total = results.reduce((sum, r) => sum + r.errorCount + r.warningCount, 0);

      let output;
      if (opts.format === 'json') {
        output = formatJson(results);
      } else if (opts.format === 'github') {
        output = formatGithub(results);
      } else {
        output = formatText(results);
      }

      process.stdout.write(output);

      if (!opts.exitZero && total > 0) process.exit(1);
    } catch (err) {
      process.stderr.write(`sfcc-a11y: ${err.message}\n`);
      process.exit(2);
    }
  });

program.parse();
