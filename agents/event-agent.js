const { supabase, anthropic } = require('../config.js');

/**
 * Event Agent: Researches upcoming tech conferences and events relevant to Suzanne
 *
 * This agent uses Claude to generate realistic upcoming events in Houston, Austin,
 * San Antonio, and major national conferences relevant to Nutanix verticals:
 * Energy, Financial Services, Insurance, Tech/SaaS, Healthcare, and Government.
 *
 * Writes to:
 * - events table (upcoming industry events and conferences)
 *
 * Runs: Every Monday at 7 AM
 */

const regions = [
  { name: 'Houston', state: 'TX' },
  { name: 'Austin', state: 'TX' },
  { name: 'San Antonio', state: 'TX' },
  { name: 'National', state: 'Multi-State' },
];

const verticals = [
  'Energy',
  'Financial Services',
  'Insurance',
  'Tech/SaaS',
  'Healthcare',
  'Government',
];

async function generateEvent(region, vertical) {
  const prompt = `Generate a realistic upcoming industry event or conference relevant to the ${vertical} vertical in ${region}, Texas.

Context:
- Region: ${region}, ${region === 'National' ? 'USA' : 'TX'}
- Vertical: ${vertical}
- Current Date: ${new Date().toISOString().split('T')[0]}
- These events are relevant to IT infrastructure, cloud, and digital transformation

Create a realistic event that:
1. Is scheduled within the next 3 months from today
2. Would attract infrastructure and cloud decision-makers
3. Is specific to the region and vertical
4. Could be an opportunity to meet prospects or conduct outreach

Format your response as JSON:
{
  "eventName": "Specific event name",
  "date": "YYYY-MM-DD format (within 3 months from now)",
  "location": "Specific city, state",
  "vertical": "${vertical}",
  "description": "Brief description of what the event covers (1 sentence)",
  "attendeeProfile": "Types of attendees (e.g., CIOs, Infrastructure VPs)",
  "nutanixRelevance": "Why Nutanix solutions matter at this event",
  "outreachOpportunity": "Specific outreach strategy for this event"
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
      console.warn(`Failed to parse JSON response for ${vertical} in ${region}`);
      return null;
    }

    const eventData = JSON.parse(jsonMatch[0]);

    return {
      event_name: eventData.eventName,
      date: eventData.date,
      location: eventData.location,
      vertical: eventData.vertical,
      description: eventData.description,
      attendee_profile: eventData.attendeeProfile,
      nutanix_relevance: eventData.nutanixRelevance,
      outreach_opportunity: eventData.outreachOpportunity,
      region: region,
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    console.error(`Error generating event for ${vertical} in ${region}:`, error.message);
    return null;
  }
}

async function saveEvent(eventData) {
  try {
    const { data, error } = await supabase.from('events').insert({
      event_name: eventData.event_name,
      date: eventData.date,
      location: eventData.location,
      vertical: eventData.vertical,
      description: eventData.description,
      attendee_profile: eventData.attendee_profile,
      nutanix_relevance: eventData.nutanix_relevance,
      outreach_opportunity: eventData.outreach_opportunity,
      region: eventData.region,
      created_at: eventData.created_at,
    });

    if (error) {
      console.error(`Error saving event "${eventData.event_name}":`, error.message);
      return false;
    }

    console.log(`Saved event: ${eventData.event_name} on ${eventData.date}`);
    return true;
  } catch (error) {
    console.error('Error in saveEvent:', error.message);
    return false;
  }
}

async function runEventAgent() {
  console.log('Starting Event Agent...');
  console.log(`Generating events for ${regions.length} regions x ${verticals.length} verticals`);

  let eventCount = 0;

  // Generate events for each region/vertical combination
  for (const region of regions) {
    for (const vertical of verticals) {
      try {
        const eventData = await generateEvent(region.name, vertical);

        if (eventData) {
          const saved = await saveEvent(eventData);
          if (saved) {
            eventCount++;
          }
        }

        // Small delay to avoid rate limiting
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (error) {
        console.error(`Unexpected error generating event for ${vertical} in ${region.name}:`, error.message);
      }
    }
  }

  console.log(`Event Agent completed: ${eventCount} events created`);
}

// Run if executed directly
if (require.main === module) {
  runEventAgent().catch((error) => {
    console.error('Fatal error in Event Agent:', error);
    process.exit(1);
  });
}

module.exports = { runEventAgent, generateEvent };
