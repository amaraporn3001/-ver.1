import React, { useRef, useState } from 'react';
import { compressImageFile } from '../firebase';
import { EquipmentCategory, EquipmentItem } from '../types';

interface ReceiveAssetScreenProps {
  onAddEquipment: (item: EquipmentItem) => void;
}

const WARD_OPTIONS = [
  'หอผู้ป่วยสูงอายุ 1',
  'หอผู้ป่วยสูงอายุ 2',
  'ห้องตรวจผู้สูงอายุ',
  'IPD ชั้น 2 ห้อง A04',
  'IPD ชั้น 2 ห้องเก็บของ',
];

const CATEGORY_OPTIONS: { value: EquipmentCategory; label: string }[] = [
  { value: 'lab_medical', label: 'เครื่องมือแพทย์ (lab_medical)' },
  { value: 'office_furniture', label: 'เฟอร์นิเจอร์ (office_furniture)' },
  { value: 'general_equipment', label: 'ครุภัณฑ์ทั่วไป (general_equipment)' },
  { value: 'it_computing', label: 'คอมพิวเตอร์/เครือข่าย (it_computing)' },
  { value: 'av_multimedia', label: 'โสตทัศนูปกรณ์ (av_multimedia)' },
];

export function ReceiveAssetScreen({ onAddEquipment }: ReceiveAssetScreenProps) {
  const [assetCode, setAssetCode] = useState('');
  const [assetName, setAssetName] = useState('');
  const [category, setCategory] = useState<EquipmentCategory>('lab_medical');
  const [ward, setWard] = useState(WARD_OPTIONS[0]);
  const [photoUrl, setPhotoUrl] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const simulateQrScan = () => {
    setAssetCode('EQ-GER-0158');
    setAssetName('เครื่องวัดออกซิเจนปลายนิ้ว (Pulse Oximeter)');
    setCategory('lab_medical');
    setToastMessage('อ่าน QR Code สำเร็จ: EQ-GER-0158');
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setPhotoUrl(compressed);
    } catch {
      // ignore invalid image
    }
  };

  const clearAssetPhoto = () => {
    setPhotoUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = assetCode.trim();
    const name = assetName.trim();
    if (!code || !name) return;

    const isPending = code.toUpperCase().startsWith('PENDING');
    const newItem: EquipmentItem = {
      id: `${code} · ${isPending ? 'รอเลขครุภัณฑ์' : 'รับเข้าใหม่'}`,
      muCode: code,
      assetNumber: isPending ? 'รอเลขครุภัณฑ์/พัสดุ' : code,
      name,
      category,
      location: ward,
      status: isPending ? 'รอเลข MU' : 'ใช้งาน',
      checked: '02 ธ.ค. 69',
      img: photoUrl || undefined,
    };

    onAddEquipment(newItem);
    setToastMessage(`บันทึกรับเข้า ${code} เรียบร้อยแล้ว`);
    setAssetCode('');
    setAssetName('');
    clearAssetPhoto();
  };

  return (
    <div className="flex flex-col gap-4">
      <section>
        <h2 className="font-headline text-token-headline-md text-light-on-surface">
          รับเข้าพัสดุ/ครุภัณฑ์
        </h2>
        <p className="text-token-body-md text-light-on-surface-variant">
          สแกนคิวอาร์โค้ดข้างกล่องหรือกรอกรหัสครุภัณฑ์ด้วยตนเอง
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* QR Code Scanner Card */}
        <section className="md:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col items-center gap-3">
          <div className="w-full h-44 rounded-[12px] bg-light-surface-container-low border-2 border-dashed border-light-primary flex flex-col items-center justify-center gap-2 px-4 text-center">
            <div className="w-16 h-16 rounded-[16px] bg-light-primary-tint text-light-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[36px]" aria-hidden="true">
                qr_code_scanner
              </span>
            </div>
            <p className="text-token-body-md text-light-on-surface-variant">
              วางคิวอาร์โค้ดให้อยู่ในกรอบเพื่ออ่านรหัสอัตโนมัติ
            </p>
          </div>

          <button
            type="button"
            onClick={simulateQrScan}
            className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-5 py-3 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-lg hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              photo_camera
            </span>
            <span>สแกน QR Code (จำลอง)</span>
          </button>
        </section>

        {/* Manual Code Entry Form */}
        <form
          onSubmit={handleSubmit}
          className="md:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-3"
        >
          <h3 className="font-title text-token-title-md text-light-on-surface">
            กรอกรหัสรับเข้าด้วยตนเอง
          </h3>

          <label className="flex flex-col gap-1 w-full">
            <span className="text-token-label-lg text-light-on-surface">รหัสครุภัณฑ์ / พัสดุ</span>
            <input
              type="text"
              required
              value={assetCode}
              onChange={(e) => setAssetCode(e.target.value)}
              placeholder="เช่น EQ-GER-0158"
              className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-mono text-token-mono-md placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
            />
          </label>

          <label className="flex flex-col gap-1 w-full">
            <span className="text-token-label-lg text-light-on-surface">ชื่อรายการครุภัณฑ์</span>
            <input
              type="text"
              required
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              placeholder="เช่น เครื่องวัดออกซิเจนปลายนิ้ว"
              className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-token-body-lg placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 w-full">
              <span className="text-token-label-lg text-light-on-surface">สถานที่จัดเก็บ</span>
              <select
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-token-body-lg focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
              >
                {WARD_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 w-full">
              <span className="text-token-label-lg text-light-on-surface">หมวดหมู่ครุภัณฑ์</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EquipmentCategory)}
                className="w-full min-h-[48px] px-4 py-3 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-token-body-md focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary-tint"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Photo Attachment Field */}
          <div className="flex flex-col gap-1 w-full">
            <span className="text-token-label-lg text-light-on-surface">รูปถ่ายพัสดุ/ครุภัณฑ์</span>
            <input
              ref={fileInputRef}
              id="asset-photo"
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoChange}
              className="hidden"
            />
            {!photoUrl ? (
              <label
                htmlFor="asset-photo"
                className="w-full min-h-[104px] rounded-[12px] bg-light-surface-container-low border border-dashed border-light-primary p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:bg-light-primary-tint transition-colors duration-150"
              >
                <span className="material-symbols-outlined text-[28px] text-light-primary" aria-hidden="true">
                  add_a_photo
                </span>
                <span className="text-token-label-sm text-light-primary">
                  แตะเพื่อถ่ายรูปหรือเลือกรูปจากเครื่อง
                </span>
              </label>
            ) : (
              <div className="relative w-full rounded-[12px] border border-light-outline-variant bg-light-surface-container-low overflow-hidden">
                <img
                  src={photoUrl}
                  alt="ตัวอย่างรูปถ่ายพัสดุ/ครุภัณฑ์"
                  className="w-full h-40 object-cover"
                />
                <button
                  type="button"
                  onClick={clearAssetPhoto}
                  aria-label="ลบรูปถ่าย"
                  className="absolute top-2 right-2 w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-error flex items-center justify-center hover:bg-light-error-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] px-6 py-3 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-lg hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              check_circle
            </span>
            <span>บันทึกการรับเข้า</span>
          </button>

          {toastMessage && (
            <div
              role="status"
              className="p-3 rounded-[12px] bg-success-container text-on-success-container flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                task_alt
              </span>
              <span className="text-token-label-sm">{toastMessage}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
