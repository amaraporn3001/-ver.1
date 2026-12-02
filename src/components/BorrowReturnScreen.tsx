import React, { useState } from 'react';
import { LoanRecord } from '../types';

interface BorrowReturnScreenProps {
  username: string;
  loans: LoanRecord[];
  onAddExternalBorrow: (record: LoanRecord) => void;
  onMarkReturned: (id: string) => void;
}

const DEPARTMENTS = [
  'แผนกอายุรกรรม',
  'แผนกกายภาพบำบัด',
  'แผนกฉุกเฉิน (ER)',
  'แผนกศัลยกรรม',
  'คลังพัสดุกลาง',
];

export function BorrowReturnScreen({
  username,
  loans,
  onAddExternalBorrow,
  onMarkReturned,
}: BorrowReturnScreenProps) {
  const [activeLoanTab, setActiveLoanTab] = useState<'borrowing' | 'returned'>('borrowing');
  const [formOpen, setFormOpen] = useState(false);
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [itemName, setItemName] = useState('');
  const [detail, setDetail] = useState('');
  const [dueDate, setDueDate] = useState('2026-12-05');

  const borrowingItems = loans.filter((l) => l.status === 'borrowing');
  const returnedItems = loans.filter((l) => l.status === 'returned');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = itemName.trim();
    const trimmedDetail = detail.trim();
    if (!trimmedName || !trimmedDetail) return;

    const newRecord: LoanRecord = {
      id: `loan-${Date.now()}`,
      name: trimmedName,
      code: '',
      isExternal: true,
      department,
      borrower: username || 'พว.กานดา',
      detail: trimmedDetail,
      borrowDate: '02 ธ.ค. 69',
      dueDate,
      status: 'borrowing',
    };

    onAddExternalBorrow(newRecord);
    setItemName('');
    setDetail('');
    setDueDate('2026-12-05');
    setFormOpen(false);
    setActiveLoanTab('borrowing');
  };

  return (
    <div className="flex flex-col gap-4">
      <section className="flex items-center justify-between gap-2">
        <h2 className="font-headline text-token-headline-md text-light-on-surface">รายการยืม/คืน</h2>
        <button
          type="button"
          onClick={() => setFormOpen((prev) => !prev)}
          className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3.5 py-2 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-sm shrink-0 hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add_circle
          </span>
          <span>ยืมจากแผนกอื่น</span>
        </button>
      </section>

      {/* Borrow from Another Department Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-light-surface-container-lowest border border-light-primary rounded-[16px] p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-token-title-md text-light-primary">
              บันทึกยืมครุภัณฑ์จากแผนกอื่น
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="ปิดฟอร์มยืม"
              className="w-9 h-9 rounded-[10px] flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <label className="flex flex-col gap-1 w-full">
            <span className="text-token-label-lg text-light-on-surface">ยืมจากแผนก</span>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-token-body-lg focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 w-full">
            <span className="text-token-label-lg text-light-on-surface">ชื่อครุภัณฑ์ / รหัส</span>
            <input
              type="text"
              required
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="เช่น เครื่องติดตามสัญญาณชีพ (EQ-MED-012)"
              className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-token-body-lg placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
            />
          </label>

          <label className="flex flex-col gap-1 w-full">
            <span className="text-token-label-lg text-light-on-surface">รายละเอียดรายการที่ยืม</span>
            <textarea
              rows={2}
              required
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="เช่น 1 เครื่อง พร้อมสายวัดความดันและปลอกแขนผู้ใหญ่"
              className="w-full px-4 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-token-body-md placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
            />
          </label>

          <label className="flex flex-col gap-1 w-full">
            <span className="text-token-label-lg text-light-on-surface">กำหนดส่งคืน</span>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-mono text-token-mono-md focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
            />
          </label>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="inline-flex items-center justify-center min-h-[48px] px-4 py-2 rounded-[12px] border border-light-outline-variant text-light-on-surface-variant text-token-label-lg hover:bg-light-surface-container-low cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-lg hover:bg-light-primary-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                save
              </span>
              <span>บันทึกรายการ</span>
            </button>
          </div>
        </form>
      )}

      {/* Horizontal Tabs */}
      <div className="w-full">
        <div
          role="tablist"
          aria-label="สถานะการยืม"
          className="grid grid-cols-2 p-1 rounded-[12px] bg-light-surface-container-high gap-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeLoanTab === 'borrowing'}
            onClick={() => setActiveLoanTab('borrowing')}
            className={`min-h-[44px] px-3 py-2 rounded-[8px] text-token-label-lg transition-colors duration-150 cursor-pointer ${
              activeLoanTab === 'borrowing'
                ? 'bg-light-surface-container-lowest text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            กำลังยืม ({borrowingItems.length})
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeLoanTab === 'returned'}
            onClick={() => setActiveLoanTab('returned')}
            className={`min-h-[44px] px-3 py-2 rounded-[8px] text-token-label-lg transition-colors duration-150 cursor-pointer ${
              activeLoanTab === 'returned'
                ? 'bg-light-surface-container-lowest text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            คืนแล้ว ({returnedItems.length})
          </button>
        </div>

        {/* Borrowing Panel */}
        {activeLoanTab === 'borrowing' && (
          <div role="tabpanel" className="pt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
            {borrowingItems.length === 0 ? (
              <div className="md:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-6 text-center text-token-body-md text-light-on-surface-variant">
                ไม่มีรายการที่กำลังยืมในขณะนี้
              </div>
            ) : (
              borrowingItems.map((loan) => (
                <article
                  key={loan.id}
                  className={`bg-light-surface-container-lowest rounded-[16px] p-4 flex flex-col justify-between gap-3 border ${
                    loan.isExternal ? 'border-light-primary' : 'border-light-outline-variant'
                  }`}
                >
                  <div className="flex flex-col gap-3">
                    <header className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-title text-token-title-md text-light-on-surface">
                          {loan.name}
                        </h3>
                        {loan.isExternal ? (
                          <p className="text-token-label-sm text-light-primary">
                            ยืมจาก: {loan.department}
                          </p>
                        ) : (
                          <p className="font-mono text-token-mono-md text-light-outline tabular-nums">
                            {loan.code}
                          </p>
                        )}
                      </div>
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-warning-container text-on-warning-container text-token-label-sm shrink-0">
                        {loan.isExternal ? 'ยืมต่างแผนก' : 'ถูกยืม'}
                      </span>
                    </header>

                    <div className="flex flex-col gap-1">
                      {loan.isExternal ? (
                        <>
                          <p className="text-token-body-md text-light-on-surface-variant">
                            รายละเอียด: {loan.detail}
                          </p>
                          <p className="text-token-label-sm text-light-outline tabular-nums">
                            ผู้บันทึก: {loan.borrower} · กำหนดคืน {loan.dueDate}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-token-body-md text-light-on-surface-variant">
                            ผู้ยืม: {loan.borrower}
                          </p>
                          <p className="text-token-label-sm text-light-outline tabular-nums">
                            ยืมเมื่อ {loan.borrowDate} · กำหนดคืน {loan.dueDate}
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  <footer className="pt-2 border-t border-light-outline-variant flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => onMarkReturned(loan.id)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-lg hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        assignment_return
                      </span>
                      <span>บันทึกการคืน</span>
                    </button>
                  </footer>
                </article>
              ))
            )}
          </div>
        )}

        {/* Returned Panel */}
        {activeLoanTab === 'returned' && (
          <div role="tabpanel" className="pt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
            {returnedItems.map((loan) => (
              <article
                key={loan.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-2"
              >
                <header className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-title text-token-title-md text-light-on-surface">
                      {loan.name}
                    </h3>
                    {loan.isExternal ? (
                      <p className="text-token-label-sm text-light-primary">
                        ยืมจาก: {loan.department}
                      </p>
                    ) : (
                      <p className="font-mono text-token-mono-md text-light-outline tabular-nums">
                        {loan.code}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-success-container text-on-success-container text-token-label-sm shrink-0">
                    คืนแล้ว
                  </span>
                </header>
                <p className="text-token-body-md text-light-on-surface-variant">
                  ผู้ยืม: {loan.borrower} · คืนเมื่อ {loan.returnDate || '02 ธ.ค. 69'}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
