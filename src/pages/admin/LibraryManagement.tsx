import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Book, BookIssue, Student } from '../../types';
import { DataTable, Column } from '../../components/common/DataTable';
import {
  BookMarked,
  Plus,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  X,
  RotateCcw,
  Search,
} from 'lucide-react';

export const LibraryManagement: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'catalog' | 'issued'>('catalog');

  const [books, setBooks] = useState<Book[]>([]);
  const [issuedBooks, setIssuedBooks] = useState<BookIssue[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  // Modals
  const [isAddBookModalOpen, setIsAddBookModalOpen] = useState(false);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);

  // Forms
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    category: 'Computer Science',
    shelfLocation: 'Stack CS-4, Rack 2',
    totalCopies: 5,
  });

  const [issueForm, setIssueForm] = useState({
    bookId: '',
    studentId: '',
    dueDays: 14,
  });

  const loadData = () => {
    const b = db.getBooks();
    const ib = db.getBookIssues();
    const st = db.getStudents();
    setBooks(b);
    setIssuedBooks(ib);
    setStudents(st);

    if (!issueForm.bookId && b.length > 0) {
      setIssueForm((prev) => ({ ...prev, bookId: b[0].id, studentId: st[0]?.id || '' }));
    }
  };

  useEffect(() => {
    loadData();
    const unsub = db.subscribe(loadData);
    return () => unsub();
  }, []);

  const handleSaveBook = (e: React.FormEvent) => {
    e.preventDefault();
    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };

    db.addBook(
      {
        ...bookForm,
        availableCopies: bookForm.totalCopies,
        coverImage: `https://picsum.photos/seed/${encodeURIComponent(bookForm.title)}/200/300`,
      },
      actor
    );

    setIsAddBookModalOpen(false);
    loadData();
  };

  const handleIssueBook = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find((s) => s.id === issueForm.studentId);
    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };

    if (!stu) return;

    db.issueBook(
      issueForm.bookId,
      stu.id,
      stu.fullName,
      stu.registerNumber,
      issueForm.dueDays,
      actor
    );

    setIsIssueModalOpen(false);
    loadData();
  };

  const handleReturn = (issueId: string) => {
    const actor = {
      id: user?.id || 'admin-001',
      name: user?.fullName || 'Administrator',
      role: user?.role || 'ADMIN',
    };
    db.returnBook(issueId, actor);
    loadData();
  };

  const bookColumns: Column<Book>[] = [
    {
      header: 'Book Title & Author',
      render: (b) => (
        <div className="flex items-center gap-3">
          <img
            src={b.coverImage}
            alt={b.title}
            className="w-8 h-11 object-cover rounded shadow-xs border border-slate-200 dark:border-slate-700"
          />
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">{b.title}</p>
            <p className="text-[11px] text-slate-500">{b.author}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'ISBN',
      accessor: 'isbn',
      render: (b) => <span className="text-xs font-mono">{b.isbn}</span>,
    },
    {
      header: 'Category & Shelf',
      render: (b) => (
        <div>
          <span className="text-xs font-semibold">{b.category}</span>
          <p className="text-[10px] text-slate-400">{b.shelfLocation}</p>
        </div>
      ),
    },
    {
      header: 'Availability',
      render: (b) => (
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded ${
            b.availableCopies > 0
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
          }`}
        >
          {b.availableCopies} / {b.totalCopies} Available
        </span>
      ),
    },
  ];

  const issueColumns: Column<BookIssue>[] = [
    {
      header: 'Book Title',
      accessor: 'bookTitle',
      render: (i) => <span className="text-xs font-bold">{i.bookTitle}</span>,
    },
    {
      header: 'Issued Student',
      render: (i) => (
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">{i.studentName}</p>
          <p className="text-[11px] font-mono text-slate-500">{i.studentRegisterNumber}</p>
        </div>
      ),
    },
    {
      header: 'Issue Date',
      accessor: 'issueDate',
      render: (i) => <span className="text-xs text-slate-600 dark:text-slate-400">{i.issueDate}</span>,
    },
    {
      header: 'Due Date',
      accessor: 'dueDate',
      render: (i) => (
        <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
          {i.dueDate}
        </span>
      ),
    },
    {
      header: 'Status',
      render: (i) => (
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded ${
            i.status === 'RETURNED'
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : i.status === 'OVERDUE'
              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
              : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
          }`}
        >
          {i.status}
        </span>
      ),
    },
    {
      header: 'Action',
      render: (i) =>
        i.status !== 'RETURNED' ? (
          <button
            onClick={() => handleReturn(i.id)}
            className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Mark Returned
          </button>
        ) : (
          <span className="text-xs text-slate-400">Returned on {i.returnDate}</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Central Library & Repository Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage academic book inventory, student lending registers, and circulation logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsIssueModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
          >
            <BookMarked className="w-4 h-4" />
            Issue Book
          </button>
          <button
            onClick={() => setIsAddBookModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            Add New Book
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`pb-3 text-xs font-bold flex items-center gap-2 border-b-2 transition ${
            activeTab === 'catalog'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Book Catalogue ({books.length})
        </button>
        <button
          onClick={() => setActiveTab('issued')}
          className={`pb-3 text-xs font-bold flex items-center gap-2 border-b-2 transition ${
            activeTab === 'issued'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          Active Lending Circulation ({issuedBooks.length})
        </button>
      </div>

      {/* Table */}
      {activeTab === 'catalog' && (
        <DataTable
          columns={bookColumns}
          data={books}
          title="Library Volumes & Textbooks"
          searchPlaceholder="Search title, author, ISBN..."
        />
      )}

      {activeTab === 'issued' && (
        <DataTable
          columns={issueColumns}
          data={issuedBooks}
          title="Issued Books & Overdue Log"
          searchPlaceholder="Search student, book title..."
        />
      )}

      {/* Add Book Modal */}
      {isAddBookModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Add Book to Catalogue
              </h3>
              <button onClick={() => setIsAddBookModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveBook} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Book Title *</label>
                <input
                  type="text"
                  required
                  value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  placeholder="e.g. Operating System Concepts"
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Author(s) *</label>
                <input
                  type="text"
                  required
                  value={bookForm.author}
                  onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                  placeholder="e.g. Abraham Silberschatz"
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">ISBN Number</label>
                  <input
                    type="text"
                    required
                    value={bookForm.isbn}
                    onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                    placeholder="978-1118063330"
                    className="w-full text-xs font-mono px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Total Copies</label>
                  <input
                    type="number"
                    min="1"
                    value={bookForm.totalCopies}
                    onChange={(e) => setBookForm({ ...bookForm, totalCopies: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Shelf Location Rack</label>
                <input
                  type="text"
                  value={bookForm.shelfLocation}
                  onChange={(e) => setBookForm({ ...bookForm, shelfLocation: e.target.value })}
                  placeholder="Stack CS-2, Row 3"
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddBookModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg"
                >
                  Save Book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Issue Book Modal */}
      {isIssueModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Issue Book to Student
              </h3>
              <button onClick={() => setIsIssueModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleIssueBook} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Select Book *</label>
                <select
                  value={issueForm.bookId}
                  onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  {books
                    .filter((b) => b.availableCopies > 0)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title} ({b.availableCopies} available)
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Student Borrower *</label>
                <select
                  value={issueForm.studentId}
                  onChange={(e) => setIssueForm({ ...issueForm, studentId: e.target.value })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.registerNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Lending Duration (Days)</label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={issueForm.dueDays}
                  onChange={(e) => setIssueForm({ ...issueForm, dueDays: Number(e.target.value) })}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsIssueModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 rounded-lg"
                >
                  Confirm Lending
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
