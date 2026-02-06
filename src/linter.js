/**
 * Anchor Core Linter
 * 
 * Main linting functionality for AI agent state files.
 */

const fs = require('fs');
const path = require('path');
const { RULES } = require('./rules');

function lintStateFile(filePath) {
  let content;
  try {
    content = fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    throw new Error(`Unable to read file: ${filePath} - ${error.message}`);
  }
  
  const lines = content.split('\n');
  
  const results = {
    file: filePath,
    errors: [],
    warnings: [],
    info: [],
    passed: true
  };

  for (const [ruleName, rule] of Object.entries(RULES)) {
    try {
      const passed = rule.check(content, lines);
      if (!passed) {
        const issue = { 
          rule: ruleName, 
          message: rule.message,
          description: rule.description
        };
        
        switch (rule.severity) {
          case 'error':
            results.errors.push(issue);
            results.passed = false;
            break;
          case 'warning':
            results.warnings.push(issue);
            break;
          case 'info':
            results.info.push(issue);
            break;
        }
      }
    } catch (error) {
      // If a rule throws an error, treat it as a linter bug
      const issue = {
        rule: ruleName,
        message: `Rule error: ${error.message}`,
        description: 'This is a bug in the linter. Please report it.'
      };
      results.errors.push(issue);
      results.passed = false;
    }
  }

  return results;
}

function lintMultipleFiles(filePaths) {
  const results = [];
  let overallPassed = true;
  
  for (const filePath of filePaths) {
    try {
      if (!fs.existsSync(filePath)) {
        results.push({
          file: filePath,
          errors: [{ rule: 'file_not_found', message: 'File not found' }],
          warnings: [],
          info: [],
          passed: false
        });
        overallPassed = false;
        continue;
      }
      
      const result = lintStateFile(filePath);
      results.push(result);
      
      if (!result.passed) {
        overallPassed = false;
      }
    } catch (error) {
      results.push({
        file: filePath,
        errors: [{ rule: 'file_error', message: error.message }],
        warnings: [],
        info: [],
        passed: false
      });
      overallPassed = false;
    }
  }
  
  return {
    results,
    passed: overallPassed
  };
}

function getRuleInfo(ruleName) {
  const rule = RULES[ruleName];
  if (!rule) return null;
  
  return {
    name: ruleName,
    severity: rule.severity,
    message: rule.message,
    description: rule.description
  };
}

function getAllRules() {
  return Object.keys(RULES).map(getRuleInfo);
}

module.exports = {
  lintStateFile,
  lintMultipleFiles,
  getRuleInfo,
  getAllRules,
  RULES
};