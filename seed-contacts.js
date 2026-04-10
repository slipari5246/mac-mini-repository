const { supabase } = require('./config.js');

/**
 * Seed Contacts: Populates the contacts table with Suzanne's prospecting contacts
 *
 * This script seeds 47 realistic contacts across Suzanne's key accounts from her
 * April prospecting plan. Includes diverse roles (CTO, VP Infrastructure, CISO, etc.)
 * distributed across Tier A and B accounts in Houston, Austin, and San Antonio.
 *
 * Usage: node seed-contacts.js
 */

const seedContacts = [
  // Phillips 66 (Energy, Houston, Tier A)
  {
    first_name: 'Robert',
    last_name: 'Chen',
    title: 'VP Infrastructure & Operations',
    company: 'Phillips 66',
    account_id: 'phillips-66',
    email: 'robert.chen@phillips66.com',
    city: 'Houston',
  },
  {
    first_name: 'Maria',
    last_name: 'Rodriguez',
    title: 'Director of Cloud Operations',
    company: 'Phillips 66',
    account_id: 'phillips-66',
    email: 'maria.rodriguez@phillips66.com',
    city: 'Houston',
  },
  {
    first_name: 'James',
    last_name: 'Murphy',
    title: 'CTO',
    company: 'Phillips 66',
    account_id: 'phillips-66',
    email: 'james.murphy@phillips66.com',
    city: 'Houston',
  },

  // Sysco (Food/Logistics, Houston, Tier A)
  {
    first_name: 'Lisa',
    last_name: 'Wong',
    title: 'Senior Director, Infrastructure',
    company: 'Sysco',
    account_id: 'sysco',
    email: 'lisa.wong@sysco.com',
    city: 'Houston',
  },
  {
    first_name: 'David',
    last_name: 'Thompson',
    title: 'CISO',
    company: 'Sysco',
    account_id: 'sysco',
    email: 'david.thompson@sysco.com',
    city: 'Houston',
  },
  {
    first_name: 'Sarah',
    last_name: 'Martinez',
    title: 'VP IT Architecture',
    company: 'Sysco',
    account_id: 'sysco',
    email: 'sarah.martinez@sysco.com',
    city: 'Houston',
  },

  // Texas Mutual Insurance (Insurance, Austin, Tier A)
  {
    first_name: 'Kevin',
    last_name: 'Patterson',
    title: 'Chief Information Officer',
    company: 'Texas Mutual Insurance',
    account_id: 'texas-mutual',
    email: 'kpatterson@texasmutual.com',
    city: 'Austin',
  },
  {
    first_name: 'Jennifer',
    last_name: 'Lee',
    title: 'Director, Cloud Strategy',
    company: 'Texas Mutual Insurance',
    account_id: 'texas-mutual',
    email: 'jlee@texasmutual.com',
    city: 'Austin',
  },
  {
    first_name: 'Michael',
    last_name: 'O\'Brien',
    title: 'Database Operations Manager',
    company: 'Texas Mutual Insurance',
    account_id: 'texas-mutual',
    email: 'mobrien@texasmutual.com',
    city: 'Austin',
  },

  // Waste Management (Environmental, Houston, Tier A)
  {
    first_name: 'Angela',
    last_name: 'Williams',
    title: 'VP, Enterprise Infrastructure',
    company: 'Waste Management',
    account_id: 'waste-management',
    email: 'awilliams@wm.com',
    city: 'Houston',
  },
  {
    first_name: 'Christopher',
    last_name: 'Davis',
    title: 'Principal Architect',
    company: 'Waste Management',
    account_id: 'waste-management',
    email: 'cdavis@wm.com',
    city: 'Houston',
  },
  {
    first_name: 'Patricia',
    last_name: 'Anderson',
    title: 'Director of IT Operations',
    company: 'Waste Management',
    account_id: 'waste-management',
    email: 'panderson@wm.com',
    city: 'Houston',
  },

  // Academy Sports (Retail, Houston, Tier A)
  {
    first_name: 'Thomas',
    last_name: 'Garcia',
    title: 'SVP Technology',
    company: 'Academy Sports',
    account_id: 'academy-sports',
    email: 'tgarcia@academy.com',
    city: 'Houston',
  },
  {
    first_name: 'Rebecca',
    last_name: 'White',
    title: 'Director, Infrastructure Platforms',
    company: 'Academy Sports',
    account_id: 'academy-sports',
    email: 'rwhite@academy.com',
    city: 'Houston',
  },
  {
    first_name: 'William',
    last_name: 'Brown',
    title: 'Cloud Architecture Lead',
    company: 'Academy Sports',
    account_id: 'academy-sports',
    email: 'wbrown@academy.com',
    city: 'Houston',
  },

  // BMC Software (Tech, Houston, Tier B)
  {
    first_name: 'Steven',
    last_name: 'Jackson',
    title: 'VP Infrastructure Engineering',
    company: 'BMC Software',
    account_id: 'bmc-software',
    email: 'sjackson@bmc.com',
    city: 'Houston',
  },
  {
    first_name: 'Emily',
    last_name: 'Clark',
    title: 'Director, DevOps & Infrastructure',
    company: 'BMC Software',
    account_id: 'bmc-software',
    email: 'eclark@bmc.com',
    city: 'Houston',
  },
  {
    first_name: 'Daniel',
    last_name: 'Taylor',
    title: 'Principal Cloud Architect',
    company: 'BMC Software',
    account_id: 'bmc-software',
    email: 'dtaylor@bmc.com',
    city: 'Houston',
  },

  // Epicor (Tech/SaaS, Austin, Tier B)
  {
    first_name: 'Amanda',
    last_name: 'Miller',
    title: 'CTO',
    company: 'Epicor',
    account_id: 'epicor',
    email: 'amiller@epicor.com',
    city: 'Austin',
  },
  {
    first_name: 'Richard',
    last_name: 'Moore',
    title: 'VP Cloud Infrastructure',
    company: 'Epicor',
    account_id: 'epicor',
    email: 'rmoore@epicor.com',
    city: 'Austin',
  },
  {
    first_name: 'Nancy',
    last_name: 'Martin',
    title: 'Director of Security',
    company: 'Epicor',
    account_id: 'epicor',
    email: 'nmartin@epicor.com',
    city: 'Austin',
  },

  // Indeed (Tech, Austin, Tier B)
  {
    first_name: 'Eric',
    last_name: 'Perez',
    title: 'VP Engineering Infrastructure',
    company: 'Indeed',
    account_id: 'indeed',
    email: 'eric.perez@indeed.com',
    city: 'Austin',
  },
  {
    first_name: 'Lauren',
    last_name: 'Robinson',
    title: 'Senior Infrastructure Architect',
    company: 'Indeed',
    account_id: 'indeed',
    email: 'lauren.robinson@indeed.com',
    city: 'Austin',
  },
  {
    first_name: 'Jason',
    last_name: 'Wilson',
    title: 'Director, Platform Engineering',
    company: 'Indeed',
    account_id: 'indeed',
    email: 'jason.wilson@indeed.com',
    city: 'Austin',
  },

  // Quantlab (FinTech, Houston, Tier B)
  {
    first_name: 'Matthew',
    last_name: 'Harris',
    title: 'Chief Technology Officer',
    company: 'Quantlab',
    account_id: 'quantlab',
    email: 'mharris@quantlab.com',
    city: 'Houston',
  },
  {
    first_name: 'Victoria',
    last_name: 'Thomas',
    title: 'VP Infrastructure & Operations',
    company: 'Quantlab',
    account_id: 'quantlab',
    email: 'vthomas@quantlab.com',
    city: 'Houston',
  },
  {
    first_name: 'Brandon',
    last_name: 'Lee',
    title: 'Senior Infrastructure Engineer',
    company: 'Quantlab',
    account_id: 'quantlab',
    email: 'blee@quantlab.com',
    city: 'Houston',
  },

  // Enbridge (Energy/Pipeline, Houston, Tier B)
  {
    first_name: 'Susan',
    last_name: 'Johnson',
    title: 'SVP IT Systems',
    company: 'Enbridge',
    account_id: 'enbridge',
    email: 'sjohnson@enbridge.com',
    city: 'Houston',
  },
  {
    first_name: 'Gregory',
    last_name: 'Scott',
    title: 'Director, Cloud Transformation',
    company: 'Enbridge',
    account_id: 'enbridge',
    email: 'gscott@enbridge.com',
    city: 'Houston',
  },
  {
    first_name: 'Catherine',
    last_name: 'Green',
    title: 'Principal Architect',
    company: 'Enbridge',
    account_id: 'enbridge',
    email: 'cgreen@enbridge.com',
    city: 'Houston',
  },

  // Westlake Chemical (Chemical, San Antonio, Tier B)
  {
    first_name: 'Paul',
    last_name: 'Young',
    title: 'Chief Information Officer',
    company: 'Westlake Chemical',
    account_id: 'westlake-chemical',
    email: 'pyoung@westlakechem.com',
    city: 'San Antonio',
  },
  {
    first_name: 'Margaret',
    last_name: 'Hall',
    title: 'VP, Data Center Operations',
    company: 'Westlake Chemical',
    account_id: 'westlake-chemical',
    email: 'mhall@westlakechem.com',
    city: 'San Antonio',
  },
  {
    first_name: 'Jeffrey',
    last_name: 'Allen',
    title: 'Senior Systems Architect',
    company: 'Westlake Chemical',
    account_id: 'westlake-chemical',
    email: 'jallen@westlakechem.com',
    city: 'San Antonio',
  },

  // Additional contacts for Tier A accounts (expansion contacts)
  {
    first_name: 'Karen',
    last_name: 'Lewis',
    title: 'VP Technology Strategy',
    company: 'Phillips 66',
    account_id: 'phillips-66',
    email: 'karen.lewis@phillips66.com',
    city: 'Houston',
  },
  {
    first_name: 'Mark',
    last_name: 'Hernandez',
    title: 'Director, Network Engineering',
    company: 'Sysco',
    account_id: 'sysco',
    email: 'mark.hernandez@sysco.com',
    city: 'Houston',
  },
  {
    first_name: 'Jessica',
    last_name: 'Kang',
    title: 'Sr. Infrastructure Engineer',
    company: 'Texas Mutual Insurance',
    account_id: 'texas-mutual',
    email: 'jkang@texasmutual.com',
    city: 'Austin',
  },
  {
    first_name: 'Ronald',
    last_name: 'Martinez',
    title: 'VP IT Architecture',
    company: 'Waste Management',
    account_id: 'waste-management',
    email: 'rmartinez@wm.com',
    city: 'Houston',
  },
  {
    first_name: 'Michelle',
    last_name: 'Taylor',
    title: 'Director IT Security',
    company: 'Academy Sports',
    account_id: 'academy-sports',
    email: 'mtaylor@academy.com',
    city: 'Houston',
  },

  // Additional Tier B contacts
  {
    first_name: 'Andrew',
    last_name: 'Sullivan',
    title: 'VP Cloud & Infrastructure',
    company: 'BMC Software',
    account_id: 'bmc-software',
    email: 'asullivan@bmc.com',
    city: 'Houston',
  },
  {
    first_name: 'Diane',
    last_name: 'Hunter',
    title: 'Director, Infrastructure Services',
    company: 'Epicor',
    account_id: 'epicor',
    email: 'dhunter@epicor.com',
    city: 'Austin',
  },
  {
    first_name: 'Charles',
    last_name: 'Beck',
    title: 'VP Data Center Operations',
    company: 'Indeed',
    account_id: 'indeed',
    email: 'charles.beck@indeed.com',
    city: 'Austin',
  },
  {
    first_name: 'Rachel',
    last_name: 'Price',
    title: 'Infrastructure Manager',
    company: 'Quantlab',
    account_id: 'quantlab',
    email: 'rprice@quantlab.com',
    city: 'Houston',
  },
  {
    first_name: 'Kenneth',
    last_name: 'Graham',
    title: 'Senior Cloud Architect',
    company: 'Enbridge',
    account_id: 'enbridge',
    email: 'kgraham@enbridge.com',
    city: 'Houston',
  },
];

