import './styles.css';
import { TILE_MAP } from './tiles';
import { sound } from './audio';
import {
  BOARD_GRID_COLS,
  BOARD_GRID_ROWS,
  DOCK_CAPACITY,
  GameMode,
  GameState,
  createGameState,
  finalizeMatchedTiles,
  getRemainingBoardCount,
  isTileBlocked,
  loadStats,
  pickTile,
  saveStats,
  useRemovePowerup,
  useShufflePowerup,
  useUndoPowerup,
} from './engine';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let state: GameState = createGameState('level1');
let stats = loadStats();
let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
let comboTimer: number | null = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e as BeforeInstallPromptEvent;
  render();
});

function startMode(mode: GameMode) {
  state = createGameState(mode);
  if (mode !== 'level1') {
    stats.attempts += 1;
    saveStats(stats);
  }
  render();
}

function showToast(text: string) {
  const el = document.getElementById('combo-toast');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  if (comboTimer !== null) clearTimeout(comboTimer);
  comboTimer = window.setTimeout(() => {
    el.classList.remove('show');
  }, 950);
}

function handleTileClick(tileId: number, el?: HTMLElement) {
  sound.unlockAndMaybeStartBgm();
  const tile = state.tiles.find((t) => t.id === tileId);
  if (!tile) return;

  if (tile.zone === 'board' && isTileBlocked(state, tile)) {
    sound.playBlocked();
    if (el) {
      el.classList.remove('shake');
      void el.offsetWidth;
      el.classList.add('shake');
    }
    return;
  }

  const res = pickTile(state, tileId);
  if (!res.accepted) {
    sound.playBlocked();
    return;
  }

  sound.playTap();
  render();

  if (res.matchedIds.length === 3) {
    sound.playMatch();
    if (state.combo >= 2) {
      showToast(`🔥 ${state.combo} 连消！`);
    }
    window.setTimeout(() => {
      finalizeMatchedTiles(state, res.matchedIds);
      render();
    }, 260);
  }

  if (res.won) {
    window.setTimeout(() => {
      sound.playWin();
      if (state.mode !== 'level1') {
        stats.wins += 1;
        if (state.mode === 'daily') {
          stats.dailyCompletedDate = state.seedLabel;
        }
        saveStats(stats);
      }
      render();
    }, 300);
  } else if (res.lost) {
    window.setTimeout(() => {
      sound.playLose();
      render();
    }, 180);
  }
}

function renderMeadowTufts(): string {
  const positions = [
    [8, 14],
    [84, 18],
    [15, 42],
    [90, 52],
    [6, 72],
    [88, 78],
    [48, 10],
  ];
  return positions
    .map(
      ([left, top], idx) =>
        `<div class="meadow-tuft" style="left:${left}%;top:${top}%;animation-delay:${idx * 0.4}s"></div>`
    )
    .join('');
}

