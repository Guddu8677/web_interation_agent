import { AgentOrchestrator } from '../src/orchestrator/AgentOrchestrator';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * Example: E-commerce Website Testing
 * 
 * This example shows the agent exploring an e-commerce site,
 * analyzing the shopping experience, and identifying UX issues.
 */
async function main() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY not found');
  }

  console.log(`
╔══════════════════════════════════════════════════════════════╗
║              E-Commerce Site Analysis                        ║
╚══════════════════════════════════════════════════════════════╝
  `);

  // Target: A demo e-commerce site
  const startUrl = 'https://www.saucedemo.com/'; // Demo site with known credentials
  
  const goal = `
Analyze this e-commerce website by:
1. Logging in (use standard_user / secret_sauce)
2. Browsing product listings
3. Adding items to cart
4. Proceeding toward checkout
5. Identifying any usability issues, bugs, or UX problems
  `.trim();

  const orchestrator = new AgentOrchestrator(goal, apiKey, {
    maxSteps: 25,
    timeoutMs: 600000, // 10 minutes
    enableVision: true,
    focusAreas: ['usability', 'functionality', 'design'],
    aggressiveness: 'aggressive', // More exploratory
  });

  try {
    await orchestrator.run(startUrl, false); // Run in headed mode to watch
    
    console.log('\n✓ E-commerce analysis complete!');
    console.log('Check outputs/reports/ for detailed findings.');
    
  } catch (error) {
    console.error('Error during execution:', error);
    throw error;
  }
}

main().catch(console.error);