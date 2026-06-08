const mongoose = require('mongoose');

const dispositionHistorySchema = new mongoose.Schema({
  disposition: { type: String, enum: ['让步接收', '返工', '返修', '报废', '退货', '待处理'], required: true },
  dispositionReason: { type: String },
  rootCause: { type: String },
  responsibleDept: { type: String },
  status: { type: String, enum: ['待处理', '处理中', '已关闭'] },
  changedBy: { type: String, required: true },
  changedAt: { type: Date, default: Date.now },
  changeReason: { type: String, required: true }
});

const ncrSchema = new mongoose.Schema({
  ncrNo: { type: String, required: true, unique: true },
  inspectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Inspection', required: true },
  productName: { type: String, required: true },
  productCode: { type: String, required: true },
  batchNo: { type: String, required: true },
  problemDescription: { type: String, required: true },
  severity: { type: String, enum: ['轻微', '一般', '严重', '致命'], required: true },
  defectType: { type: String, enum: ['外观', '尺寸', '性能', '材质', '包装', '其他'], required: true },
  foundAt: { type: String, enum: ['来料检验', '过程检验', '成品检验', '客户投诉', '内部审核'], required: true },
  rootCause: { type: String },
  disposition: { type: String, enum: ['让步接收', '返工', '返修', '报废', '退货', '待处理'], default: '待处理' },
  dispositionReason: { type: String },
  responsibleDept: { type: String },
  reportedBy: { type: String, required: true },
  reportedAt: { type: Date, default: Date.now },
  closedAt: { type: Date },
  status: { type: String, enum: ['待处理', '处理中', '已关闭'], default: '待处理' },
  dispositionHistory: { type: [dispositionHistorySchema], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('NCR', ncrSchema);
