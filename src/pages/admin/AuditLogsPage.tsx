import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { AuditLog } from '../../types';
import { DataTable, Column } from '../../components/common/DataTable';
import {
  History,
  ShieldCheck,
  User,
  Clock,
  Download,
  Filter,
} from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  const loadData = () => {
    setLogs(db.getAuditLogs());
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  const columns: Column<AuditLog>[] = [
    {
      header: 'Timestamp',
      accessor: 'timestamp',
      sortable: true,
      render: (l) => (
        <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
          {new Date(l.timestamp).toLocaleString()}
        </span>
      ),
    },
    {
      header: 'Operator User',
      render: (l) => (
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">{l.userName}</p>
          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 uppercase">
            {l.userRole}
          </span>
        </div>
      ),
    },
    {
      header: 'Action Taken',
      accessor: 'action',
      render: (l) => (
        <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
          {l.action}
        </span>
      ),
    },
    {
      header: 'Entity / Domain',
      accessor: 'entity',
      render: (l) => (
        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
          {l.entity}
        </span>
      ),
    },
    {
      header: 'Operational Metadata',
      render: (l) => (
        <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 max-w-sm truncate">
          {l.metadata ? JSON.stringify(l.metadata) : '—'}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            System Compliance & Audit Trail
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Immutable log of administrative transactions, grade entries, certificates, and student updates.
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={logs}
        title={`Audit Trail Ledger (${logs.length} Transactions)`}
        searchPlaceholder="Filter by user, action, entity..."
      />
    </div>
  );
};
