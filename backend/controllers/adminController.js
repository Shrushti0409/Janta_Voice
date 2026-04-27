const Complaint = require('../models/Complaint');
const User = require('../models/User');
const sendSMS = require('../utils/smsService');
const fs = require('fs');
const path = require('path');

// @desc    Get all complaints for admin
// @route   GET /api/admin/complaints
// @access  Private/Admin
const getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find().populate('user', 'name email mobile village ward').sort({ createdAt: -1 });
        res.json(complaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update complaint status
// @route   PUT /api/admin/complaints/:id/status
// @access  Private/Admin
const updateComplaintStatus = async (req, res) => {
    try {
        const { status, adminRemarks, assignedDept } = req.body;
        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        if (status) complaint.status = status;
        if (adminRemarks) complaint.adminRemarks = adminRemarks;
        if (assignedDept) complaint.assignedDept = assignedDept;

        const updatedComplaint = await complaint.save();

        // Fetch User to send SMS
        const userToNotify = await User.findById(complaint.user);
        if (userToNotify && userToNotify.mobile) {
            const smsMessage = `GramVoice Update: Your complaint regarding '${complaint.title}' is now [${status}]. Remarks: ${adminRemarks || 'N/A'}`;
            await sendSMS(userToNotify.mobile, smsMessage);
        }

        res.json(updatedComplaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get Admin Analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = async (req, res) => {
    try {
        const totalComplaints = await Complaint.countDocuments();
        const pending = await Complaint.countDocuments({ status: 'Pending' });
        const resolved = await Complaint.countDocuments({ status: 'Resolved' });
        const emergency = await Complaint.countDocuments({ emergencyFlag: true });
        
        const totalUsers = await User.countDocuments({ role: 'user' });

        res.json({
            totalComplaints,
            pending,
            resolved,
            emergency,
            totalUsers
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Upload action image for complaint
// @route   POST /api/admin/complaints/:id/action-image
// @access  Private/Admin
const uploadActionImage = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'No image uploaded' });
        }

        // Save the file path
        complaint.actionImage = `/uploads/${req.file.filename}`;
        await complaint.save();

        res.json({ message: 'Action image uploaded successfully', actionImage: complaint.actionImage });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete action image for complaint
// @route   DELETE /api/admin/complaints/:id/action-image
// @access  Private/Admin
const deleteActionImage = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        if (!complaint.actionImage) {
            return res.status(400).json({ message: 'No action image to delete' });
        }

        // Delete file from uploads folder
        const filePath = path.join(__dirname, '..', complaint.actionImage);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Clear actionImage from database
        complaint.actionImage = '';
        await complaint.save();

        res.json({ message: 'Action image deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Export complaints to PDF
// @route   GET /api/admin/complaints/export/pdf
// @access  Private/Admin
const exportComplaintsToPDF = async (req, res) => {
    try {
        const complaints = await Complaint.find().populate('user', 'name').sort({ createdAt: -1 });

        // Try to use pdfkit if available, otherwise use a simple text-based approach
        try {
            const PDFDocument = require('pdfkit');
            const doc = new PDFDocument();
            
            // Set response headers
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename="Complaint_Report.pdf"');
            
            // Pipe to response
            doc.pipe(res);
            
            // Title
            doc.fontSize(20).font('Helvetica-Bold').text('Complaint Report', { align: 'center' });
            doc.moveDown();
            
            // Summary
            const totalComplaints = complaints.length;
            const resolved = complaints.filter(c => c.status === 'Resolved').length;
            const pending = complaints.filter(c => c.status === 'Pending').length;
            
            doc.fontSize(12).font('Helvetica');
            doc.text(`Total Complaints: ${totalComplaints}`);
            doc.text(`Resolved: ${resolved}`);
            doc.text(`Pending: ${pending}`);
            doc.moveDown();
            
            // Table headers
            const startY = doc.y;
            const col1 = 50, col2 = 150, col3 = 250, col4 = 350, col5 = 430, col6 = 500;
            
            doc.font('Helvetica-Bold');
            doc.text('Title', col1, startY);
            doc.text('User', col2, startY);
            doc.text('Category', col3, startY);
            doc.text('Status', col4, startY);
            doc.text('Upvotes', col5, startY);
            doc.text('Date', col6, startY);
            
            doc.moveTo(50, startY + 15).lineTo(570, startY + 15).stroke();
            doc.moveDown();
            
            // Table rows
            doc.font('Helvetica').fontSize(10);
            complaints.forEach(complaint => {
                const y = doc.y;
                const date = new Date(complaint.createdAt).toLocaleDateString();
                
                doc.text(complaint.title.substring(0, 15), col1, y, { width: 80 });
                doc.text(complaint.user.name.substring(0, 12), col2, y, { width: 80 });
                doc.text(complaint.category, col3, y, { width: 80 });
                doc.text(complaint.status, col4, y, { width: 80 });
                doc.text(complaint.upvotes.length.toString(), col5, y, { width: 40 });
                doc.text(date, col6, y, { width: 50 });
                
                doc.moveDown();
                
                // Add new page if needed
                if (doc.y > 750) {
                    doc.addPage();
                }
            });
            
            doc.end();
        } catch (pdfError) {
            // Fallback if pdfkit is not available
            console.log('PDFKit not available, using fallback');
            res.setHeader('Content-Type', 'application/json');
            res.json({ 
                message: 'PDF generation requires pdfkit. Install it with: npm install pdfkit',
                data: complaints 
            });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllComplaints,
    updateComplaintStatus,
    getAnalytics,
    uploadActionImage,
    deleteActionImage,
    exportComplaintsToPDF
};
