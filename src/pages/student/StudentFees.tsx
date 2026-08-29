import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { StudentFee } from '../../types';
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Download,
  Clock,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';

export const StudentFees: React.FC = () => {
  const { user } = useAuth();
  const [fees, setFees] = useState<StudentFee[]>([]);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState<StudentFee | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = () => {
    const student = user?.studentDetails || db.getStudents()[0];
    const myFees = db.getStudentFees().filter((f) => f.studentId === student?.id);
    setFees(myFees);
    if (!selectedFee && myFees.length > 0) {
      setSelectedFee(myFees[0]);
    }
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, [user]);

  const handlePayNow = (fee: StudentFee) => {
    setSelectedFee(fee);
    setIsPayModalOpen(true);
  };

  const handleConfirmPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFee) return;

    const actor = {
      id: user?.id || 'stu-001',
      name: user?.fullName || 'Student',
      role: user?.role || 'STUDENT',
    };

    const txnRef = 'PAY-ONLINE-' + Math.floor(100000 + Math.random() * 900000);
    db.payStudentFee(selectedFee.id, selectedFee.pendingAmount, 'ONLINE', txnRef, actor);

    setIsPayModalOpen(false);
    setSuccessMsg(`Payment of ₹${selectedFee.pendingAmount.toLocaleString()} successful! Digital receipt generated: ${txnRef}`);
    setTimeout(() => setSuccessMsg(null), 4500);
    loadData();
  };

  const totalDue = fees.reduce((acc, f) => acc + f.pendingAmount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
          Tuition Fees & Online Payment Portal
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Review institutional fee structures, semester installments, and download official receipts.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Summary Card */}
      <div className="p-6 bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-blue-200 uppercase tracking-wider font-semibold">
            Total Outstanding Balance
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-black">₹{totalDue.toLocaleString()}</span>
            <span className="text-xs text-blue-200">INR</span>
          </div>
          <p className="text-xs text-blue-200 mt-1">
            {totalDue === 0 ? 'All semester dues cleared. No pending balance.' : 'Pending semester fee installment.'}
          </p>
        </div>

        {totalDue > 0 && fees.find((f) => f.pendingAmount > 0) && (
          <button
            onClick={() => handlePayNow(fees.find((f) => f.pendingAmount > 0)!)}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center gap-2 whitespace-nowrap"
          >
            <CreditCard className="w-4 h-4" />
            Pay Outstanding Fee
          </button>
        )}
      </div>

      {/* Fees List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Semester Fee Ledgers & Invoices
          </h3>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {fees.map((fee) => (
            <div
              key={fee.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {fee.academicYear} - Semester {fee.semester} Tuition Fee
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                      fee.status === 'PAID'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                    }`}
                  >
                    {fee.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Total: ₹{fee.totalAmount.toLocaleString()} • Paid: ₹{fee.paidAmount.toLocaleString()} • Due Date: {fee.dueDate}
                </p>
                {fee.transactionReference && (
                  <p className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                    Receipt Ref: {fee.transactionReference} (Paid on {fee.paidAt})
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                {fee.pendingAmount > 0 ? (
                  <button
                    onClick={() => handlePayNow(fee)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-xs"
                  >
                    Pay ₹{fee.pendingAmount.toLocaleString()}
                  </button>
                ) : (
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Receipt
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Online Payment Modal */}
      {isPayModalOpen && selectedFee && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Campus Gateway Quick Pay
                </h3>
              </div>
              <button onClick={() => setIsPayModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl mb-4 text-xs space-y-1">
              <p>
                <strong>Invoice:</strong> Semester {selectedFee.semester} Tuition Fee ({selectedFee.academicYear})
              </p>
              <p>
                <strong>Payable Balance:</strong>{' '}
                <span className="text-emerald-600 font-bold text-sm">
                  ₹{selectedFee.pendingAmount.toLocaleString()}
                </span>
              </p>
            </div>

            <form onSubmit={handleConfirmPay} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Select Payment Channel</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="p-2.5 rounded-lg border border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 font-bold text-blue-700 dark:text-blue-300 flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="paymethod" defaultChecked />
                    UPI / QR Code
                  </label>
                  <label className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="paymethod" />
                    Net Banking
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPayModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-md"
                >
                  Pay ₹{selectedFee.pendingAmount.toLocaleString()} Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
