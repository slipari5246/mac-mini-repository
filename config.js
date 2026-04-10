require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const Anthropic = require('@anthropic-ai/sdk');

/**
 * Supabase client configuration
 */
const supabaseUrl = process.env.SUPABASE_URL || 'https://usdpmnzdgysrocgbqsyf.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseServiceKey && !supabaseAnonKey) {
  throw new Error('Missing Supabase keys. Set SUPABASE_SERVICE_KEY or SUPABASE_ANON_KEY in .env');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey || supabaseAnonKey);

/**
 * Claude API client configuration
 */
const anthropicApiKey = process.env.ANTHROPIC_API_KEY;

if (!anthropicApiKey) {
  throw new Error('Missing ANTHROPIC_API_KEY. Set it in .env');
}

const anthropic = new Anthropic({
  apiKey: anthropicApiKey,
});

/**
 * Sales account configuration with tiers
 * Includes SAM (Serviceable Addressable Market) and NC2 flag
 */
const accounts = {
  tierA: [
    {
      id: 'phillips-66',
      name: 'Phillips 66',
      vertical: 'Energy',
      sam: 22600000,
      nc2: true,
      city: 'Houston',
    },
    {
      id: 'sysco',
      name: 'Sysco',
      vertical: 'Food/Logistics',
      sam: 8500000,
      nc2: true,
      city: 'Houston',
    },
    {
      id: 'texas-mutual',
      name: 'Texas Mutual Insurance',
      vertical: 'Insurance',
      sam: 2100000,
      nc2: true,
      city: 'Austin',
    },
    {
      id: 'waste-management',
      name: 'Waste Management',
      vertical: 'Environmental',
      sam: 15200000,
      nc2: false,
      city: 'Houston',
    },
    {
      id: 'academy-sports',
      name: 'Academy Sports',
      vertical: 'Retail',
      sam: 4800000,
      nc2: true,
      city: 'Houston',
    },
  ],
  tierB: [
    {
      id: 'bmc-software',
      name: 'BMC Software',
      vertical: 'Tech',
      sam: 6200000,
      nc2: true,
      city: 'Houston',
    },
    {
      id: 'epicor',
      name: 'Epicor',
      vertical: 'Tech/SaaS',
      sam: 3100000,
      nc2: false,
      city: 'Austin',
    },
    {
      id: 'indeed',
      name: 'Indeed',
      vertical: 'Tech',
      sam: 8900000,
      nc2: false,
      city: 'Austin',
    },
    {
      id: 'quantlab',
      name: 'Quantlab',
      vertical: 'FinTech',
      sam: 1200000,
      nc2: false,
      city: 'Houston',
    },
    {
      id: 'enbridge',
      name: 'Enbridge',
      vertical: 'Energy/Pipeline',
      sam: 4500000,
      nc2: false,
      city: 'Houston',
    },
    {
      id: 'westlake-chemical',
      name: 'Westlake Chemical',
      vertical: 'Chemical',
      sam: 3800000,
      nc2: false,
      city: 'San Antonio',
    },
  ],
  tierC: [
    {
      id: 'ibc',
      name: 'IBC',
      vertical: 'Banking',
      sam: 1000000,
      nc2: false,
      city: 'Laredo',
    },
    {
      id: 'crown-castle',
      name: 'Crown Castle',
      vertical: 'Telecom',
      sam: 2000000,
      nc2: false,
      city: 'Houston',
    },
    {
      id: 'tpc-group',
      name: 'TPC Group',
      vertical: 'Chemical',
      sam: 1500000,
      nc2: false,
      city: 'San Antonio',
    },
  ],
  deprioritized: [
    {
      id: 'vitol',
      name: 'Vitol',
      vertical: 'Energy Trading',
      sam: 0,
      nc2: false,
      city: 'Houston',
      reason: 'Leaving territory Aug 1',
    },
  ],
};

/**
 * Nutanix products for product news generation
 */
const nutanixProducts = [
  {
    code: 'NCI',
    name: 'Nutanix Cloud Infrastructure',
    description: 'Core hyperconverged infrastructure platform',
  },
  {
    code: 'NCM',
    name: 'Nutanix Cloud Manager',
    description: 'Multi-cloud management and orchestration',
  },
  {
    code: 'NC2',
    name: 'Nutanix Cloud Clusters on AWS',
    description: 'Native AWS deployment with double commission',
  },
  {
    code: 'NDB',
    name: 'Nutanix Database Service',
    description: 'Database as a service and automation',
  },
  {
    code: 'NKP',
    name: 'Nutanix Kubernetes Platform',
    description: 'Enterprise-grade Kubernetes distribution',
  },
  {
    code: 'NAI',
    name: 'Nutanix AI Infrastructure',
    description: 'AI/ML infrastructure and optimization',
  },
  {
    code: 'NUS',
    name: 'Nutanix Unified Storage',
    description: 'Software-defined storage and file services',
  },
  {
    code: 'Flow',
    name: 'Nutanix Flow Network Security',
    description: 'Microsegmentation and network security',
  },
];

/**
 * Channel partners for outreach
 */
const channelPartners = [
  'Pellera',
  'SHI',
  'World Wide Technology (WWT)',
  'CDW',
  'Insight',
  'Presidio',
  'Tech Data',
  'Ingram Micro',
  'Arrow Electronics',
  'Softcat',
];

/**
 * Sales regions and key cities
 */
const regions = [
  {
    name: 'Houston Metro',
    cities: ['Houston', 'The Woodlands', 'Sugar Land'],
    state: 'TX',
  },
  {
    name: 'Austin Metro',
    cities: ['Austin', 'Round Rock', 'Cedar Park'],
    state: 'TX',
  },
  {
    name: 'San Antonio Metro',
    cities: ['San Antonio', 'New Braunfels'],
    state: 'TX',
  },
];

/**
 * Pitch opener themes for rotation
 */
const pitchThemes = [
  {
    theme: 'Competitive Displacement',
    focus: 'VMware/Broadcom migration pain',
  },
  {
    theme: 'NC2 on AWS Double Commission',
    focus: 'AWS growth and cloud economics',
  },
  {
    theme: 'Cost Savings',
    focus: 'TCO reduction and OPEX improvements',
  },
  {
    theme: 'Cloud Modernization',
    focus: 'Infrastructure transformation',
  },
  {
    theme: 'AI/ML Infrastructure',
    focus: 'Data center infrastructure for AI',
  },
];

module.exports = {
  supabase,
  anthropic,
  accounts,
  nutanixProducts,
  channelPartners,
  regions,
  pitchThemes,
};
