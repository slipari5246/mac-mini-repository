# Quick Setup Guide for Suzanne

## Getting Started in 5 Minutes

### 1. Install Node.js Dependencies
```bash
cd /path/to/mac-mini-agents
npm install
```

### 2. Add Your Credentials
```bash
cp .env.example .env
# Edit .env and add:
# - SUPABASE_SERVICE_KEY (from Supabase project settings)
# - SUPABASE_ANON_KEY (from Supabase project settings)
# - ANTHROPIC_API_KEY (from your Anthropic account)
```

### 3. Create Database Tables in Supabase

Go to your Supabase dashboard and run this SQL in the SQL Editor:

```sql
-- Contacts table
CREATE TABLE contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  title VARCHAR(150) NOT NULL,
  company VARCHAR(150) NOT NULL,
  account_id VARCHAR(100),
  email VARCHAR(150),
  city VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- News items table
CREATE TABLE news_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  account_id VARCHAR(100),
  account_name VARCHAR(150),
  headline VARCHAR(300),
  summary TEXT,
  relevance TEXT,
  opportunity TEXT,
  vertical VARCHAR(100),
  is_high_priority BOOLEAN DEFAULT FALSE,
  source VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Signal alerts table
CREATE TABLE signal_alerts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  account_id VARCHAR(100),
  account_name VARCHAR(150),
  alert_type VARCHAR(100),
  headline VARCHAR(300),
  summary TEXT,
  relevance TEXT,
  action_recommended TEXT,
  priority VARCHAR(50),
  vertical VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Daily openers table
CREATE TABLE daily_openers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  theme VARCHAR(100),
  opener TEXT,
  approach TEXT,
  next_step TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Events table
CREATE TABLE events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  event_name VARCHAR(200),
  date DATE,
  location VARCHAR(150),
  vertical VARCHAR(100),
  description TEXT,
  attendee_profile TEXT,
  nutanix_relevance TEXT,
  outreach_opportunity TEXT,
  region VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Product news table
CREATE TABLE product_news (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_code VARCHAR(50),
  product_name VARCHAR(200),
  headline VARCHAR(300),
  summary TEXT,
  relevance TEXT,
  competitive_angle TEXT,
  selling_point TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Outreach drafts table
CREATE TABLE outreach_drafts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contact_id UUID,
  contact_name VARCHAR(150),
  contact_title VARCHAR(150),
  account_id VARCHAR(100),
  account_name VARCHAR(150),
  vertical VARCHAR(100),
  email_subject VARCHAR(300),
  email_body TEXT,
  linkedin_message TEXT,
  opening_hook TEXT,
  suggested_followup TEXT,
  relevant_products VARCHAR(200),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Channel one-pagers table
CREATE TABLE channel_one_pagers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  channel_partner VARCHAR(150),
  account_id VARCHAR(100),
  account_name VARCHAR(150),
  vertical VARCHAR(100),
  headline VARCHAR(300),
  key_message TEXT,
  account_challenge TEXT,
  partner_value TEXT,
  talking_points TEXT,
  implementation_path TEXT,
  success_metric TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 4. Seed Your Contacts
```bash
npm run seed-contacts
```

### 5. Load Initial Data (Optional but Recommended)
```bash
npm run run-all
```

This takes 5-10 minutes and populates your database with initial data from all agents.

### 6. Start the Scheduler
```bash
npm start
```

The scheduler will now run all agents on their scheduled times. Keep this terminal running, or use launchd to run it in the background (see README.md for Mac launchd setup).

## What Each Agent Does

| Agent | Time | Frequency | Output |
|-------|------|-----------|--------|
| News | 6:00 AM | Daily | Industry news for all accounts + alerts |
| Daily Opener | 6:30 AM | Daily | 3 cold-call openers with rotation |
| Event | 7:00 AM | Monday | Conferences & events for all verticals |
| Product News | 7:30 AM | Monday | Product updates + competitive intel |
| Outreach | 7:00 AM | Tue, Thu | Personalized email & LinkedIn drafts |
| Channel | 7:00 AM | Friday | Channel partner one-pagers |

## Manual Runs

You can run any agent manually anytime:

```bash
npm run news        # Run News Agent
npm run opener      # Run Daily Opener Agent
npm run events      # Run Event Agent
npm run products    # Run Product News Agent
npm run outreach    # Run Outreach Agent
npm run channel     # Run Channel Agent
npm run run-all     # Run all agents once
npm run seed-contacts  # Reload contacts
```

## Your Accounts

The system includes these key accounts:

**Tier A (High Priority):**
- Phillips 66, Sysco, Texas Mutual Insurance, Waste Management, Academy Sports

**Tier B (Growth):**
- BMC Software, Epicor, Indeed, Quantlab, Enbridge, Westlake Chemical

**Tier C (Opportunistic):**
- IBC, Crown Castle, TPC Group

**Special Focus:**
- NC2 enabled on Phillips 66, Sysco, Texas Mutual, BMC Software, Academy Sports

## Troubleshooting

**Issue: "Missing Supabase keys"**
- Check that .env file exists and has SUPABASE_SERVICE_KEY or SUPABASE_ANON_KEY

**Issue: "Database connection error"**
- Verify .env credentials are correct
- Check that all required tables exist in Supabase
- Check network connectivity

**Issue: "Claude API error"**
- Verify ANTHROPIC_API_KEY is set correctly
- Check that your API key has available credits
- Check for rate limiting (small delays are built in)

**Issue: "No contacts found"**
- Run `npm run seed-contacts` to load initial contact data

## Next Steps

1. Monitor the logs to see agents running
2. Check Supabase to see data being populated
3. Review the generated content (news, openers, outreach drafts)
4. Customize agent prompts if needed for your specific verticals
5. Set up launchd for 24/7 operation (see README.md)

## Support

All agent files have detailed JSDoc comments explaining what they do. Read the comments in the agents/ directory for more details on each agent's functionality.

Enjoy your automated sales intelligence pipeline!
