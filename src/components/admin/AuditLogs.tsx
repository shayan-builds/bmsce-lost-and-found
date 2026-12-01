import React, { useState } from 'react'
import { AuditLog } from '../../types'
import Button from '../common/Button'
import { FileText, Search, Filter, ShieldCheck, Download, Printer } from 'lucide-react'

export interface AuditLogsProps {
  logs: AuditLog[]
}

export const AuditLogs: React.FC<AuditLogsProps> = ({ logs }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterAction, setFilterAction] = useState('All')

  const filteredLogs = logs.filter((log) => {
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch =
      !q ||
      log.action.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q) ||
      log.staffId.toLowerCase().includes(q) ||
      log.targetId.toLowerCase().includes(q)

    const matchesAction =
      filterAction === 'All' || log.action.toLowerCase().includes(filterAction.toLowerCase())

    return matchesSearch && matchesAction
  })

  return (
    <div className="p-6 sm:p-8 space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-teal-400 uppercase">
            Accountability &amp; Institutional Compliance
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-0.5">
            Staff Audit Logs &amp; Chain of Custody
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Immutable system event log recording all verification approvals, bin assignments, and handovers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={Printer}
            onClick={() => window.print()}
          >
            Export Log
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 bg-zinc-900/80 border border-zinc-800 rounded-2xl">
        <div className="sm:col-span-8 relative flex items-center">
          <Search size={16} className="absolute left-3.5 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search audit trail by staff ID, action, or target reference..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 placeholder-zinc-500 text-xs sm:text-sm focus:outline-none focus:border-teal-500"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs sm:text-sm focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Audit Actions</option>
            <option value="Claim Approved">Claim Approved</option>
            <option value="Vault Check-in">Vault Check-in</option>
            <option value="Proof Requested">Proof Requested</option>
            <option value="Handover Completed">Handover Completed</option>
            <option value="Perishable">Perishable Protocol</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider text-[10px] border-b border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Event ID &amp; Timestamp</th>
                <th className="py-3.5 px-4">Authorized Officer</th>
                <th className="py-3.5 px-4">Action Event</th>
                <th className="py-3.5 px-4">Target Ref</th>
                <th className="py-3.5 px-4">Custody Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-zinc-850/60 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-[11px]">
                    <span className="font-bold text-teal-400 block">{log.id}</span>
                    <span className="text-zinc-500 text-[10px]">{log.timestamp}</span>
                  </td>

                  <td className="py-3.5 px-4">
                    <div>
                      <strong className="text-zinc-200 block text-xs">{log.staffName}</strong>
                      <span className="font-mono text-[10px] text-zinc-500">{log.staffId}</span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        log.action.includes('Approved') || log.action.includes('Completed')
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                          : log.action.includes('Vault')
                          ? 'bg-blue-950 text-blue-300 border-blue-500/40'
                          : 'bg-amber-950 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-mono font-bold text-zinc-300 text-xs">
                    {log.targetId}
                  </td>

                  <td className="py-3.5 px-4 text-zinc-400 max-w-md">
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AuditLogs
