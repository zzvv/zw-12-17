const express = require('express');
const router = express.Router();
const NCR = require('../models/NCR');

const DISPOSITION_FIELDS = ['disposition', 'dispositionReason', 'rootCause', 'responsibleDept', 'status'];

function hasDispositionChanged(oldDoc, newData) {
  return DISPOSITION_FIELDS.some(field => {
    const oldVal = oldDoc[field] || '';
    const newVal = newData[field] !== undefined ? newData[field] : oldVal;
    return String(oldVal) !== String(newVal);
  });
}

router.get('/', async (req, res) => {
  try {
    const { status, severity, defectType, keyword } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (defectType) filter.defectType = defectType;
    if (keyword) {
      filter.$or = [
        { ncrNo: { $regex: keyword, $options: 'i' } },
        { productName: { $regex: keyword, $options: 'i' } },
        { problemDescription: { $regex: keyword, $options: 'i' } }
      ];
    }
    const list = await NCR.find(filter).populate('inspectionId', 'inspectionNo').sort({ createdAt: -1 });
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const doc = await NCR.findById(req.params.id).populate('inspectionId');
    if (!doc) return res.status(404).json({ success: false, message: '记录不存在' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id/history', async (req, res) => {
  try {
    const doc = await NCR.findById(req.params.id, 'dispositionHistory ncrNo');
    if (!doc) return res.status(404).json({ success: false, message: '记录不存在' });
    const history = [...doc.dispositionHistory].sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt));
    res.json({ success: true, data: history });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const data = req.body;
    const doc = new NCR(data);

    doc.dispositionHistory = [{
      disposition: doc.disposition || '待处理',
      dispositionReason: doc.dispositionReason,
      rootCause: doc.rootCause,
      responsibleDept: doc.responsibleDept,
      status: doc.status || '待处理',
      changedBy: doc.reportedBy,
      changedAt: doc.reportedAt || Date.now(),
      changeReason: '初始创建'
    }];

    await doc.save();
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const doc = await NCR.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: '记录不存在' });

    const { changedBy, changeReason, ...updateData } = req.body;

    if (hasDispositionChanged(doc, updateData)) {
      if (!changedBy) {
        return res.status(400).json({ success: false, message: '操作人不能为空' });
      }
      if (!changeReason) {
        return res.status(400).json({ success: false, message: '变更原因不能为空' });
      }

      const historyEntry = {
        disposition: updateData.disposition !== undefined ? updateData.disposition : doc.disposition,
        dispositionReason: updateData.dispositionReason !== undefined ? updateData.dispositionReason : doc.dispositionReason,
        rootCause: updateData.rootCause !== undefined ? updateData.rootCause : doc.rootCause,
        responsibleDept: updateData.responsibleDept !== undefined ? updateData.responsibleDept : doc.responsibleDept,
        status: updateData.status !== undefined ? updateData.status : doc.status,
        changedBy,
        changedAt: Date.now(),
        changeReason
      };
      doc.dispositionHistory.push(historyEntry);
    }

    Object.assign(doc, updateData);
    await doc.save();
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await NCR.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
