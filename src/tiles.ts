export interface TileTypeDef {
  id: string;
  name: string;
  accent: string;
  svg: string;
}

export const TILE_TYPES: TileTypeDef[] = [
  {
    id: 'grass',
    name: '青草',
    accent: '#4CAF50',
    svg: `<svg viewBox="0 0 64 64"><path d="M14 52 C14 34 20 22 26 14 C25 28 24 38 26 52 Z" fill="#47B84E" stroke="#265E2A" stroke-width="3" stroke-linejoin="round"/><path d="M28 52 C28 30 33 16 39 10 C39 24 38 38 38 52 Z" fill="#67D453" stroke="#265E2A" stroke-width="3" stroke-linejoin="round"/><path d="M40 52 C42 36 48 25 54 18 C51 32 49 42 48 52 Z" fill="#3BA345" stroke="#265E2A" stroke-width="3" stroke-linejoin="round"/><ellipse cx="32" cy="53" rx="22" ry="4.5" fill="#2E7D32" opacity="0.25"/></svg>`,
  },
  {
    id: 'carrot',
    name: '胡萝卜',
    accent: '#FF7043',
    svg: `<svg viewBox="0 0 64 64"><path d="M36 12 C34 8 42 6 44 12 C48 8 54 12 48 18 C54 18 54 25 46 24 Z" fill="#52C44B" stroke="#245C27" stroke-width="3" stroke-linejoin="round"/><path d="M44 20 C50 26 42 38 28 48 C20 54 13 55 12 52 C11 49 16 40 24 30 C32 20 38 15 44 20 Z" fill="#FF7B29" stroke="#7A2E0B" stroke-width="3" stroke-linejoin="round"/><path d="M29 31 L36 36 M22 40 L28 44" stroke="#B84510" stroke-width="3" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'corn',
    name: '玉米',
    accent: '#FBC02D',
    svg: `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="28" rx="13" ry="20" fill="#FFD53D" stroke="#8C5B00" stroke-width="3"/><path d="M24 18 H40 M21 26 H43 M22 34 H42 M32 10 V46" stroke="#D99400" stroke-width="2.2" stroke-linecap="round"/><path d="M18 32 C12 42 18 54 32 54 C24 46 24 38 22 32 Z" fill="#56C24A" stroke="#245C27" stroke-width="3" stroke-linejoin="round"/><path d="M46 32 C52 42 46 54 32 54 C40 46 40 38 42 32 Z" fill="#6CD458" stroke="#245C27" stroke-width="3" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'cabbage',
    name: '白菜',
    accent: '#66BB6A',
    svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="20" fill="#82DE6E" stroke="#2B6B2E" stroke-width="3"/><circle cx="32" cy="36" r="13" fill="#C4F4A6" stroke="#459442" stroke-width="2.5"/><path d="M24 22 C28 28 36 28 40 22" fill="none" stroke="#2B6B2E" stroke-width="2.8" stroke-linecap="round"/><path d="M22 42 C28 38 36 38 42 42" fill="none" stroke="#459442" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'wool',
    name: '羊毛球',
    accent: '#90A4AE',
    svg: `<svg viewBox="0 0 64 64"><g fill="#FFFFFF" stroke="#455A64" stroke-width="3" stroke-linejoin="round"><circle cx="22" cy="28" r="11"/><circle cx="32" cy="21" r="12"/><circle cx="42" cy="28" r="11"/><circle cx="41" cy="40" r="10"/><circle cx="31" cy="44" r="11"/><circle cx="21" cy="39" r="10"/></g><circle cx="32" cy="33" r="13" fill="#FFFFFF"/><path d="M25 32 Q32 26 39 32" fill="none" stroke="#B0BEC5" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'bell',
    name: '铃铛',
    accent: '#FFB300',
    svg: `<svg viewBox="0 0 64 64"><circle cx="32" cy="14" r="5" fill="#FFCA28" stroke="#7A4F00" stroke-width="3"/><path d="M18 42 C18 24 22 17 32 17 C42 17 46 24 46 42 L51 47 H13 Z" fill="#FFD54F" stroke="#7A4F00" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="50" r="5" fill="#E68A00" stroke="#7A4F00" stroke-width="2.5"/><path d="M24 26 C24 22 27 21 29 21" fill="none" stroke="#FFF8E1" stroke-width="3" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'milk',
    name: '牛奶瓶',
    accent: '#42A5F5',
    svg: `<svg viewBox="0 0 64 64"><path d="M24 12 H40 V19 L45 27 V50 C45 53 43 55 40 55 H24 C21 55 19 53 19 50 V27 L24 19 Z" fill="#FFFFFF" stroke="#37474F" stroke-width="3" stroke-linejoin="round"/><rect x="22" y="9" width="20" height="6" rx="2" fill="#4FC3F7" stroke="#0277BD" stroke-width="2.5"/><rect x="20.5" y="32" width="23" height="12" fill="#81D4FA"/><circle cx="32" cy="38" r="3.5" fill="#FFFFFF"/></svg>`,
  },
  {
    id: 'bucket',
    name: '水桶',
    accent: '#29B6F6',
    svg: `<svg viewBox="0 0 64 64"><path d="M18 24 C18 11 46 11 46 24" fill="none" stroke="#546E7A" stroke-width="3.5" stroke-linecap="round"/><path d="M16 24 H48 L43 52 C42.5 54 41 55 39 55 H25 C23 55 21.5 54 21 52 Z" fill="#5C9CE6" stroke="#234873" stroke-width="3" stroke-linejoin="round"/><ellipse cx="32" cy="24" rx="16" ry="4.5" fill="#90CAF9" stroke="#234873" stroke-width="3"/><path d="M19 36 H45" stroke="#234873" stroke-width="2.5" opacity="0.45"/></svg>`,
  },
  {
    id: 'fire',
    name: '篝火',
    accent: '#EF5350',
    svg: `<svg viewBox="0 0 64 64"><path d="M32 10 C42 22 49 30 46 42 C44 50 38 54 32 54 C24 54 18 48 18 39 C18 30 24 24 27 18 C28 23 30 23 32 10 Z" fill="#FF5722" stroke="#8C1D0B" stroke-width="3" stroke-linejoin="round"/><path d="M32 25 C38 32 40 38 38 45 C37 49 34 51 32 51 C28 51 25 48 25 43 C25 37 29 33 32 25 Z" fill="#FFCA28"/><rect x="16" y="49" width="32" height="6" rx="3" fill="#8D6E63" stroke="#4E342E" stroke-width="2.5"/></svg>`,
  },
  {
    id: 'stump',
    name: '木桩',
    accent: '#8D6E63',
    svg: `<svg viewBox="0 0 64 64"><path d="M17 24 H47 L51 50 C51 53 44 55 32 55 C20 55 13 53 13 50 Z" fill="#9C6B49" stroke="#4E311E" stroke-width="3" stroke-linejoin="round"/><ellipse cx="32" cy="24" rx="15" ry="6.5" fill="#E8C295" stroke="#4E311E" stroke-width="3"/><ellipse cx="32" cy="24" rx="8.5" ry="3.2" fill="none" stroke="#B38056" stroke-width="2"/><path d="M24 34 V46 M38 36 V49" stroke="#5D3A22" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'shears',
    name: '剪刀',
    accent: '#EC407A',
    svg: `<svg viewBox="0 0 64 64"><path d="M24 34 L48 14 L52 18 L30 39 Z" fill="#CFD8DC" stroke="#37474F" stroke-width="2.8" stroke-linejoin="round"/><path d="M24 30 L48 50 L52 46 L30 25 Z" fill="#ECEFF1" stroke="#37474F" stroke-width="2.8" stroke-linejoin="round"/><circle cx="20" cy="22" r="8" fill="none" stroke="#E53935" stroke-width="4"/><circle cx="20" cy="42" r="8" fill="none" stroke="#E53935" stroke-width="4"/><circle cx="31" cy="32" r="2.8" fill="#37474F"/></svg>`,
  },
  {
    id: 'hay',
    name: '干草垛',
    accent: '#D4A017',
    svg: `<svg viewBox="0 0 64 64"><rect x="13" y="20" width="38" height="30" rx="8" fill="#F4C44E" stroke="#875A0D" stroke-width="3"/><path d="M24 20 V50 M40 20 V50" stroke="#C62828" stroke-width="3.5"/><path d="M16 29 H21 M28 35 H36 M43 29 H48 M28 43 H36" stroke="#B27A14" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'apple',
    name: '红苹果',
    accent: '#E53935',
    svg: `<svg viewBox="0 0 64 64"><path d="M32 19 C32 13 36 10 40 10" fill="none" stroke="#5D4037" stroke-width="3.5" stroke-linecap="round"/><path d="M33 16 C40 10 48 13 45 20 C40 21 36 19 33 16 Z" fill="#66BB6A" stroke="#2E7D32" stroke-width="2.2"/><path d="M32 22 C24 18 14 24 15 36 C16 48 24 55 32 52 C40 55 48 48 49 36 C50 24 40 18 32 22 Z" fill="#F44336" stroke="#8E1616" stroke-width="3" stroke-linejoin="round"/><ellipse cx="24" cy="31" rx="3.2" ry="6" transform="rotate(-20 24 31)" fill="#FFCDD2" opacity="0.75"/></svg>`,
  },
  {
    id: 'clover',
    name: '四叶草',
    accent: '#26A69A',
    svg: `<svg viewBox="0 0 64 64"><path d="M32 34 C32 45 36 52 44 55" fill="none" stroke="#2E7D32" stroke-width="3.5" stroke-linecap="round"/><circle cx="24" cy="24" r="10" fill="#4DD07D" stroke="#1E6B3A" stroke-width="2.8"/><circle cx="40" cy="24" r="10" fill="#4DD07D" stroke="#1E6B3A" stroke-width="2.8"/><circle cx="24" cy="39" r="10" fill="#3BC26D" stroke="#1E6B3A" stroke-width="2.8"/><circle cx="40" cy="39" r="10" fill="#3BC26D" stroke="#1E6B3A" stroke-width="2.8"/><circle cx="32" cy="31.5" r="4" fill="#A5F3C2"/></svg>`,
  },
];

export const TILE_MAP: Record<string, TileTypeDef> = Object.fromEntries(
  TILE_TYPES.map((t) => [t.id, t])
);
