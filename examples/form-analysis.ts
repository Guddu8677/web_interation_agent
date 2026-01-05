import { AgentOrchestrator } from '../src/orchestrator/AgentOrchestrator';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * Example: Form Interaction and Analysis
 * 
 * This example demonstrates the agent's ability to:
 * - Find and analyze forms
 * - Identify form fields and validation
 * - Test form interactions
 * - Detect usability issues
 */
async function main() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY not found in environment');
  }

  console.log(`
╔══════════════════════════════════════════════════════════════╗
║              Form Interaction Analysis                       ║
╚══════════════════════════════════════════════════════════════╝
  `);

  // Target: A site with forms to test
  const startUrl = 'https://www.typeform.com/templates/';
  
  const goal = `
Analyze form usability by:
1. Finding forms on the page
2. Identifying all form fields and their requirements
3. Checking for proper labels and validation
4. Testing form interactions
5. Identifying accessibility issues (missing labels, poor contrast)
6. Suggesting improvements
  `.trim();

  const orchestrator = new AgentOrchestrator(goal, apiKey, {
    maxSteps: 20,
    timeoutMs: 300000, // 5 minutes
    enableVision: true,
    focusAreas: ['usability', 'accessibility', 'functionality'],
    aggressiveness: 'balanced',
  });

  try {
    await orchestrator.run(startUrl, false); // Run in headed mode
    
    console.log('\n✓ Form analysis complete!');
    console.log('Check outputs/reports/ for detailed findings.');
    console.log('\nKey insights will include:');
    console.log('  - Form field usability');
    console.log('  - Validation patterns');
    console.log('  - Accessibility concerns');
    console.log('  - UX improvement suggestions');
    
  } catch (error) {
    console.error('Error during execution:', error);
    throw error;
  }
}

main().catch(console.error);