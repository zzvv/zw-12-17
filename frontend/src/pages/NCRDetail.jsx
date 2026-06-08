import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuality } from '../context/QualityContext'
import { ArrowLeft, Edit, History, ChevronDown, ChevronUp } from 'lucide-react'
import moment from 'moment'

export default function NCRDetail() {
  const navigate = useNavigate()
  const params = useParams()
  const { fetchNCRById } = useQuality()
  const [loading, setLoading] = useState(true)
  const [ncr, setNcr] = useState(null)
  const [expandedHistory, setExpandedHistory] = useState({})

  useEffect(() => {
    loadData()
  }, [params.id])

  const loadData = async () => {
    try {
      const res = await fetchNCRById(params.id)
      if (res.success) {
        setNcr(res.data)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const toggleHistory = (idx) => {
    setExpandedHistory(prev => ({ ...prev, [idx]: !prev[idx] }))
  }

  const severityStyle = (s) => {
    if (s === '致命') return 'bg-red-100 text-red-700 border-red-200'
    if (s === '严重') return 'bg-orange-100 text-orange-700 border-orange-200'
    if (s === '一般') return 'bg-yellow-100 text-yellow-700 border-yellow-200'
    return 'bg-gray-100 text-gray-600 border-gray-200'
  }

  const statusStyle = (s) => {
    if (s === '已关闭') return 'bg-green-100 text-green-700'
    if (s === '处理中') return 'bg-blue-100 text-blue-700'
    return 'bg-red-100 text-red-700'
  }

  if (loading) return <div className="text-center py-12 text-gray-400">加载中...</div>
  if (!ncr) return <div className="text-center py-12 text-gray-400">记录不存在</div>

  const sortedHistory = [...(ncr.dispositionHistory || [])].sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><ArrowLeft size={20} /></button>
          <div>
            <h1 className="text-2xl font-bold">NCR 详情</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-sm font-mono text-gray-400">{ncr.ncrNo}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full border ${severityStyle(ncr.severity)}`}>{ncr.severity}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${statusStyle(ncr.status)}`}>{ncr.status}</span>
            </div>
          </div>
        </div>
        <button onClick={() => navigate(`/ncr/${ncr._id}/edit`)} className="btn-primary"><Edit size={18} />编辑处理方案</button>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="card space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b pb-2">基本信息</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">产品名称：</span><span className="font-medium">{ncr.productName}</span></div>
            <div><span className="text-gray-500">产品编号：</span><span className="font-medium">{ncr.productCode}</span></div>
            <div><span className="text-gray-500">批次号：</span><span className="font-medium">{ncr.batchNo}</span></div>
            <div><span className="text-gray-500">缺陷类型：</span><span className="font-medium">{ncr.defectType}</span></div>
            <div><span className="text-gray-500">发现环节：</span><span className="font-medium">{ncr.foundAt}</span></div>
            <div><span className="text-gray-500">报告人：</span><span className="font-medium">{ncr.reportedBy}</span></div>
            <div><span className="text-gray-500">报告日期：</span><span className="font-medium">{moment(ncr.reportedAt).format('YYYY-MM-DD')}</span></div>
            {ncr.closedAt && <div><span className="text-gray-500">关闭日期：</span><span className="font-medium">{moment(ncr.closedAt).format('YYYY-MM-DD')}</span></div>}
          </div>
        </div>

        <div className="card space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 border-b pb-2">当前处理方案</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-gray-500 whitespace-nowrap">处理方案：</span>
              <span className="font-medium text-blue-700">{ncr.disposition}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-gray-500 whitespace-nowrap">方案说明：</span>
              <span className="font-medium">{ncr.dispositionReason || '-'}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-gray-500 whitespace-nowrap">原因分析：</span>
              <span className="font-medium">{ncr.rootCause || '-'}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-gray-500 whitespace-nowrap">责任部门：</span>
              <span className="font-medium">{ncr.responsibleDept || '-'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card space-y-4">
        <h3 className="text-sm font-semibold text-gray-700">问题描述</h3>
        <p className="text-sm text-gray-700 whitespace-pre-wrap">{ncr.problemDescription}</p>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center gap-2 border-b pb-2">
          <History size={18} className="text-purple-600" />
          <h3 className="text-sm font-semibold text-gray-700">变更历史记录（共 {sortedHistory.length} 条）</h3>
        </div>
        {sortedHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-400">暂无变更记录</div>
        ) : (
          <div className="space-y-3">
            {sortedHistory.map((h, idx) => (
              <div key={idx} className="border rounded-lg overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100" onClick={() => toggleHistory(idx)}>
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-medium flex items-center justify-center">{sortedHistory.length - idx}</span>
                    <span className="text-sm font-medium">{h.changeReason}</span>
                    <span className="text-xs text-gray-500">处理方案: {h.disposition}</span>
                    {h.status && <span className={`text-xs px-2 py-0.5 rounded-full ${statusStyle(h.status)}`}>{h.status}</span>}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">{h.changedBy} · {moment(h.changedAt).format('YYYY-MM-DD HH:mm')}</span>
                    {expandedHistory[idx] ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                  </div>
                </div>
                {expandedHistory[idx] && (
                  <div className="px-4 py-3 border-t bg-white space-y-2">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><span className="text-gray-500">处理方案：</span><span className="font-medium">{h.disposition}</span></div>
                      <div><span className="text-gray-500">状态：</span><span className="font-medium">{h.status || '-'}</span></div>
                      <div><span className="text-gray-500">方案说明：</span><span className="font-medium">{h.dispositionReason || '-'}</span></div>
                      <div><span className="text-gray-500">责任部门：</span><span className="font-medium">{h.responsibleDept || '-'}</span></div>
                    </div>
                    {h.rootCause && (
                      <div className="text-sm">
                        <span className="text-gray-500">原因分析：</span>
                        <span className="font-medium ml-2">{h.rootCause}</span>
                      </div>
                    )}
                    <div className="pt-2 border-t mt-2 text-xs text-gray-500 flex gap-4">
                      <span>操作人：{h.changedBy}</span>
                      <span>变更时间：{moment(h.changedAt).format('YYYY-MM-DD HH:mm:ss')}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
