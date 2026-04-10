const { supabase, anthropic, accounts } = require('../config.js');

/**
 * Outreach Agent: Generates personalized outreach drafts for contacts
 *
 * This agent reads contacts from the contacts table and generates personalized
 * outreach email and LinkedIn message drafts using Claude. The outreach incorporates
 * the contact's title, company challenges, relevant Nutanix products, and industry
 * trends.
 *
 * Writes to:
 * - outreach_drafts table (email and LinkedIn message drafts)
 *
 * Runs: Every Tuesday/Thursday at 7 AM
 */

/**
 * Get all contacts from the database
 */
async function getContacts() {
  try {
    const { data, error } = await supabase.from('contacts').select('*');

    if (error) {
      console.error('Error fetching contacts:', error.message);
      return [];
    }

    console.log(`Fetched ${data.length} contacts from database`);
    return data || [];
  } catch (error) {
    console.error('Error in getContacts:', error.message);
    return [];
  }
}

/**
 * Get account info by ID
 */
function getAccountInfo(accountId) {
  const allAccounts = [
    ...accounts.tierA,
    ...accounts.tierB,
    ...accounts.tierC,
  ];
  return allAccounts.find((a) => a.id === accountId);
}

/**
 * Generate personalized outreach for a contact
 */
async function generateOutreach(contact, account) {
  const relevantProducts = getRelevantProducts(account, contact.title);

  const prompt = `Create personalized outreach materials for the following contact:

Contact Details:
- Name: ${contact.first_name} ${contact.last_name}
- Title: ${contact.title}
- Company: ${account.name}
- Industry: ${account.vertical}
- Location: ${contact.city || account.city}, TX

Company Context:
- Estimated SAM: $${(account.sam / 1000000).toFixed(1)}M
- Tier: ${getTierForAccount(account.id)}
${account.nc2 ? '- NC2 Opportunity: YES (AWS discussions happening)' : ''}

Relevant Nutanix Solutions:
${relevantProducts.map((p) => `- ${p.code}: ${p.description}`).join('\n')}

Generate TWO outreach messages:
1. An email draft (professional, 3-4 paragraphs, includes a specific call to action)
2. A LinkedIn message draft (personable, 2 paragraphs, conversational tone)

Both should:
- Reference their specific role and challenges
- Mention 1-2 relevant Nutanix products
- Sound authentic and personal, not templated
- Include a clear next step
- Reference industry trends relevant to their company

Format your response as JSON:
{
  "emailSubject": "Specific, relevant subject line",
  "emailBody": "Full email draft (3-4 paragraphs)",
  "linkedinMessage": "LinkedIn message draft (2 paragraphs)",
  "openingHook": "Why this person would want to respond",
  "suggestedFollowUp": "What to do if they don't respond in 5 days"
}`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 800,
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
      console.warn(`Failed to parse JSON response for ${contact.first_name} ${contact.last_name}`);
      return null;
    }

    const outreachData = JSON.parse(jsonMatch[0]);

    return {
      contact_id: contact.id,
      contact_name: `${contact.first_name} ${contact.last_name}`,
      contact_title: contact.title,
      account_id: account.id,
      account_name: account.name,
      vertical: account.vertical,
      email_subject: outreachData.emailSubject,
      email_body: outreachData.emailBody,
      linkedin_message: outreachData.linkedinMessage,
      opening_hook: outreachData.openingHook,
      suggested_followup: outreachData.suggestedFollowUp,
      relevant_products: relevantProducts.map((p) => p.code).join(', '),
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    console.error(
      `Error generating outreach for ${contact.first_name} ${contact.last_name}:`,
      error.message,
    );
    return null;
  }
}

/**
 * Determine which Nutanix products are most relevant for a contact
 */
