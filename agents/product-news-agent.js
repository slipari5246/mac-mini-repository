const { supabase, anthropic, nutanixProducts } = require('../config.js');

/**
 * Product News Agent: Generates weekly market and product news
 *
 * This agent uses Claude to generate realistic market news and product updates for
 * each Nutanix product (NCI, NCM, NC2, NDB, NKP, NAI, NUS, Flow) plus competitive
 * intelligence on VMware/Broadcom positioning.
 *
 * Writes to:
 * - product_news table (Nutanix product news and market trends)
 *
 * Runs: Every Monday at 7:30 AM
 */

async function generateProductNews(product) {
  const prompt = `Generate a realistic market news item about ${product.name} (${product.code}).

Product Context:
- Product: ${product.name}
- Code: ${product.code}
- Description: ${product.description}
- Today's Date: ${new Date().toISOString().split('T')[0]}

Create realistic market news that:
1. Reflects current infrastructure and cloud trends
2. Highlights ${product.code} capabilities or competitive advantages
3. Mentions a specific use case or customer vertical
4. Is written like a tech industry news summary (2-3 sentences)
5. Could be used in sales conversations or marketing

Format your response as JSON:
{
  "headline": "Specific headline about the market development",
  "summary": "2-3 sentence summary of the news or trend",
  "relevance": "Why this matters for ${product.code} and Suzanne's customers",
  "competitiveAngle": "How this compares to VMware/Broadcom or competitors",
  "sellingPoint": "How to position this in sales conversations"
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
      console.warn(`Failed to parse JSON response for product ${product.code}`);
      return null;
    }

    const newsData = JSON.parse(jsonMatch[0]);

    return {
      product_code: product.code,
      product_name: product.name,
      headline: newsData.headline,
      summary: newsData.summary,
      relevance: newsData.relevance,
      competitive_angle: newsData.competitiveAngle,
      selling_point: newsData.sellingPoint,
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    console.error(`Error generating news for product ${product.code}:`, error.message);
    return null;
  }
}

async function generateCompetitiveIntel() {
  const prompt = `Generate a realistic market intelligence item about VMware/Broadcom competitive positioning.

Context:
- Topic: VMware/Broadcom competitive strategy and positioning
- Today's Date: ${new Date().toISOString().split('T')[0]}
- Audience: Sales professionals who compete against VMware

Create intelligence that:
1. Reflects real market dynamics and customer concerns
2. Highlights customer pain points with VMware/Broadcom
3. Identifies opportunities for Nutanix to compete effectively
4. Is specific enough to be useful in discovery calls
5. Looks like legitimate competitive intelligence

Format your response as JSON:
{
  "headline": "Specific headline about VMware/Broadcom positioning",
  "summary": "2-3 sentence competitive intelligence summary",
  "customerPainPoint": "Specific challenge customers face with VMware",
  "nutanixOpportunity": "How Nutanix competes or wins deals",
  "discoveryQuestion": "Question to ask prospects to surface this issue"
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
      console.warn('Failed to parse JSON response for competitive intel');
      return null;
    }

    const intelData = JSON.parse(jsonMatch[0]);

    return {
      competitor: 'VMware/Broadcom',
      headline: intelData.headline,
      summary: intelData.summary,
      customer_pain_point: intelData.customerPainPoint,
      nutanix_opportunity: intelData.nutanixOpportunity,
      discovery_question: intelData.discoveryQuestion,
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error generating competitive intel:', error.message);
    return null;
  }
}

async function saveProductNews(newsData) {
  try {
    const { data, error } = await supabase.from('product_news').insert({
      product_code: newsData.product_code,
      product_name: newsData.product_name,
      headline: newsData.headline,
      summary: newsData.summary,
      relevance: newsData.relevance,
      competitive_angle: newsData.competitive_angle,
      selling_point: newsData.selling_point,
      created_at: newsData.created_at,
    });

    if (error) {
      console.error(`Error saving product news for ${newsData.product_code}:`, error.message);
      return false;
    }

    console.log(`Saved product news for ${newsData.product_code}: "${newsData.headline}"`);
    return true;
  } catch (error) {
    console.error('Error in saveProductNews:', error.message);
    return false;
  }
}

async function saveCompetitiveIntel(intelData) {
  try {
    const { data, error } = await supabase.from('product_news').insert({
      product_code: 'COMPETITIVE',
      product_name: intelData.competitor,
      headline: intelData.headline,
      summary: intelData.summary,
      relevance: intelData.customer_pain_point,
      competitive_angle: intelData.customer_pain_point,
      selling_point: intelData.nutanix_opportunity,
      created_at: intelData.created_at,
    });

    if (error) {
      console.error(`Error saving competitive intel:`, error.message);
      return false;
    }

    console.log(`Saved competitive intel: "${intelData.headline}"`);
    return true;
  } catch (error) {
    console.error('Error in saveCompetitiveIntel:', error.message);
    return false;
  }
}

async function runProductNewsAgent() {
  console.log('Starting Product News Agent...');
  console.log(`Generating news for ${nutanixProducts.length} products + competitive intel`);

  let newsCount = 0;
  let intelCount = 0;

  // Generate news for each product
  for (const product of nutanixProducts) {
    try {
      const newsData = await generateProductNews(product);

      if (newsData) {
        const saved = await saveProductNews(newsData);
        if (saved) {
          newsCount++;
        }
      }

      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`Unexpected error generating news for ${product.code}:`, error.message);
    }
  }

  // Generate competitive intelligence
  try {
    const intelData = await generateCompetitiveIntel();

    if (intelData) {
      const saved = await saveCompetitiveIntel(intelData);
      if (saved) {
        intelCount++;
      }
    }
  } catch (error) {
    console.error('Unexpected error generating competitive intel:', error.message);
  }

  console.log(
    `Product News Agent completed: ${newsCount} product updates + ${intelCount} competitive intel saved`,
  );
}

// Run if executed directly
if (require.main === module) {
  runProductNewsAgent().catch((error) => {
    console.error('Fatal error in Product News Agent:', error);
    process.exit(1);
  });
}

module.exports = { runProductNewsAgent, generateProductNews, generateCompetitiveIntel };
