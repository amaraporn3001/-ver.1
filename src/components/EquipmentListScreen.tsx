import React, { useEffect, useRef, useState } from 'react';
import { compressImageFile } from '../firebase';
import { EquipmentCategory, EquipmentItem, EquipmentStatus } from '../types';

interface EquipmentListScreenProps {
  equipment: EquipmentItem[];
  onUpdatePhoto: (id: string, imgDataUrl: string) => void;
  onCycleStatus: (id: string) => void;
}

const STATUS_FILTERS: ('all' | EquipmentStatus)[] = ['all', 'ใช้งาน', 'ตรวจนับแล้ว', 'รอเลข MU'];

function getCategoryIcon(category: EquipmentCategory): string {
  switch (category) {
    case 'it_computing':
      return 'computer';
    case 'office_furniture':
      return 'chair';
    case 'av_multimedia':
      return 'tv';
    case 'general_equipment':
      return 'inventory_2';
    default:
      return 'medical_services';
  }
}

function getBadgeClasses(status: EquipmentStatus): string {
  if (status === 'ตรวจนับแล้ว') return 'bg-success-container text-on-success-container';
  if (status === 'ใช้งาน') return 'bg-light-primary-tint text-light-on-primary-tint';
  return 'bg-warning-container text-on-warning-container';
}

