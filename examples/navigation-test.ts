import { AgentOrchestrator } from '../src/orchestrator/AgentOrchestrator';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * Example: Navigation and Site Structure Testing
 * 
 * This example demonstrates the agent's ability to:
 * - Explore navigation menus
 * - Follow links systematically
 * - Build site structure map
 * - Identify broken links
 * - Analyze information architecture
 */
async function main() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY not found in environment');
  }

  console.log(`
╔══════════════════════════════════════════════════════════════╗
║         Navigation & Site Structure Testing                  ║
╚══════════════════════════════════════════════════════════════╝
  `);

  // Target: A website with complex navigation
  const startUrl = 'https://www.wikipedia.org/';
  
  const goal = `
Explore and analyze site navigation by:
1. Finding and clicking through main navigation menu
2. Exploring 3-5 different sections
3. Identifying the site structure and organization
4. Checking for broken links
5. Analyzing navigation usability
6. Suggesting improvements to information architecture
  `.trim();

  const orchestrator = new AgentOrchestrator(goal, apiKey, {
    maxSteps: 25,
    timeoutMs: 400000, // ~7 minutes
    enableVision: true,
    focusAreas: ['usability', 'functionality'],
    aggressiveness: 'aggressive', // More exploratory
  });

  try {
    await orchestrator.run(startUrl, false); // Run in headed mode
    
    console.log('\n✓ Navigation analysis complete!');
    console.log('Check outputs/reports/ for detailed findings.');
    console.log('\nSite structure insights:');
    console.log('  - Navigation patterns identified');
    console.log('  - Link structure analyzed');
    console.log('  - User flow optimization suggestions');
    
  } catch (error) {
    console.error('Error during execution:', error);
    throw error;
  }
}

main().catch(console.error);