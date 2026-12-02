import { TabKey } from '../types';

interface BottomNavProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'equipment', label: 'รายการ', icon: 'inventory_2' },
  { key: 'receive', label: 'รับเข้า', icon: 'qr_code_scanner' },
  { key: 'borrow', label: 'ยืม/คืน', icon: 'swap_horiz' },
  { key: 'audit', label: 'ตรวจนับ', icon: 'calendar_month' },
  { key: 'summary', label: 'สรุปผล', icon: 'bar_chart' },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="เมนูลัดหลัก"
      className="md:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-1.5 py-1.5"
    >
      <div className="grid grid-cols-5 gap-1">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSelectTab(tab.key)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-[12px] min-h-[48px] transition-colors duration-150 cursor-pointer ${
                isActive
                  ? 'bg-light-primary-tint text-light-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[22px] ${isActive ? 'material-symbols-filled' : ''}`}
                aria-hidden="true"
              >
                {tab.icon}
              </span>
              <span className="text-token-label-sm whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
