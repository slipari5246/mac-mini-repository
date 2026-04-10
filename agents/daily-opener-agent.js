const { supabase, anthropic, pitchThemes } = require('../config.js');

/**
 * Daily Opener Agent: Generates 3 daily pitch openers for Suzanne
 *
 * This agent uses Claude to create fresh, compelling cold-call openers that rotate
 * through different themes: competitive displacement, NC2 on AWS double commission,
 * cost savings, cloud modernization, and AI/ML infrastructure.
 *
 * Writes to:
 * - daily_openers table (3 openers per day)
 *
 * Runs: Every morning at 6:30 AM
 */

async function generateOpener(theme) {
  const prompt = `Create a professional, compelling cold-call opener for a Nutanix sales conversation focused on: ${theme.theme}

Theme Context:
- Focus Area: ${theme.focus}
- Audience: CIO, VP of Infrastructure, or Director of Cloud Operations
- Tone: Consultative, specific, not pushy
- Length: 2-3 sentences that could start a conversation

The opener should:
1. Reference a specific business challenge or trend
2. Position Nutanix as a solution
3. Include a single, clear next step or question
4. Sound natural and personable (like a skilled sales rep, not a script)

Generate a unique, specific opener. Format as JSON:
{
  "opener": "The actual 2-3 sentence opener",
  "approach": "Brief explanation of why this opener works",
  "nextStep": "What to say if they show interest"
}`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 400,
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
      console.warn(`Failed to parse JSON response for theme: ${theme.theme}`);
      return null;
    }

    const openerData = JSON.parse(jsonMatch[0]);

    return {
      theme: theme.theme,
      opener: openerData.opener,
      approach: openerData.approach,
      next_step: openerData.nextStep,
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    console.error(`Error generating opener for theme "${theme.theme}":`, error.message);
    return null;
  }
}

async function saveOpener(openerData) {
  try {
    const { data, error } = await supabase.from('daily_openers').insert({
      theme: openerData.theme,
      opener: openerData.opener,
      approach: openerData.approach,
      next_step: openerData.next_step,
      created_at: openerData.created_at,
    });

    if (error) {
      console.error(`Error saving opener for theme "${openerData.theme}":`, error.message);
      return false;
    }

    console.log(`Saved opener for theme: ${openerData.theme}`);
    return true;
  } catch (error) {
    console.error('Error in saveOpener:', error.message);
    return false;
  }
}

async function runDailyOpenerAgent() {
  console.log('Starting Daily Opener Agent...');

  // Select 3 random themes for today's openers
  const selectedThemes = pitchThemes
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  console.log(`Generating ${selectedThemes.length} openers for themes:`, selectedThemes.map((t) => t.theme));

  let openerCount = 0;

  for (const theme of selectedThemes) {
    try {
      const openerData = await generateOpener(theme);

      if (openerData) {
        const saved = await saveOpener(openerData);
        if (saved) {
          openerCount++;
        }
      }

      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 800));
    } catch (error) {
      console.error(`Unexpected error generating opener for ${theme.theme}:`, error.message);
    }
  }

  console.log(`Daily Opener Agent completed: ${openerCount} openers created`);
}

// Run if executed directly
if (require.main === module) {
  runDailyOpenerAgent().catch((error) => {
    console.error('Fatal error in Daily Opener Agent:', error);
    process.exit(1);
  });
}

module.exports = { runDailyOpenerAgent, generateOpener };
