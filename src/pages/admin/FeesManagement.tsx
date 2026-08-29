import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { StudentFee, Student } from '../../types';
import { DataTable, Column } from '../../components/common/DataTable';
import {
  CreditCard,
  Plus,
  CheckCircle2,
  AlertCircle,
  Clock,
  Printer,
  X,
  FileCheck,
} from 'lucide-react';

export const FeesManagement: React.FC = () => {
  const { user } = useAuth();
  const [fees, setFees] = useState<StudentFee[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  const [isCollectModalOpen, setIsCollectModalOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState<StudentFee | null>(null);

  const [paymentForm, setPaymentForm] = useState({
    amount: 25000,
    paymentMethod: 'ONLINE' as const,
    transactionReference: 'TXN-CAMPUS-' + Math.floor(100000 + Math.random() * 900000),
  });

  const loadData = () => {
    const f = db.getStudentFees();
    const s = db.getStudents();
    setFees(f);
    setStudents(s);
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  const handleOpenCollect = (fee: StudentFee) => {
    setSelectedFee(fee);
    setPaymentForm({
      amount: fee.pendingAmount,
      paymentMethod: 'ONLINE',
      transactionReference: 'TXN-CAMPUS-' + Math.floor(100000 + Math.random() * 900000),
    });
    setIsCollectModalOpen(true);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFee) return;

    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };

    db.payStudentFee(
      selectedFee.id,
      paymentForm.amount,
      paymentForm.paymentMethod,
      paymentForm.transactionReference,
      actor
    );

    setIsCollectModalOpen(false);
    loadData();
  };

  const columns: Column<StudentFee>[] = [
    {
      header: 'Student Name & Reg No.',
      render: (f) => (
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">{f.studentName}</p>
          <p className="text-[11px] font-mono text-slate-500">Reg: {f.studentRegisterNumber}</p>
        </div>
      ),
    },
    {
      header: 'Academic Year & Sem',
      render: (f) => (
        <span className="text-xs text-slate-700 dark:text-slate-300">
          {f.academicYear} • Sem {f.semester}
        </span>
      ),
    },
    {
      header: 'Total Fee',
      accessor: 'totalAmount',
      sortable: true,
      render: (f) => <span className="text-xs font-semibold">₹{f.totalAmount.toLocaleString()}</span>,
    },
    {
      header: 'Paid Amount',
      accessor: 'paidAmount',
      sortable: true,
      render: (f) => (
        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
          ₹{f.paidAmount.toLocaleString()}
        </span>
      ),
    },
    {
      header: 'Pending Balance',
      accessor: 'pendingAmount',
      sortable: true,
      render: (f) => (
        <span
          className={`text-xs font-bold ${
            f.pendingAmount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'
          }`}
        >
          ₹{f.pendingAmount.toLocaleString()}
        </span>
      ),
    },
    {
      header: 'Status',
      render: (f) => (
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
            f.status === 'PAID'
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : f.status === 'PARTIAL'
              ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
          }`}
        >
          {f.status}
        </span>
      ),
    },
    {
      header: 'Action',
      render: (f) => (
        <div className="flex items-center gap-2">
          {f.pendingAmount > 0 ? (
            <button
              onClick={() => handleOpenCollect(f)}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition shadow-xs"
            >
              Collect Fee
            </button>
          ) : (
            <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Settled
            </span>
          )}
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
            Tuition & Institutional Fee Collections
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track semester dues, record counter payments, issue receipts, and manage installment schedules.
          </p>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={fees}
        title="Student Fee Ledger"
        searchPlaceholder="Search student name or register number..."
      />

      {/* Collect Fee Modal */}
      {isCollectModalOpen && selectedFee && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Record Fee Payment
              </h3>
              <button onClick={() => setIsCollectModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl mb-4 text-xs space-y-1">
              <p>
                <strong>Student:</strong> {selectedFee.studentName} ({selectedFee.studentRegisterNumber})
              </p>
              <p>
                <strong>Total Fee:</strong> ₹{selectedFee.totalAmount.toLocaleString()} •{' '}
                <strong>Pending:</strong> ₹{selectedFee.pendingAmount.toLocaleString()}
              </p>
            </div>

            <form onSubmit={handleConfirmPayment} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Payment Amount (₹) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  max={selectedFee.pendingAmount}
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold text-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Payment Method</label>
                <select
                  value={paymentForm.paymentMethod}
                  onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value as any })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  <option value="ONLINE">UPI / Net Banking / Payment Gateway</option>
                  <option value="CASH">Cash Counter Payment</option>
                  <option value="DEMAND_DRAFT">Bank Demand Draft (DD)</option>
                  <option value="SCHOLARSHIP">Direct Govt / Corporate Scholarship</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Transaction Ref / Receipt No.</label>
                <input
                  type="text"
                  required
                  value={paymentForm.transactionReference}
                  onChange={(e) => setPaymentForm({ ...paymentForm, transactionReference: e.target.value })}
                  className="w-full text-xs font-mono px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCollectModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-lg"
                >
                  Record Payment & Issue Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
