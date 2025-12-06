const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect } = require('../middleware/authMiddleware');
const {
    getLeads,
    getLead,
    createLead,
    updateLead,
    deleteLead,
    addNote,
} = require('../controllers/leadController');
const {
    importLeads,
    exportLeads,
} = require('../controllers/importExportController');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Import/Export routes (must come before /:id routes)
router.post('/import', protect, upload.single('file'), importLeads);
router.get('/export', protect, exportLeads);

router.route('/')
    .get(protect, getLeads)
    .post(protect, createLead);

router.route('/:id')
    .get(protect, getLead)
    .put(protect, updateLead)
    .delete(protect, deleteLead);

router.post('/:id/notes', protect, addNote);

module.exports = router;
