import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { AppHeader } from './components/AppHeader';
import { BorrowReturnScreen } from './components/BorrowReturnScreen';
import { BottomNav } from './components/BottomNav';
import { CalendarAuditScreen } from './components/CalendarAuditScreen';
import { EquipmentListScreen } from './components/EquipmentListScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ReceiveAssetScreen } from './components/ReceiveAssetScreen';
import { SummaryReportScreen } from './components/SummaryReportScreen';
import {
  FONT_SCALES,
  INITIAL_AUDIT_TASKS,
  INITIAL_EQUIPMENT,
  INITIAL_LOANS,
} from './data/initialData';
import {
  clampString,
  db,
  handleFirestoreError,
  OperationType,
  toSafeDocId,
} from './firebase';
import { AuditTask, EquipmentItem, EquipmentStatus, LoanRecord, TabKey } from './types';

const WARD_LABEL = 'แผนกผู้สูงอายุ (IPD ชั้น 2)';

function getEquipmentSortOrder(item: EquipmentItem): number {
  if (typeof item.rowNo === 'number' && !Number.isNaN(item.rowNo)) {
    return item.rowNo;
  }
  const match = item.muCode.match(/^(?:MU|PENDING)-(\d+)$/i);
  if (match) {
    return Number(match[1]);
  }
  return 0;
}

function buildEquipmentPayload(item: EquipmentItem): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id: clampString(item.id, 120),
    muCode: clampString(item.muCode, 64),
    assetNumber: clampString(item.assetNumber, 80),
    name: clampString(item.name, 200),
    category: item.category,
    location: clampString(item.location, 160),
    status: item.status,
    checked: clampString(item.checked, 40),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (typeof item.rowNo === 'number' && Number.isInteger(item.rowNo) && item.rowNo >= 1) {
    payload.rowNo = item.rowNo;
  }
  if (item.nameEn) payload.nameEn = clampString(item.nameEn, 200);
  if (item.brand) payload.brand = clampString(item.brand, 80);
  if (item.model) payload.model = clampString(item.model, 80);
  if (item.fiscalYear) payload.fiscalYear = clampString(item.fiscalYear, 16);
  if (item.startUseDate) payload.startUseDate = clampString(item.startUseDate, 40);
  if (item.moveDate) payload.moveDate = clampString(item.moveDate, 40);
  if (item.remarks) payload.remarks = clampString(item.remarks, 300);
  if (item.auditor) payload.auditor = clampString(item.auditor, 120);
  if (item.img) payload.img = clampString(item.img, 200000);
  return payload;
}

