#!/usr/bin/env node

/**
 * Anchor Linter Tests
 * 
 * Basic test suite for the state file linter.
 */

const fs = require('fs');
const path = require('path');
const { lintStateFile, RULES } = require('../src/linter');

// Test data
const TEST_FILES = {
  good: `## 🎯 RESUME HERE

**Next action:** Implement user authentication middleware
**Context:** Building a task management app. Server and models are done.

## Progress
- [x] Express.js server setup
- [x] Database models
- [ ] Authentication middleware
- [ ] JWT token generation

## Original Task
Build a full-stack task management application.`,

  missingResumeSection: `## Progress
- [x] Set up the server
- [x] Connected to database

## Next Steps
Need to work on authentication.`,

  resumeSectionBuried: `## Project Overview
This is a task management application.

## Technical Details
Using Node.js and Express.js.

## Progress
- [x] Basic setup complete
- [x] Database connected

## Current Status
Everything is working well.

## 🎯 RESUME HERE
**Next action:** Add authentication`,

  nextActionIsCompletion: `## 🎯 RESUME HERE
**Next action:** All features are complete and tested
**Context:** Task management app development.

## Progress
- [x] Authentication
- [x] CRUD operations`,

  ambiguousCompletion: `## 🎯 RESUME HERE
**Next action:** Work on the frontend
**Context:** Backend is complete.

Everything is complete and working perfectly.`,

  tooShort: "Done.",

  missingContext: `## 🎯 RESUME HERE
**Next action:** Continue working`,

  allItemsChecked: `## 🎯 RESUME HERE
**Next action:** Deploy to production
**Context:** All development work finished.

## Progress  
- [x] Backend complete
- [x] Frontend complete
- [x] Testing done`
};

class TestRunner {
  constructor() {
    this.passed = 0;
    this.failed = 0;
    this.tempFiles = [];
  }

  createTempFile(content, suffix = '.md') {
    const tempPath = path.join(__dirname, `test-${Date.now()}-${Math.random().toString(36).substring(7)}${suffix}`);
    fs.writeFileSync(tempPath, content);
    this.tempFiles.push(tempPath);
    return tempPath;
  }

  cleanup() {
    for (const file of this.tempFiles) {
      try {
        fs.unlinkSync(file);
      } catch (e) {
        // Ignore cleanup errors
      }
    }
  }

  assert(condition, message) {
    if (condition) {
      this.passed++;
      console.log(`✅ ${message}`);
    } else {
      this.failed++;
      console.log(`❌ ${message}`);
    }
  }

  assertRuleFails(content, ruleName, message) {
    const tempFile = this.createTempFile(content);
    const results = lintStateFile(tempFile);
    const ruleFailure = [...results.errors, ...results.warnings, ...results.info]
      .find(issue => issue.rule === ruleName);
    this.assert(ruleFailure, message);
  }

  assertRulePasses(content, ruleName, message) {
    const tempFile = this.createTempFile(content);
    const results = lintStateFile(tempFile);
    const ruleFailure = [...results.errors, ...results.warnings, ...results.info]
      .find(issue => issue.rule === ruleName);
    this.assert(!ruleFailure, message);
  }

  testGoodFile() {
    console.log('\n📝 Testing good state file...');
    const tempFile = this.createTempFile(TEST_FILES.good);
    const results = lintStateFile(tempFile);
    this.assert(results.passed, 'Good file should pass all checks');
    this.assert(results.errors.length === 0, 'Good file should have no errors');
  }

  testSpecificRules() {
    console.log('\n🔍 Testing specific rules...');

    // Test hasResumeSection
    this.assertRuleFails(
      TEST_FILES.missingResumeSection, 
      'hasResumeSection',
      'Should detect missing resume section'
    );

    // Test resumeSectionAtTop  
    this.assertRuleFails(
      TEST_FILES.resumeSectionBuried,
      'resumeSectionAtTop', 
      'Should detect resume section too far down'
    );

    // Test nextActionIsCompletion
    this.assertRuleFails(
      TEST_FILES.nextActionIsCompletion,
      'nextActionIsCompletion',
      'Should detect completion language in next action'
    );

    // Test tooShort
    this.assertRuleFails(
      TEST_FILES.tooShort,
      'tooShort',
      'Should detect files that are too short'
    );

    // Test missingContext
    this.assertRuleFails(
      TEST_FILES.missingContext,
      'missingContext',
      'Should detect missing context'
    );

    // Test good content passes rules
    this.assertRulePasses(
      TEST_FILES.good,
      'hasResumeSection',
      'Good file should pass hasResumeSection'
    );

    this.assertRulePasses(
      TEST_FILES.good,
      'resumeSectionAtTop', 
      'Good file should pass resumeSectionAtTop'
    );
  }

  testFileNotFound() {
    console.log('\n📁 Testing file not found...');
    try {
      lintStateFile('/nonexistent/file.md');
      this.assert(false, 'Should throw error for nonexistent file');
    } catch (error) {
      this.assert(true, 'Should throw error for nonexistent file');
    }
  }

  testAllRulesExist() {
    console.log('\n📋 Testing rule completeness...');
    
    const expectedRules = [
      'hasResumeSection',
      'resumeSectionAtTop', 
      'ambiguousCompletion',
      'missingNextAction',
      'nextActionIsCompletion',
      'noUncompletedItems',
      'tooShort',
      'missingContext'
    ];

    for (const rule of expectedRules) {
      this.assert(RULES[rule], `Rule ${rule} should exist`);
    }

    const actualRules = Object.keys(RULES);
    this.assert(
      actualRules.length === expectedRules.length,
      `Should have ${expectedRules.length} rules, found ${actualRules.length}`
    );
  }

  run() {
    console.log('🧪 Running Anchor Linter Tests...');
    
    try {
      this.testGoodFile();
      this.testSpecificRules();
      this.testFileNotFound();
      this.testAllRulesExist();

      console.log('\n' + '─'.repeat(50));
      console.log(`📊 Test Results: ${this.passed} passed, ${this.failed} failed`);
      
      if (this.failed === 0) {
        console.log('✅ All tests passed!');
      } else {
        console.log(`❌ ${this.failed} tests failed`);
      }

      return this.failed === 0;

    } finally {
      this.cleanup();
    }
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const runner = new TestRunner();
  const success = runner.run();
  process.exit(success ? 0 : 1);
}

module.exports = { TestRunner };