#!/usr/bin/env node

import { AgentOrchestrator } from './orchestrator/AgentOrchestrator';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Main Entry Point
 * Runs the autonomous agent on multiple real websites
 */
async function main() {
  // ✅ Read Gemini API key
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error('❌ Error: GEMINI_API_KEY not found in environment');
    console.error('Please create a .env file with:');
    console.error('GEMINI_API_KEY=your_key_here');
    process.exit(1);
  }

  // Browser mode
  const headless = !process.argv.includes('--headed');

  // 🎯 Websites to analyze (can be extended easily)
  const targets = [
    // {
    //   url: 'https://github.com/login',
    //   goal: 'Test GitHub login flow and identify UX or validation issues',
    // },
    {
      url: 'https://www.amazon.in',
      goal: 'Explore navigation, search, and usability issues on Amazon',
    },
  ];

  console.log(`
╔══════════════════════════════════════════════════════════════╗
║         Autonomous Web Interaction Agent v1.0.0              ║
╚══════════════════════════════════════════════════════════════╝
`);

  try {
    for (const target of targets) {
      console.log(`
📍 Target URL: ${target.url}
🎯 Goal: ${target.goal}
👁️  Mode: ${headless ? 'Headless' : 'Headed'}
${'─'.repeat(62)}
`);

      const orchestrator = new AgentOrchestrator(
        target.goal,
        apiKey,
        {
          maxSteps: 20,
          timeoutMs: 300000,
          enableVision: true,
          aggressiveness: 'balanced',
        }
      );

      await orchestrator.run(target.url, headless);

      console.log(`✓ Completed analysis for ${target.url}\n`);
    }

    console.log(`
${'─'.repeat(62)}
🎉 All websites analyzed successfully!

📊 Check outputs/ directory for:
   - logs/         - Detailed execution logs
   - screenshots/  - Step-by-step screenshots
   - reports/      - Final analysis report
   - memory/       - Session memory
`);
  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n⚠️ Interrupted by user. Exiting...');
  process.exit(0);
});

// Run
main().catch((error) => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
