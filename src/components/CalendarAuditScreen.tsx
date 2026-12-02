import React, { useState } from 'react';
import { QUARTER_META } from '../data/initialData';
import { AuditTask } from '../types';

interface CalendarAuditScreenProps {
  username: string;
  auditTasks: Record<string, AuditTask>;
  onCompleteAudit: (key: string) => void;
  onScheduleAudit: (task: AuditTask) => void;
}

const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const ROOM_OPTIONS = [
  'IPD ชั้น 2 ห้อง A04',
  'IPD ชั้น 2 ห้อง A05',
  'IPD ชั้น 2 ห้อง A06',
  'IPD ชั้น 2 ห้องเก็บของ',
  'IPD ชั้น 2 เคาว์เตอร์พยาบาล',
];

const DAYS_IN_MONTH = Array.from({ length: 31 }, (_, i) => i + 1);

function getStatusBadgeClass(task: AuditTask): string {
  if (task.completed || task.status === 'ตรวจนับแล้ว') {
    return 'bg-success-container text-on-success-container';
  }
  if (task.status === 'กำหนดล่วงหน้า') {
    return 'bg-light-primary-tint text-light-primary';
  }
  return 'bg-warning-container text-on-warning-container';
}

export function CalendarAuditScreen({
  username,
  auditTasks,
  onCompleteAudit,
  onScheduleAudit,
}: CalendarAuditScreenProps) {
  const [quarter, setQuarter] = useState<1 | 2 | 3 | 4>(1);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [formOpen, setFormOpen] = useState(false);

  const [schedDay, setSchedDay] = useState<number>(18);
  const [schedTitle, setSchedTitle] = useState('');
  const [schedRoom, setSchedRoom] = useState(ROOM_OPTIONS[0]);

  const activeKey = `${quarter}-${selectedDay}`;
  const currentTask: AuditTask = auditTasks[activeKey] || {
    day: selectedDay,
    quarter,
    title: 'ตรวจนับครุภัณฑ์ประจำวัน',
    sub: 'แผนกผู้สูงอายุ · ไม่มีรายการค้างตรวจ',
    status: 'ปกติ',
    completed: false,
  };

  const headingText =
    quarter === 1
      ? `รายการตรวจนับวันที่ ${selectedDay} ธันวาคม 2569`
      : selectedDay === 1
        ? QUARTER_META[quarter].defaultHeading
        : `รายการตรวจนับวันที่ ${selectedDay} (${QUARTER_META[quarter].shortLabel})`;

  const handleSelectQuarter = (q: 1 | 2 | 3 | 4) => {
    setQuarter(q);
    setSelectedDay(1);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = schedTitle.trim();
    if (!trimmedTitle) return;

    const newTask: AuditTask = {
      day: schedDay,
      quarter,
      title: trimmedTitle,
      sub: `${schedRoom} · กำหนดล่วงหน้าโดย ${username || 'RNอมราพร'}`,
      status: 'กำหนดล่วงหน้า',
      completed: false,
    };

    onScheduleAudit(newTask);
    setSelectedDay(schedDay);
    setSchedTitle('');
    setFormOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header & Fiscal Year Quarters */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-token-headline-md text-light-on-surface">
            Calendar Audit
          </h2>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-primary text-light-on-primary text-token-label-sm">
            ปีงบประมาณ 2570
          </span>
        </div>
        <p className="text-token-body-md text-light-on-surface-variant">
          ตัดรอบตรวจนับตามปีงบประมาณ (1 ต.ค. 69 – 30 ก.ย. 70)
        </p>

        {/* Fiscal Year 2570 Quarters */}
        <div
          className="grid grid-cols-4 gap-1 p-1 rounded-[12px] bg-light-surface-container-high"
          role="group"
          aria-label="ไตรมาสปีงบประมาณ 2570"
        >
          {([1, 2, 3, 4] as const).map((q) => {
            const isActive = quarter === q;
            return (
              <button
                key={q}
                type="button"
                onClick={() => handleSelectQuarter(q)}
                className={`py-2 px-1 rounded-[8px] text-token-label-sm transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-light-surface-container-lowest text-light-primary font-semibold'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {QUARTER_META[q].shortLabel}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Month Calendar Grid */}
        <section className="md:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-token-title-md text-light-on-surface">
              {QUARTER_META[quarter].monthTitle}
            </h3>
            <span className="text-token-label-sm text-light-primary bg-light-primary-tint px-3 py-1 rounded-full whitespace-nowrap">
              ตัดรอบปีงบ 70
            </span>
          </div>

          <div className="grid grid-cols-7 text-center gap-1">
            {WEEKDAYS.map((day) => (
              <span key={day} className="text-token-label-sm text-light-outline py-1">
                {day}
              </span>
            ))}

            {/* Empty offset for Tue 1 Dec 2026 */}
            <span />
            <span />

            {DAYS_IN_MONTH.map((day) => {
              const taskForDay = auditTasks[`${quarter}-${day}`];
              const isSelected = selectedDay === day;

              let btnStyle = 'hover:bg-light-surface-container-low text-light-on-surface font-normal';
              if (isSelected) {
                btnStyle = 'bg-light-primary text-light-on-primary font-semibold';
              } else if (taskForDay?.completed) {
                btnStyle = 'bg-success-container text-on-success-container font-semibold';
              } else if (taskForDay?.status === 'เร่งด่วน') {
                btnStyle = 'bg-warning-container text-on-warning-container font-semibold';
              } else if (taskForDay) {
                btnStyle = 'bg-light-primary-tint text-light-primary font-semibold';
              }

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`h-10 rounded-[12px] text-token-body-md tabular-nums transition-colors duration-150 cursor-pointer ${btnStyle}`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Day Audit Tasks & Schedule Form */}
        <section className="md:col-span-6 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-token-title-md text-light-on-surface">{headingText}</h3>
            <button
              type="button"
              onClick={() => setFormOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3 py-1.5 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-sm shrink-0 hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                event_available
              </span>
              <span>กำหนดล่วงหน้า</span>
            </button>
          </div>

          {formOpen && (
            <form
              onSubmit={handleScheduleSubmit}
              className="bg-light-surface-container-lowest border border-light-primary rounded-[16px] p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-title text-token-title-md text-light-primary">
                  กำหนดวันตรวจนับล่วงหน้า
                </h4>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  aria-label="ปิดฟอร์ม"
                  className="w-8 h-8 rounded-[10px] flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <label className="flex flex-col gap-1 w-full">
                <span className="text-token-label-lg text-light-on-surface">
                  เลือกวันที่ตรวจนับ (1–31 ธ.ค. 69)
                </span>
                <select
                  value={schedDay}
                  onChange={(e) => setSchedDay(Number(e.target.value))}
                  className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-token-body-lg focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
                >
                  {DAYS_IN_MONTH.map((d) => (
                    <option key={d} value={d}>
                      {d} ธันวาคม 2569
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 w-full">
                <span className="text-token-label-lg text-light-on-surface">
                  รายการครุภัณฑ์ที่ต้องตรวจนับ
                </span>
                <input
                  type="text"
                  required
                  value={schedTitle}
                  onChange={(e) => setSchedTitle(e.target.value)}
                  placeholder="เช่น ตรวจนับเกจ์วัดออกซิเจนและวอร์คเกอร์"
                  className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-token-body-lg placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
                />
              </label>

              <label className="flex flex-col gap-1 w-full">
                <span className="text-token-label-lg text-light-on-surface">
                  ห้อง / สถานที่ (IPD ชั้น 2)
                </span>
                <select
                  value={schedRoom}
                  onChange={(e) => setSchedRoom(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-token-body-lg focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
                >
                  {ROOM_OPTIONS.map((room) => (
                    <option key={room} value={room}>
                      {room}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-[12px] border border-light-outline-variant text-light-on-surface-variant text-token-label-lg hover:bg-light-surface-container-low cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-lg hover:bg-light-primary-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    save
                  </span>
                  <span>บันทึกกำหนดการ</span>
                </button>
              </div>
            </form>
          )}

          {/* Task Action Card */}
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-3">
            <header className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-title text-token-title-md text-light-on-surface">
                  {currentTask.title}
                </h4>
                <p className="text-token-body-md text-light-on-surface-variant">
                  {currentTask.sub}
                </p>
              </div>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-token-label-sm shrink-0 ${getStatusBadgeClass(
                  currentTask
                )}`}
              >
                {currentTask.completed ? 'ตรวจนับแล้ว' : currentTask.status}
              </span>
            </header>
            <footer className="pt-2 border-t border-light-outline-variant flex items-center justify-end">
              {currentTask.completed ? (
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-[12px] bg-light-surface-container-high text-light-outline text-token-label-lg cursor-default"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span>บันทึกผลแล้ว</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onCompleteAudit(activeKey)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-lg hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    fact_check
                  </span>
                  <span>ยืนยันผลตรวจนับ</span>
                </button>
              )}
            </footer>
          </article>
        </section>
      </div>
    </div>
  );
}
