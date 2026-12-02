import { TabKey } from '../types';
import { FontScaleControl } from './FontScaleControl';

interface AppHeaderProps {
  username: string;
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  scaleIdx: number;
  onChangeScale: (delta: number) => void;
}

const DESKTOP_TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'equipment', label: 'รายการ', icon: 'inventory_2' },
  { key: 'receive', label: 'รับเข้า', icon: 'qr_code_scanner' },
  { key: 'borrow', label: 'ยืม/คืน', icon: 'swap_horiz' },
  { key: 'audit', label: 'ตรวจนับ', icon: 'calendar_month' },
  { key: 'summary', label: 'สรุปผล', icon: 'bar_chart' },
];

export function AppHeader({
  username,
  activeTab,
  onSelectTab,
  scaleIdx,
  onChangeScale,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-[12px] bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              elderly
            </span>
          </div>
          <div className="min-w-0">
            <h1 className="font-headline text-token-title-md text-light-on-surface truncate">
              ครุภัณฑ์ผู้สูงอายุ
            </h1>
            <div className="flex items-center gap-1.5 text-light-primary">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                local_hospital
              </span>
              <span className="text-token-label-sm truncate">{username}</span>
            </div>
          </div>
        </div>

        {/* Desktop inline navigation */}
        <nav aria-label="เมนูหลัก" className="hidden md:flex items-center gap-1">
          {DESKTOP_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onSelectTab(tab.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] text-token-label-sm whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-light-primary-tint text-light-primary font-semibold'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[18px] ${isActive ? 'material-symbols-filled' : ''}`}
                  aria-hidden="true"
                >
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <FontScaleControl scaleIdx={scaleIdx} onChangeScale={onChangeScale} />
        </div>
      </div>
    </header>
  );
}
