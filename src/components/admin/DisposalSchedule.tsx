import React, { useState } from 'react'
import { DisposalRecord } from '../../types'
import type { DisposalMethod } from '../../lib/disposals'
import StatusBadge from '../common/StatusBadge'
import CategoryBadge from '../common/CategoryBadge'
import Button from '../common/Button'
import Modal from '../common/Modal'
import {
  Trash2,
  AlertTriangle,
  Clock,
  CheckCircle2,
  HeartHandshake,
  Recycle,
  ShieldAlert,
} from 'lucide-react'

export interface DisposalScheduleProps {
  disposalRecords: DisposalRecord[]
  loading: boolean
  error: string | null
  onRetry: () => void
  onExecuteDisposal: (itemId: string, method: DisposalMethod) => Promise<void>
}

export const DisposalSchedule: React.FC<DisposalScheduleProps> = ({
  disposalRecords,
  loading,
  error,
  onRetry,
  onExecuteDisposal,
}) => {
  const [activeRecord, setActiveRecord] = useState<DisposalRecord | null>(null)
  const [selectedMethod, setSelectedMethod] = useState<DisposalMethod>(
    'Safe Waste Disposal'
  )
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const handleConfirmDisposal = async () => {
    if (activeRecord && !saving) {
      setSaving(true)
      setActionError(null)
      setSuccessMessage(null)
      try {
        await onExecuteDisposal(activeRecord.itemId, selectedMethod)
        setSuccessMessage(`${activeRecord.itemTitle} was disposed successfully.`)
        setActiveRecord(null)
      } catch (error) {
        setActionError(error instanceof Error ? error.message : 'Could not execute disposal. Retry the operation.')
      } finally {
        setSaving(false)
      }
    }
  }

  const approachingCount = disposalRecords.filter((d) => d.status === 'Approaching').length
  const overdueCount = disposalRecords.filter((d) => d.status === 'Overdue').length

  return (
    <div className="p-6 sm:p-8 space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-teal-400 uppercase">
            Campus Hygiene &amp; Retention Policy
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-0.5">
            Disposal &amp; Retention Schedule
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Category E perishables (strictly 24 hours) and 90-day expired standard items tracked with amber &amp; red status alerts.
          </p>
        </div>
      </div>

      {successMessage && <p role="status" className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-sm text-emerald-200">{successMessage}</p>}
      {error && <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-sm text-rose-200"><p>{error}</p><Button variant="outline" size="sm" onClick={onRetry} className="mt-3">Retry loading</Button></div>}

      {/* Alert Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-900/60 text-amber-400 flex items-center justify-center font-bold">
              <Clock size={20} className="animate-pulse" />
            </div>
            <div>
              <strong className="text-sm font-bold text-white block">
                {approachingCount} Items Approaching Deadline
              </strong>
              <p className="text-xs text-amber-300/80 mt-0.5">
                Within 6 hours of automated disposal window
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold bg-amber-900/60 px-2.5 py-1 rounded-full border border-amber-500/40">
            AMBER ALERT
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-rose-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-900/60 text-rose-400 flex items-center justify-center font-bold">
              <AlertTriangle size={20} />
            </div>
            <div>
              <strong className="text-sm font-bold text-white block">
                {overdueCount} Overdue Items for Safe Disposal
              </strong>
              <p className="text-xs text-rose-300/80 mt-0.5">
                Exceeded campus retention threshold
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold bg-rose-900/60 px-2.5 py-1 rounded-full border border-rose-500/40">
            RED ALERT
          </span>
        </div>
      </div>

      {/* Disposal Schedule Table */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider text-[10px] border-b border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Item &amp; Schedule ID</th>
                <th className="py-3.5 px-4">Category Protocol</th>
                <th className="py-3.5 px-4">Logged Time</th>
                <th className="py-3.5 px-4">Mandatory Deadline</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {loading ? (
                <tr><td colSpan={6} className="py-10 text-center text-zinc-400" role="status">Loading disposal schedule...</td></tr>
              ) : error ? (
                <tr><td colSpan={6} className="py-10 text-center text-zinc-500">The schedule could not be loaded.</td></tr>
              ) : disposalRecords.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-zinc-500">No items are currently scheduled for disposal.</td></tr>
              ) : disposalRecords.map((record) => (
                <tr key={record.id} className="hover:bg-zinc-850/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <div>
                      <strong className="text-white block font-semibold text-xs">
                        {record.itemTitle}
                      </strong>
                      <span className="font-mono text-[10px] text-zinc-500">
                        {record.id} · Ref: {record.itemId}
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <CategoryBadge categoryCode={record.categoryCode} size="sm" showLabel={false} />
                      <span className="text-zinc-300 font-medium">{record.categoryType}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-zinc-400 font-mono text-[11px]">
                    {record.reportedDate}
                  </td>

                  <td className="py-3.5 px-4">
                    <strong
                      className={`font-mono text-xs ${
                        record.status === 'Overdue'
                          ? 'text-rose-400 font-bold'
                          : record.status === 'Approaching'
                          ? 'text-amber-400'
                          : 'text-zinc-400'
                      }`}
                    >
                      {record.disposalDeadline}
                    </strong>
                  </td>

                  <td className="py-3.5 px-4">
                    <StatusBadge status={record.status} />
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    {record.status === 'Disposed' ? (
                      <span className="text-[11px] text-zinc-500 font-mono">
                        Disposed ({record.disposalMethod})
                      </span>
                    ) : (
                      <Button
                        variant={record.status === 'Overdue' ? 'danger' : 'outline'}
                        size="sm"
                        icon={Trash2}
                        onClick={() => {
                          setActiveRecord(record)
                          setSelectedMethod(
                            record.categoryType.includes('Perishable')
                              ? 'Safe Waste Disposal'
                              : 'Donation'
                          )
                          setActionError(null)
                        }}
                      >
                        Execute Disposal
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Execute Disposal Modal */}
      {activeRecord && (
        <Modal
          isOpen={true}
          onClose={() => setActiveRecord(null)}
          title="Execute Safe Campus Disposal"
          subtitle={`Item: ${activeRecord.itemTitle} (${activeRecord.id})`}
          maxWidth="md"
        >
          <div className="space-y-4 text-left text-xs">
            <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-1">
              <span className="text-zinc-500 block">Item Protocol:</span>
              <strong className="text-white block text-sm">{activeRecord.categoryType}</strong>
              <p className="text-zinc-400 text-[11px]">
                Deadline: <strong className="text-rose-400">{activeRecord.disposalDeadline}</strong>
              </p>
            </div>

            <div>
              <label className="block font-semibold text-zinc-300 mb-2">
                Authorized Disposal Method:
              </label>
              <div className="space-y-2">
                {[
                  {
                    id: 'Safe Waste Disposal' as const,
                    title: 'Safe Waste / Compost Disposal',
                    desc: 'For food perishables, hygiene items, and bio-sensitive containers.',
                  },
                  {
                    id: 'Donation' as const,
                    title: 'Campus Charity Donation',
                    desc: 'For unclaimed textbooks, apparel, and durable standard accessories.',
                  },
                  {
                    id: 'Recycled' as const,
                    title: 'Electronics / Materials Recycling',
                    desc: 'E-waste recycling for degraded unrecoverable electronic peripherals.',
                  },
                ].map((m) => (
                  <label
                    key={m.id}
                    className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors ${
                      selectedMethod === m.id
                        ? 'bg-zinc-900 border-teal-500/60 text-white'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="disposalMethod"
                      checked={selectedMethod === m.id}
                      onChange={() => setSelectedMethod(m.id)}
                      className="mt-0.5 text-teal-600 focus:ring-teal-500"
                    />
                    <div>
                      <strong className="block text-zinc-200">{m.title}</strong>
                      <span className="text-[11px] text-zinc-500 leading-tight block mt-0.5">
                        {m.desc}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
              {actionError && <p role="alert" className="text-rose-300">{actionError}</p>}
              <Button variant="ghost" disabled={saving} onClick={() => setActiveRecord(null)}>
                Cancel
              </Button>
              <Button variant="danger" disabled={saving} onClick={() => void handleConfirmDisposal()}>
                {saving ? 'Saving disposal...' : 'Confirm &amp; Log Disposal'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default DisposalSchedule
