/**
 * Anchor Output Formatting
 * 
 * Handles formatting of lint results and help text.
 */

function formatResults(results, options = {}) {
  const { showFixes = false, verbose = false } = options;
  const lines = [];
  
  lines.push(`\n📋 State File Lint: ${results.file}`);
  lines.push('─'.repeat(50));

  if (results.passed && results.warnings.length === 0 && results.info.length === 0) {
    lines.push('✅ All checks passed! Your state file is ready for context recovery.\n');
    return lines.join('\n');
  }

  if (results.errors.length > 0) {
    lines.push('\n❌ ERRORS (will cause recovery failures):');
    results.errors.forEach(e => {
      lines.push(`   • ${e.message}`);
      if (verbose && e.description) {
        lines.push(`     ${e.description}`);
      }
      if (showFixes) {
        const fix = getFix(e.rule);
        if (fix) lines.push(`     💡 Fix: ${fix}`);
      }
    });
  }

  if (results.warnings.length > 0) {
    lines.push('\n⚠️  WARNINGS (may cause issues):');
    results.warnings.forEach(w => {
      lines.push(`   • ${w.message}`);
      if (verbose && w.description) {
        lines.push(`     ${w.description}`);
      }
      if (showFixes) {
        const fix = getFix(w.rule);
        if (fix) lines.push(`     💡 Fix: ${fix}`);
      }
    });
  }

  if (results.info.length > 0) {
    lines.push('\n💡 INFO:');
    results.info.forEach(i => {
      lines.push(`   • ${i.message}`);
      if (verbose && i.description) {
        lines.push(`     ${i.description}`);
      }
    });
  }

  lines.push('\n' + (results.passed ? '⚠️  Passed with warnings' : '❌ FAILED - fix errors before relying on this state file'));
  lines.push('');

  return lines.join('\n');
}

function getFix(ruleName) {
  const fixes = {
    hasResumeSection: 'Add a "## 🎯 RESUME HERE" section at the top with your next action',
    resumeSectionAtTop: 'Move your resume section to within the first 10 lines',
    missingNextAction: 'Add "**Next action:** [specific task]" to your resume section',
    nextActionIsCompletion: 'Replace completion language with an actionable task (e.g., "implement step 4")',
    ambiguousCompletion: 'Either clarify what remains to be done, or mark as "fully complete"',
    tooShort: 'Add more context about what you were working on and what needs to happen next',
    missingContext: 'Add a context/background section explaining the task and current state',
    noUncompletedItems: 'Add unchecked items for remaining work, or remove checklist if truly complete'
  };
  return fixes[ruleName];
}

function formatRecommendedFormat() {
  return `
📝 Recommended State File Format:
═══════════════════════════════════════════════════

## 🎯 RESUME HERE

**Next action:** [Specific task to do RIGHT NOW]
**Context:** [1-2 sentences of essential background]

---

## Progress
- [x] What's done (with key details)
- [ ] What's remaining

## Original Task
[Full task description for reference]

## Notes
[Any important discoveries, blockers, or decisions made]

═══════════════════════════════════════════════════

💡 Key principles:
• Start with WHERE TO RESUME (not what's done)
• Be specific about the NEXT ACTION
• Keep essential context at the top
• Use checklists to show progress
• Avoid ambiguous "complete" language unless truly finished

📖 Learn more: https://github.com/ahoy-tools/anchor
`;
}

function formatUsage() {
  return `
🚀 Anchor - State File Linter for AI Agents

USAGE:
  anchor lint <file>              Lint a state file
  anchor lint --fix <file>        Show linting errors with fix suggestions  
  anchor lint --verbose <file>    Show detailed explanations
  anchor init                     Create example AGENTS.md + state file
  anchor format                   Show recommended state file format
  anchor --help                   Show this help

EXAMPLES:
  anchor lint current-task.md
  anchor lint --fix current-task.md
  anchor lint *.md
  anchor init
  
📖 Documentation: https://github.com/ahoy-tools/anchor
🐛 Issues: https://github.com/ahoy-tools/anchor/issues
`;
}

module.exports = {
  formatResults,
  formatRecommendedFormat,
  formatUsage,
  getFix
};