#!/usr/bin/env node

/**
 * Anchor CLI - State File Linter for AI Agents
 * 
 * Command-line interface for the Anchor state file linter.
 */

const fs = require('fs');
const path = require('path');
const { lintStateFile, lintMultipleFiles } = require('../src/linter');
const { formatResults, formatRecommendedFormat, formatUsage } = require('../src/format');

function createInitialFiles() {
  const agentsTemplate = `# AGENTS.md - Agent Context Recovery Protocol

## Every Session

Read these in order:
1. \`current-task.md\` — Where you left off
2. \`TECHNICAL.md\` — Tech stack, architecture, setup
3. \`RESOURCES.md\` — Links, docs, examples

## Recovery Protocol

When resuming work:

1. **Read current-task.md carefully**
2. **Execute the "Next action" exactly**  
3. **Update current-task.md as you progress**
4. **Save state before context switches**

## State File Rules

Your \`current-task.md\` must always have:
- **RESUME HERE section at the top**
- **Specific next action** (not status update)
- **Essential context** (1-2 sentences)
- **Progress checklist** with remaining items
- **No ambiguous "complete" language**

## Validation

Use Anchor to lint your state files:
\`\`\`bash
anchor lint current-task.md
anchor lint --fix current-task.md
\`\`\`

*This protocol was validated in 4 trials and improved context recovery from 0% to 100%.*
`;

  const exampleStateFile = `## 🎯 RESUME HERE

**Next action:** Implement user authentication middleware for the Express.js API
**Context:** Building a task management app. Set up Express server and database models. Authentication is next critical piece.

---

## Progress
- [x] Express.js server setup with basic routes
- [x] Database connection and User/Task models  
- [x] Basic CRUD operations for tasks
- [ ] User authentication middleware
- [ ] JWT token generation
- [ ] Protected route implementation
- [ ] Frontend login form integration

## Original Task
Build a full-stack task management application with:
- Node.js/Express.js backend
- React frontend
- User authentication
- Task CRUD operations
- Real-time updates

## Technical Notes
- Using MongoDB with Mongoose ODM
- JWT for authentication tokens
- Planning to use bcrypt for password hashing
- Frontend will be create-react-app with Axios for API calls

## Current Files
- \`server.js\` - Main Express server
- \`models/User.js\` - User schema
- \`models/Task.js\` - Task schema  
- \`routes/tasks.js\` - Task CRUD routes
`;

  try {
    if (!fs.existsSync('AGENTS.md')) {
      fs.writeFileSync('AGENTS.md', agentsTemplate);
      console.log('✅ Created AGENTS.md');
    } else {
      console.log('⚠️  AGENTS.md already exists, skipping');
    }

    if (!fs.existsSync('current-task.md')) {
      fs.writeFileSync('current-task.md', exampleStateFile);
      console.log('✅ Created current-task.md (example state file)');
    } else {
      console.log('⚠️  current-task.md already exists, skipping');
    }

    console.log(`
🎯 Initialization complete!

Next steps:
1. Edit current-task.md with your actual task
2. Run: anchor lint current-task.md
3. Set up your development workflow

📖 Learn more: https://github.com/ahoy-tools/anchor
`);

  } catch (error) {
    console.error(`❌ Error during initialization: ${error.message}`);
    process.exit(1);
  }
}

function main() {
  const args = process.argv.slice(2);
  
  // Handle no arguments
  if (args.length === 0) {
    console.log(formatUsage());
    process.exit(0);
  }

  // Parse flags and arguments
  const flags = {
    fix: false,
    verbose: false,
    help: false
  };
  
  const files = [];
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case '--help':
      case '-h':
        flags.help = true;
        break;
      case '--fix':
        flags.fix = true;
        break;
      case '--verbose':
      case '-v':
        flags.verbose = true;
        break;
      case 'init':
        createInitialFiles();
        return;
      case 'format':
        console.log(formatRecommendedFormat());
        return;
      case 'lint':
        // Skip 'lint' command, process next args as files
        break;
      default:
        if (!arg.startsWith('-')) {
          files.push(arg);
        }
        break;
    }
  }

  if (flags.help) {
    console.log(formatUsage());
    process.exit(0);
  }

  // If no files specified after parsing
  if (files.length === 0) {
    console.error('❌ No files specified to lint');
    console.log('\nUsage: anchor lint <file> [file2...]');
    console.log('       anchor --help');
    process.exit(1);
  }

  // Lint the files
  try {
    const { results, passed } = lintMultipleFiles(files);
    
    for (const result of results) {
      const output = formatResults(result, {
        showFixes: flags.fix,
        verbose: flags.verbose
      });
      console.log(output);
    }

    process.exit(passed ? 0 : 1);
    
  } catch (error) {
    console.error(`❌ Linter error: ${error.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}