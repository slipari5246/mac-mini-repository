const { supabase, anthropic, accounts } = require('../config.js');

/**
 * News Agent: Generates contextually relevant news and alerts for Suzanne's accounts
 *
 * This agent uses Claude to synthesize realistic industry news related to each account
 * based on their vertical, size, and strategic priorities. It creates news items and
 * triggers signal alerts for important developments.
 *
 * Writes to:
 * - news_items table (generated news summaries)
 * - signal_alerts table (high-priority alerts)
 *
 * Runs: Every morning at 6 AM
 */

async function generateNewsForAccount(account) {
  const prompt = `Generate a realistic, timely industry news item for ${account.name}, a ${account.vertical} company based in ${account.city}, Texas.

Account Context:
- Company: ${account.name}
- Industry: ${account.vertical}
- Market Size: $${(account.sam / 1000000).toFixed(1)}M SAM
- Location: ${account.city}, TX
${account.nc2 ? '- NC2 Interest: HIGH PRIORITY (AWS migration discussions)' : ''}

Generate a news item that could realistically affect their IT infrastructure strategy. The news should be:
1. Specific to their industry or competitive landscape
2. Related to infrastructure, cloud, or IT transformation
3. Something that would trigger a reason to talk to a Nutanix sales rep
4. Written in a professional business news style (2-3 sentences)

Format your response as JSON:
{
  "headline": "Specific headline about the development",
  "summary": "2-3 sentence summary of the news",
  "relevance": "Why this matters to ${account.name}",
  "opportunity": "Nutanix product or solution that addresses this"
}`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 500,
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
      console.warn(`Failed to parse JSON response for ${account.name}`);
      return null;
    }

    const newsData = JSON.parse(jsonMatch[0]);

    // Check if this is a high-priority NC2 opportunity
    const isHighPriority = account.nc2 && responseText.toLowerCase().includes('aws');

    return {
      account_id: account.id,
      account_name: account.name,
      headline: newsData.headline,
      summary: newsData.summary,
      relevance: newsData.relevance,
      opportunity: newsData.opportunity,
      vertical: account.vertical,
      is_high_priority: isHighPriority,
      source: 'claude-synthesis',
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    console.error(`Error generating news for ${account.name}:`, error.message);
    return null;
  }
}

async function createSignalAlert(newsItem) {
  try {
    const { data, error } = await supabase
      .from('signal_alerts')
      .insert({
        account_id: newsItem.account_id,
        account_name: newsItem.account_name,
        alert_type: newsItem.is_high_priority ? 'nc2_opportunity' : 'industry_news',
        headline: newsItem.headline,
        summary: newsItem.summary,
        relevance: newsItem.relevance,
        action_recommended: newsItem.opportunity,
        priority: newsItem.is_high_priority ? 'high' : 'medium',
        vertical: newsItem.vertical,
        created_at: new Date().toISOString(),
      });

    if (error) {
      console.error(`Error creating signal alert for ${newsItem.account_name}:`, error.message);
      return false;
    }

    console.log(`Created signal alert for ${newsItem.account_name}`);
    return true;
  } catch (error) {
    console.error('Error in createSignalAlert:', error.message);
    return false;
  }
}

async function saveNewsItem(newsItem) {
  try {
    const { data, error } = await supabase.from('news_items').insert({
      account_id: newsItem.account_id,
      account_name: newsItem.account_name,
      headline: newsItem.headline,
      summary: newsItem.summary,
      relevance: newsItem.relevance,
      opportunity: newsItem.opportunity,
      vertical: newsItem.vertical,
      is_high_priority: newsItem.is_high_priority,
      source: newsItem.source,
      created_at: newsItem.created_at,
    });

    if (error) {
      console.error(`Error saving news item for ${newsItem.account_name}:`, error.message);
      return false;
    }

    console.log(`Saved news item for ${newsItem.account_name}: "${newsItem.headline}"`);
    return true;
  } catch (error) {
    console.error('Error in saveNewsItem:', error.message);
    return false;
  }
}

async function runNewsAgent() {
  console.log('Starting News Agent...');
  console.log(`Generating news for ${Object.values(accounts).flat().length} accounts`);

  // Flatten all accounts
  const allAccounts = [
    ...accounts.tierA,
    ...accounts.tierB,
    ...accounts.tierC,
  ];

  let newsCount = 0;
  let alertCount = 0;

  for (const account of allAccounts) {
    try {
      const newsItem = await generateNewsForAccount(account);

      if (newsItem) {
        // Save the news item
        const saved = await saveNewsItem(newsItem);
        if (saved) {
          newsCount++;

          // Create a signal alert for high-priority items
          if (newsItem.is_high_priority) {
            const alertCreated = await createSignalAlert(newsItem);
            if (alertCreated) {
              alertCount++;
            }
          }
        }
      }

      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Unexpected error processing ${account.name}:`, error.message);
    }
  }

  console.log(
    `News Agent completed: ${newsCount} news items saved, ${alertCount} high-priority alerts created`,
  );
}

// Run if executed directly
if (require.main === module) {
  runNewsAgent().catch((error) => {
    console.error('Fatal error in News Agent:', error);
    process.exit(1);
  });
}

module.exports = { runNewsAgent, generateNewsForAccount };