export function EquipmentListScreen({
  equipment,
  onUpdatePhoto,
  onCycleStatus,
}: EquipmentListScreenProps) {
  const [keyword, setKeyword] = useState('');
  const [activeStatus, setActiveStatus] = useState<'all' | EquipmentStatus>('all');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerStatus, setScannerStatus] = useState('เล็งกล้องไปที่แท็กบาร์โค้ดครุภัณฑ์');
  const [hasCameraStream, setHasCameraStream] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setHasCameraStream(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const toggleBarcodeScanner = async (forceState?: boolean) => {
    const shouldOpen = typeof forceState === 'boolean' ? forceState : !scannerOpen;
    if (shouldOpen) {
      setScannerOpen(true);
      setScannerStatus('เล็งกล้องไปที่แท็กบาร์โค้ดครุภัณฑ์');
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' },
          });
          streamRef.current = stream;
          setHasCameraStream(true);
          setScannerStatus('กำลังเปิดกล้อง...');
          setTimeout(() => {
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
            }
          }, 50);
        } catch {
          setHasCameraStream(false);
          setScannerStatus('ไม่สามารถเข้าถึงกล้องในโหมดตัวอย่าง ใช้ปุ่มจำลองด้านล่างได้ทันที');
        }
      } else {
        setHasCameraStream(false);
        setScannerStatus('เบราว์เซอร์ไม่รองรับกล้อง ใช้ปุ่มจำลองด้านล่างได้ทันที');
      }
    } else {
      stopCamera();
      setScannerOpen(false);
    }
  };

  const simulateBarcodeSearch = (code: string) => {
    setKeyword(code);
    setActiveStatus('all');
    toggleBarcodeScanner(false);
  };

  const triggerPhotoUpload = (id: string) => {
    setUploadTargetId(id);
    fileInputRef.current?.click();
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadTargetId) return;
    const targetId = uploadTargetId;
    e.target.value = '';
    try {
      const compressed = await compressImageFile(file);
      onUpdatePhoto(targetId, compressed);
      setFailedImages((prev) => {
        const next = { ...prev };
        delete next[targetId];
        return next;
      });
    } catch {
      // ignore invalid image
    }
  };

  const kw = keyword.trim().toLowerCase();
  const filtered = equipment.filter((item) => {
    const matchStatus = activeStatus === 'all' || item.status === activeStatus;
    const searchable = `${item.rowNo ?? ''} ${item.id} ${item.muCode} ${item.assetNumber} ${item.name} ${item.nameEn ?? ''} ${item.brand ?? ''} ${item.model ?? ''} ${item.category} ${item.location} ${item.status} ${item.remarks ?? ''} ${item.moveDate ?? ''}`.toLowerCase();
    const matchKw = !kw || searchable.includes(kw);
    return matchStatus && matchKw;
  });

  const resetFilters = () => {
    setKeyword('');
    setActiveStatus('all');
  };

  return (
    <div className="flex flex-col gap-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoChange}
        className="hidden"
      />

      {/* Page Title & Count */}
      <section className="flex items-baseline justify-between gap-2">
        <h2 className="font-headline text-token-headline-md text-light-on-surface">รายการครุภัณฑ์</h2>
        <span className="text-token-label-sm text-light-primary bg-light-primary-tint px-3 py-1 rounded-full tabular-nums">
          แสดง {filtered.length} รายการ
        </span>
      </section>

      {/* Keyword Filter Input */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-1 w-full">
          <label htmlFor="filter-input" className="text-token-label-lg text-light-on-surface">
            กรองด้วยคีย์เวิร์ด หรือสแกนบาร์โค้ด
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 flex items-center min-w-0">
              <span
                className="material-symbols-outlined absolute left-3.5 text-light-primary text-[20px] pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="filter-input"
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="พิมพ์ชื่อ, รหัส, หรือสแกน..."
                className="w-full min-h-[48px] pl-11 pr-3 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-token-body-lg placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
              />
            </div>
            <button
              type="button"
              onClick={() => toggleBarcodeScanner()}
              aria-label="สแกนบาร์โค้ดผ่านกล้อง"
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3.5 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-sm shrink-0 hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                barcode_scanner
              </span>
              <span>สแกน</span>
            </button>
          </div>
        </div>

        {/* Expandable Barcode Camera Scanner Panel */}
        {scannerOpen && (
          <div className="bg-light-surface-container-lowest border border-light-primary rounded-[16px] p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-token-label-lg text-light-primary">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  photo_camera
                </span>
                กล้องสแกนบาร์โค้ดค้นหา
              </span>
              <button
                type="button"
                onClick={() => toggleBarcodeScanner(false)}
                aria-label="ปิดกล้องสแกน"
                className="w-9 h-9 rounded-[10px] flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="relative w-full h-36 rounded-[12px] bg-light-surface-container-low border-2 border-dashed border-light-primary flex flex-col items-center justify-center gap-1.5 px-4 text-center overflow-hidden">
              {hasCameraStream && (
                <video
                  ref={videoRef}
                  className="absolute inset-0 w-full h-full object-cover"
                  autoPlay
                  playsInline
                  muted
                />
              )}
              <span className="material-symbols-outlined text-[32px] text-light-primary" aria-hidden="true">
                barcode_scanner
              </span>
              <p className="text-token-label-sm text-light-on-surface-variant relative z-10 bg-light-surface-container-low/80 px-2 py-0.5 rounded">
                {scannerStatus}
              </p>
            </div>
            <button
              type="button"
              onClick={() => simulateBarcodeSearch('MU-001')}
              className="inline-flex items-center justify-center gap-1.5 w-full min-h-[44px] px-4 py-2 rounded-[12px] bg-light-primary-tint text-light-on-primary-tint text-token-label-lg hover:bg-light-secondary-container transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                qr_code_2
              </span>
              <span>จำลองสแกนบาร์โค้ด (MU-001)</span>
            </button>
          </div>
        )}

        {/* Quick Status Filter Chips */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="กรองตามสถานะ">
          {STATUS_FILTERS.map((status) => {
            const isActive = activeStatus === status;
            const label = status === 'all' ? 'ทั้งหมด' : status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setActiveStatus(status)}
                className={`px-3.5 py-2 min-h-[40px] rounded-full text-token-label-sm whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Filtered Equipment Table */}
      {filtered.length > 0 ? (
        <section
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] overflow-hidden"
          aria-live="polite"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-primary-tint border-b border-light-outline-variant">
                  <th scope="col" className="py-2.5 px-3 text-token-label-sm text-light-on-primary-tint">
                    รหัส / ครุภัณฑ์
                  </th>
                  <th scope="col" className="py-2.5 px-2 text-token-label-sm text-light-on-primary-tint">
                    สถานที่
                  </th>
                  <th scope="col" className="py-2.5 px-3 text-token-label-sm text-light-on-primary-tint text-right">
                    สถานะ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((item) => {
                  const keyId = item.docId || item.id;
                  const hasFailedImg = !item.img || failedImages[keyId];
                  return (
                    <tr
                      key={keyId}
                      className="hover:bg-light-surface-container-low transition-colors duration-150"
                    >
                      <td className="py-3 px-3 align-top">
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => triggerPhotoUpload(keyId)}
                            aria-label={`เปลี่ยนหรือเพิ่มรูป ${item.name}`}
                            title="แตะเพื่อเปลี่ยนหรือเพิ่มรูปถ่าย"
                            className="relative w-11 h-11 rounded-[10px] border border-light-outline-variant bg-light-surface-container-low overflow-hidden shrink-0 flex items-center justify-center cursor-pointer"
                          >
                            {!hasFailedImg ? (
                              <img
                                src={item.img}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [keyId]: true }))
                                }
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span
                                className="material-symbols-outlined text-[22px] text-light-primary"
                                aria-hidden="true"
                              >
                                {getCategoryIcon(item.category)}
                              </span>
                            )}
                            <span className="absolute bottom-0 right-0 w-4 h-4 rounded-tl-[4px] bg-light-primary text-light-on-primary flex items-center justify-center">
                              <span className="material-symbols-outlined text-[11px]" aria-hidden="true">
                                photo_camera
                              </span>
                            </span>
                          </button>
                          <div className="min-w-0">
                            <div className="font-title text-token-label-lg text-light-on-surface">
                              {item.name}
                            </div>
                            <div className="font-mono text-token-label-sm text-light-outline tabular-nums break-all">
                              {item.id}
                            </div>
                            {(item.brand || item.moveDate || (item.remarks && !item.remarks.startsWith('สถานะการใช้') && !item.remarks.startsWith('ไม่ติดสติ๊กเกอร์'))) && (
                              <div className="text-token-label-sm text-light-on-surface-variant mt-0.5">
                                {[
                                  item.brand && item.model ? `${item.brand} ${item.model}` : item.brand,
                                  item.remarks &&
                                  !item.remarks.startsWith('สถานะการใช้') &&
                                  !item.remarks.startsWith('ไม่ติดสติ๊กเกอร์')
                                    ? item.moveDate
                                      ? `${item.remarks} (${item.moveDate})`
                                      : item.remarks
                                    : null,
                                ]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2 align-top">
                        <div className="text-token-label-sm text-light-on-surface-variant">
                          {item.location}
                        </div>
                        <div className="text-token-label-sm text-light-outline tabular-nums">
                          {item.checked}
                        </div>
                      </td>
                      <td className="py-3 px-3 align-top text-right">
                        <button
                          type="button"
                          onClick={() => onCycleStatus(keyId)}
                          title="แตะเพื่อเปลี่ยนสถานะตรวจนับ"
                          className={`inline-flex items-center px-2.5 py-1 rounded-full whitespace-nowrap text-token-label-sm cursor-pointer transition-opacity hover:opacity-90 ${getBadgeClasses(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-6 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[40px] text-light-outline" aria-hidden="true">
            search_off
          </span>
          <p className="font-title text-token-title-md text-light-on-surface">
            ไม่พบครุภัณฑ์ที่ตรงกับคีย์เวิร์ด
          </p>
          <p className="text-token-body-md text-light-on-surface-variant">
            ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองเพื่อดูรายการทั้งหมด
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            ล้างตัวกรอง
          </button>
        </section>
      )}
    </div>
  );
}
