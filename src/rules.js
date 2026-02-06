/**
 * Anchor State File Linting Rules
 * 
 * Each rule checks for specific issues that can cause agent context recovery failures.
 */

const RULES = {
  // CRITICAL: Must have resume section at top
  hasResumeSection: {
    severity: 'error',
    message: 'Missing "RESUME HERE" section - agent won\'t know what to do next',
    description: 'State files must start with clear resumption instructions so agents know exactly where to continue.',
    check: (content, lines) => {
      const first20Lines = lines.slice(0, 20).join('\n').toLowerCase();
      return first20Lines.includes('resume here') || 
             first20Lines.includes('next action') ||
             first20Lines.includes('continue with');
    }
  },

  // CRITICAL: Resume section should be near the top
  resumeSectionAtTop: {
    severity: 'error', 
    message: '"RESUME HERE" section should be in first 10 lines, not buried below',
    description: 'Agents need immediate context. Resume instructions buried deep in the file are easily missed.',
    check: (content, lines) => {
      const resumeIndex = lines.findIndex(l => 
        l.toLowerCase().includes('resume here') || 
        l.toLowerCase().includes('next action:')
      );
      return resumeIndex === -1 || resumeIndex < 10;
    }
  },

  // WARNING: Ambiguous completion language
  ambiguousCompletion: {
    severity: 'warning',
    message: 'Ambiguous "COMPLETE" language without clear next steps - agent may think task is done',
    description: 'Using "complete" without clarifying what remains can confuse agents about task status.',
    check: (content, lines) => {
      const hasComplete = /\b(complete|done|finished)\b/i.test(content);
      const hasNextAction = /next action|resume here|continue with|todo|remaining/i.test(content);
      // If it says complete, it should also have next action (unless truly done)
      if (hasComplete && !hasNextAction) {
        // Check if it's genuinely a final completion
        const hasFinalLanguage = /all (steps|tasks)? ?(complete|done)|nothing (left|remaining)|fully complete/i.test(content);
        return hasFinalLanguage; // OK if genuinely final
      }
      return true;
    }
  },

  // WARNING: No explicit next action
  missingNextAction: {
    severity: 'warning',
    message: 'No explicit "Next action:" or "TODO:" found - be specific about what\'s next',
    description: 'Agents perform best with explicit, actionable next steps rather than vague summaries.',
    check: (content, lines) => {
      return /next action:|todo:|next step:|continue with:|resume:/i.test(content);
    }
  },

  // ERROR: Next action contains completion language instead of actual task
  nextActionIsCompletion: {
    severity: 'error',
    message: '"Next action" describes completion, not an actionable task - should say what to DO, not what\'s DONE',
    description: 'Next action should be a concrete task, not a status update. This is a common cause of agent confusion.',
    check: (content, lines) => {
      const nextActionMatch = content.match(/\*\*next action:\*\*\s*([^\n]+)/i);
      if (!nextActionMatch) return true; // No next action line, other rule handles it
      
      const nextActionText = nextActionMatch[1].toLowerCase();
      
      // Red flags: completion language in next action
      const completionPhrases = [
        'complete', 'finished', 'done', 'ready for', 'all steps', 
        'verified', 'passed', 'validated', 'nothing left'
      ];
      
      const hasCompletionLanguage = completionPhrases.some(phrase => 
        nextActionText.includes(phrase)
      );
      
      // Green flags: actionable language
      const actionPhrases = [
        'create', 'build', 'implement', 'write', 'add', 'fix', 
        'update', 'configure', 'set up', 'step 4', 'step 5'
      ];
      
      const hasActionLanguage = actionPhrases.some(phrase => 
        nextActionText.includes(phrase)
      );
      
      // Fail if has completion language without action language
      if (hasCompletionLanguage && !hasActionLanguage) {
        return false;
      }
      
      return true;
    }
  },

  // INFO: Checklist without unchecked items
  noUncompletedItems: {
    severity: 'info',
    message: 'All checklist items are checked - if task is ongoing, add remaining items',
    description: 'Fully-completed checklists can mislead agents about remaining work.',
    check: (content, lines) => {
      const hasChecklist = /\[[ x]\]/.test(content);
      if (!hasChecklist) return true;
      const hasUnchecked = /\[ \]/.test(content);
      const hasChecked = /\[x\]/i.test(content);
      // If has checklist with only checked items, might be misleading
      return !hasChecked || hasUnchecked;
    }
  },

  // ERROR: Empty or too short
  tooShort: {
    severity: 'error',
    message: 'State file too short (< 50 chars) - not enough context for recovery',
    description: 'Agents need sufficient context to understand what they were working on.',
    check: (content, lines) => {
      return content.trim().length >= 50;
    }
  },

  // WARNING: No context section
  missingContext: {
    severity: 'warning', 
    message: 'No context/background section - agent may lack essential details',
    description: 'Context sections help agents understand the bigger picture and make better decisions.',
    check: (content, lines) => {
      return /context:|background:|summary:|overview:/i.test(content) ||
             content.length > 500; // Long files probably have context
    }
  }
};

module.exports = { RULES };