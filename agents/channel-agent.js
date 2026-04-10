const { supabase, anthropic, accounts, channelPartners } = require('../config.js');

/**
 * Channel Agent: Generates weekly one-pager ideas for channel partners
 *
 * This agent uses Claude to create strategic one-pager ideas that pair channel
 * partners (Pellera, SHI, WWT, CDW, Insight, Presidio, etc.) with target accounts
 * from Suzanne's portfolio. Each one-pager includes positioning, talking points,
 * and account-specific strategies.
 *
 * Writes to:
 * - channel_one_pagers table (weekly channel partner outreach ideas)
 *
 * Runs: Every Friday at 7 AM
 */

/**
 * Generate a one-pager idea for a channel partner paired with an account
 */
async function generateChannelPager(partner, account) {
  const prompt = `Create a one-pager content idea for channel partner outreach:

Channel Partner: ${partner}
Target Account: ${account.name}
Account Details:
- Industry: ${account.vertical}
- Location: ${account.city}, TX
- Market Size: $${(account.sam / 1000000).toFixed(1)}M
${account.nc2 ? '- NC2 Opportunity: HIGH PRIORITY (AWS migration focus)' : ''}

Create a strategic one-pager outline that:
1. Positions the channel partner as a solution provider
2. Highlights Nutanix value for this specific account
3. Includes account-specific talking points
4. Shows how the partner can win the deal or expand
5. Is actionable and specific (not generic)

The one-pager should address:
- Why this account + this partner combination works
- Specific business challenges to reference
- Nutanix products that solve those challenges
- Next steps for the channel partner
- Success metrics/outcomes

Format your response as JSON:
{
  "headline": "Compelling one-pager title",
  "keyMessage": "2-sentence hook about why this matters",
  "accountChallenge": "Specific challenge this account faces",
  "partnerValue": "How the partner delivers unique value",
  "talkingPoints": ["Point 1", "Point 2", "Point 3"],
  "implementationPath": "How to position and execute",
  "successMetric": "What winning looks like"
}`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 600,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';

    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.warn(`Failed to parse JSON response for ${partner} + ${account.name}`);
      return null;
    }

    const pagerData = JSON.parse(jsonMatch[0]);

    return {
      channel_partner: partner,
      account_id: account.id,
      account_name: account.name,
      vertical: account.vertical,
      headline: pagerData.headline,
      key_message: pagerData.keyMessage,
      account_challenge: pagerData.accountChallenge,
      partner_value: pagerData.partnerValue,
      talking_points: pagerData.talkingPoints.join(' | '),
      implementation_path: pagerData.implementationPath,
      success_metric: pagerData.successMetric,
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    console.error(
      `Error generating one-pager for ${partner} + ${account.name}:`,
      error.message,
    );
    return null;
  }
}

async function saveChannelPager(pagerData) {
  try {
    const { data, error } = await supabase.from('channel_one_pagers').insert({
      channel_partner: pagerData.channel_partner,
      account_id: pagerData.account_id,
      account_name: pagerData.account_name,
      vertical: pagerData.vertical,
      headline: pagerData.headline,
      key_message: pagerData.key_message,
      account_challenge: pagerData.account_challenge,
      partner_value: pagerData.partner_value,
      talking_points: pagerData.talking_points,
      implementation_path: pagerData.implementation_path,
      success_metric: pagerData.success_metric,
      created_at: pagerData.created_at,
    });

    if (error) {
      console.error(
        `Error saving one-pager for ${pagerData.channel_partner} + ${pagerData.account_name}:`,
        error.message,
      );
      return false;
    }

    console.log(
      `Saved one-pager: ${pagerData.channel_partner} → ${pagerData.account_name}`,
    );
    return true;
  } catch (error) {
    console.error('Error in saveChannelPager:', error.message);
    return false;
  }
}

/**
 * Select strategic account/partner pairings
 */
function getStrategicPairings() {
  const allAccounts = [
    ...accounts.tierA,
    ...accounts.tierB,
    ...accounts.tierC,
  ];

  // Tier A and some Tier B accounts are priority for channel partners
  const targetAccounts = [
    ...accounts.tierA,
    ...accounts.tierB.slice(0, 3), // Top Tier B accounts
  ];

  // Create pairings by selecting a subset of partners per account
  const pairings = [];

  for (const account of targetAccounts) {
    // Select 3-4 partners that make sense for each account
    const selectedPartners = selectPartnersForAccount(account);

    for (const partner of selectedPartners) {
      pairings.push({ partner, account });
    }
  }

  return pairings;
}

/**
 * Select appropriate partners for an account based on vertical
 */
function selectPartnersForAccount(account) {
  // Default to major partners for all accounts
  const majorPartners = [
    'Pellera', // Nutanix-focused
    'SHI', // Large integrator
    'World Wide Technology (WWT)', // Enterprise focus
    'CDW', // Market leader
  ];

  // Add partners based on specific verticals or account size
  if (account.sam > 5000000) {
    majorPartners.push('Insight');
    majorPartners.push('Presidio');
  }

  // Shuffle to vary partnerships
  const shuffled = majorPartners.sort(() => Math.random() - 0.5);

  // Return 2-3 partners
  return shuffled.slice(0, 2 + Math.floor(Math.random() * 2));
}

async function runChannelAgent() {
  console.log('Starting Channel Agent...');

  // Get strategic pairings
  const pairings = getStrategicPairings();

  console.log(`Generating ${pairings.length} channel partner one-pagers`);

  let pagerCount = 0;

  for (const { partner, account } of pairings) {
    try {
      const pagerData = await generateChannelPager(partner, account);

      if (pagerData) {
        const saved = await saveChannelPager(pagerData);
        if (saved) {
          pagerCount++;
        }
      }

      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 600));
    } catch (error) {
      console.error(
        `Unexpected error generating pager for ${partner} + ${account.name}:`,
        error.message,
      );
    }
  }

  console.log(`Channel Agent completed: ${pagerCount} one-pagers created`);
}

// Run if executed directly
if (require.main === module) {
  runChannelAgent().catch((error) => {
    console.error('Fatal error in Channel Agent:', error);
    process.exit(1);
  });
}

module.exports = { runChannelAgent, generateChannelPager };
