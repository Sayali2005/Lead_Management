const Lead = require('../models/Lead');

// @desc    Get all leads with filtering
// @route   GET /api/leads
// @access  Private
const getLeads = async (req, res) => {
    try {
        const { status, assignedTo, search, startDate, endDate } = req.query;

        let query = {};

        // Role-based filtering: Support Agents only see their assigned leads
        if (req.user.role === 'Support Agent') {
            query.assignedTo = req.user._id;
        }

        // Apply filters
        if (status) query.status = status;
        if (assignedTo) query.assignedTo = assignedTo;

        // Search by name, email, or phone
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } },
            ];
        }

        // Date range filter
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        const leads = await Lead.find(query)
            .populate('assignedTo', 'name email')
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        res.json(leads);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single lead
// @route   GET /api/leads/:id
// @access  Private
const getLead = async (req, res) => {
    try {
        const lead = await Lead.findById(req.params.id)
            .populate('assignedTo', 'name email role')
            .populate('createdBy', 'name email')
            .populate('notes.createdBy', 'name email');

        if (!lead) {
            return res.status(404).json({ message: 'Lead not found' });
        }

        // Support Agents can only view their assigned leads
        if (req.user.role === 'Support Agent' && lead.assignedTo?._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to view this lead' });
        }

        res.json(lead);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new lead
// @route   POST /api/leads
// @access  Private
const createLead = async (req, res) => {
    try {
        const { name, email, phone, source, status, assignedTo } = req.body;

        const lead = await Lead.create({
            name,
            email,
            phone,
            source,
            status,
            assignedTo,
            createdBy: req.user._id,
        });

        const populatedLead = await Lead.findById(lead._id)
            .populate('assignedTo', 'name email')
            .populate('createdBy', 'name email');

        res.status(201).json(populatedLead);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Update lead
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = async (req, res) => {
    try {
        const lead = await Lead.findById(req.params.id);

        if (!lead) {
            return res.status(404).json({ message: 'Lead not found' });
        }

        // Support Agents can only update their assigned leads
        if (req.user.role === 'Support Agent' && lead.assignedTo?.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this lead' });
        }

        const { name, email, phone, source, status, assignedTo } = req.body;

        lead.name = name || lead.name;
        lead.email = email || lead.email;
        lead.phone = phone || lead.phone;
        lead.source = source || lead.source;
        lead.status = status || lead.status;
        lead.assignedTo = assignedTo !== undefined ? assignedTo : lead.assignedTo;

        const updatedLead = await lead.save();

        const populatedLead = await Lead.findById(updatedLead._id)
            .populate('assignedTo', 'name email')
            .populate('createdBy', 'name email');

        res.json(populatedLead);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private (Admin only)
const deleteLead = async (req, res) => {
    try {
        if (req.user.role === 'Support Agent') {
            return res.status(403).json({ message: 'Not authorized to delete leads' });
        }

        const lead = await Lead.findById(req.params.id);

        if (!lead) {
            return res.status(404).json({ message: 'Lead not found' });
        }

        await lead.deleteOne();
        res.json({ message: 'Lead removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add note to lead
// @route   POST /api/leads/:id/notes
// @access  Private
const addNote = async (req, res) => {
    try {
        const lead = await Lead.findById(req.params.id);

        if (!lead) {
            return res.status(404).json({ message: 'Lead not found' });
        }

        lead.notes.push({
            content: req.body.content,
            createdBy: req.user._id,
        });

        await lead.save();

        const populatedLead = await Lead.findById(lead._id)
            .populate('notes.createdBy', 'name email');

        res.status(201).json(populatedLead);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    getLeads,
    getLead,
    createLead,
    updateLead,
    deleteLead,
    addNote,
};
