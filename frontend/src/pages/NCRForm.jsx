import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuality } from '../context/QualityContext'
import { ArrowLeft } from 'lucide-react'
import moment from 'moment'

const severities = ['轻微', '一般', '严重', '致命']
const defectTypes = ['外观', '尺寸', '性能', '材质', '包装', '其他']
const foundAts = ['来料检验', '过程检验', '成品检验', '客户投诉', '内部审核']
const dispositions = ['让步接收', '返工', '返修', '报废', '退货', '待处理']
const statuses = ['待处理', '处理中', '已关闭']

export default function NCRForm() {
  const navigate = useNavigate()
  const params = useParams()
  const isEdit = !!params.id
  const { createNCR, updateNCR, fetchNCRById } = useQuality()
  const [loading, setLoading] = useState(isEdit)
  const [form, setForm] = useState({
    ncrNo: '', inspectionId: '', productName: '', productCode: '', batchNo: '',
    problemDescription: '', severity: '一般', defectType: '外观', foundAt: '来料检验',
    rootCause: '', disposition: '待处理', dispositionReason: '', responsibleDept: '',
    reportedBy: '', reportedAt: '', status: '待处理'
  })
  const [changeMeta, setChangeMeta] = useState({ changedBy: '', changeReason: '' })

  useEffect(() => {
    if (isEdit) {
      loadData()
    }
  }, [isEdit])

  const loadData = async () => {
    try {
      const res = await fetchNCRById(params.id)
      if (res.success) {
        const data = res.data
        setForm({
          ncrNo: data.ncrNo || '',
          inspectionId: data.inspectionId?._id || data.inspectionId || '',
          productName: data.productName || '',
          productCode: data.productCode || '',
          batchNo: data.batchNo || '',
          problemDescription: data.problemDescription || '',
          severity: data.severity || '一般',
          defectType: data.defectType || '外观',
          foundAt: data.foundAt || '来料检验',
          rootCause: data.rootCause || '',
          disposition: data.disposition || '待处理',
          dispositionReason: data.dispositionReason || '',
          responsibleDept: data.responsibleDept || '',
          reportedBy: data.reportedBy || '',
          reportedAt: data.reportedAt ? moment(data.reportedAt).format('YYYY-MM-DD') : '',
          status: data.status || '待处理'
        })
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isEdit) {
      await updateNCR(params.id, {
        ...form,
        reportedAt: new Date(form.reportedAt),
        changedBy: changeMeta.changedBy,
        changeReason: changeMeta.changeReason
      })
    } else {
      await createNCR({
        ...form,
        reportedAt: new Date(form.reportedAt)
      })
    }
    navigate('/ncr')
  }

  if (loading) return <div className="text-center py-12 text-gray-400">加载中...</div>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><ArrowLeft size={20} /></button>
        <h1 className="text-2xl font-bold">{isEdit ? '编辑不合格品报告 NCR' : '新增不合格品报告 NCR'}</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card space-y-4">
          <h3 className="text-sm font-semibold text-gray-700">基本信息</h3>
          <div className="grid grid-cols-4 gap-4">
            <div><label className="form-label">NCR编号 *</label><input required disabled={isEdit} className={`form-input ${isEdit ? 'bg-gray-100' : ''}`} value={form.ncrNo} onChange={e => setForm({ ...form, ncrNo: e.target.value })} /></div>
            <div><label className="form-label">关联检验ID</label><input disabled={isEdit} className={`form-input ${isEdit ? 'bg-gray-100' : ''}`} value={form.inspectionId} onChange={e => setForm({ ...form, inspectionId: e.target.value })} /></div>
            <div><label className="form-label">产品名称 *</label><input required disabled={isEdit} className={`form-input ${isEdit ? 'bg-gray-100' : ''}`} value={form.productName} onChange={e => setForm({ ...form, productName: e.target.value })} /></div>
            <div><label className="form-label">产品编号 *</label><input required disabled={isEdit} className={`form-input ${isEdit ? 'bg-gray-100' : ''}`} value={form.productCode} onChange={e => setForm({ ...form, productCode: e.target.value })} /></div>
            <div><label className="form-label">批次号 *</label><input required disabled={isEdit} className={`form-input ${isEdit ? 'bg-gray-100' : ''}`} value={form.batchNo} onChange={e => setForm({ ...form, batchNo: e.target.value })} /></div>
            <div><label className="form-label">严重度 *</label><select disabled={isEdit} className={`form-input ${isEdit ? 'bg-gray-100' : ''}`} value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })}>{severities.map(s => <option key={s}>{s}</option>)}</select></div>
            <div><label className="form-label">缺陷类型 *</label><select disabled={isEdit} className={`form-input ${isEdit ? 'bg-gray-100' : ''}`} value={form.defectType} onChange={e => setForm({ ...form, defectType: e.target.value })}>{defectTypes.map(d => <option key={d}>{d}</option>)}</select></div>
            <div><label className="form-label">发现环节 *</label><select disabled={isEdit} className={`form-input ${isEdit ? 'bg-gray-100' : ''}`} value={form.foundAt} onChange={e => setForm({ ...form, foundAt: e.target.value })}>{foundAts.map(f => <option key={f}>{f}</option>)}</select></div>
          </div>
        </div>
        <div className="card space-y-4">
          <h3 className="text-sm font-semibold text-gray-700">问题描述与处理</h3>
          <div><label className="form-label">问题描述 *</label><textarea required rows={3} disabled={isEdit} className={`form-input ${isEdit ? 'bg-gray-100' : ''}`} value={form.problemDescription} onChange={e => setForm({ ...form, problemDescription: e.target.value })} /></div>
          <div><label className="form-label">原因分析</label><textarea rows={2} className="form-input" value={form.rootCause} onChange={e => setForm({ ...form, rootCause: e.target.value })} /></div>
          <div className="grid grid-cols-4 gap-4">
            <div><label className="form-label">处理方案</label><select className="form-input" value={form.disposition} onChange={e => setForm({ ...form, disposition: e.target.value })}>{dispositions.map(d => <option key={d}>{d}</option>)}</select></div>
            <div><label className="form-label">状态</label><select className="form-input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>{statuses.map(s => <option key={s}>{s}</option>)}</select></div>
            <div><label className="form-label">责任部门</label><input className="form-input" value={form.responsibleDept} onChange={e => setForm({ ...form, responsibleDept: e.target.value })} /></div>
            <div><label className="form-label">报告人 *</label><input required disabled={isEdit} className={`form-input ${isEdit ? 'bg-gray-100' : ''}`} value={form.reportedBy} onChange={e => setForm({ ...form, reportedBy: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">处理方案说明</label><textarea rows={2} className="form-input" value={form.dispositionReason} onChange={e => setForm({ ...form, dispositionReason: e.target.value })} /></div>
            {!isEdit && <div><label className="form-label">报告日期 *</label><input required type="date" className="form-input" value={form.reportedAt} onChange={e => setForm({ ...form, reportedAt: e.target.value })} /></div>}
          </div>
        </div>
        {isEdit && (
          <div className="card space-y-4 border-2 border-blue-200 bg-blue-50">
            <h3 className="text-sm font-semibold text-blue-700">变更记录（必填）</h3>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="form-label">操作人 *</label><input required className="form-input" value={changeMeta.changedBy} onChange={e => setChangeMeta({ ...changeMeta, changedBy: e.target.value })} placeholder="请输入当前操作人姓名" /></div>
              <div><label className="form-label">变更原因 *</label><input required className="form-input" value={changeMeta.changeReason} onChange={e => setChangeMeta({ ...changeMeta, changeReason: e.target.value })} placeholder="请输入此次变更的原因说明" /></div>
            </div>
          </div>
        )}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">取消</button>
          <button type="submit" className="btn-primary">保存</button>
        </div>
      </form>
    </div>
  )
}
