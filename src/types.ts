export type TabKey = 'equipment' | 'receive' | 'borrow' | 'audit' | 'summary';

export type EquipmentStatus = 'ใช้งาน' | 'ตรวจนับแล้ว' | 'รอเลข MU';

export type EquipmentCategory =
  | 'lab_medical'
  | 'office_furniture'
  | 'general_equipment'
  | 'it_computing'
  | 'av_multimedia';

export interface EquipmentItem {
  docId?: string;
  rowNo?: number;
  id: string;
  muCode: string;
  assetNumber: string;
  name: string;
  nameEn?: string;
  brand?: string;
  model?: string;
  category: EquipmentCategory;
  location: string;
  status: EquipmentStatus;
  checked: string;
  fiscalYear?: string;
  startUseDate?: string;
  moveDate?: string;
  remarks?: string;
  auditor?: string;
  img?: string;
}

export interface LoanRecord {
  id: string;
  name: string;
  code: string;
  isExternal: boolean;
  department?: string;
  borrower: string;
  detail?: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'borrowing' | 'returned';
}

export interface AuditTask {
  day: number;
  quarter: 1 | 2 | 3 | 4;
  title: string;
  sub: string;
  status: 'รอตรวจนับ' | 'ตามกำหนดการ' | 'เร่งด่วน' | 'กำหนดล่วงหน้า' | 'ตรวจนับแล้ว' | 'ปกติ' | 'ปิดรอบปีงบ 70';
  completed: boolean;
}

export interface UserSession {
  email: string;
  username: string;
}

export interface FontScaleOption {
  value: number;
  label: string;
}
