const { runNewsAgent } = require('./agents/news-agent.js');
const { runDailyOpenerAgent } = require('./agents/daily-opener-agent.js');
const { runEventAgent } = require('./agents/event-agent.js');
const { runProductNewsAgent } = require('./agents/product-news-agent.js');
const { runOutreachAgent } = require('./agents/outreach-agent.js');
const { runChannelAgent } = require('./agents/channel-agent.js');

/**
 * Run All Agents: Executes all agents once for initial data load
 *
 * This script runs all agents sequentially, populating the Supabase database
 * with initial data. Useful for:
 * - Initial setup and data seeding
 * - Refreshing all data at once
 * - Testing all agents
 *
 * Takes approximately 5-10 minutes depending on API response times.
 *
 * Usage: node run-all.js
 */

async function runAllAgents() {
  console.log('Starting comprehensive agent run...');
  console.log(`Started at ${new Date().toISOString()}\n`);

  const startTime = Date.now();

  try {
    console.log('=== Running News Agent ===');
    await runNewsAgent();
    console.log('News Agent completed\n');

    console.log('=== Running Daily Opener Agent ===');
    await runDailyOpenerAgent();
    console.log('Daily Opener Agent completed\n');

    console.log('=== Running Event Agent ===');
    await runEventAgent();
    console.log('Event Agent completed\n');

    console.log('=== Running Product News Agent ===');
    await runProductNewsAgent();
    console.log('Product News Agent completed\n');

    console.log('=== Running Outreach Agent ===');
    await runOutreachAgent();
    console.log('Outreach Agent completed\n');

    console.log('=== Running Channel Agent ===');
    await runChannelAgent();
    console.log('Channel Agent completed\n');

    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000 / 60).toFixed(2);

    console.log('=== All Agents Completed Successfully ===');
    console.log(`Total execution time: ${duration} minutes`);
    console.log(`Ended at ${new Date().toISOString()}`);
    console.log('\nYour Nutanix Command Center database is now populated with:');
    console.log('- News items and signal alerts');
    console.log('- Daily pitch openers');
    console.log('- Upcoming events and conferences');
    console.log('- Product news and competitive intelligence');
    console.log('- Personalized outreach drafts');
    console.log('- Channel partner one-pagers');
  } catch (error) {
    console.error('Fatal error during agent run:', error);
    process.exit(1);
  }
}

// Run all agents
runAllAgents();