export default function App() {
  const [scaleIdx, setScaleIdx] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('gac_font_scale_idx');
      if (saved !== null) {
        const idx = Number(saved);
        if (!Number.isNaN(idx) && FONT_SCALES[idx]) return idx;
      }
    } catch {
      // ignore storage errors
    }
    return 1;
  });

  const [activeTab, setActiveTab] = useState<TabKey>('equipment');
  const [syncLoading, setSyncLoading] = useState(true);

  const [equipment, setEquipment] = useState<EquipmentItem[]>(INITIAL_EQUIPMENT);
  const [loans, setLoans] = useState<LoanRecord[]>(INITIAL_LOANS);
  const [auditTasks, setAuditTasks] = useState<Record<string, AuditTask>>(INITIAL_AUDIT_TASKS);

  useEffect(() => {
    const scaleValue = FONT_SCALES[scaleIdx]?.value ?? 1;
    document.documentElement.style.setProperty('--font-scale', String(scaleValue));
    try {
      localStorage.setItem('gac_font_scale_idx', String(scaleIdx));
    } catch {
      // ignore
    }
  }, [scaleIdx]);

  // Real-time Firestore subscriptions on mount (no login required)
  useEffect(() => {
    let seededEquip = false;
    let seededLoans = false;
    let seededAudits = false;

    const unsubEquip = onSnapshot(
      collection(db, 'equipment'),
      async (snapshot) => {
        const existingMuCodes = new Set(
          snapshot.docs.map((d) => String(d.data().muCode ?? '').trim())
        );
        const missingItems = INITIAL_EQUIPMENT.filter(
          (item) => !existingMuCodes.has(item.muCode.trim())
        );

        if (missingItems.length > 0 && !seededEquip) {
          seededEquip = true;
          try {
            const CHUNK_SIZE = 200;
            for (let i = 0; i < missingItems.length; i += CHUNK_SIZE) {
              const chunk = missingItems.slice(i, i + CHUNK_SIZE);
              const batch = writeBatch(db);
              chunk.forEach((item) => {
                const rowTag = item.rowNo ? String(item.rowNo).padStart(3, '0') : 'item';
                const docId = toSafeDocId(`eq-${rowTag}-${item.muCode}`, 'eq');
                batch.set(doc(db, 'equipment', docId), buildEquipmentPayload(item));
              });
              await batch.commit();
            }
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, 'equipment');
          }
          return;
        }

        const items: EquipmentItem[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              docId: d.id,
              rowNo: typeof data.rowNo === 'number' ? data.rowNo : undefined,
              id: String(data.id ?? ''),
              muCode: String(data.muCode ?? ''),
              assetNumber: String(data.assetNumber ?? ''),
              name: String(data.name ?? ''),
              nameEn: typeof data.nameEn === 'string' && data.nameEn ? data.nameEn : undefined,
              brand: typeof data.brand === 'string' && data.brand ? data.brand : undefined,
              model: typeof data.model === 'string' && data.model ? data.model : undefined,
              category: data.category as EquipmentItem['category'],
              location: String(data.location ?? ''),
              status: data.status as EquipmentStatus,
              checked: String(data.checked ?? ''),
              fiscalYear:
                typeof data.fiscalYear === 'string' && data.fiscalYear ? data.fiscalYear : undefined,
              startUseDate:
                typeof data.startUseDate === 'string' && data.startUseDate
                  ? data.startUseDate
                  : undefined,
              moveDate:
                typeof data.moveDate === 'string' && data.moveDate ? data.moveDate : undefined,
              remarks: typeof data.remarks === 'string' && data.remarks ? data.remarks : undefined,
              auditor: typeof data.auditor === 'string' && data.auditor ? data.auditor : undefined,
              img: typeof data.img === 'string' && data.img ? data.img : undefined,
            };
          })
          .sort((a, b) => getEquipmentSortOrder(a) - getEquipmentSortOrder(b));

        setEquipment(items);
        setSyncLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'equipment');
      }
    );

    const unsubLoans = onSnapshot(
      collection(db, 'loans'),
      async (snapshot) => {
        if (snapshot.empty && !seededLoans) {
          seededLoans = true;
          try {
            const batch = writeBatch(db);
            INITIAL_LOANS.forEach((loan) => {
              const docId = toSafeDocId(loan.id, 'loan');
              const payload: Record<string, unknown> = {
                id: docId,
                name: clampString(loan.name, 200),
                code: clampString(loan.code, 80),
                isExternal: Boolean(loan.isExternal),
                borrower: clampString(loan.borrower, 120),
                borrowDate: clampString(loan.borrowDate, 40),
                dueDate: clampString(loan.dueDate, 40),
                status: loan.status,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              };
              if (loan.department) payload.department = clampString(loan.department, 120);
              if (loan.detail) payload.detail = clampString(loan.detail, 400);
              if (loan.returnDate) payload.returnDate = clampString(loan.returnDate, 40);
              batch.set(doc(db, 'loans', docId), payload);
            });
            await batch.commit();
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, 'loans');
          }
          return;
        }
        const items: LoanRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name ?? ''),
            code: String(data.code ?? ''),
            isExternal: Boolean(data.isExternal),
            department: typeof data.department === 'string' ? data.department : undefined,
            borrower: String(data.borrower ?? ''),
            detail: typeof data.detail === 'string' ? data.detail : undefined,
            borrowDate: String(data.borrowDate ?? ''),
            dueDate: String(data.dueDate ?? ''),
            returnDate: typeof data.returnDate === 'string' ? data.returnDate : undefined,
            status: data.status as LoanRecord['status'],
          };
        });
        setLoans(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'loans');
      }
    );

    const unsubAudits = onSnapshot(
      collection(db, 'audits'),
      async (snapshot) => {
        if (snapshot.empty && !seededAudits) {
          seededAudits = true;
          try {
            const batch = writeBatch(db);
            Object.entries(INITIAL_AUDIT_TASKS).forEach(([key, task]) => {
              const docId = toSafeDocId(`audit-${key}`, 'audit');
              batch.set(doc(db, 'audits', docId), {
                key,
                day: task.day,
                quarter: task.quarter,
                title: clampString(task.title, 240),
                sub: clampString(task.sub, 240),
                status: task.status,
                completed: Boolean(task.completed),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            });
            await batch.commit();
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, 'audits');
          }
          return;
        }
        const nextMap: Record<string, AuditTask> = {};
        snapshot.docs.forEach((d) => {
          const data = d.data();
          const key = String(data.key ?? `${data.quarter}-${data.day}`);
          nextMap[key] = {
            day: Number(data.day),
            quarter: Number(data.quarter) as 1 | 2 | 3 | 4,
            title: String(data.title ?? ''),
            sub: String(data.sub ?? ''),
            status: data.status as AuditTask['status'],
            completed: Boolean(data.completed),
          };
        });
        setAuditTasks(nextMap);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'audits');
      }
    );

    return () => {
      unsubEquip();
      unsubLoans();
      unsubAudits();
    };
  }, []);

  const handleChangeScale = (delta: number) => {
    setScaleIdx((prev) => Math.max(0, Math.min(FONT_SCALES.length - 1, prev + delta)));
  };

  const handleUpdatePhoto = async (docOrId: string, imgDataUrl: string) => {
    const target = equipment.find((x) => x.docId === docOrId || x.id === docOrId);
    const docId = target?.docId || toSafeDocId(docOrId, 'eq');
    const path = `equipment/${docId}`;
    try {
      await updateDoc(doc(db, 'equipment', docId), {
        img: clampString(imgDataUrl, 200000),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleCycleStatus = async (docOrId: string) => {
    const target = equipment.find((x) => x.docId === docOrId || x.id === docOrId);
    if (!target) return;
    const docId = target.docId || toSafeDocId(docOrId, 'eq');
    const order: EquipmentStatus[] = ['ใช้งาน', 'ตรวจนับแล้ว', 'รอเลข MU'];
    const nextStatus = order[(order.indexOf(target.status) + 1) % order.length];
    const nextChecked = nextStatus === 'ตรวจนับแล้ว' ? '02 ธ.ค. 69' : target.checked;
    const path = `equipment/${docId}`;
    try {
      await updateDoc(doc(db, 'equipment', docId), {
        status: nextStatus,
        checked: clampString(nextChecked, 40),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleAddEquipment = async (newItem: EquipmentItem) => {
    const docId = toSafeDocId(`eq-${newItem.muCode}-${Date.now()}`, 'eq');
    const path = `equipment/${docId}`;
    const payload = buildEquipmentPayload(newItem);
    try {
      await setDoc(doc(db, 'equipment', docId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleAddExternalBorrow = async (record: LoanRecord) => {
    const docId = toSafeDocId(record.id, 'loan');
    const path = `loans/${docId}`;
    const payload: Record<string, unknown> = {
      id: docId,
      name: clampString(record.name, 200),
      code: clampString(record.code, 80),
      isExternal: Boolean(record.isExternal),
      borrower: clampString(record.borrower, 120),
      borrowDate: clampString(record.borrowDate, 40),
      dueDate: clampString(record.dueDate, 40),
      status: 'borrowing',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (record.department) payload.department = clampString(record.department, 120);
    if (record.detail) payload.detail = clampString(record.detail, 400);
    try {
      await setDoc(doc(db, 'loans', docId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleMarkReturned = async (id: string) => {
    const docId = toSafeDocId(id, 'loan');
    const path = `loans/${docId}`;
    try {
      await updateDoc(doc(db, 'loans', docId), {
        status: 'returned',
        returnDate: '02 ธ.ค. 69',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleCompleteAudit = async (key: string) => {
    const existing = auditTasks[key];
    const [qStr, dStr] = key.split('-');
    const quarter = Number(qStr) as 1 | 2 | 3 | 4;
    const day = Number(dStr);
    const docId = toSafeDocId(`audit-${key}`, 'audit');
    const path = `audits/${docId}`;

    try {
      if (existing) {
        await updateDoc(doc(db, 'audits', docId), {
          status: 'ตรวจนับแล้ว',
          completed: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'audits', docId), {
          key,
          day,
          quarter,
          title: 'ตรวจนับครุภัณฑ์ประจำวัน',
          sub: clampString(`แผนกผู้สูงอายุ · ยืนยันผลโดย ${WARD_LABEL}`, 240),
          status: 'ตรวจนับแล้ว',
          completed: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleScheduleAudit = async (task: AuditTask) => {
    const key = `${task.quarter}-${task.day}`;
    const docId = toSafeDocId(`audit-${key}`, 'audit');
    const path = `audits/${docId}`;
    const existing = auditTasks[key];

    try {
      if (existing) {
        await updateDoc(doc(db, 'audits', docId), {
          title: clampString(task.title, 240),
          sub: clampString(task.sub, 240),
          status: task.status,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'audits', docId), {
          key,
          day: task.day,
          quarter: task.quarter,
          title: clampString(task.title, 240),
          sub: clampString(task.sub, 240),
          status: task.status,
          completed: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen w-full bg-light-surface flex flex-col">
        <AppHeader
          username={WARD_LABEL}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          scaleIdx={scaleIdx}
          onChangeScale={handleChangeScale}
        />

        <main className="flex-1 w-full max-w-[430px] md:max-w-5xl mx-auto px-4 md:px-6 pt-4 pb-28 md:pb-12">
          {syncLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-light-on-surface-variant">
              <span
                className="material-symbols-outlined text-[32px] text-light-primary animate-spin"
                aria-hidden="true"
              >
                progress_activity
              </span>
              <p className="text-token-body-md">กำลังเชื่อมต่อฐานข้อมูล Firebase...</p>
            </div>
          ) : (
            <>
              {activeTab === 'equipment' && (
                <EquipmentListScreen
                  equipment={equipment}
                  onUpdatePhoto={handleUpdatePhoto}
                  onCycleStatus={handleCycleStatus}
                />
              )}
              {activeTab === 'receive' && (
                <ReceiveAssetScreen onAddEquipment={handleAddEquipment} />
              )}
              {activeTab === 'borrow' && (
                <BorrowReturnScreen
                  username={WARD_LABEL}
                  loans={loans}
                  onAddExternalBorrow={handleAddExternalBorrow}
                  onMarkReturned={handleMarkReturned}
                />
              )}
              {activeTab === 'audit' && (
                <CalendarAuditScreen
                  username={WARD_LABEL}
                  auditTasks={auditTasks}
                  onCompleteAudit={handleCompleteAudit}
                  onScheduleAudit={handleScheduleAudit}
                />
              )}
              {activeTab === 'summary' && <SummaryReportScreen equipment={equipment} />}
            </>
          )}
        </main>

        <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
      </div>
    </ErrorBoundary>
  );
}
