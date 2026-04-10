# Nutanix Command Center Mac Mini Agents

Production-ready Node.js agents running on Suzanne's Mac Mini that push intelligence data into Supabase. These agents synthesize market research, industry trends, and prospecting intelligence using Claude AI.

## Overview

The system consists of 6 specialized agents that run on a scheduled basis:

- **News Agent** - Generates contextually relevant industry news for each account
- **Daily Opener Agent** - Creates 3 fresh cold-call openers daily with rotating themes
- **Event Agent** - Researches upcoming conferences and events in target regions
- **Product News Agent** - Generates Nutanix product updates and competitive intelligence
- **Outreach Agent** - Creates personalized email and LinkedIn outreach drafts for contacts
- **Channel Agent** - Develops strategic one-pager ideas for channel partners

## Prerequisites

- Node.js 18+ installed on your Mac Mini
- Supabase account with database created (see schema below)
- Anthropic API key with Claude access
- Internet connection (for API calls)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example file and add your credentials:

```bash
cp .env.example .env
```

Edit `.env` with your actual values:
```
SUPABASE_URL=https://usdpmnzdgysrocgbqsyf.supabase.co
SUPABASE_SERVICE_KEY=your_service_key_here
SUPABASE_ANON_KEY=your_anon_key_here
ANTHROPIC_API_KEY=your_anthropic_key_here
NODE_ENV=production
```

### 3. Seed the Database

First, you'll need to create the required tables in Supabase. Use the SQL schema below to set up your database.

Then seed initial contacts:

```bash
npm run seed-contacts
```

### 4. Initial Data Load

To populate your database with initial data from all agents:

```bash
npm run run-all
```

This will take 5-10 minutes as it generates content for all accounts and contacts.

## Usage

### Start the Scheduler

Runs all agents on their scheduled times:

```bash
npm start
```

The scheduler will run agents at these times:
- **6:00 AM** - News Agent
- **6:30 AM** - Daily Opener Agent
- **7:00 AM (Mon)** - Event Agent
- **7:30 AM (Mon)** - Product News Agent
- **7:00 AM (Tue, Thu)** - Outreach Agent
- **7:00 AM (Fri)** - Channel Agent

### Run Individual Agents

You can run specific agents manually:

```bash
npm run news      # Run News Agent
npm run opener    # Run Daily Opener Agent
npm run events    # Run Event Agent
npm run products  # Run Product News Agent
npm run outreach  # Run Outreach Agent
npm run channel   # Run Channel Agent
```

## Database Schema

Create these tables in your Supabase database:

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

## Account Structure

The system manages these accounts across 3 tiers:

**Tier A (5 accounts, $52.1M total SAM):**
- Phillips 66 (Energy, $22.6M) - NC2 enabled
- Sysco (Food/Logistics, $8.5M) - NC2 enabled
- Texas Mutual Insurance (Insurance, $2.1M) - NC2 enabled
- Waste Management (Environmental, $15.2M)
- Academy Sports (Retail, $4.8M) - NC2 enabled

**Tier B (6 accounts, $28.5M total SAM):**
- BMC Software (Tech, $6.2M) - NC2 enabled
- Epicor (Tech/SaaS, $3.1M)
- Indeed (Tech, $8.9M)
- Quantlab (FinTech, $1.2M)
- Enbridge (Energy/Pipeline, $4.5M)
- Westlake Chemical (Chemical, $3.8M)

**Tier C (3 accounts):**
- IBC (Banking)
- Crown Castle (Telecom)
- TPC Group (Chemical)

## Seed Data

The system includes 47 pre-loaded contacts across Tier A and B accounts with realistic titles including:
- CTO / Chief Information Officer
- VP Infrastructure
- Director of Cloud Operations
- CISO
- Principal Architect
- And many others

## Agent Details

### News Agent
- Runs: Daily at 6:00 AM
- Generates realistic industry news for each account
- Creates signal alerts for high-priority NC2 opportunities
- Tables: `news_items`, `signal_alerts`

### Daily Opener Agent
- Runs: Daily at 6:30 AM
- Generates 3 cold-call openers with rotating themes
- Themes: Competitive displacement, NC2, cost savings, cloud modernization, AI/ML
- Table: `daily_openers`

### Event Agent
- Runs: Weekly (Mondays at 7:00 AM)
- Researches conferences and events in Houston, Austin, San Antonio
- Covers all 6 key verticals
- Includes outreach strategy for each event
- Table: `events`

### Product News Agent
- Runs: Weekly (Mondays at 7:30 AM)
- Generates news for 8 Nutanix products (NCI, NCM, NC2, NDB, NKP, NAI, NUS, Flow)
- Includes competitive intelligence on VMware/Broadcom
- Table: `product_news`

### Outreach Agent
- Runs: Twice weekly (Tuesdays & Thursdays at 7:00 AM)
- Generates personalized email and LinkedIn drafts
- Reads from `contacts` table
- Incorporates contact role, company, vertical, and product fit
- Table: `outreach_drafts`

### Channel Agent
- Runs: Weekly (Fridays at 7:00 AM)
- Creates strategic one-pagers for channel partners
- Pairs partners (Pellera, SHI, WWT, CDW, Insight, Presidio, etc.)
- Targets Tier A and B accounts
- Table: `channel_one_pagers`

## Monitoring & Logging

All agents log their activity to console. When running as a scheduled job, consider redirecting output:

```bash
npm start >> agent-logs.txt 2>&1 &
```

Check the logs to verify agents are running and see any errors.

## Troubleshooting

**API Rate Limits:** The agents include delays between Claude API calls to avoid rate limiting. If you still hit limits, increase the delay values in the agent files.

**Database Connection Issues:**
- Verify Supabase credentials in `.env`
- Check that all required tables exist
- Ensure row-level security policies aren't blocking inserts

**Missing Contacts:**
- Run `npm run seed-contacts` to load initial contact data
- Verify contacts table exists in Supabase

## Production Deployment

For running this on a Mac Mini 24/7:

1. Create a launchd plist file to auto-start the scheduler:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>com.nutanix.agents</string>
  <key>ProgramArguments</key>
  <array>
    <string>/usr/local/bin/node</string>
    <string>/path/to/mac-mini-agents/scheduler.js</string>
  </array>
  <key>KeepAlive</key>
  <true/>
  <key>WorkingDirectory</key>
  <string>/path/to/mac-mini-agents</string>
  <key>StandardOutPath</key>
  <string>/var/log/nutanix-agents.log</string>
  <key>StandardErrorPath</key>
  <string>/var/log/nutanix-agents-error.log</string>
</dict>
</plist>
```

2. Install and enable:
```bash
cp com.nutanix.agents.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/com.nutanix.agents.plist
```

3. Verify it's running:
```bash
launchctl list | grep nutanix
```

## Performance Notes

- Each agent takes 2-5 minutes to complete depending on account count and API response times
- Full `run-all` execution takes approximately 5-10 minutes
- Daily operations generate approximately 50-100 Supabase rows per day
- Claude API calls are throttled with delays to avoid rate limiting

## Support

For issues or questions about agent functionality, check the individual agent files for detailed JSDoc comments explaining each agent's purpose and behavior.

## License

MIT
