import { useMemo, useState } from 'react';
import { BASELINE_CATEGORY_OFFSETS, BASELINE_KPI_OFFSETS } from '../data/initialData';
import { EquipmentCategory, EquipmentItem } from '../types';

interface SummaryReportScreenProps {
  equipment: EquipmentItem[];
}

function escapeCsvField(val: string): string {
  if (val.includes(',') || val.includes('"') || val.includes('\n')) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

function mapStatusToCsv(status: EquipmentItem['status']): string {
  if (status === 'ตรวจนับแล้ว') return 'audited';
  return 'in_use';
}

export function SummaryReportScreen({ equipment }: SummaryReportScreenProps) {
  const [showCsvPreview, setShowCsvPreview] = useState(false);

  const stats = useMemo(() => {
    const hasMuDelta = equipment.filter((item) => item.status !== 'รอเลข MU').length;
    const pendingDelta = equipment.filter((item) => item.status === 'รอเลข MU').length;
    const auditedDelta = equipment.filter((item) => item.status === 'ตรวจนับแล้ว').length;

    const total = BASELINE_KPI_OFFSETS.hasMu + BASELINE_KPI_OFFSETS.pendingMu + equipment.length;
    const hasMu = BASELINE_KPI_OFFSETS.hasMu + hasMuDelta;
    const pendingMu = BASELINE_KPI_OFFSETS.pendingMu + pendingDelta;
    const audited = BASELINE_KPI_OFFSETS.audited + auditedDelta;

    const categories = (Object.keys(BASELINE_CATEGORY_OFFSETS) as EquipmentCategory[]).map(
      (catKey) => {
        const count =
          BASELINE_CATEGORY_OFFSETS[catKey].offset +
          equipment.filter((item) => item.category === catKey).length;
        return {
          key: catKey,
          label: BASELINE_CATEGORY_OFFSETS[catKey].label,
          count,
        };
      }
    );

    return { total, hasMu, pendingMu, audited, categories };
  }, [equipment]);

  const csvContent = useMemo(() => {
    const header =
      'ลำดับ,รหัสMU,เลขครุภัณฑ์,ชื่อครุภัณฑ์,ชื่อภาษาอังกฤษ,ยี่ห้อ,รุ่น,หมวดหมู่,สถานที่,สถานะ,วันที่ตรวจนับ/เริ่มใช้,วันที่ย้าย,หมายเหตุ';
    const rows = equipment.map((item, idx) =>
      [
        escapeCsvField(String(item.rowNo ?? idx + 1)),
        escapeCsvField(item.muCode),
        escapeCsvField(item.assetNumber),
        escapeCsvField(item.name),
        escapeCsvField(item.nameEn ?? ''),
        escapeCsvField(item.brand ?? '-'),
        escapeCsvField(item.model ?? '-'),
        escapeCsvField(item.category),
        escapeCsvField(item.location),
        escapeCsvField(mapStatusToCsv(item.status)),
        escapeCsvField(item.checked),
        escapeCsvField(item.moveDate ?? ''),
        escapeCsvField(item.remarks ?? ''),
      ].join(',')
    );
    return [header, ...rows].join('\n');
  }, [equipment]);

  const csvPreview = useMemo(() => {
    const lines = csvContent.split('\n');
    if (lines.length <= 21) return csvContent;
    return `${lines.slice(0, 21).join('\n')}\n... (แสดง 20 จากทั้งหมด ${lines.length - 1} รายการ — กด "ดาวน์โหลด .csv" เพื่อรับไฟล์ทั้งหมด)`;
  }, [csvContent]);

  const handleDownloadCsv = () => {
    const bom = '\uFEFF';
    const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'geriatric_ward_equipment_2569.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4">
      <section>
        <h2 className="font-headline text-token-headline-md text-light-on-surface">
          รายงานสรุปครุภัณฑ์
        </h2>
        <p className="text-token-body-md text-light-on-surface-variant">
          ฐานข้อมูล IPD ชั้น 2 ปีงบประมาณ 2569 (ณ 30 พ.ย. 69)
        </p>
      </section>

      {/* Summary KPI Grid */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-1">
          <span className="text-token-label-sm text-light-on-surface-variant">ครุภัณฑ์ทั้งหมด</span>
          <span className="font-headline text-token-headline-lg text-light-primary tabular-nums">
            {stats.total}
          </span>
        </article>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-1">
          <span className="text-token-label-sm text-light-on-surface-variant">มีสติ๊กเกอร์ MU</span>
          <span className="font-headline text-token-headline-lg text-success tabular-nums">
            {stats.hasMu}
          </span>
        </article>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-1">
          <span className="text-token-label-sm text-light-on-surface-variant">รอเลข MU (Pending)</span>
          <span className="font-headline text-token-headline-lg text-warning tabular-nums">
            {stats.pendingMu}
          </span>
        </article>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-1">
          <span className="text-token-label-sm text-light-on-surface-variant">ตรวจนับแล้ว (Audited)</span>
          <span className="font-headline text-token-headline-lg text-light-primary tabular-nums">
            {stats.audited}
          </span>
        </article>
      </section>

      {/* Category Breakdown Table */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-[16px] p-4 flex flex-col gap-3">
        <h3 className="font-title text-token-title-md text-light-on-surface">
          สรุปตามหมวดหมู่ครุภัณฑ์
        </h3>
        <div className="flex flex-col divide-y divide-light-outline-variant">
          {stats.categories.map((cat) => (
            <div key={cat.key} className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-token-body-md text-light-on-surface">{cat.label}</span>
              <span className="font-mono text-token-mono-md text-light-primary tabular-nums whitespace-nowrap">
                {cat.count} ชิ้น
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Export CSV Action */}
      <section className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setShowCsvPreview((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 w-full min-h-[52px] px-5 py-3 rounded-[12px] bg-light-primary text-light-on-primary text-token-label-lg hover:bg-light-primary-container transition-colors duration-150 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            download
          </span>
          <span>ส่งออกไฟล์ CSV (Export CSV)</span>
        </button>

        {showCsvPreview && (
          <div className="bg-light-surface-container-lowest border border-light-primary rounded-[16px] p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-token-label-lg text-light-primary">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  table_view
                </span>
                ตัวอย่างข้อมูล CSV พร้อมส่งออก
              </span>
              <div className="flex items-center gap-2">
                <span className="text-token-label-sm text-on-success-container bg-success-container px-2.5 py-0.5 rounded-full">
                  UTF-8
                </span>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[10px] bg-light-primary text-light-on-primary text-token-label-sm hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    file_download
                  </span>
                  <span>ดาวน์โหลด .csv</span>
                </button>
              </div>
            </div>
            <pre className="p-3 rounded-[12px] bg-light-surface-container-low font-mono text-token-mono-md text-light-on-surface overflow-x-auto leading-relaxed">
              {csvPreview}
            </pre>
          </div>
        )}
      </section>
    </div>
  );
}
