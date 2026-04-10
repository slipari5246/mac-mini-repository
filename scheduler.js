const cron = require('node-cron');
const { runNewsAgent } = require('./agents/news-agent.js');
const { runDailyOpenerAgent } = require('./agents/daily-opener-agent.js');
const { runEventAgent } = require('./agents/event-agent.js');
const { runProductNewsAgent } = require('./agents/product-news-agent.js');
const { runOutreachAgent } = require('./agents/outreach-agent.js');
const { runChannelAgent } = require('./agents/channel-agent.js');

/**
 * Scheduler: Orchestrates all agents on a schedule
 *
 * Uses node-cron to run agents overnight so everything is ready by 5 AM:
 * - News agent: Every night at 3:00 AM
 * - Daily opener: Every night at 3:30 AM
 * - Event agent: Every Sunday night at 4:00 AM
 * - Product news: Every Sunday night at 4:15 AM
 * - Outreach agent: Every Monday/Wednesday night at 4:00 AM
 * - Channel agent: Every Thursday night at 4:00 AM
 *
 * All times are local to the Mac Mini running this script.
 */

console.log('Initializing Nutanix Command Center Agent Scheduler...');
console.log(`Started at ${new Date().toISOString()}`);

/**
 * News Agent: Every night at 3:00 AM
 * Cron: 0 3 * * * (minute=0, hour=3, every day)
 */
const newsSchedule = cron.schedule('0 3 * * *', async () => {
  console.log(`\n[${new Date().toISOString()}] Running News Agent...`);
  try {
    await runNewsAgent();
  } catch (error) {
    console.error('News Agent error:', error.message);
  }
});

/**
 * Daily Opener Agent: Every night at 3:30 AM
 * Cron: 30 3 * * * (minute=30, hour=3, every day)
 */
const openerSchedule = cron.schedule('30 3 * * *', async () => {
  console.log(`\n[${new Date().toISOString()}] Running Daily Opener Agent...`);
  try {
    await runDailyOpenerAgent();
  } catch (error) {
    console.error('Daily Opener Agent error:', error.message);
  }
});

/**
 * Event Agent: Every Sunday night at 4:00 AM
 * Cron: 0 4 * * 0 (minute=0, hour=4, day_of_week=0 for Sunday)
 */
const eventSchedule = cron.schedule('0 4 * * 0', async () => {
  console.log(`\n[${new Date().toISOString()}] Running Event Agent...`);
  try {
    await runEventAgent();
  } catch (error) {
    console.error('Event Agent error:', error.message);
  }
});

/**
 * Product News Agent: Every Sunday night at 4:15 AM
 * Cron: 15 4 * * 0 (minute=15, hour=4, day_of_week=0 for Sunday)
 */
const productSchedule = cron.schedule('15 4 * * 0', async () => {
  console.log(`\n[${new Date().toISOString()}] Running Product News Agent...`);
  try {
    await runProductNewsAgent();
  } catch (error) {
    console.error('Product News Agent error:', error.message);
  }
});

/**
 * Outreach Agent: Every Monday and Wednesday night at 4:00 AM
 * Cron: 0 4 * * 1,3 (minute=0, hour=4, day_of_week=1,3 for Mon,Wed)
 */
const outreachSchedule = cron.schedule('0 4 * * 1,3', async () => {
  console.log(`\n[${new Date().toISOString()}] Running Outreach Agent...`);
  try {
    await runOutreachAgent();
  } catch (error) {
    console.error('Outreach Agent error:', error.message);
  }
});

/**
 * Channel Agent: Every Thursday night at 4:00 AM
 * Cron: 0 4 * * 4 (minute=0, hour=4, day_of_week=4 for Thursday)
 */
const channelSchedule = cron.schedule('0 4 * * 4', async () => {
  console.log(`\n[${new Date().toISOString()}] Running Channel Agent...`);
  try {
    await runChannelAgent();
  } catch (error) {
    console.error('Channel Agent error:', error.message);
  }
});

console.log('\nAgent Schedule:');
console.log('- News Agent: Every night at 3:00 AM');
console.log('- Daily Opener Agent: Every night at 3:30 AM');
console.log('- Event Agent: Every Sunday night at 4:00 AM');
console.log('- Product News Agent: Every Sunday night at 4:15 AM');
console.log('- Outreach Agent: Every Monday & Wednesday night at 4:00 AM');
console.log('- Channel Agent: Every Thursday night at 4:00 AM');
console.log('- Everything done by 5:00 AM');

console.log('\nScheduler is running. Press Ctrl+C to stop.\n');

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down scheduler...');
  newsSchedule.stop();
  openerSchedule.stop();
  eventSchedule.stop();
  productSchedule.stop();
  outreachSchedule.stop();
  channelSchedule.stop();
  console.log('All agents stopped.');
  process.exit(0);
});

// Keep the process running
process.stdin.resume();