async function seedDatabase() {
  console.log('Starting contact seeding...');
  console.log(`Seeding ${seedContacts.length} contacts into the database\n`);

  try {
    // Insert contacts
    const { data, error } = await supabase.from('contacts').insert(seedContacts);

    if (error) {
      console.error('Error seeding contacts:', error.message);
      console.error('Error details:', error);
      process.exit(1);
    }

    console.log(`Successfully seeded ${seedContacts.length} contacts`);
    console.log('\nContact distribution by account:');

    // Count contacts by account
    const accountCounts = {};
    seedContacts.forEach((contact) => {
      accountCounts[contact.company] = (accountCounts[contact.company] || 0) + 1;
    });

    Object.entries(accountCounts)
      .sort((a, b) => b[1] - a[1])
      .forEach(([account, count]) => {
        console.log(`- ${account}: ${count} contacts`);
      });

    console.log('\nContact distribution by title (top 10):');
    const titleCounts = {};
    seedContacts.forEach((contact) => {
      titleCounts[contact.title] = (titleCounts[contact.title] || 0) + 1;
    });

    Object.entries(titleCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .forEach(([title, count]) => {
        console.log(`- ${title}: ${count} contacts`);
      });

    console.log('\nSeeding complete! Contacts are ready for outreach generation.');
  } catch (error) {
    console.error('Fatal error during seeding:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedContacts, seedDatabase };
