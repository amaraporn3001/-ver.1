import { AuditTask, EquipmentCategory, EquipmentItem, FontScaleOption, LoanRecord } from '../types';
import { WARD_EQUIPMENT_DATABASE } from './equipmentDatabase';

export const FONT_SCALES: FontScaleOption[] = [
  { value: 0.9, label: 'เล็ก' },
  { value: 1.0, label: 'ปกติ' },
  { value: 1.15, label: 'ใหญ่' },
  { value: 1.3, label: 'ใหญ่มาก' },
];

export const INITIAL_EQUIPMENT: EquipmentItem[] = WARD_EQUIPMENT_DATABASE;

export const INITIAL_LOANS: LoanRecord[] = [
  {
    id: 'loan-1',
    name: 'เครื่องวัดความดันโลหิตอัตโนมัติ',
    code: 'EQ-GER-0082',
    isExternal: false,
    borrower: 'พว.สมศรี ใจดี (หอผู้ป่วย 2)',
    borrowDate: '30 พ.ย. 69',
    dueDate: '02 ธ.ค. 69',
    status: 'borrowing',
  },
  {
    id: 'loan-2',
    name: 'รถเข็นผู้ป่วยพับได้ (สำรอง)',
    code: 'EQ-GER-0108',
    isExternal: false,
    borrower: 'นายมานะ รักษา (กายภาพบำบัด)',
    borrowDate: '01 ธ.ค. 69',
    dueDate: '01 ธ.ค. 69',
    status: 'borrowing',
  },
  {
    id: 'loan-3',
    name: 'เครื่องพ่นยาละอองฝอย',
    code: 'EQ-GER-0143',
    isExternal: false,
    borrower: 'พว.สุดา ดีงาม',
    borrowDate: '25 พ.ย. 69',
    dueDate: '29 พ.ย. 69',
    returnDate: '29 พ.ย. 69',
    status: 'returned',
  },
  {
    id: 'loan-4',
    name: 'เครื่องวัดออกซิเจนปลายนิ้ว',
    code: 'EQ-GER-0051',
    isExternal: false,
    borrower: 'นพ.วิชัย ใจซื่อ',
    borrowDate: '24 พ.ย. 69',
    dueDate: '28 พ.ย. 69',
    returnDate: '28 พ.ย. 69',
    status: 'returned',
  },
];

export const QUARTER_META: Record<1 | 2 | 3 | 4, { shortLabel: string; monthTitle: string; defaultHeading: string }> = {
  1: {
    shortLabel: 'Q1 ต.ค.-ธ.ค.',
    monthTitle: 'ธันวาคม 2569 (Q1 ปีงบ 70)',
    defaultHeading: 'รายการตรวจนับวันที่ 1 ธันวาคม 2569',
  },
  2: {
    shortLabel: 'Q2 ม.ค.-มี.ค.',
    monthTitle: 'มกราคม – มีนาคม 2570 (Q2 ปีงบ 70)',
    defaultHeading: 'รายการตรวจนับ Q2 (ม.ค. – มี.ค. 70)',
  },
  3: {
    shortLabel: 'Q3 เม.ย.-มิ.ย.',
    monthTitle: 'เมษายน – มิถุนายน 2570 (Q3 ปีงบ 70)',
    defaultHeading: 'รายการตรวจนับ Q3 (เม.ย. – มิ.ย. 70)',
  },
  4: {
    shortLabel: 'Q4 ก.ค.-ก.ย.',
    monthTitle: 'กรกฎาคม – กันยายน 2570 (Q4 ปีงบ 70)',
    defaultHeading: 'รายการตรวจนับ Q4 (ก.ค. – ก.ย. 70)',
  },
};

export const INITIAL_AUDIT_TASKS: Record<string, AuditTask> = {
  '1-1': {
    day: 1,
    quarter: 1,
    title: 'ตรวจนับห้อง A04 & เตียงผู้ป่วย (MU-001 ถึง MU-032)',
    sub: 'IPD ชั้น 2 ห้อง A04 · ผู้ตรวจ: กิตติศักดิ์ วิชัยดิษฐ์',
    status: 'รอตรวจนับ',
    completed: false,
  },
  '1-10': {
    day: 10,
    quarter: 1,
    title: 'ตรวจนับห้อง A05 & A06 (72 รายการ Pending)',
    sub: 'IPD ชั้น 2 ห้อง A05-A06 · ติดสติ๊กเกอร์ MU',
    status: 'ตามกำหนดการ',
    completed: false,
  },
  '1-15': {
    day: 15,
    quarter: 1,
    title: 'ตรวจนับห้องเก็บของ & เคาว์เตอร์พยาบาล',
    sub: 'IPD ชั้น 2 · เสาน้ำเกลือและอุปกรณ์ IT',
    status: 'เร่งด่วน',
    completed: false,
  },
  '2-1': {
    day: 1,
    quarter: 2,
    title: 'ตรวจนับห้อง A05 & A06 (72 รายการ Pending)',
    sub: 'IPD ชั้น 2 ห้อง A05-A06 · ติดตามสติ๊กเกอร์ MU',
    status: 'ตามกำหนดการ',
    completed: false,
  },
  '3-1': {
    day: 1,
    quarter: 3,
    title: 'ตรวจนับห้องเก็บของ & อุปกรณ์เคลื่อนย้าย',
    sub: 'IPD ชั้น 2 · เสาน้ำเกลือและวอร์คเกอร์ (MU-140..176)',
    status: 'ตามกำหนดการ',
    completed: false,
  },
  '4-1': {
    day: 1,
    quarter: 4,
    title: 'สรุปปิดยอดตรวจนับประจำปีงบประมาณ 2570',
    sub: 'IPD ชั้น 2 ทั้งหมด 250 รายการ · ตัดรอบ 30 ก.ย. 70',
    status: 'ปิดรอบปีงบ 70',
    completed: false,
  },
};

// Live counts come directly from the complete 250-item PDF database and any added records
export const BASELINE_CATEGORY_OFFSETS: Record<EquipmentCategory, { label: string; offset: number }> = {
  lab_medical: { label: 'เครื่องมือแพทย์ (lab_medical)', offset: 0 },
  office_furniture: { label: 'เฟอร์นิเจอร์ (office_furniture)', offset: 0 },
  general_equipment: { label: 'ครุภัณฑ์ทั่วไป (general_equipment)', offset: 0 },
  it_computing: { label: 'คอมพิวเตอร์/เครือข่าย (it_computing)', offset: 0 },
  av_multimedia: { label: 'โสตทัศนูปกรณ์ (av_multimedia)', offset: 0 },
};

export const BASELINE_KPI_OFFSETS = {
  hasMu: 0,
  pendingMu: 0,
  audited: 0,
};