function render(): void {
  const app = document.getElementById('app');
  if (!app) return;

  const remaining = getRemainingBoardCount(state);
  const modeLabel =
    state.mode === 'level1'
      ? '第 1 关 · 新手羊圈'
      : state.mode === 'daily'
        ? `每日挑战 · ${state.seedLabel}`
        : '第 2 关 · 经典地狱';

  const boardTiles = state.tiles
    .filter((t) => t.zone === 'board')
    .sort((a, b) => a.z - b.z || a.id - b.id);

  const boardHtml = boardTiles
    .map((tile) => {
      const blocked = isTileBlocked(state, tile);
      const def = TILE_MAP[tile.type];
      const leftPct = (tile.x / BOARD_GRID_COLS) * 100;
      const topPct = (tile.y / BOARD_GRID_ROWS) * 100;
      const zIdx = tile.z * 20 + (tile.stack ? 5 : 1);
      return `
        <div
          class="tile ${blocked ? 'blocked' : ''}"
          data-tile-id="${tile.id}"
          style="left:${leftPct}%;top:${topPct}%;z-index:${zIdx};"
          title="${def?.name ?? tile.type}"
        >
          <div class="tile-inner">${def?.svg ?? ''}</div>
        </div>
      `;
    })
    .join('');

  const holdingHtml = state.holding
    .map((id) => {
      const tile = state.tiles.find((t) => t.id === id);
      if (!tile) return '';
      const def = TILE_MAP[tile.type];
      return `
        <div class="holding-tile" data-tile-id="${tile.id}" title="${def?.name ?? tile.type}">
          <div class="tile-inner">${def?.svg ?? ''}</div>
        </div>
      `;
    })
    .join('');

  const activeDockCount = state.dock.filter((id) => {
    const t = state.tiles.find((x) => x.id === id);
    return t && !t.matching;
  }).length;

  const dockSlotsHtml = Array.from({ length: DOCK_CAPACITY }, (_, i) => {
    const tileId = state.dock[i];
    const tile = tileId ? state.tiles.find((t) => t.id === tileId) : undefined;
    const danger = activeDockCount >= 5 && i >= activeDockCount;
    if (!tile) {
      return `<div class="dock-slot ${danger ? 'danger' : ''}"></div>`;
    }
    const def = TILE_MAP[tile.type];
    return `
      <div class="dock-slot">
        <div class="dock-tile ${tile.matching ? 'matching' : ''}">
          <div class="tile-inner">${def?.svg ?? ''}</div>
        </div>
      </div>
    `;
  }).join('');

  const pwaBannerHtml = deferredInstallPrompt
    ? `
      <div class="pwa-banner">
        <span>📱 安装到桌面，离线随时玩羊了个羊</span>
        <button id="btn-install-pwa">安装 PWA</button>
      </div>
    `
    : '';

  let modalHtml = '';
  if (state.status === 'won') {
    const isL1 = state.mode === 'level1';
    modalHtml = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-emoji">${isL1 ? '🐑' : '🏆'}</div>
          <h2>${isL1 ? '第一关轻松拿下！' : '恭喜加入羊群！'}</h2>
          <p>${
            isL1
              ? '热身完毕！准备好迎接真正的「羊了个羊」第二关了吗？'
              : `你成功清空了全部 ${state.totalTriples * 3} 张卡牌！累计通关 ${stats.wins} 次。`
          }</p>
          <div class="modal-actions">
            ${
              isL1
                ? `<button class="btn-primary" id="modal-next">挑战第 2 关（地狱难度）</button>
                   <button class="btn-secondary" id="modal-daily">试试今日可解挑战</button>`
                : `<button class="btn-primary" id="modal-restart">再来一局</button>
                   <button class="btn-secondary" id="modal-daily">切换每日挑战</button>`
            }
          </div>
        </div>
      </div>
    `;
  } else if (state.status === 'lost') {
    modalHtml = `
      <div class="modal-overlay">
        <div class="modal-card">
          <div class="modal-emoji">😵</div>
          <h2>槽位已满，差点就过了！</h2>
          <p>场上还剩 ${remaining} 张牌。${
            state.reviveUsed
              ? '本局复活机会已用完，调整策略再来一局吧！'
              : '可使用免费复活，将槽位前 3 张牌移出暂存区继续挑战！'
          }</p>
          <div class="modal-actions">
            ${
              !state.reviveUsed
                ? `<button class="btn-primary" id="modal-revive">✨ 免费复活（移出 3 张）</button>`
                : ''
            }
            <button class="${state.reviveUsed ? 'btn-primary' : 'btn-secondary'}" id="modal-restart">重新开始本关</button>
          </div>
        </div>
      </div>
    `;
  }

  app.innerHTML = `
    <div class="meadow-bg">${renderMeadowTufts()}</div>
    <div class="game-shell">
      <header class="top-bar">
        <div class="brand">
          <div class="brand-sheep"><img src="./icon.svg" alt="羊了个羊" /></div>
          <div class="brand-text">
            <h1>羊了个羊</h1>
            <div class="brand-sub">${modeLabel} · 已入羊群 ${stats.wins} 次</div>
          </div>
        </div>
        <div class="top-actions">
          <button class="icon-btn ${sound.isBgmEnabled() ? '' : 'off'}" id="btn-bgm" title="背景音乐">🎵</button>
          <button class="icon-btn ${sound.isSfxEnabled() ? '' : 'off'}" id="btn-sfx" title="音效开关">🔊</button>
          <button class="icon-btn" id="btn-restart" title="重开本关">🔄</button>
        </div>
      </header>

      <div class="mode-strip">
        <div class="mode-tabs">
          <button class="mode-tab ${state.mode === 'level1' ? 'active' : ''}" data-mode="level1">第1关</button>
          <button class="mode-tab ${state.mode === 'level2' ? 'active' : ''}" data-mode="level2">第2关</button>
          <button class="mode-tab ${state.mode === 'daily' ? 'active' : ''}" data-mode="daily">每日可解</button>
        </div>
        <div class="remaining-pill">剩余 ${remaining} 张</div>
      </div>

      ${pwaBannerHtml}

      <main class="board-wrap">
        <div class="board-stage" id="board-stage">${boardHtml}</div>
      </main>

      <section class="holding-row" aria-label="移出暂存区">${holdingHtml}</section>

      <section class="dock-frame" aria-label="消除槽位">
        <div class="dock-slots">${dockSlotsHtml}</div>
      </section>

      <footer class="powerup-bar">
        <button class="power-btn" id="btn-remove" ${state.powerups.remove <= 0 || activeDockCount === 0 ? 'disabled' : ''}>
          <span class="power-icon">⬆️</span>
          <span>移出3张</span>
          <span class="power-badge">${state.powerups.remove}</span>
        </button>
        <button class="power-btn" id="btn-undo" ${state.powerups.undo <= 0 || state.history.length === 0 ? 'disabled' : ''}>
          <span class="power-icon">↩️</span>
          <span>撤回</span>
          <span class="power-badge">${state.powerups.undo}</span>
        </button>
        <button class="power-btn" id="btn-shuffle" ${state.powerups.shuffle <= 0 || remaining < 2 ? 'disabled' : ''}>
          <span class="power-icon">🔀</span>
          <span>洗牌</span>
          <span class="power-badge">${state.powerups.shuffle}</span>
        </button>
      </footer>
    </div>
    <div id="combo-toast" class="combo-toast"></div>
    ${modalHtml}
  `;

  bindEvents();
}

function bindEvents() {
  document.querySelectorAll<HTMLElement>('[data-tile-id]').forEach((el) => {
    el.addEventListener('click', () => {
      const id = Number(el.dataset.tileId);
      handleTileClick(id, el);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.playTap();
      startMode(btn.dataset.mode as GameMode);
    });
  });

  document.getElementById('btn-bgm')?.addEventListener('click', () => {
    sound.toggleBgm();
    render();
  });

  document.getElementById('btn-sfx')?.addEventListener('click', () => {
    sound.toggleSfx();
    render();
  });

  document.getElementById('btn-restart')?.addEventListener('click', () => {
    sound.playTap();
    startMode(state.mode);
  });

  document.getElementById('btn-remove')?.addEventListener('click', () => {
    if (useRemovePowerup(state, false)) {
      sound.playPowerup();
      showToast('⬆️ 已移出 3 张牌');
      render();
    }
  });

  document.getElementById('btn-undo')?.addEventListener('click', () => {
    if (useUndoPowerup(state)) {
      sound.playPowerup();
      showToast('↩️ 已撤回一步');
      render();
    }
  });

  document.getElementById('btn-shuffle')?.addEventListener('click', () => {
    if (useShufflePowerup(state)) {
      sound.playPowerup();
      showToast('🔀 场上卡牌已洗牌');
      render();
    }
  });

  document.getElementById('modal-next')?.addEventListener('click', () => {
    sound.playTap();
    startMode('level2');
  });

  document.getElementById('modal-daily')?.addEventListener('click', () => {
    sound.playTap();
    startMode('daily');
  });

  document.getElementById('modal-restart')?.addEventListener('click', () => {
    sound.playTap();
    startMode(state.mode);
  });

  document.getElementById('modal-revive')?.addEventListener('click', () => {
    if (useRemovePowerup(state, true)) {
      sound.playPowerup();
      showToast('✨ 复活成功！');
      render();
    }
  });

  document.getElementById('btn-install-pwa')?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    deferredInstallPrompt = null;
    render();
  });
}

render();