function getRelevantProducts(account, title) {
  const allProducts = [
    { code: 'NCI', description: 'Core hyperconverged infrastructure' },
    { code: 'NC2', description: 'Nutanix on AWS with double commission' },
    { code: 'NCM', description: 'Multi-cloud management' },
    { code: 'NDB', description: 'Database automation and protection' },
    { code: 'Flow', description: 'Microsegmentation and security' },
    { code: 'NKP', description: 'Enterprise Kubernetes platform' },
    { code: 'NAI', description: 'AI/ML infrastructure' },
    { code: 'NUS', description: 'Unified storage and file services' },
  ];

  let selected = [];

  // Base selection on role
  if (title.toLowerCase().includes('cto') || title.toLowerCase().includes('architect')) {
    selected = [allProducts[0], allProducts[2], allProducts[5]]; // NCI, NCM, NKP
  } else if (title.toLowerCase().includes('security') || title.toLowerCase().includes('ciso')) {
    selected = [allProducts[0], allProducts[4], allProducts[1]]; // NCI, Flow, NC2
  } else if (title.toLowerCase().includes('data') || title.toLowerCase().includes('database')) {
    selected = [allProducts[3], allProducts[2], allProducts[6]]; // NDB, NCM, NAI
  } else if (title.toLowerCase().includes('cloud') || title.toLowerCase().includes('infrastructure')) {
    selected = [allProducts[0], allProducts[1], allProducts[2]]; // NCI, NC2, NCM
  } else {
    selected = [allProducts[0], allProducts[2], allProducts[1]]; // Default: NCI, NCM, NC2
  }

  // Highlight NC2 if account has NC2 flag
  if (account.nc2 && !selected.find((p) => p.code === 'NC2')) {
    selected[selected.length - 1] = allProducts[1]; // Replace last with NC2
  }

  return selected;
}

/**
 * Get tier for account
 */
function getTierForAccount(accountId) {
  if (accounts.tierA.find((a) => a.id === accountId)) return 'A';
  if (accounts.tierB.find((a) => a.id === accountId)) return 'B';
  if (accounts.tierC.find((a) => a.id === accountId)) return 'C';
  return 'Unclassified';
}

async function saveOutreach(outreachData) {
  try {
    const { data, error } = await supabase.from('outreach_drafts').insert({
      contact_id: outreachData.contact_id,
      contact_name: outreachData.contact_name,
      contact_title: outreachData.contact_title,
      account_id: outreachData.account_id,
      account_name: outreachData.account_name,
      vertical: outreachData.vertical,
      email_subject: outreachData.email_subject,
      email_body: outreachData.email_body,
      linkedin_message: outreachData.linkedin_message,
      opening_hook: outreachData.opening_hook,
      suggested_followup: outreachData.suggested_followup,
      relevant_products: outreachData.relevant_products,
      created_at: outreachData.created_at,
    });

    if (error) {
      console.error(
        `Error saving outreach for ${outreachData.contact_name}:`,
        error.message,
      );
      return false;
    }

    console.log(`Saved outreach draft for ${outreachData.contact_name} at ${outreachData.account_name}`);
    return true;
  } catch (error) {
    console.error('Error in saveOutreach:', error.message);
    return false;
  }
}

async function runOutreachAgent() {
  console.log('Starting Outreach Agent...');

  // Get all contacts
  const contacts = await getContacts();

  if (contacts.length === 0) {
    console.log('No contacts found in database. Run seed-contacts.js first.');
    return;
  }

  console.log(`Generating outreach for ${contacts.length} contacts`);

  let outreachCount = 0;

  for (const contact of contacts) {
    try {
      // Get account info
      const account = getAccountInfo(contact.account_id);

      if (!account) {
        console.warn(`Account ${contact.account_id} not found for contact ${contact.first_name} ${contact.last_name}`);
        continue;
      }

      // Generate outreach
      const outreachData = await generateOutreach(contact, account);

      if (outreachData) {
        const saved = await saveOutreach(outreachData);
        if (saved) {
          outreachCount++;
        }
      }

      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 800));
    } catch (error) {
      console.error(
        `Unexpected error processing contact ${contact.first_name} ${contact.last_name}:`,
        error.message,
      );
    }
  }

  console.log(`Outreach Agent completed: ${outreachCount} outreach drafts created`);
}

// Run if executed directly
if (require.main === module) {
  runOutreachAgent().catch((error) => {
    console.error('Fatal error in Outreach Agent:', error);
    process.exit(1);
  });
}

module.exports = { runOutreachAgent, generateOutreach };
