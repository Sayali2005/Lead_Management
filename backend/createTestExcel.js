const XLSX = require('xlsx');

// Sample lead data for testing import
const testLeads = [
    {
        name: 'Alice Johnson',
        email: 'alice@company.com',
        phone: '1234567890',
        source: 'Website',
        status: 'New'
    },
    {
        name: 'Bob Williams',
        email: 'bob@business.com',
        phone: '2345678901',
        source: 'LinkedIn',
        status: 'Contacted'
    },
    {
        name: 'Carol Davis',
        email: 'carol@enterprise.com',
        phone: '3456789012',
        source: 'Referral',
        status: 'Qualified'
    },
    {
        name: 'David Brown',
        email: 'david@startup.com',
        phone: '4567890123',
        source: 'Cold Call',
        status: 'New'
    },
    {
        name: 'Emma Wilson',
        email: 'emma@tech.com',
        phone: '5678901234',
        source: 'Email Campaign',
        status: 'Contacted'
    },
    {
        name: 'Frank Miller',
        email: 'frank@solutions.com',
        phone: '6789012345',
        source: 'Website',
        status: 'New'
    },
    {
        name: 'Grace Lee',
        email: 'grace@digital.com',
        phone: '7890123456',
        source: 'LinkedIn',
        status: 'Qualified'
    },
    {
        name: 'Henry Taylor',
        email: 'henry@innovations.com',
        phone: '8901234567',
        source: 'Referral',
        status: 'New'
    }
];

// Create workbook and worksheet
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.json_to_sheet(testLeads);

// Add worksheet to workbook
XLSX.utils.book_append_sheet(wb, ws, 'Leads');

// Write to file
XLSX.writeFile(wb, 'test_leads_import.xlsx');

console.log('✅ Test Excel file created: test_leads_import.xlsx');
console.log(`📊 Contains ${testLeads.length} sample leads for testing import`);
