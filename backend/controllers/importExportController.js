const xlsx = require('xlsx');
const Lead = require('../models/Lead');

// @desc    Import leads from Excel
// @route   POST /api/leads/import
// @access  Private (Admin only)
const importLeads = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an Excel file' });
        }

        // Read the Excel file
        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(worksheet);

        if (data.length === 0) {
            return res.status(400).json({ message: 'Excel file is empty' });
        }

        const results = {
            success: 0,
            failed: 0,
            errors: [],
        };

        // Process each row
        for (let i = 0; i < data.length; i++) {
            const row = data[i];

            try {
                // Validate required fields
                if (!row.name || !row.email || !row.phone) {
                    results.failed++;
                    results.errors.push({
                        row: i + 2, // +2 because Excel rows start at 1 and we skip header
                        error: 'Missing required fields (name, email, phone)',
                    });
                    continue;
                }

                // Check if lead already exists
                const existingLead = await Lead.findOne({ email: row.email });
                if (existingLead) {
                    results.failed++;
                    results.errors.push({
                        row: i + 2,
                        error: `Lead with email ${row.email} already exists`,
                    });
                    continue;
                }

                // Create lead
                await Lead.create({
                    name: row.name,
                    email: row.email,
                    phone: row.phone,
                    source: row.source || 'Other',
                    status: row.status || 'New',
                    createdBy: req.user._id,
                });

                results.success++;
            } catch (error) {
                results.failed++;
                results.errors.push({
                    row: i + 2,
                    error: error.message,
                });
            }
        }

        res.json({
            message: `Import completed. ${results.success} leads imported, ${results.failed} failed.`,
            results,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Export leads to Excel
// @route   GET /api/leads/export
// @access  Private
const exportLeads = async (req, res) => {
    try {
        const { status, assignedTo, startDate, endDate } = req.query;

        let query = {};

        // Role-based filtering
        if (req.user.role === 'Support Agent') {
            query.assignedTo = req.user._id;
        }

        // Apply filters
        if (status) query.status = status;
        if (assignedTo) query.assignedTo = assignedTo;

        // Date range filter
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        const leads = await Lead.find(query)
            .populate('assignedTo', 'name email')
            .populate('createdBy', 'name')
            .sort({ createdAt: -1 });

        // Prepare data for Excel
        const excelData = leads.map(lead => ({
            Name: lead.name,
            Email: lead.email,
            Phone: lead.phone,
            Source: lead.source,
            Status: lead.status,
            'Assigned To': lead.assignedTo?.name || 'Unassigned',
            'Created By': lead.createdBy?.name || '',
            'Created At': new Date(lead.createdAt).toLocaleDateString(),
            'Updated At': new Date(lead.updatedAt).toLocaleDateString(),
        }));

        // Create workbook and worksheet
        const worksheet = xlsx.utils.json_to_sheet(excelData);
        const workbook = xlsx.utils.book_new();
        xlsx.utils.book_append_sheet(workbook, worksheet, 'Leads');

        // Generate buffer
        const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

        // Set headers for file download
        res.setHeader('Content-Disposition', 'attachment; filename=leads.xlsx');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

        res.send(buffer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    importLeads,
    exportLeads,
};
