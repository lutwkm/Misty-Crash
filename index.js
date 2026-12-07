<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="theme-color" content="#0a0f0d" />
  <title>迷霧墜機：森林求生</title>
  <!-- 強化 Three.js 載入防呆：主 CDN 失敗時自動切換備援 CDN -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"
          onerror="this.onerror=null;this.src='https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js';"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&family=Oswald:wght@600;700&display=swap');

    :root {
      --rust-amber: #d97706;
      --hazard-yellow: #f59e0b;
      --blood-crimson: #b91c1c;
      --forest-dark: #0a0f0d;
      --panel-border: #374151;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      user-select: none;
      -webkit-user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    html, body {
      background: var(--forest-dark);
      color: #e5e7eb;
      font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
      width: 100%;
      height: 100%;
      min-height: 100dvh;
      overflow: hidden;
    }

    #app {
      position: relative;
      width: 100vw;
      height: 100dvh;
      overflow: hidden;
      background: radial-gradient(circle at 50% 35%, #16221c 0%, #070b09 85%);
    }

    .backdrop-vignette {
      position: absolute;
      inset: 0;
      z-index: 1;
      background: radial-gradient(circle at 50% 42%, rgba(10, 15, 13, 0.2) 0%, rgba(5, 8, 7, 0.9) 85%);
      pointer-events: none;
    }

    .screen {
      position: absolute;
      inset: 0;
      z-index: 10;
      display: none;
      opacity: 0;
      transition: opacity 0.2s ease;
      padding-top: env(safe-area-inset-top);
      padding-bottom: env(safe-area-inset-bottom);
      padding-left: env(safe-area-inset-left);
      padding-right: env(safe-area-inset-right);
    }

    .screen.active {
      display: flex;
      opacity: 1;
    }

    .survival-panel {
      background: linear-gradient(165deg, rgba(18, 24, 21, 0.96), rgba(10, 14, 12, 0.98));
      border: 1px solid var(--panel-border);
      box-shadow: 0 18px 48px rgba(0, 0, 0, 0.88), inset 0 1px 0 rgba(255, 255, 255, 0.07);
      border-radius: 12px;
      position: relative;
    }

    .btn-danger-cta {
      position: relative;
      background: linear-gradient(180deg, #dc2626 0%, #991b1b 60%, #7f1d1d 100%);
      color: #f9fafb;
      border: 1.5px solid #f87171;
      border-radius: 10px;
      font-weight: 900;
      letter-spacing: 0.06em;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(185, 28, 28, 0.42), inset 0 1px 2px rgba(255, 255, 255, 0.3);
      transition: transform 0.14s ease, filter 0.14s ease;
    }

    .btn-danger-cta:hover {
      filter: brightness(1.08);
      transform: translateY(-1px);
    }

    .btn-danger-cta:active {
      transform: translateY(1px);
    }

    .btn-tactical-ghost {
      background: rgba(17, 24, 21, 0.92);
      color: #d1d5db;
      border: 1px solid #4b5563;
      border-radius: 8px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: border-color 0.15s ease, color 0.15s ease;
    }

    .btn-tactical-ghost:hover {
      border-color: #f59e0b;
      color: #fef3c7;
    }

    /* 主畫面 */
    #screen-title {
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      padding: clamp(12px, 2.5vh, 22px) clamp(14px, 3vw, 24px);
      overflow-y: auto;
    }

    .top-nav-strip {
      width: 100%;
      max-width: 1240px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .flight-status-badge {
      background: rgba(10, 14, 13, 0.9);
      border: 1px solid rgba(245, 158, 11, 0.5);
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12px;
      color: #fbbf24;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .rec-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #ef4444;
      box-shadow: 0 0 8px #ef4444;
    }

    .title-center-stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      max-width: 780px;
      gap: 14px;
      margin: auto 0;
    }

    .logo-flight-code {
      font-family: "Oswald", sans-serif;
      font-size: clamp(12px, 1.4vw, 15px);
      letter-spacing: 0.32em;
      color: #f59e0b;
      font-weight: 700;
    }

    .logo-main-title {
      font-size: clamp(32px, 5.4vw, 62px);
      font-weight: 900;
      line-height: 1.1;
      letter-spacing: 0.05em;
      color: #f9fafb;
      text-shadow: 0 6px 26px rgba(0, 0, 0, 0.95);
    }

    .logo-subtitle {
      font-size: clamp(13px, 1.5vw, 16px);
      color: #d1d5db;
      max-width: 640px;
      line-height: 1.65;
    }

    #btnStartFlow {
      margin-top: 8px;
      padding: 15px 54px;
      font-size: 19px;
    }

    /* 模式選擇 */
    #screen-mode {
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
      gap: 18px;
      background: rgba(5, 8, 7, 0.92);
      overflow-y: auto;
    }

    .header-bar {
      width: 100%;
      max-width: 1080px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .header-bar h2 {
      font-size: clamp(20px, 2.8vw, 26px);
      font-weight: 900;
      color: #f3f4f6;
    }

    .mode-grid {
      width: 100%;
      max-width: 1080px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
    }

    .mode-card {
      padding: 22px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
      cursor: pointer;
      transition: transform 0.18s ease, border-color 0.18s ease;
    }

    .mode-card:hover {
      transform: translateY(-4px);
      border-color: #f59e0b;
    }

    .mode-banner-box {
      height: 136px;
      border-radius: 8px;
      border: 1px solid #374151;
      background: radial-gradient(circle at 30% 30%, #1e2d25 0%, #0b110e 90%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px;
      text-align: center;
    }

    /* 選角大廳單欄置中簡潔化 */
    #screen-hero {
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding: 14px 16px 24px;
      gap: 12px;
      background: rgba(5, 8, 7, 0.95);
      overflow-y: auto;
    }

    .single-col-hall {
      width: 100%;
      max-width: 680px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 16px;
    }

    .side-switch {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .side-btn {
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid #374151;
      background: #111614;
      color: #9ca3af;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .side-btn.surv-on {
      border-color: #22c55e;
      background: rgba(21, 128, 61, 0.25);
      color: #86efac;
    }

    .side-btn.kill-on {
      border-color: #ef4444;
      background: rgba(185, 28, 28, 0.28);
      color: #fca5a5;
    }

    .hero-list-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(165px, 1fr));
      gap: 8px;
    }

    .hero-tile {
      background: #111614;
      border: 1px solid #2d3733;
      border-radius: 8px;
      padding: 8px 10px;
      display: flex;
      align-items: center;
      gap: 9px;
      cursor: pointer;
      transition: border-color 0.15s ease, background 0.15s ease;
    }

    .hero-tile.selected {
      border-color: #f59e0b;
      background: rgba(217, 119, 6, 0.24);
    }

    .hero-tile.locked-peer {
      opacity: 0.45;
      border-color: #ef4444;
      cursor: not-allowed;
    }

    .tile-thumb {
      width: 40px;
      height: 40px;
      border-radius: 6px;
      background: #090d0b;
      border: 1px solid #4b5563;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      overflow: hidden;
    }

    .compact-hero-summary {
      background: rgba(9, 13, 12, 0.9);
      border: 1px solid #374151;
      border-radius: 10px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .compact-hero-top {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .hero-portrait-mini {
      width: 64px;
      height: 64px;
      border-radius: 10px;
      object-fit: cover;
      border: 1.5px solid rgba(245, 158, 11, 0.7);
      flex-shrink: 0;
    }

    .stat-line {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
    }

    .stat-bar-bg {
      flex: 1;
      height: 7px;
      background: #070a09;
      border-radius: 4px;
      overflow: hidden;
      border: 1px solid #262e2b;
    }

    .stat-bar-val {
      height: 100%;
      background: linear-gradient(90deg, #d97706, #ef4444);
      transition: width 0.2s ease;
    }

    .mp-lobby-box {
      width: 100%;
      background: rgba(11, 16, 14, 0.94);
      border: 1px solid #4b5563;
      border-radius: 8px;
      padding: 10px;
      display: none;
      flex-direction: column;
      gap: 6px;
    }

    .mp-peer-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      padding: 5px 8px;
      background: #141b18;
      border-radius: 6px;
      border: 1px solid #2d3733;
    }

    .room-config-bar {
      width: 100%;
      background: rgba(9, 13, 12, 0.92);
      border: 1px solid #374151;
      border-radius: 8px;
      padding: 10px 12px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
    }

    .room-config-bar input, .room-config-bar select {
      background: #131917;
      border: 1px solid #4b5563;
      color: #f3f4f6;
      border-radius: 6px;
      padding: 5px 8px;
      font-size: 12px;
      user-select: text;
    }

    /* 3D 生存戰場 HUD */
    #screen-game {
      background: #080d0b;
    }

    #battleViewport {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 1;
      touch-action: none;
    }

    #labelOverlayCanvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 4;
      pointer-events: none;
    }

    #fearOverlay {
      position: absolute;
      inset: 0;
      z-index: 6;
      pointer-events: none;
      transition: background 0.25s ease;
    }

    #bloodMoonBanner {
      display: none;
      position: absolute;
      top: 112px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 23;
      background: linear-gradient(90deg, rgba(127, 29, 29, 0.96), rgba(185, 28, 28, 0.96));
      border: 1.5px solid #fca5a5;
      color: #fef2f2;
      padding: 8px 20px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 900;
      letter-spacing: 0.05em;
      box-shadow: 0 0 28px rgba(220, 38, 38, 0.8);
      pointer-events: none;
      max-width: 92vw;
      text-align: center;
    }

    #hudTopBar {
      position: absolute;
      top: max(10px, env(safe-area-inset-top));
      left: max(12px, env(safe-area-inset-left));
      right: max(12px, env(safe-area-inset-right));
      z-index: 15;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      pointer-events: none;
      gap: 8px;
      flex-wrap: wrap;
    }

    .hud-box {
      background: rgba(10, 14, 13, 0.92);
      border: 1px solid #4b5563;
      border-radius: 8px;
      padding: 7px 12px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.78);
      pointer-events: auto;
    }

    #timerText {
      font-family: "Oswald", sans-serif;
      font-size: clamp(20px, 2.5vw, 26px);
      font-weight: 700;
      color: #fbbf24;
      letter-spacing: 0.04em;
    }

    .phase-pill {
      padding: 3px 9px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 800;
      background: rgba(21, 128, 61, 0.25);
      color: #86efac;
      border: 1px solid rgba(34, 197, 94, 0.5);
    }

    .phase-pill.hunt {
      background: rgba(185, 28, 28, 0.32);
      color: #fca5a5;
      border-color: rgba(239, 68, 68, 0.65);
    }

    .phase-pill.ghost {
      background: rgba(14, 116, 144, 0.32);
      color: #67e8f9;
      border-color: rgba(34, 211, 238, 0.65);
    }

    #missionIntroBanner {
      display: none;
      position: absolute;
      top: 116px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 22;
      background: linear-gradient(135deg, rgba(15, 23, 20, 0.96), rgba(45, 16, 16, 0.96));
      border: 1.5px solid #f59e0b;
      color: #fef3c7;
      padding: 12px 22px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 800;
      letter-spacing: 0.04em;
      line-height: 1.55;
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.9), 0 0 18px rgba(245, 158, 11, 0.25);
      pointer-events: none;
      max-width: 92vw;
      text-align: center;
      transition: opacity 0.65s ease;
    }

    #trapAlertBanner {
      display: none;
      position: absolute;
      top: 176px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 18;
      background: linear-gradient(90deg, rgba(127, 29, 29, 0.95), rgba(185, 28, 28, 0.95));
      border: 1.5px solid #fca5a5;
      color: #ffffff;
      padding: 8px 20px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 900;
      box-shadow: 0 8px 28px rgba(220, 38, 38, 0.65);
      pointer-events: none;
      max-width: 92vw;
      text-align: center;
    }

    #pickupPrompt {
      display: none;
      position: absolute;
      bottom: 98px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 24;
      background: rgba(12, 18, 15, 0.96);
      border: 2px solid #22c55e;
      color: #bbf7d0;
      padding: 9px 18px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 800;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.88);
      cursor: pointer;
      max-width: 90vw;
      text-align: center;
    }

    #battleTipBanner {
      position: absolute;
      top: 72px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 14;
      background: rgba(10, 14, 13, 0.92);
      border: 1px solid #4b5563;
      padding: 5px 14px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 700;
      color: #e5e7eb;
      pointer-events: none;
      max-width: 94vw;
      text-align: center;
    }

    #hudBottomDock {
      position: absolute;
      bottom: max(12px, env(safe-area-inset-bottom));
      left: 50%;
      transform: translateX(-50%);
      z-index: 20;
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(12, 16, 15, 0.95);
      border: 1.5px solid #4b5563;
      border-radius: 14px;
      padding: 8px 14px;
      box-shadow: 0 12px 34px rgba(0, 0, 0, 0.85);
      pointer-events: auto;
      max-width: 96vw;
    }

    .dock-avatar {
      width: 48px;
      height: 48px;
      border-radius: 8px;
      background: #090d0b;
      border: 1.5px solid #f59e0b;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .skill-wheel {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .wheel-btn {
      position: relative;
      width: 60px;
      height: 60px;
      background: linear-gradient(180deg, #1f2925 0%, #111614 100%);
      border: 1.5px solid #6b7280;
      border-radius: 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      cursor: pointer;
      color: #f3f4f6;
      flex-shrink: 0;
    }

    .wheel-btn:hover {
      border-color: #f59e0b;
    }

    .wheel-btn.ult {
      width: 66px;
      height: 66px;
      border-color: #f59e0b;
    }

    .wheel-btn.inv-slot {
      border-color: #22c55e;
      background: linear-gradient(180deg, #132a1e 0%, #0d1612 100%);
    }

    .wheel-btn.inv-empty {
      border-style: dashed;
      border-color: #374151;
      opacity: 0.65;
      cursor: default;
    }

    .wheel-btn.active-toggle {
      border-color: #22c55e;
      background: rgba(21, 128, 61, 0.25);
    }

    .keycap-badge {
      position: absolute;
      top: -6px;
      left: -5px;
      z-index: 4;
      background: linear-gradient(180deg, #374151 0%, #111827 100%);
      color: #fbbf24;
      border: 1px solid #9ca3af;
      border-bottom-width: 2px;
      border-radius: 4px;
      padding: 1px 5px;
      font-family: "Oswald", "Noto Sans TC", monospace;
      font-size: 10px;
      font-weight: 800;
      line-height: 1.2;
      letter-spacing: 0.03em;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.85);
      pointer-events: none;
    }

    .keycap-sub-badge {
      position: absolute;
      top: -6px;
      right: -5px;
      z-index: 4;
      background: #1f2937;
      color: #93c5fd;
      border: 1px solid #6b7280;
      border-radius: 4px;
      padding: 1px 4px;
      font-family: "Oswald", monospace;
      font-size: 9px;
      font-weight: 700;
      line-height: 1.15;
      pointer-events: none;
    }

    .wheel-cd {
      position: absolute;
      inset: 0;
      z-index: 5;
      background: rgba(5, 8, 7, 0.88);
      border-radius: 8px;
      display: none;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 900;
      color: #fbbf24;
    }

    .dock-divider {
      width: 1px;
      height: 42px;
      background: #374151;
      margin: 0 2px;
      flex-shrink: 0;
    }

    #mobileMovePad {
      display: none;
      position: absolute;
      bottom: max(16px, env(safe-area-inset-bottom));
      left: max(16px, env(safe-area-inset-left));
      z-index: 25;
      width: 132px;
      height: 132px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(20, 30, 25, 0.72) 0%, rgba(10, 15, 13, 0.88) 100%);
      border: 2px solid rgba(245, 158, 11, 0.65);
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.85), inset 0 0 14px rgba(245, 158, 11, 0.16);
      touch-action: none;
      align-items: center;
      justify-content: center;
    }

    #mobileMovePad.active-touch {
      border-color: #22c55e;
      box-shadow: 0 10px 30px rgba(34, 197, 94, 0.35), inset 0 0 18px rgba(34, 197, 94, 0.25);
    }

    .pad-dir-arrow {
      position: absolute;
      font-size: 11px;
      font-weight: 900;
      color: rgba(251, 191, 36, 0.65);
      pointer-events: none;
    }
    .pad-dir-arrow.up { top: 6px; left: 50%; transform: translateX(-50%); }
    .pad-dir-arrow.down { bottom: 6px; left: 50%; transform: translateX(-50%); }
    .pad-dir-arrow.left { left: 8px; top: 50%; transform: translateY(-50%); }
    .pad-dir-arrow.right { right: 8px; top: 50%; transform: translateY(-50%); }

    #mobileMoveKnob {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: linear-gradient(180deg, #f59e0b 0%, #b45309 100%);
      border: 2px solid #fef3c7;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.85);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 900;
      color: #0a0f0d;
      pointer-events: none;
      transform: translate(0px, 0px);
      transition: background 0.12s ease;
    }

    #mobileMovePad.sprint-touch #mobileMoveKnob {
      background: linear-gradient(180deg, #22c55e 0%, #15803d 100%);
      color: #ffffff;
    }

    .modal-mask {
      display: none;
      position: absolute;
      inset: 0;
      z-index: 50;
      background: rgba(4, 7, 6, 0.9);
      align-items: center;
      justify-content: center;
      padding: 16px;
    }

    .modal-card {
      max-width: 540px;
      width: 100%;
      padding: 22px 24px;
      max-height: 90dvh;
      overflow-y: auto;
    }

    #portraitHintToast {
      display: none;
      position: fixed;
      top: max(8px, env(safe-area-inset-top));
      left: 50%;
      transform: translateX(-50%);
      z-index: 9999;
      background: rgba(12, 18, 15, 0.96);
      border: 1.5px solid #f59e0b;
      border-radius: 999px;
      padding: 6px 14px;
      align-items: center;
      gap: 10px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.85);
      font-size: 12px;
      font-weight: 800;
      color: #fef3c7;
      max-width: 94vw;
      white-space: nowrap;
    }

    @media (hover: none) and (pointer: coarse) and (orientation: portrait) {
      body:not(.hide-portrait-toast) #portraitHintToast {
        display: flex;
      }
    }

    @media (hover: none) and (pointer: coarse), (max-width: 920px) {
      #mobileMovePad {
        display: flex;
      }
      .keycap-badge, .keycap-sub-badge {
        display: none;
      }
      #hudBottomDock {
        left: auto;
        right: max(10px, env(safe-area-inset-right));
        bottom: max(12px, env(safe-area-inset-bottom));
        transform: none;
        max-width: calc(100vw - 164px);
        padding: 6px 8px;
        gap: 6px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      .dock-avatar {
        width: 34px;
        height: 34px;
      }
      #dockStatusWrap {
        min-width: 110px !important;
        max-width: 150px;
      }
      #dockHeroName {
        font-size: 11px !important;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      #dockStateText {
        font-size: 10px !important;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .skill-wheel {
        gap: 5px;
      }
      .wheel-btn {
        width: 46px;
        height: 46px;
      }
      .wheel-btn.ult {
        width: 52px;
        height: 52px;
      }
      #pickupPrompt {
        bottom: 156px;
        left: 16px;
        transform: none;
        max-width: calc(100vw - 32px);
      }
      #battleTipBanner {
        top: 64px;
        font-size: 11px;
        padding: 4px 10px;
      }
      #missionIntroBanner {
        top: 100px;
        font-size: 12px;
        padding: 9px 14px;
      }
    }

    @media (orientation: landscape) and (max-height: 520px) {
      #screen-title {
        padding: 8px 16px;
      }
      .title-center-stage {
        gap: 6px;
      }
      .logo-main-title {
        font-size: clamp(24px, 4.5vw, 38px);
      }
      .logo-subtitle {
        font-size: 12px;
        line-height: 1.45;
      }
      #btnStartFlow {
        margin-top: 2px;
        padding: 10px 36px;
        font-size: 16px;
      }
      #screen-mode {
        padding: 10px 16px;
        gap: 10px;
      }
      .mode-banner-box {
        height: 68px;
        padding: 6px;
      }
      .mode-card {
        padding: 12px 14px;
        gap: 8px;
      }
      #hudTopBar {
        top: max(6px, env(safe-area-inset-top));
      }
      .hud-box {
        padding: 4px 10px;
      }
      #timerText {
        font-size: 18px;
      }
      #battleTipBanner {
        top: 50px;
        font-size: 11px;
        padding: 3px 10px;
      }
      #missionIntroBanner {
        top: 80px;
        font-size: 12px;
        padding: 7px 14px;
      }
      #mobileMovePad {
        width: 112px;
        height: 112px;
        bottom: max(10px, env(safe-area-inset-bottom));
        left: max(14px, env(safe-area-inset-left));
      }
      #mobileMoveKnob {
        width: 44px;
        height: 44px;
      }
      #hudBottomDock {
        bottom: max(10px, env(safe-area-inset-bottom));
        right: max(14px, env(safe-area-inset-right));
        max-width: calc(100vw - 154px);
        padding: 5px 8px;
      }
      #pickupPrompt {
        bottom: 84px;
        left: 50%;
        transform: translateX(-50%);
        max-width: 60vw;
        padding: 6px 14px;
      }
    }

    @media (max-width: 480px) and (orientation: portrait) {
      #mobileMovePad {
        width: 116px;
        height: 116px;
        bottom: max(12px, env(safe-area-inset-bottom));
        left: max(10px, env(safe-area-inset-left));
      }
      #mobileMoveKnob {
        width: 44px;
        height: 44px;
        font-size: 10px;
      }
      #hudBottomDock {
        max-width: calc(100vw - 138px);
        padding: 5px 7px;
      }
      .dock-avatar, #dockStatusWrap {
        display: none !important;
      }
      .wheel-btn {
        width: 44px;
        height: 44px;
      }
      .wheel-btn.ult {
        width: 50px;
        height: 50px;
      }
    }
  </style>
</head>
<body>
  <div id="portraitHintToast" role="status">
    <span id="uiRotateToastText">📱 建議將手機橫放以獲得全螢幕橫向大畫面</span>
    <button type="button" id="btnDismissPortraitToast" style="background:none; border:none; color:#fbbf24; font-weight:900; cursor:pointer; font-size:13px;">✕</button>
  </div>

  <div id="app">
    <div class="backdrop-vignette"></div>

    <!-- 主畫面 -->
    <section id="screen-title" class="screen active">
      <div class="top-nav-strip">
        <div class="flight-status-badge">
          <span class="rec-dot"></span>
          <span id="uiFlightBadge">FLIGHT 404 // SURVIVAL HORROR</span>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; background:rgba(10,14,13,0.92); border:1px solid #4b5563; border-radius:8px; overflow:hidden;">
            <button type="button" id="btnLangZh" class="btn-tactical-ghost" style="border:none; border-radius:0; background:rgba(217,119,6,0.28); color:#fbbf24;">中文</button>
            <button type="button" id="btnLangEn" class="btn-tactical-ghost" style="border:none; border-radius:0;">English</button>
          </div>
          <button type="button" id="btnPreviewMusic" class="btn-tactical-ghost">試聽配樂</button>
        </div>
      </div>

      <div class="title-center-stage">
        <div class="logo-flight-code">MAYDAY // FLIGHT 404</div>
        <h1 id="uiMainTitle" class="logo-main-title">迷霧墜機：森林求生</h1>
        <p id="uiMainSubtitle" class="logo-subtitle">
          暴風雨迫降未知迷霧森林，暗影中的獵殺者正悄然逼近……撐到黎明救援抵達。
        </p>

        <button type="button" id="btnStartFlow" class="btn-danger-cta">進入求生</button>

        <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
          <button type="button" id="btnShowGuide" class="btn-tactical-ghost">生存指南</button>
          <button type="button" id="btnShowSettings" class="btn-tactical-ghost">系統設定</button>
        </div>
      </div>

      <div style="height:8px;"></div>
    </section>

    <!-- 模式選擇 -->
    <section id="screen-mode" class="screen">
      <div class="header-bar">
        <div>
          <h2 id="uiModeTitle">選擇生存模式</h2>
          <p id="uiModeSub" style="font-size:13px; color:#9ca3af;">單人獨自對抗追獵 AI，或建立多人連線房間與好友同場競技</p>
        </div>
        <button type="button" id="btnBackTitle" class="btn-tactical-ghost">← 返回主畫面</button>
      </div>

      <div class="mode-grid">
        <div id="cardSingleMode" class="survival-panel mode-card">
          <div>
            <div class="mode-banner-box">
              <div style="font-size:13px; font-weight:900; color:#fbbf24;">SINGLE PLAYER // 荒野孤軍求生</div>
              <div id="uiSingleBannerSub" style="font-size:12px; color:#9ca3af;">即刻開局 10 秒準備 + 10:00 生存挑戰 · 可自訂登場殺人魔</div>
            </div>
            <h3 id="uiSingleCardTitle" style="font-size:20px; font-weight:900; margin:14px 0 6px;">單人求生（Single Player）</h3>
            <p id="uiSingleCardDesc" style="font-size:13px; color:#d1d5db; line-height:1.55;">
              自由選擇扮演 10 名逃生者或 6 名殺人魔，在分區生態森林、荒野墳墓棺木、三座跨河木橋與大型客機殘骸間展開生存對決。
            </p>
          </div>
          <button type="button" id="uiSingleCardBtn" class="btn-danger-cta" style="padding:12px; font-size:15px;">選擇單人求生 ➔</button>
        </div>

        <div id="cardMultiMode" class="survival-panel mode-card">
          <div>
            <div class="mode-banner-box">
              <div style="font-size:13px; font-weight:900; color:#93c5fd;">MULTIPLAYER LOBBY // 多人連線房間</div>
              <div id="uiMultiBannerSub" style="font-size:12px; color:#9ca3af;">參與者列表 · 角色不重複鎖定 · 全員同意後開局</div>
            </div>
            <h3 id="uiMultiCardTitle" style="font-size:20px; font-weight:900; margin:14px 0 6px;">多人連線（Multiplayer）</h3>
            <p id="uiMultiCardDesc" style="font-size:13px; color:#d1d5db; line-height:1.55;">
              輸入相同房號並複製邀請連結，顯示參與者所選陣營與角色（禁止重複選角），全員點擊同意後立即進入對局。
            </p>
          </div>
          <button type="button" id="uiMultiCardBtn" class="btn-danger-cta" style="padding:12px; font-size:15px;">進入多人連線房間 ➔</button>
        </div>
      </div>
    </section>

    <!-- 選角大廳單欄置中簡潔化 -->
    <section id="screen-hero" class="screen">
      <div class="header-bar" style="max-width:680px;">
        <div>
          <h2 id="heroHallTitle">選角大廳 · 選擇陣營與技能</h2>
          <p id="uiHeroHallSub" style="font-size:12px; color:#9ca3af;">進入遊戲即刻開始 10 秒搜刮與撤離準備</p>
        </div>
        <button type="button" id="btnBackMode" class="btn-tactical-ghost">← 切換模式</button>
      </div>

      <div class="survival-panel single-col-hall">
        <div class="side-switch">
          <button type="button" id="btnTabSurv" class="side-btn surv-on">逃生者陣營 (10)</button>
          <button type="button" id="btnTabKill" class="side-btn">殺人魔陣營 (6)</button>
        </div>

        <div id="heroListGrid" class="hero-list-grid"></div>

        <div class="compact-hero-summary">
          <div class="compact-hero-top">
            <img id="heroPortraitImg" class="hero-portrait-mini" alt="角色頭像" />
            <div style="flex:1; min-width:0;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span id="heroRoleBadge" style="padding:2px 8px; border-radius:4px; font-size:11px; font-weight:800; background:rgba(217,119,6,0.22); border:1px solid #d97706; color:#fbbf24;">逃生者</span>
                <h3 id="heroDisplayName" style="font-size:20px; font-weight:900; color:#f9fafb;">泰英俊</h3>
              </div>
              <div style="display:flex; align-items:center; gap:8px; margin-top:6px;">
                <div id="infoSkillSvgBox" style="width:28px; height:28px; border-radius:6px; background:#141b18; border:1px solid #d97706; display:flex; align-items:center; justify-content:center; flex-shrink:0;"></div>
                <span id="infoSkillName" style="font-size:14px; font-weight:900; color:#fbbf24;">簽名照</span>
                <span id="infoSkillCd" style="font-size:12px; color:#93c5fd; font-weight:700;">冷卻：6.0s</span>
              </div>
            </div>
          </div>

          <div id="infoSkillUsage" style="font-size:13px; color:#e5e7eb; line-height:1.6; background:rgba(17,24,21,0.85); border:1px solid #2d3733; border-radius:8px; padding:9px 12px;"></div>

          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px;">
            <div class="stat-line">
              <span id="uiStatSpeedLabel" style="font-weight:700; color:#9ca3af;">移速</span>
              <div class="stat-bar-bg"><div id="barSpeed" class="stat-bar-val" style="width:75%;"></div></div>
            </div>
            <div class="stat-line">
              <span id="uiStatVisionLabel" style="font-weight:700; color:#9ca3af;">視野</span>
              <div class="stat-bar-bg"><div id="barVision" class="stat-bar-val" style="width:75%;"></div></div>
            </div>
            <div class="stat-line">
              <span id="uiStatControlLabel" style="font-weight:700; color:#9ca3af;">牽制</span>
              <div class="stat-bar-bg"><div id="barControl" class="stat-bar-val" style="width:80%;"></div></div>
            </div>
          </div>
        </div>

        <div id="mpLobbyBox" class="mp-lobby-box">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span id="uiMpLobbyHeader" style="font-size:12px; font-weight:900; color:#93c5fd;">房間參與者（角色不可重複 · 全員同意自動開局）</span>
            <span id="mpAgreeCount" style="font-size:11px; color:#86efac; font-weight:800;">0/1 已同意</span>
          </div>
          <div id="mpPeerList" style="display:flex; flex-direction:column; gap:5px; max-height:110px; overflow-y:auto;"></div>
        </div>

        <div class="room-config-bar">
          <div style="display:flex; align-items:center; gap:6px;">
            <span id="uiLabelPlayerCode" style="color:#fbbf24; font-weight:700;">代號:</span>
            <input id="inputPlayerName" type="text" value="倖存者-01" maxlength="12" style="width:92px;" />
          </div>

          <div id="customKillerWrap" style="display:flex; align-items:center; gap:6px;">
            <span id="uiLabelSpawnKiller" style="color:#fca5a5; font-weight:800;">🔪 登場殺人魔:</span>
            <select id="selectCustomKiller">
              <option value="random" selected>🎲 隨機殺人魔</option>
              <option value="butcher">狂暴屠夫</option>
              <option value="gunman">槍擊要犯</option>
              <option value="hunter">失控獵戶</option>
              <option value="web_stalker">蛛網獵殺者</option>
              <option value="yandere">恐怖情人</option>
              <option value="mamas_boy">媽寶男</option>
            </select>
          </div>

          <div id="multiRoomWrap" style="display:flex; align-items:center; gap:6px;">
            <span id="uiLabelRoomCode" style="color:#93c5fd; font-weight:700;">房號:</span>
            <input id="inputRoomCode" type="text" value="FLT-404" maxlength="10" style="width:74px;" />
            <button type="button" id="btnCopyRoom" class="btn-tactical-ghost" style="padding:4px 8px; font-size:11px;">複製連結</button>
          </div>

          <div style="display:flex; align-items:center; gap:6px;">
            <span id="uiLabelDifficulty" style="color:#fbbf24; font-weight:700;">強度:</span>
            <select id="selectDifficulty">
              <option value="easy">低強度（新手 AI）</option>
              <option value="standard">中強度（標準 AI）</option>
              <option value="nightmare" selected>高強度（高危 AI）</option>
              <option value="hell">絕境雙殺人魔</option>
            </select>
          </div>
        </div>

        <div id="roomSyncInfo" style="font-size:11px; color:#86efac; background:rgba(21,128,61,0.16); border:1px solid rgba(34,197,94,0.35); padding:6px 10px; border-radius:6px; text-align:center;">
          一進入遊戲立即自由行動 · 10 秒準備倒數後殺人魔現身（無移速難度加成，由 AI 技巧與戰術決定難度）
        </div>

        <button type="button" id="btnLockHeroStart" class="btn-danger-cta" style="padding:14px; font-size:16px; width:100%;">
          確認角色並進入森林求生
        </button>
      </div>
    </section>

    <!-- 3D 生存戰場 -->
    <section id="screen-game" class="screen">
      <div id="battleViewport"></div>
      <canvas id="labelOverlayCanvas"></canvas>
      <div id="fearOverlay"></div>

      <div id="hudTopBar">
        <div class="hud-box">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span id="timerText">10:00</span>
            <span id="phaseBadge" class="phase-pill">準備撤離：10s</span>
            <span id="weatherBadge" class="phase-pill" style="background:rgba(30,58,138,0.32); color:#93c5fd; border-color:rgba(59,130,246,0.65);">☁️ 陰霧微風</span>
          </div>
          <div id="battleStatusText" style="font-size:12px; color:#d1d5db; margin-top:3px;">準備中</div>
        </div>

        <div class="hud-box" style="display:flex; align-items:center; gap:8px;">
          <button type="button" id="btnInGameAudio" class="btn-tactical-ghost" style="padding:6px 10px;">音效</button>
          <input type="range" id="inGameVol" min="0" max="150" value="100" style="width:68px; accent-color:#f59e0b;" />
          <button type="button" id="btnExitBattle" class="btn-tactical-ghost" style="padding:6px 10px;">撤離對局</button>
        </div>
      </div>

      <div id="battleTipBanner">WASD / 點擊地面移動 · [Shift] 奔跑 · [C] 蹲下隱藏 · [E] 專屬技能 · [F] 拾取／躲進墳墓／救援 · [1] 用道具</div>
      <div id="bloodMoonBanner">🌕 血月狂暴時刻！殺人魔移速提升、雷達冷卻減半！</div>
      <div id="missionIntroBanner">天候惡劣導致飛機迫降森林，黑暗中殺人魔正在逼近……撐到救援抵達，活下去！</div>
      <div id="trapAlertBanner">⚠️ 陷阱已觸發！</div>
      <div id="pickupPrompt">按 [F] 互動</div>

      <div id="aiDebugPanel" class="hud-box" style="display:none; position:absolute; top:112px; left:14px; z-index:20; max-width:340px; font-size:11px; line-height:1.55; color:#d1d5db; pointer-events:none;">
        <div style="font-weight:900; color:#fbbf24; margin-bottom:4px;">[F3] AI 戰術效用決策監測器</div>
        <div id="aiDebugContent">載入中...</div>
      </div>

      <!-- 殺人魔專屬「雷達偵測」戰術小地圖（使用 [Q] 時顯示 3 秒） -->
      <div id="radarMinimapPanel" class="hud-box" style="display:none; position:absolute; top:68px; right:14px; z-index:24; padding:10px; border-color:#ef4444; background:rgba(10,14,13,0.95); pointer-events:none;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:6px; font-size:11px; font-weight:900; color:#fca5a5;">
          <span id="uiRadarTitle">📡 雷達偵測掃描中</span>
          <span id="radarTimerBadge" style="color:#fbbf24;">3.0s</span>
        </div>
        <canvas id="radarMinimapCanvas" width="210" height="150" style="display:block; border-radius:6px; border:1px solid #4b5563; background:#09110d;"></canvas>
        <div style="display:flex; justify-content:space-between; font-size:10px; color:#9ca3af; margin-top:5px;">
          <span id="uiRadarLegendSurv"><span style="color:#ef4444;">●</span> 逃生者紅點</span>
          <span id="uiRadarLegendKill"><span style="color:#38bdf8;">▲</span> 殺人魔位置</span>
        </div>
      </div>

      <!-- 手機版左下角虛擬走路搖桿與方向按鍵盤 -->
      <div id="mobileMovePad" aria-label="虛擬走路控制盤">
        <span class="pad-dir-arrow up">▲</span>
        <span class="pad-dir-arrow down">▼</span>
        <span class="pad-dir-arrow left">◀</span>
        <span class="pad-dir-arrow right">▶</span>
        <div id="mobileMoveKnob"><span id="uiMobileWalkLabel">走路</span></div>
      </div>

      <div id="hudBottomDock">
        <div class="dock-avatar" id="dockPortrait"></div>
        <div id="dockStatusWrap" style="display:flex; flex-direction:column; gap:4px; min-width:175px;">
          <div id="dockHeroName" style="font-size:13px; font-weight:800; color:#fbbf24;">求生者</div>
          <div style="width:100%; height:9px; background:#070a09; border-radius:4px; overflow:hidden; border:1px solid #374151;">
            <div id="dockHpFill" style="height:100%; width:100%; background:linear-gradient(90deg, #16a34a, #22c55e);"></div>
          </div>
          <div id="dockStateText" style="font-size:11px; color:#d1d5db;">狀態：正常</div>
        </div>

        <div class="skill-wheel">
          <div class="wheel-btn" id="btnCrouchToggle" title="蹲下 / 草叢隱藏切換 [C]">
            <span class="keycap-badge">C</span>
            <div id="svgIconCrouch" style="width:24px; height:24px;"></div>
            <span id="uiWheelCrouchLabel" style="font-size:9px; font-weight:700;">蹲下</span>
          </div>
          <div class="wheel-btn ult" id="btnSkillE" title="職業專屬能力 [E]">
            <span class="keycap-badge">E</span>
            <div id="wheelSkillSvgBox" style="width:28px; height:28px;"></div>
            <span id="wheelSkillName" style="font-size:9px; font-weight:700;">專屬技能</span>
            <div class="wheel-cd" id="cdOverlayE"></div>
          </div>
          <div class="wheel-btn" id="btnSkillSpace" title="爆發衝刺 [Space] / 殺人魔專屬副技能 [R]">
            <span class="keycap-badge" id="keycapSpaceBadge">Space</span>
            <div id="svgIconSprint" style="width:24px; height:24px;"></div>
            <span id="wheelAuxLabel" style="font-size:9px; font-weight:700;">衝刺</span>
            <div class="wheel-cd" id="cdOverlaySpace"></div>
          </div>
          <div class="wheel-btn" id="btnKillerRadar" style="display:none; border-color:#38bdf8;" title="殺人魔通用技能：雷達偵測 [Q]（冷卻 2 分鐘，顯示小地圖與逃生者位置 3 秒）">
            <span class="keycap-badge">Q</span>
            <div id="svgIconRadar" style="width:24px; height:24px;"></div>
            <span id="uiWheelRadarLabel" style="font-size:9px; font-weight:700; color:#7dd3fc;">雷達</span>
            <div class="wheel-cd" id="cdOverlayRadar"></div>
          </div>

          <div class="dock-divider" id="invDivider"></div>

          <div class="wheel-btn inv-slot inv-empty" id="btnInvSlot0" title="隨身道具欄 [1]（按 [G] 可丟棄）">
            <span class="keycap-badge">1</span>
            <span class="keycap-sub-badge" title="丟棄道具">G</span>
            <div id="invSlot0Icon" style="width:24px; height:24px;"></div>
            <span id="invSlot0Name" style="font-size:9px; font-weight:700;">空道具</span>
          </div>

          <div class="wheel-btn" id="btnGhostCycle" style="display:none; border-color:#38bdf8;" title="切換觀戰對象 [Tab]">
            <span class="keycap-badge">Tab</span>
            <span style="font-size:13px; font-weight:900; color:#67e8f9;">👁️</span>
            <span id="uiWheelGhostLabel" style="font-size:9px; font-weight:700; color:#bae6fd;">切換</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 生存指南彈窗 -->
    <div id="modalGuide" class="modal-mask">
      <div class="survival-panel modal-card">
        <h3 id="uiGuideTitle" style="font-size:20px; color:#fbbf24; margin-bottom:10px;">森林生存指南與全新角色陣容</h3>
        <ul id="uiGuideList" style="padding-left:18px; font-size:13px; color:#e5e7eb; line-height:1.68; margin-bottom:16px;">
          <li><strong>AI 技巧與戰術難度分級（無移速加成）</strong>：各強度不再改動殺人魔基礎移動速度，改由 AI 技巧決定難度——<strong>低強度</strong>（偵測較短、轉向與路徑重算較慢、不主動放技能）、<strong>中強度</strong>（標準索敵與技能預判）、<strong>高強度與雙殺人魔</strong>（更廣索敵與搜查掩體時間、更快轉向與重算反應、積極施放技能與雷達，雙殺人魔會包抄分工追擊）。</li>
          <li><strong>即刻開局（10 秒準備 + 10:00 正式求生）</strong>：進入戰場可直接自由移動，10 秒後殺人魔立即現身追獵。</li>
          <li><strong>純空投補給與八卦鏡法寶</strong>：地圖地板不再散落物資，僅有定時降落的<strong>空投補給箱</strong>會一次掉落 3 件稀有道具（八卦鏡、隱形斗篷、竹蜻蜓、急救包、舒跑飲料）。使用<strong>八卦鏡</strong>時必須正面照到殺人魔才能觸發鎮煞定身效果！</li>
          <li><strong>電腦與手機橫向全螢幕操作</strong>：電腦版可透過 <strong>WASD</strong> 移動，並直接查看技能按鈕左上角的對應鍵盤徽章（<strong>[C]</strong> 蹲下、<strong>[E]</strong> 技能、<strong>[Space]</strong> 衝刺、<strong>[F]</strong> 互動、<strong>[1]</strong> 道具）；手機版將手機橫放即可展開橫屏大畫面，使用<strong>左下角虛擬走路搖桿</strong>移動（推到底自動奔跑）並點擊右下角技能按鈕。</li>
          <li><strong>草叢與墳墓潛行隱身</strong>：逃生者進入草叢並按 <strong>[C]</strong> 蹲下，或靠近荒野墳墓按 <strong>[F]</strong> 躺進棺木（每座墳墓可容納 1–2 位玩家），皆可獲得完全隱身效果（狀態顯示「隱藏中」且殺人魔無法看見）。</li>
          <li><strong>10 位逃生者陣容</strong>：符小妹（芭比娃娃護體 3 秒無法被攻擊、免疫所有負面效果並加速）、泰英俊（簽名照分身引怪 2 秒）、玄學大師（乾坤移位隨機換位）、輔導老師（無條件接納療癒亂碼定身 1.0s）、獸醫（動物擬態成最近野生動物 6 秒不被殺人魔察覺，但被殺人魔本體或技能碰到一樣受影響並變回原形）、卑鄙小人（推人陷害）、園丁（灌木偽裝）、滑板少年（極限滑板）、電機工程師（追蹤高壓電擊圈定身 1.5s）、登山高手（1.5 倍大範圍信號煙幕）。</li>
          <li><strong>6 位殺人魔陣容與專屬 [R] 副技能</strong>：狂暴屠夫（[E] 揮刀猛撲 / [R] 血腥震懾）、槍擊要犯（[E] 遠程精準射擊 / [R] 戰術閃光彈）、失控獵戶（[E] 野狼追擊 / [R] 3D 獵鷹偵察）、蛛網獵殺者（[E] 遠端吐出捕網 / [R] 編織地網）、恐怖情人（[E] 執念鎖鏈 / [R] 病嬌狂熱）、媽寶男（[E] 糾纏不清 9.5m 短距瞬移 / [R] 哭鬧打滾）。每位殺人魔皆可按 <strong>[Q]</strong> 啟動<strong>雷達偵測</strong>（冷卻 2 分鐘）。</li>
        </ul>
        <button type="button" id="btnCloseGuide" class="btn-danger-cta" style="width:100%; padding:10px;">我瞭解了</button>
      </div>
    </div>

    <!-- 音效與防暈眩設定彈窗 -->
    <div id="modalSettings" class="modal-mask">
      <div class="survival-panel modal-card">
        <h3 id="uiSettingsTitle" style="font-size:20px; color:#fbbf24; margin-bottom:14px;">音效與防暈眩穩定鏡頭設定</h3>
        <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:6px;">
          <span id="uiBgmVolLabel">恐怖背景音樂音量</span>
          <span id="bgmVolText" style="color:#fbbf24; font-weight:800;">100%</span>
        </div>
        <input type="range" id="bgmVolRange" min="0" max="150" value="100" style="width:100%; accent-color:#f59e0b; margin-bottom:12px;" />

        <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:6px;">
          <span id="uiSfxVolLabel">環境與動作音效音量</span>
          <span id="sfxVolText" style="color:#86efac; font-weight:800;">100%</span>
        </div>
        <input type="range" id="sfxVolRange" min="0" max="150" value="100" style="width:100%; accent-color:#22c55e; margin-bottom:14px;" />

        <div style="border-top:1px solid #374151; padding-top:12px; margin-bottom:14px;">
          <div id="uiCamModeTitle" style="font-size:13px; font-weight:800; color:#93c5fd; margin-bottom:6px;">防 3D 暈眩穩定鏡頭模式</div>
          <p id="uiCamModeDesc" style="font-size:12px; color:#9ca3af; margin-bottom:8px;">已將鏡頭拉近至貼近角色的沉浸式斜俯視角（Mobile Legends 視距），並徹底移除畫面晃動（Head Bobbing）、鏡頭旋轉翻轉、FOV 縮放與中心准心干擾，維持平穩恆定的水平視線與 75°–85° 舒適視野。</p>
          <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;">
            <span id="uiCamFovLabel">鏡頭固定視野角度 (FOV：建議 75°–85°)</span>
            <span id="camFovText" style="color:#93c5fd; font-weight:700;">78°</span>
          </div>
          <input type="range" id="camFovRange" min="75" max="85" value="78" style="width:100%; accent-color:#38bdf8;" />
        </div>

        <button type="button" id="btnCloseSettings" class="btn-danger-cta" style="width:100%; padding:10px;">儲存並關閉</button>
      </div>
    </div>

    <!-- 結算彈窗 -->
    <div id="modalResult" class="modal-mask">
      <div class="survival-panel modal-card" style="text-align:center;">
        <h3 id="resultHeading" style="font-size:24px; color:#fbbf24; margin-bottom:10px;">對局結束</h3>
        <p id="resultBody" style="font-size:14px; color:#e5e7eb; line-height:1.6; margin-bottom:18px;"></p>
        <button type="button" id="btnResultReturn" class="btn-danger-cta" style="width:100%; padding:12px;">返回選角大廳</button>
      </div>
    </div>
  </div>

  <script>
    // =========================================================================
    // 0. 視窗同步、AI 難度技巧參數與雙語切換系統 (中文 / English)
    // =========================================================================
    let currentLang = "zh";
    let activeDifficulty = "nightmare";

    function getAiDifficultyConfig(diff) {
      if (diff === "easy") {
        return {
          key: "easy",
          unobstructedDetectRange: 34.0,
          coverDetectRange: 10.0,
          turnSpeed: 5.5,
          repathInterval: 2.2,
          inspectDuration: 0.7,
          allowActiveSkills: false,
          radarNoTargetThreshold: 999,
          cooperateBonus: 0
        };
      }
      if (diff === "standard") {
        return {
          key: "standard",
          unobstructedDetectRange: 58.0,
          coverDetectRange: 16.5,
          turnSpeed: 11.5,
          repathInterval: 1.25,
          inspectDuration: 1.5,
          allowActiveSkills: true,
          radarNoTargetThreshold: 12.0,
          cooperateBonus: 10
        };
      }
      if (diff === "hell") {
        return {
          key: "hell",
          unobstructedDetectRange: 78.0,
          coverDetectRange: 23.0,
          turnSpeed: 16.5,
          repathInterval: 0.72,
          inspectDuration: 2.3,
          allowActiveSkills: true,
          radarNoTargetThreshold: 7.5,
          cooperateBonus: 20
        };
      }
      return {
        key: "nightmare",
        unobstructedDetectRange: 72.0,
        coverDetectRange: 21.0,
        turnSpeed: 15.0,
        repathInterval: 0.85,
        inspectDuration: 2.0,
        allowActiveSkills: true,
        radarNoTargetThreshold: 9.0,
        cooperateBonus: 14
      };
    }

    function syncViewportAndCanvas() {
      const container = document.getElementById("battleViewport");
      if (typeof renderer !== "undefined" && typeof camera !== "undefined" && renderer && camera && container) {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
      if (typeof resizeLabelCanvas === "function") {
        resizeLabelCanvas();
      }
    }

    window.addEventListener("orientationchange", () => {
      setTimeout(syncViewportAndCanvas, 120);
      setTimeout(syncViewportAndCanvas, 350);
    });

    const EN_HERO_DATA = {
      butcher: {
        name: "Raging Butcher", title: "Heavy Lunge", skillName: "Cleaver Lunge", rSkillName: "Blood Roar",
        skillUsage: "[Controls & Effect] [E] Cleaver Lunge (6.5s CD): Lunge forward with a heavy cleaver slash; [R] Blood Roar (18s CD): Terrifying roar in a 6.5m radius that slows survivors by 22% for 2.2s and forces them out of crouch."
      },
      gunman: {
        name: "Wanted Gunman", title: "Ranged Sniper", skillName: "Precision Shot", rSkillName: "Flashbang",
        skillUsage: "[Controls & Effect] [E] Precision Shot (6.5s CD): 1st hit slows/limps, 2nd hit downs; [R] Tactical Flashbang (20s CD): Lobs a flashbang 6.5m ahead to disorient and slow survivors in a 4.5m radius by 25% for 2.5s."
      },
      hunter: {
        name: "Feral Hunter", title: "Wolf & Falcon Tracker", skillName: "Dire Wolf Hunt", rSkillName: "Falcon Recon",
        skillUsage: "[Controls & Effect] [E] Wolf Hunt (13.5s CD): Unleashes a wolf across bridges with 1.12x paw-print speed boost; [R] Falcon Recon (22s CD): Sends a 3D falcon to mark the nearest survivor within 42m for 5s with a golden beacon and +12% pursuit speed."
      },
      web_stalker: {
        name: "Web Stalker", title: "Ranged Snare", skillName: "Venom Web Shot", rSkillName: "Floor Web",
        skillUsage: "[Controls & Effect] [E] Web Shot (6.5s CD): Roots a hit survivor for 1.3s; [R] Floor Web (19s CD): Weaves a sticky ground web (2.1m radius, up to 2 traps for 25s) that roots stepping survivors for 1.2s."
      },
      yandere: {
        name: "Obsessive Lover", title: "Chain Restraint", skillName: "Obsession Chains", rSkillName: "Obsessive Frenzy",
        skillUsage: "[Controls & Effect] [E] Obsession Chains (7.5s CD): Binds a survivor within 8.8m line-of-sight for 2s; [R] Obsessive Frenzy (19s CD): Gains +15% movement speed for 2.4s."
      },
      mamas_boy: {
        name: "Mama's Boy", title: "Short-Range Blink", skillName: "Clingy Tantrum", rSkillName: "Crying Tantrum",
        skillUsage: "[Controls & Effect] [E] Clingy Tantrum (13.0s CD): Short-range blink within 9.5m line-of-sight to 3.2m near a survivor; [R] Crying Tantrum (17s CD): Sonic tantrum in a 5.2m radius slowing nearby survivors by 24% for 2.2s."
      },
      little_fu: {
        name: "Little Fu", title: "Doll Sanctuary", skillName: "Barbie Doll Ward",
        skillUsage: "[Controls & Effect] A nimble 5-year-old girl! Press [E] to activate Barbie Doll Ward for 3.0s: becomes completely invulnerable to attacks, immune to all negative status effects, and gains +25% movement speed (12.0s CD)."
      },
      tai_handsome: {
        name: "Handsome Tai", title: "Decoy Trickster", skillName: "Signed Photo",
        skillUsage: "[Controls & Effect] Press [E] to toss a Signed Photo decoy lasting 2s that charges the nearest killer while granting you a brief sprint boost (6.0s CD)."
      },
      mystic_master: {
        name: "Mystic Master", title: "Spatial Swap", skillName: "Yin-Yang Shift",
        skillUsage: "[Controls & Effect] Press [E] to swap positions with a random surviving teammate (7.0s CD)."
      },
      counselor: {
        name: "School Counselor", title: "Empathy Stun", skillName: "Unconditional Acceptance",
        skillUsage: "[Controls & Effect] Press [E] to launch an empathetic garbled text wave at the killer, stunning them for 1.0s on impact (7.0s CD)."
      },
      veterinarian: {
        name: "Veterinarian", title: "Animal Mimic", skillName: "Animal Mimicry",
        skillUsage: "[Controls & Effect] Press [E] to mimic the nearest forest animal (rabbit, bird, squirrel, deer, or fox) for 6.0s while still moving freely! Undetected by killer AI, but contact with a killer or any killer skill still affects you and reverts you to human form (7.0s CD)."
      },
      betrayer: {
        name: "Scheming Betrayer", title: "Ally Shove", skillName: "Scapegoat Shove",
        skillUsage: "[Controls & Effect] When another survivor is within 4.8m, press [E] to shove them toward the nearest killer while sprinting away in the opposite direction (7.0s CD)."
      },
      gardener: {
        name: "Forest Gardener", title: "Nature Mimic", skillName: "Bush Disguise",
        skillUsage: "[Controls & Effect] Press [E] to disguise yourself as a Ghibli-style tree for 5s (moving cancels early, 7.0s CD)."
      },
      skater: {
        name: "Skater Kid", title: "High Mobility", skillName: "Pro Skateboard",
        skillUsage: "[Controls & Effect] Highest base sprint speed! Press [E] to ride your skateboard at high speed for 3s (7.0s CD)."
      },
      engineer: {
        name: "Electrical Engineer", title: "Homing Shock", skillName: "High-Voltage Ring",
        skillUsage: "[Controls & Effect] Press [E] to fire a homing electric ring at the nearest killer, paralyzing them for 1.5s on hit (7.0s CD)."
      },
      camper: {
        name: "Alpine Hiker", title: "Wide Smokescreen", skillName: "Tactical Signal Smoke",
        skillUsage: "[Controls & Effect] Enhanced wilderness vision! Press [E] to deploy a 1.5x wide smokescreen (6m radius) (5.0s CD)."
      }
    };

    const EN_ITEM_DATA = {
      cloak: { name: "Invisibility Cloak", shortDesc: "Invisible for 3s (hidden from killers)" },
      copter: { name: "Bamboo Copter", shortDesc: "Fly above terrain for 3s" },
      supau: { name: "Energy Drink", shortDesc: "Boosts movement speed for 5s" },
      medkit: { name: "First-Aid Kit", shortDesc: "Heals injuries & grants 1 shield" },
      bagua: { name: "Bagua Mirror", shortDesc: "Shine directly on a killer to stun for 2.6s" }
    };

    const EN_GRAVE_LABELS = [
      "Ancient Grave (NW Cemetery)",
      "Ancient Grave (SW Cemetery)",
      "Ancient Grave (NE Cemetery)",
      "Ancient Grave (SE Cemetery)"
    ];

    function tHero(hero) {
      if (!hero) return { name: "", title: "", skillName: "", skillUsage: "" };
      if (currentLang === "en" && EN_HERO_DATA[hero.id]) {
        return { ...hero, ...EN_HERO_DATA[hero.id] };
      }
      return hero;
    }

    function tItem(itemId) {
      const base = ITEM_CATALOG[itemId];
      if (!base) return { name: "", shortDesc: "" };
      if (currentLang === "en" && EN_ITEM_DATA[itemId]) {
        return { ...base, ...EN_ITEM_DATA[itemId] };
      }
      return base;
    }

    function tGraveLabel(gv) {
      if (!gv) return "";
      if (currentLang === "en") {
        const idx = parseInt(String(gv.id || "").replace("grave_", ""), 10);
        if (!Number.isNaN(idx) && EN_GRAVE_LABELS[idx]) return EN_GRAVE_LABELS[idx];
      }
      return gv.label;
    }

    function applyLanguageUI(lang) {
      currentLang = lang === "en" ? "en" : "zh";
      const isEn = currentLang === "en";

      const btnZh = document.getElementById("btnLangZh");
      const btnEn = document.getElementById("btnLangEn");
      if (btnZh && btnEn) {
        btnZh.style.background = !isEn ? "rgba(217,119,6,0.28)" : "transparent";
        btnZh.style.color = !isEn ? "#fbbf24" : "#d1d5db";
        btnEn.style.background = isEn ? "rgba(217,119,6,0.28)" : "transparent";
        btnEn.style.color = isEn ? "#fbbf24" : "#d1d5db";
      }

      document.title = isEn ? "Misty Crash: Forest Survival" : "迷霧墜機：森林求生";
      document.getElementById("uiRotateToastText").textContent = isEn
        ? "📱 Rotate phone to landscape for wide fullscreen view"
        : "📱 建議將手機橫放以獲得全螢幕橫向大畫面";

      document.getElementById("uiFlightBadge").textContent = "FLIGHT 404 // SURVIVAL HORROR";
      document.getElementById("btnPreviewMusic").textContent = isEn ? "Preview BGM" : "試聽配樂";
      document.getElementById("uiMainTitle").textContent = isEn ? "Misty Crash: Forest Survival" : "迷霧墜機：森林求生";
      document.getElementById("uiMainSubtitle").textContent = isEn
        ? "A violent storm forced Flight 404 down into an uncharted misty forest where hunters close in... Survive until dawn rescue."
        : "暴風雨迫降未知迷霧森林，暗影中的獵殺者正悄然逼近……撐到黎明救援抵達。";
      document.getElementById("btnStartFlow").textContent = isEn ? "Enter Survival" : "進入求生";
      document.getElementById("btnShowGuide").textContent = isEn ? "Survival Guide" : "生存指南";
      document.getElementById("btnShowSettings").textContent = isEn ? "System Settings" : "系統設定";

      document.getElementById("uiModeTitle").textContent = isEn ? "Select Survival Mode" : "選擇生存模式";
      document.getElementById("uiModeSub").textContent = isEn
        ? "Play solo against tactical hunter AI, or join a multiplayer room with friends"
        : "單人獨自對抗追獵 AI，或建立多人連線房間與好友同場競技";
      document.getElementById("btnBackTitle").textContent = isEn ? "← Back to Title" : "← 返回主畫面";
      document.getElementById("uiSingleBannerSub").textContent = isEn
        ? "Instant 10s Prep + 10:00 Survival · Custom Killer Selection"
        : "即刻開局 10 秒準備 + 10:00 生存挑戰 · 可自訂登場殺人魔";
      document.getElementById("uiSingleCardTitle").textContent = isEn ? "Single Player Survival" : "單人求生（Single Player）";
      document.getElementById("uiSingleCardDesc").textContent = isEn
        ? "Choose from 10 Survivors or 6 Killers and battle across zoned forests, ancient graveyards, river bridges, and aircraft wreckage."
        : "自由選擇扮演 10 名逃生者或 6 名殺人魔，在分區生態森林、荒野墳墓棺木、三座跨河木橋與大型客機殘骸間展開生存對決。";
      document.getElementById("uiSingleCardBtn").textContent = isEn ? "Select Single Player ➔" : "選擇單人求生 ➔";

      document.getElementById("uiMultiBannerSub").textContent = isEn
        ? "Live Participant List · Unique Hero Lock · Starts When All Ready"
        : "參與者列表 · 角色不重複鎖定 · 全員同意後開局";
      document.getElementById("uiMultiCardTitle").textContent = isEn ? "Multiplayer Lobby" : "多人連線（Multiplayer）";
      document.getElementById("uiMultiCardDesc").textContent = isEn
        ? "Share a room code to sync factions and unique characters. Match begins automatically once everyone readies up."
        : "輸入相同房號並複製邀請連結，顯示參與者所選陣營與角色（禁止重複選角），全員點擊同意後立即進入對局。";
      document.getElementById("uiMultiCardBtn").textContent = isEn ? "Enter Multiplayer Room ➔" : "進入多人連線房間 ➔";

      document.getElementById("uiHeroHallSub").textContent = isEn
        ? "Action begins immediately with a 10s loot & evasion prep phase"
        : "進入遊戲即刻開始 10 秒搜刮與撤離準備";
      document.getElementById("btnBackMode").textContent = isEn ? "← Switch Mode" : "← 切換模式";
      document.getElementById("btnTabSurv").textContent = isEn ? "Survivors (10)" : "逃生者陣營 (10)";
      document.getElementById("btnTabKill").textContent = isEn ? "Killers (6)" : "殺人魔陣營 (6)";
      document.getElementById("uiStatSpeedLabel").textContent = isEn ? "Speed" : "移速";
      document.getElementById("uiStatVisionLabel").textContent = isEn ? "Vision" : "視野";
      document.getElementById("uiStatControlLabel").textContent = isEn ? "Control" : "牽制";
      document.getElementById("uiMpLobbyHeader").textContent = isEn
        ? "Room Participants (Unique Heroes · Auto-Start When All Ready)"
        : "房間參與者（角色不可重複 · 全員同意自動開局）";
      document.getElementById("uiLabelPlayerCode").textContent = isEn ? "Callsign:" : "代號:";
      document.getElementById("uiLabelSpawnKiller").textContent = isEn ? "🔪 Killer:" : "🔪 登場殺人魔:";
      document.getElementById("uiLabelRoomCode").textContent = isEn ? "Room:" : "房號:";
      document.getElementById("btnCopyRoom").textContent = isEn ? "Copy Link" : "複製連結";
      document.getElementById("uiLabelDifficulty").textContent = isEn ? "Threat:" : "強度:";

      const nameInput = document.getElementById("inputPlayerName");
      if (nameInput && (nameInput.value === "倖存者-01" || nameInput.value === "Survivor-01")) {
        nameInput.value = isEn ? "Survivor-01" : "倖存者-01";
      }

      const killerSel = document.getElementById("selectCustomKiller");
      if (killerSel) {
        killerSel.options[0].textContent = isEn ? "🎲 Random Killer" : "🎲 隨機殺人魔";
        killerSel.options[1].textContent = isEn ? EN_HERO_DATA.butcher.name : "狂暴屠夫";
        killerSel.options[2].textContent = isEn ? EN_HERO_DATA.gunman.name : "槍擊要犯";
        killerSel.options[3].textContent = isEn ? EN_HERO_DATA.hunter.name : "失控獵戶";
        killerSel.options[4].textContent = isEn ? EN_HERO_DATA.web_stalker.name : "蛛網獵殺者";
        killerSel.options[5].textContent = isEn ? EN_HERO_DATA.yandere.name : "恐怖情人";
        killerSel.options[6].textContent = isEn ? EN_HERO_DATA.mamas_boy.name : "媽寶男";
      }

      const diffSel = document.getElementById("selectDifficulty");
      if (diffSel) {
        diffSel.options[0].textContent = isEn ? "Low (Rookie AI)" : "低強度（新手 AI）";
        diffSel.options[1].textContent = isEn ? "Medium (Standard AI)" : "中強度（標準 AI）";
        diffSel.options[2].textContent = isEn ? "High (Tactical AI)" : "高強度（高危 AI）";
        diffSel.options[3].textContent = isEn ? "Dual Killers (2x AI)" : "絕境雙殺人魔";
      }

      document.getElementById("btnInGameAudio").textContent = sound.muted
        ? (isEn ? "Muted" : "靜音")
        : (isEn ? "Audio" : "音效");
      document.getElementById("btnExitBattle").textContent = isEn ? "Leave Match" : "撤離對局";
      document.getElementById("uiRadarTitle").textContent = isEn ? "📡 RADAR SCAN ACTIVE" : "📡 雷達偵測掃描中";
      document.getElementById("uiRadarLegendSurv").innerHTML = isEn
        ? '<span style="color:#ef4444;">●</span> Survivor'
        : '<span style="color:#ef4444;">●</span> 逃生者紅點';
      document.getElementById("uiRadarLegendKill").innerHTML = isEn
        ? '<span style="color:#38bdf8;">▲</span> Killer'
        : '<span style="color:#38bdf8;">▲</span> 殺人魔位置';
      document.getElementById("uiMobileWalkLabel").textContent = isEn ? "MOVE" : "走路";
      document.getElementById("uiWheelCrouchLabel").textContent = isEn ? "Crouch" : "蹲下";
      document.getElementById("uiWheelRadarLabel").textContent = isEn ? "Radar" : "雷達";
      document.getElementById("uiWheelGhostLabel").textContent = isEn ? "Next" : "切換";

      renderHeroRoster();
      loadSelectedHeroShowcase();
      updateMultiplayerLobbyUI();
      if (typeof running !== "undefined" && running) refreshInventoryHud();
    }

    // =========================================================================
    // 1. 客製化 SVG 圖示與物資目錄
    // =========================================================================
    const CUSTOM_ICONS = {
      cleaver: `<svg viewBox="0 0 36 36" fill="none"><path d="M9 27L15 21M13 19L24 8L30 14L19 25L13 19Z" stroke="#ef4444" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 18L24 8L30 14L20 24Z" fill="#991b1b" fill-opacity="0.55"/><path d="M6 30L11 25" stroke="#d97706" stroke-width="3.2" stroke-linecap="round"/></svg>`,
      rifle: `<svg viewBox="0 0 36 36" fill="none"><path d="M5 23L13 18L27 11L30 13L18 20L14 25L9 25L11 21L6 24Z" fill="#374151" stroke="#ef4444" stroke-width="2" stroke-linejoin="round"/><circle cx="29" cy="11" r="2.2" fill="#f87171"/></svg>`,
      wolf: `<svg viewBox="0 0 36 36" fill="none"><path d="M8 25L10 12L15 16L18 14L21 16L26 12L28 25L18 30L8 25Z" fill="#374151" stroke="#f59e0b" stroke-width="2" stroke-linejoin="round"/><circle cx="14" cy="21" r="1.8" fill="#ef4444"/><circle cx="22" cy="21" r="1.8" fill="#ef4444"/><path d="M16 25H20L18 27L16 25Z" fill="#111827"/></svg>`,
      beartrap: `<svg viewBox="0 0 36 36" fill="none"><ellipse cx="18" cy="21" rx="11" ry="6" stroke="#ef4444" stroke-width="2.4"/><path d="M10 19L13 14L16 19L19 14L22 19L25 14L27 19" stroke="#fca5a5" stroke-width="2" stroke-linejoin="round"/><circle cx="18" cy="21" r="3" fill="#dc2626"/></svg>`,
      chains_heart: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 29C18 29 7 22 7 14C7 10.5 9.8 8 13 8C15.2 8 17 9.2 18 11C19 9.2 20.8 8 23 8C26.2 8 29 10.5 29 14C29 22 18 29 18 29Z" fill="#be123c" stroke="#fda4af" stroke-width="2"/><path d="M18 10L16 16L20 19L17 26" stroke="#111827" stroke-width="2.2" stroke-linecap="round"/><rect x="5" y="16" width="6" height="4" rx="2" stroke="#d1d5db" stroke-width="1.8"/><rect x="25" y="16" width="6" height="4" rx="2" stroke="#d1d5db" stroke-width="1.8"/></svg>`,
      pacifier: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="17" r="7.5" fill="#38bdf8" stroke="#bae6fd" stroke-width="2"/><circle cx="18" cy="26.5" r="4" stroke="#facc15" stroke-width="2.2"/><path d="M10.5 17H25.5" stroke="#0284c7" stroke-width="2"/></svg>`,
      barbie: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="10" r="4.5" fill="#fde68a" stroke="#f472b6" stroke-width="1.8"/><path d="M18 14.5L11 29H25L18 14.5Z" fill="#ec4899" stroke="#fbcfe8" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
      autograph: `<svg viewBox="0 0 36 36" fill="none"><rect x="8" y="6" width="20" height="24" rx="2.5" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/><circle cx="18" cy="14" r="3.5" fill="#fde68a"/><path d="M11 24C14 21 17 26 21 22C23 20 25 23 26 23" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/></svg>`,
      yin_yang: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="11" stroke="#fbbf24" stroke-width="2.2" fill="#111827"/><path d="M18 7A5.5 5.5 0 0 1 18 18A5.5 5.5 0 0 0 18 29A11 11 0 0 0 18 7Z" fill="#facc15"/><circle cx="18" cy="12.5" r="1.8" fill="#111827"/><circle cx="18" cy="23.5" r="1.8" fill="#facc15"/></svg>`,
      counseling: `<svg viewBox="0 0 36 36" fill="none"><rect x="6" y="8" width="24" height="16" rx="4" fill="#134e4a" stroke="#5eead4" stroke-width="2"/><path d="M12 24L9 29L16 24" fill="#134e4a" stroke="#5eead4" stroke-width="2" stroke-linejoin="round"/><path d="M11 14H25M11 18H20" stroke="#99f6e4" stroke-width="2.2" stroke-linecap="round"/></svg>`,
      shove: `<svg viewBox="0 0 36 36" fill="none"><path d="M7 22C11 16 16 14 21 15L26 11M21 15L27 18" stroke="#a855f7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 8L31 12L26 18" stroke="#f43f5e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="11" cy="13" r="3.2" fill="#c084fc"/></svg>`,
      vet_mimic: `<svg viewBox="0 0 36 36" fill="none"><path d="M11 8V15C11 18.8 14.1 22 18 22C21.9 22 25 18.8 25 15V8" stroke="#5eead4" stroke-width="2.4" stroke-linecap="round"/><path d="M18 22V26C18 28.2 19.8 30 22 30C24.2 30 26 28.2 26 26V23" stroke="#5eead4" stroke-width="2.2" stroke-linecap="round"/><circle cx="26" cy="21" r="2.8" fill="#2dd4bf" stroke="#ccfbf1" stroke-width="1.4"/><circle cx="15" cy="13" r="1.6" fill="#fbbf24"/><circle cx="21" cy="13" r="1.6" fill="#fbbf24"/><ellipse cx="18" cy="16.5" rx="2.6" ry="2" fill="#fbbf24"/></svg>`,
      tree_mimic: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 6C12 10 9 15 11 19C8 21 8 26 13 27H23C28 26 28 21 25 19C27 15 24 10 18 6Z" fill="#15803d" stroke="#86efac" stroke-width="2" stroke-linejoin="round"/><path d="M18 27V32" stroke="#92400e" stroke-width="3.2" stroke-linecap="round"/></svg>`,
      skateboard: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 20C9 22 27 22 30 20" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round"/><circle cx="11" cy="25" r="2.5" fill="#fbbf24"/><circle cx="25" cy="25" r="2.5" fill="#fbbf24"/><path d="M8 13H16M5 16H12" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/></svg>`,
      cloak: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 6C13 6 10 11 8 28L14 26L18 29L22 26L28 28C26 11 23 6 18 6Z" fill="#38bdf8" fill-opacity="0.32" stroke="#7dd3fc" stroke-width="2" stroke-linejoin="round"/></svg>`,
      copter: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 12H30" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/><path d="M18 12V27" stroke="#d97706" stroke-width="2.6" stroke-linecap="round"/></svg>`,
      supau: `<svg viewBox="0 0 36 36" fill="none"><rect x="12" y="10" width="12" height="19" rx="3" fill="#0284c7" stroke="#7dd3fc" stroke-width="2"/><path d="M14 18H22" stroke="#facc15" stroke-width="3"/></svg>`,
      bagua: `<svg viewBox="0 0 36 36" fill="none"><polygon points="18,5 27,9 31,18 27,27 18,31 9,27 5,18 9,9" fill="#451a03" stroke="#fbbf24" stroke-width="2.2"/><circle cx="18" cy="18" r="6.5" fill="#fef08a" stroke="#d97706" stroke-width="1.6"/></svg>`,
      sprint: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 25H26L30 21L23 17L19 19L13 15L8 19L6 25Z" fill="#d97706" stroke="#fde68a" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
      medkit: `<svg viewBox="0 0 36 36" fill="none"><rect x="6" y="10" width="24" height="19" rx="3" fill="#991b1b" stroke="#fca5a5" stroke-width="2"/><path d="M18 14V25M12.5 19.5H23.5" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></svg>`,
      smoke: `<svg viewBox="0 0 36 36" fill="none"><rect x="13" y="14" width="10" height="16" rx="2" fill="#4b5563" stroke="#d1d5db" stroke-width="2"/><path d="M12 8C10 5 14 3 18 5C22 3 26 6 23 9" stroke="#e5e7eb" stroke-width="2" stroke-linecap="round"/></svg>`,
      trap: `<svg viewBox="0 0 36 36" fill="none"><ellipse cx="18" cy="18" rx="9" ry="9" stroke="#38bdf8" stroke-width="2.4"/><path d="M18 7L14 17H20L16 29" stroke="#fef08a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      crouch: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="10" r="3.5" fill="#86efac"/><path d="M12 26L15 18L21 18L24 26M14 16H22" stroke="#86efac" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
      radar: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="12" stroke="#38bdf8" stroke-width="2.2"/><circle cx="18" cy="18" r="7" stroke="#38bdf8" stroke-width="1.3" stroke-opacity="0.65"/><path d="M18 18L26.5 9.5" stroke="#ef4444" stroke-width="2.4" stroke-linecap="round"/><circle cx="18" cy="18" r="2.2" fill="#7dd3fc"/><circle cx="24" cy="12" r="2.2" fill="#ef4444"/></svg>`,
      blood_roar: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="10" stroke="#ef4444" stroke-width="2.4"/><circle cx="18" cy="18" r="4.5" fill="#dc2626"/></svg>`,
      flashbang: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="8" fill="#fef08a" stroke="#f59e0b" stroke-width="2.2"/></svg>`,
      falcon_eye: `<svg viewBox="0 0 36 36" fill="none"><path d="M6 18L18 11L30 18L18 25L6 18Z" stroke="#fbbf24" stroke-width="2.2"/><circle cx="18" cy="18" r="3.5" fill="#f59e0b"/></svg>`,
      web_snare: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="10" stroke="#e5e7eb" stroke-width="2"/><path d="M8 18H28M18 8V28" stroke="#9ca3af" stroke-width="1.8"/></svg>`,
      frenzy_heart: `<svg viewBox="0 0 36 36" fill="none"><path d="M18 28C18 28 7 21 7 13.5C7 10.2 9.7 8 13 8C15.2 8 17 9.2 18 11C19 9.2 20.8 8 23 8C26.3 8 29 10.2 29 13.5C29 21 18 28 18 28Z" fill="#f43f5e" stroke="#fda4af" stroke-width="2"/></svg>`,
      tantrum_wave: `<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="6" stroke="#38bdf8" stroke-width="2.2"/><circle cx="18" cy="18" r="11.5" stroke="#7dd3fc" stroke-width="1.6" stroke-dasharray="4 3"/></svg>`
    };

    const ITEM_CATALOG = {
      cloak: { id: "cloak", name: "隱形斗篷", iconKey: "cloak", shortDesc: "隱形 3 秒（鬼無法看見）" },
      copter: { id: "copter", name: "竹蜻蜓", iconKey: "copter", shortDesc: "升空飛行 3 秒（越過地形）" },
      supau: { id: "supau", name: "舒跑飲料", iconKey: "supau", shortDesc: "飲用後移速提升 5 秒" },
      medkit: { id: "medkit", name: "急救包", iconKey: "medkit", shortDesc: "緊急包紮獲得一次護盾" },
      bagua: { id: "bagua", name: "八卦鏡", iconKey: "bagua", shortDesc: "正面照到殺人魔可鎮煞定身 2.6 秒" }
    };

    // =========================================================================
    // 2. 音效引擎
    // =========================================================================
    class SoundEngine {
      constructor() {
        this.ctx = null;
        this.muted = false;
        this.started = false;
        this.bgmGain = null;
        this.sfxGain = null;
        this.mistFilter = null;
        this.reverbNode = null;
        this.bgmVol = 1.0;
        this.sfxVol = 1.0;
        this.lastBeat = 0;
        this.nextNoteTime = 0;
        this.melodyStep = 0;
        this.nextTerrorTime = 0;
        this.terrorStep = 0;
        this.envTimer = 0;
        this.melodyNotes = [
          { f: 587.33, d: 0.48 }, { f: 622.25, d: 0.48 }, { f: 830.61, d: 0.72 },
          { f: 0,      d: 1.40 }, { f: 0,      d: 1.40 }, { f: 0,      d: 1.20 },
          { f: 698.46, d: 0.45 }, { f: 659.25, d: 0.45 }, { f: 554.37, d: 0.75 },
          { f: 0,      d: 1.40 }, { f: 0,      d: 1.40 }, { f: 0,      d: 1.20 }
        ];
      }
      _createImpulse(ctx, dur = 2.4, decay = 2.6) {
        const rate = ctx.sampleRate;
        const len = Math.floor(rate * dur);
        const buf = ctx.createBuffer(2, len, rate);
        for (let ch = 0; ch < 2; ch++) {
          const d = buf.getChannelData(ch);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
        }
        return buf;
      }
      init() {
        try {
          if (this.started) {
            if (this.ctx && this.ctx.state === "suspended" && !this.muted) this.ctx.resume();
            return;
          }
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          const comp = this.ctx.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.ratio.value = 5;
          comp.connect(this.ctx.destination);

          this.mistFilter = this.ctx.createBiquadFilter();
          this.mistFilter.type = "lowpass";
          this.mistFilter.frequency.value = 880;
          this.mistFilter.Q.value = 1.1;

          this.bgmGain = this.ctx.createGain();
          this.bgmGain.gain.value = this.muted ? 0 : 0.56 * this.bgmVol;
          this.mistFilter.connect(this.bgmGain);
          this.bgmGain.connect(comp);

          this.sfxGain = this.ctx.createGain();
          this.sfxGain.gain.value = this.muted ? 0 : 0.90 * this.sfxVol;
          this.sfxGain.connect(comp);

          this.reverbNode = this.ctx.createConvolver();
          this.reverbNode.buffer = this._createImpulse(this.ctx);
          const revGain = this.ctx.createGain();
          revGain.gain.value = 0.38;
          this.reverbNode.connect(revGain);
          revGain.connect(this.mistFilter);

          this.started = true;
          this.nextNoteTime = this.ctx.currentTime + 0.12;
          this.nextTerrorTime = this.ctx.currentTime + 0.15;
        } catch (e) {}
      }
      setBgmVolume(pct) {
        this.bgmVol = Math.max(0, Math.min(1.5, pct / 100));
        if (this.bgmGain && this.ctx && !this.muted) {
          this.bgmGain.gain.setTargetAtTime(0.56 * this.bgmVol, this.ctx.currentTime, 0.04);
        }
      }
      setSfxVolume(pct) {
        this.sfxVol = Math.max(0, Math.min(1.5, pct / 100));
        if (this.sfxGain && this.ctx && !this.muted) {
          this.sfxGain.gain.setTargetAtTime(0.90 * this.sfxVol, this.ctx.currentTime, 0.04);
        }
      }
      toggleMute() {
        this.init();
        this.muted = !this.muted;
        if (this.ctx) {
          if (this.bgmGain) this.bgmGain.gain.setTargetAtTime(this.muted ? 0 : 0.56 * this.bgmVol, this.ctx.currentTime, 0.04);
          if (this.sfxGain) this.sfxGain.gain.setTargetAtTime(this.muted ? 0 : 0.90 * this.sfxVol, this.ctx.currentTime, 0.04);
        }
        return this.muted;
      }
      playNote(freq, startTime, dur, gainScale = 1.0) {
        if (!this.ctx || !freq || !this.mistFilter) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);
        g.gain.setValueAtTime(0.001, startTime);
        g.gain.linearRampToValueAtTime(0.15 * gainScale, startTime + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, startTime + dur + 0.95);
        osc.connect(g);
        g.connect(this.mistFilter);
        if (this.reverbNode) g.connect(this.reverbNode);
        osc.start(startTime);
        osc.stop(startTime + dur + 1.05);
      }
      // 10 位逃生者專屬聲線尖叫系統（依角色年齡、性別、性格配置基頻與雙共振峰）
      playSurvivorRoleScream(heroId, sourceX, sourceZ, listenerX, listenerZ, isFatal = false) {
        try {
          if (!this.started || this.muted || !this.ctx || !this.sfxGain) return;
          const dx = sourceX - listenerX;
          const dz = sourceZ - listenerZ;
          const dist = Math.hypot(dx, dz);
          const maxHearDist = 56;
          if (dist > maxHearDist) return;
          const distAtten = Math.pow(1 - dist / maxHearDist, 1.35);
          if (distAtten <= 0.02) return;

          const voiceProfiles = {
            little_fu:     { f0: 540, peak: 980,  end: 480, f1: 1120, f2: 2450, wave: "triangle", dur: 1.35, vibrato: 11 },
            tai_handsome:  { f0: 255, peak: 520,  end: 210, f1: 760,  f2: 1380, wave: "sawtooth", dur: 1.45, vibrato: 8  },
            mystic_master: { f0: 195, peak: 375,  end: 155, f1: 640,  f2: 1120, wave: "sawtooth", dur: 1.30, vibrato: 6  },
            counselor:     { f0: 345, peak: 670,  end: 295, f1: 860,  f2: 1680, wave: "sawtooth", dur: 1.40, vibrato: 9  },
            veterinarian:  { f0: 295, peak: 585,  end: 245, f1: 790,  f2: 1490, wave: "sawtooth", dur: 1.34, vibrato: 8  },
            betrayer:      { f0: 285, peak: 615,  end: 220, f1: 810,  f2: 1520, wave: "sawtooth", dur: 1.42, vibrato: 12 },
            gardener:      { f0: 235, peak: 465,  end: 190, f1: 720,  f2: 1290, wave: "sawtooth", dur: 1.32, vibrato: 7  },
            skater:        { f0: 315, peak: 640,  end: 260, f1: 830,  f2: 1560, wave: "sawtooth", dur: 1.38, vibrato: 9  },
            engineer:      { f0: 220, peak: 450,  end: 180, f1: 700,  f2: 1260, wave: "sawtooth", dur: 1.34, vibrato: 8  },
            camper:        { f0: 205, peak: 425,  end: 168, f1: 670,  f2: 1210, wave: "sawtooth", dur: 1.36, vibrato: 6  }
          };
          const vp = voiceProfiles[heroId] || voiceProfiles.tai_handsome;
          const t = this.ctx.currentTime;
          const dur = isFatal ? vp.dur * 1.18 : vp.dur;
          const pitchBoost = isFatal ? 1.08 : 1.0;

          const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
          if (panner) {
            panner.pan.value = Math.max(-0.95, Math.min(0.95, dx / 26));
            panner.connect(this.sfxGain);
          }
          const dest = panner || this.sfxGain;

          const glottis = this.ctx.createOscillator();
          glottis.type = vp.wave;
          glottis.frequency.setValueAtTime(vp.f0 * pitchBoost, t);
          glottis.frequency.exponentialRampToValueAtTime(vp.peak * pitchBoost, t + 0.13);
          glottis.frequency.linearRampToValueAtTime(vp.peak * 0.88 * pitchBoost, t + dur * 0.45);
          glottis.frequency.exponentialRampToValueAtTime(vp.end, t + dur);

          const vib = this.ctx.createOscillator();
          const vibGain = this.ctx.createGain();
          vib.frequency.value = vp.vibrato;
          vibGain.gain.value = vp.f0 * 0.045;
          vib.connect(vibGain);
          vibGain.connect(glottis.frequency);

          const f1 = this.ctx.createBiquadFilter();
          f1.type = "bandpass"; f1.frequency.value = vp.f1; f1.Q.value = 3.0;
          const f2 = this.ctx.createBiquadFilter();
          f2.type = "bandpass"; f2.frequency.value = vp.f2; f2.Q.value = 3.6;

          const env = this.ctx.createGain();
          const peakGain = (isFatal ? 0.92 : 0.78) * distAtten;
          env.gain.setValueAtTime(0.001, t);
          env.gain.linearRampToValueAtTime(peakGain, t + 0.06);
          env.gain.exponentialRampToValueAtTime(0.001, t + dur);

          glottis.connect(f1); glottis.connect(f2);
          f1.connect(env); f2.connect(env);
          env.connect(dest);
          if (this.reverbNode) env.connect(this.reverbNode);

          vib.start(t);
          glottis.start(t);
          vib.stop(t + dur + 0.03);
          glottis.stop(t + dur + 0.03);
        } catch (e) {}
      }
      // 16 位全角色專屬技能音效
      playHeroSkillSound(heroId, slotType = "E", sourceX = 0, sourceZ = 0, listenerX = 0, listenerZ = 0) {
        try {
          if (!this.started || this.muted || !this.ctx || !this.sfxGain) return;
          const dx = sourceX - listenerX;
          const dz = sourceZ - listenerZ;
          const dist = Math.hypot(dx, dz);
          if (dist > 54) return;
          const atten = Math.max(0.16, Math.pow(1 - dist / 54, 1.3));
          const t = this.ctx.currentTime;

          const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
          if (panner) {
            panner.pan.value = Math.max(-0.92, Math.min(0.92, dx / 24));
            panner.connect(this.sfxGain);
          }
          const dest = panner || this.sfxGain;

          const tone = (wave, fStart, fEnd, delay, dur, vol = 0.5, useRev = false) => {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = wave;
            osc.frequency.setValueAtTime(fStart, t + delay);
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), t + delay + dur);
            g.gain.setValueAtTime(0.001, t + delay);
            g.gain.linearRampToValueAtTime(vol * atten, t + delay + 0.015);
            g.gain.exponentialRampToValueAtTime(0.001, t + delay + dur);
            osc.connect(g);
            g.connect(dest);
            if (useRev && this.reverbNode) g.connect(this.reverbNode);
            osc.start(t + delay);
            osc.stop(t + delay + dur + 0.02);
          };

          const noiseBurst = (filterType, freq, qVal, delay, dur, vol = 0.45) => {
            const bufLen = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
            const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            const flt = this.ctx.createBiquadFilter();
            flt.type = filterType;
            flt.frequency.setValueAtTime(freq, t + delay);
            flt.Q.value = qVal;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.001, t + delay);
            g.gain.linearRampToValueAtTime(vol * atten, t + delay + 0.015);
            g.gain.exponentialRampToValueAtTime(0.001, t + delay + dur);
            src.connect(flt);
            flt.connect(g);
            g.connect(dest);
            src.start(t + delay);
            src.stop(t + delay + dur + 0.02);
          };

          if (heroId === "butcher") {
            if (slotType === "R") {
              tone("sawtooth", 115, 42, 0, 0.55, 0.72, true);
              tone("triangle", 82, 34, 0.05, 0.58, 0.65, true);
            } else {
              noiseBurst("bandpass", 920, 2.2, 0, 0.24, 0.65);
              tone("sawtooth", 210, 52, 0, 0.30, 0.68);
              tone("sine", 1420, 680, 0.02, 0.18, 0.25);
            }
          } else if (heroId === "gunman") {
            if (slotType === "R") {
              noiseBurst("lowpass", 650, 1.0, 0, 0.28, 0.72);
              tone("sine", 2650, 2400, 0.04, 0.45, 0.38, true);
            } else {
              noiseBurst("bandpass", 1250, 1.4, 0, 0.16, 0.75);
              tone("sawtooth", 580, 75, 0, 0.20, 0.70);
              tone("triangle", 1900, 950, 0.04, 0.12, 0.28);
            }
          } else if (heroId === "hunter") {
            if (slotType === "R") {
              tone("sawtooth", 1680, 1180, 0, 0.22, 0.52, true);
              tone("sawtooth", 1520, 980, 0.20, 0.28, 0.48, true);
            } else {
              tone("sawtooth", 240, 420, 0, 0.26, 0.56, true);
              tone("sawtooth", 420, 290, 0.26, 0.42, 0.52, true);
            }
          } else if (heroId === "web_stalker") {
            if (slotType === "R") {
              tone("triangle", 480, 760, 0, 0.14, 0.45);
              tone("triangle", 620, 920, 0.11, 0.16, 0.45);
              noiseBurst("highpass", 1800, 3.0, 0, 0.24, 0.35);
            } else {
              noiseBurst("bandpass", 1450, 2.8, 0, 0.22, 0.58);
              tone("triangle", 320, 780, 0, 0.20, 0.52);
            }
          } else if (heroId === "yandere") {
            if (slotType === "R") {
              tone("sine", 86, 36, 0, 0.14, 0.70);
              tone("sine", 92, 38, 0.16, 0.14, 0.65);
              tone("sine", 880, 1180, 0.05, 0.35, 0.36, true);
            } else {
              noiseBurst("highpass", 2200, 3.5, 0, 0.26, 0.55);
              tone("square", 980, 420, 0.04, 0.14, 0.42);
              tone("triangle", 1650, 1120, 0.18, 0.12, 0.48);
            }
          } else if (heroId === "mamas_boy") {
            if (slotType === "R") {
              tone("triangle", 520, 280, 0, 0.20, 0.58);
              tone("triangle", 490, 240, 0.20, 0.24, 0.58);
              tone("sine", 110, 45, 0.05, 0.35, 0.62);
            } else {
              tone("sine", 240, 860, 0, 0.22, 0.56, true);
              tone("triangle", 640, 320, 0.14, 0.18, 0.45, true);
            }
          } else if (heroId === "little_fu") {
            tone("sine", 783.99, 783.99, 0, 0.16, 0.52, true);
            tone("sine", 987.77, 987.77, 0.11, 0.16, 0.52, true);
            tone("sine", 1318.51, 1567.98, 0.22, 0.34, 0.58, true);
          } else if (heroId === "tai_handsome") {
            noiseBurst("highpass", 2400, 2.0, 0, 0.07, 0.55);
            tone("sine", 660, 1320, 0.05, 0.22, 0.52, true);
            tone("triangle", 990, 1485, 0.14, 0.22, 0.42, true);
          } else if (heroId === "mystic_master") {
            tone("sine", 1174.66, 1168, 0, 0.42, 0.52, true);
            tone("triangle", 220, 660, 0.04, 0.32, 0.48, true);
          } else if (heroId === "counselor") {
            tone("sine", 440, 554.37, 0, 0.32, 0.46, true);
            tone("sine", 554.37, 659.25, 0.08, 0.32, 0.46, true);
          } else if (heroId === "veterinarian") {
            // 動物擬態：輕柔森林生物哨鳴與變身靈光音效
            tone("sine", 520, 780, 0, 0.16, 0.48, true);
            tone("triangle", 660, 990, 0.10, 0.24, 0.52, true);
            tone("sine", 1046.5, 1318.5, 0.20, 0.26, 0.42, true);
          } else if (heroId === "betrayer") {
            noiseBurst("bandpass", 750, 1.8, 0, 0.18, 0.55);
            tone("sawtooth", 390, 140, 0, 0.24, 0.52);
            tone("triangle", 440, 680, 0.12, 0.18, 0.42);
          } else if (heroId === "gardener") {
            noiseBurst("bandpass", 1900, 2.5, 0, 0.32, 0.52);
            tone("sine", 330, 495, 0.04, 0.26, 0.42, true);
          } else if (heroId === "skater") {
            noiseBurst("bandpass", 1100, 3.2, 0, 0.30, 0.48);
            tone("triangle", 260, 740, 0, 0.28, 0.52);
          } else if (heroId === "engineer") {
            tone("sawtooth", 620, 1180, 0, 0.18, 0.52);
            tone("square", 940, 310, 0.08, 0.22, 0.46);
            noiseBurst("highpass", 2600, 3.0, 0, 0.20, 0.42);
          } else if (heroId === "camper") {
            noiseBurst("bandpass", 1600, 1.5, 0, 0.42, 0.58);
            tone("sine", 210, 110, 0, 0.24, 0.42);
          }
        } catch (e) {}
      }
      playSpatialScream(sourceX, sourceZ, listenerX, listenerZ, voiceProfile = 0) {
        if (!this.started || this.muted || !this.ctx || !this.sfxGain) return;
        const dx = sourceX - listenerX;
        const dz = sourceZ - listenerZ;
        const dist = Math.hypot(dx, dz);
        const maxHearDist = 52;
        if (dist > maxHearDist) return;
        const distAtten = Math.pow(1 - dist / maxHearDist, 1.45);
        if (distAtten <= 0.02) return;

        const t = this.ctx.currentTime;
        const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
        if (panner) {
          panner.pan.value = Math.max(-0.95, Math.min(0.95, dx / 26));
          panner.connect(this.sfxGain);
        }
        const dest = panner || this.sfxGain;

        const f0Start = voiceProfile === 1 ? 210 : (voiceProfile === 2 ? 295 : 370);
        const f0Peak = voiceProfile === 1 ? 440 : (voiceProfile === 2 ? 590 : 720);
        const f1Freq = voiceProfile === 1 ? 680 : 840;
        const f2Freq = voiceProfile === 1 ? 1160 : 1420;

        const glottis = this.ctx.createOscillator();
        glottis.type = "sawtooth";
        glottis.frequency.setValueAtTime(f0Start, t);
        glottis.frequency.exponentialRampToValueAtTime(f0Peak, t + 0.14);
        glottis.frequency.linearRampToValueAtTime(f0Peak * 0.85, t + 0.55);
        glottis.frequency.exponentialRampToValueAtTime(f0Start * 0.65, t + 1.35);

        const f1 = this.ctx.createBiquadFilter();
        f1.type = "bandpass"; f1.frequency.value = f1Freq; f1.Q.value = 3.2;
        const f2 = this.ctx.createBiquadFilter();
        f2.type = "bandpass"; f2.frequency.value = f2Freq; f2.Q.value = 3.8;

        const env = this.ctx.createGain();
        const peakGain = 0.82 * distAtten;
        env.gain.setValueAtTime(0.001, t);
        env.gain.linearRampToValueAtTime(peakGain, t + 0.08);
        env.gain.exponentialRampToValueAtTime(0.001, t + 1.4);

        glottis.connect(f1); glottis.connect(f2);
        f1.connect(env); f2.connect(env);
        env.connect(dest);
        glottis.start(t);
        glottis.stop(t + 1.42);
      }
      playKillerEerieLaugh(killerId, sourceX, sourceZ, listenerX, listenerZ) {
        try {
          if (!this.started || this.muted || !this.ctx || !this.sfxGain) return;
          const dx = sourceX - listenerX;
          const dz = sourceZ - listenerZ;
          const dist = Math.hypot(dx, dz);
          if (dist > 34) return;
          const atten = Math.max(0.18, Math.pow(1 - dist / 34, 1.2));

          const t = this.ctx.currentTime;
          const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
          if (panner) {
            panner.pan.value = Math.max(-0.92, Math.min(0.92, dx / 18));
            panner.connect(this.sfxGain);
          }
          const dest = panner || this.sfxGain;

          const profiles = {
            butcher:     { wave: "sawtooth", base: 112, step: -6,  cadence: 0.23, syllables: 5, formant: 420,  gain: 0.52 },
            gunman:      { wave: "square",   base: 168, step: -10, cadence: 0.17, syllables: 6, formant: 760,  gain: 0.42 },
            hunter:      { wave: "sawtooth", base: 142, step: 7,   cadence: 0.21, syllables: 5, formant: 580,  gain: 0.48 },
            web_stalker: { wave: "triangle", base: 310, step: 22,  cadence: 0.13, syllables: 7, formant: 1280, gain: 0.50 },
            yandere:     { wave: "sine",     base: 440, step: -28, cadence: 0.19, syllables: 6, formant: 1520, gain: 0.54 },
            mamas_boy:   { wave: "triangle", base: 260, step: -18, cadence: 0.24, syllables: 5, formant: 920,  gain: 0.52 }
          };
          const p = profiles[killerId] || profiles.butcher;

          for (let i = 0; i < p.syllables; i++) {
            const st = t + i * p.cadence;
            const dur = p.cadence * 0.82;
            const pitch = Math.max(65, p.base + i * p.step);

            const osc = this.ctx.createOscillator();
            osc.type = p.wave;
            osc.frequency.setValueAtTime(pitch * 1.12, st);
            osc.frequency.exponentialRampToValueAtTime(pitch * 0.78, st + dur);

            const subOsc = this.ctx.createOscillator();
            subOsc.type = "triangle";
            subOsc.frequency.setValueAtTime(pitch * 0.5, st);

            const filter = this.ctx.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.setValueAtTime(p.formant, st);
            filter.Q.value = 3.0;

            const env = this.ctx.createGain();
            const pk = p.gain * atten * (1 - i * 0.06);
            env.gain.setValueAtTime(0.001, st);
            env.gain.linearRampToValueAtTime(Math.max(0.02, pk), st + 0.025);
            env.gain.exponentialRampToValueAtTime(0.001, st + dur);

            osc.connect(filter);
            subOsc.connect(filter);
            filter.connect(env);
            env.connect(dest);
            if (this.reverbNode) env.connect(this.reverbNode);

            osc.start(st);
            subOsc.start(st);
            osc.stop(st + dur + 0.03);
            subOsc.stop(st + dur + 0.03);
          }
        } catch (e) {}
      }
      _playTerrorPulse(killerId, intensity, startTime) {
        if (!this.ctx || !this.sfxGain || intensity <= 0.05) return;
        const step = this.terrorStep++;
        const vol = Math.min(0.45, 0.14 + intensity * 0.28);

        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        let dur = 0.18;

        if (killerId === "butcher") {
          osc.type = step % 2 === 0 ? "triangle" : "sawtooth";
          osc.frequency.setValueAtTime(step % 2 === 0 ? 74 : 185, startTime);
          osc.frequency.exponentialRampToValueAtTime(34, startTime + 0.22);
          dur = 0.24;
        } else if (killerId === "gunman") {
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(step % 4 === 3 ? 293.66 : 110, startTime);
          osc.frequency.exponentialRampToValueAtTime(55, startTime + 0.14);
          dur = 0.15;
        } else if (killerId === "hunter") {
          osc.type = "sawtooth";
          const hornNotes = [98.0, 92.5, 110.0, 87.31];
          osc.frequency.setValueAtTime(hornNotes[step % hornNotes.length], startTime);
          osc.frequency.linearRampToValueAtTime(hornNotes[step % hornNotes.length] * 0.94, startTime + 0.36);
          dur = 0.38;
        } else if (killerId === "web_stalker") {
          osc.type = "triangle";
          const webNotes = [523.25, 587.33, 622.25, 493.88, 659.25, 554.37];
          osc.frequency.setValueAtTime(webNotes[step % webNotes.length], startTime);
          osc.frequency.exponentialRampToValueAtTime(webNotes[step % webNotes.length] * 0.72, startTime + 0.11);
          dur = 0.12;
        } else if (killerId === "yandere") {
          osc.type = "sine";
          const yandereNotes = [659.25, 622.25, 523.25, 466.16, 587.33, 440.0];
          osc.frequency.setValueAtTime(yandereNotes[step % yandereNotes.length], startTime);
          osc.frequency.linearRampToValueAtTime(yandereNotes[step % yandereNotes.length] * 0.96, startTime + 0.28);
          dur = 0.30;
        } else {
          osc.type = "sine";
          const lullabyNotes = [440.0, 392.0, 349.23, 329.63, 369.99, 311.13];
          osc.frequency.setValueAtTime(lullabyNotes[step % lullabyNotes.length], startTime);
          osc.frequency.linearRampToValueAtTime(lullabyNotes[step % lullabyNotes.length] * 0.95, startTime + 0.34);
          dur = 0.36;
        }

        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = killerId === "web_stalker" || killerId === "yandere" ? 1900 : 950;

        g.gain.setValueAtTime(0.001, startTime);
        g.gain.linearRampToValueAtTime(vol, startTime + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

        osc.connect(lp);
        lp.connect(g);
        g.connect(this.sfxGain);
        if (this.reverbNode) g.connect(this.reverbNode);
        osc.start(startTime);
        osc.stop(startTime + dur + 0.04);
      }
      playSkillCue(cueType, sourceX = 0, sourceZ = 0, listenerX = 0, listenerZ = 0) {
        try {
          if (!this.started || this.muted || !this.ctx || !this.sfxGain) return;
          const dx = sourceX - listenerX;
          const dz = sourceZ - listenerZ;
          const dist = Math.hypot(dx, dz);
          const atten = dist > 48 ? 0 : Math.max(0.15, Math.pow(1 - dist / 48, 1.35));
          if (atten <= 0) return;

          const t = this.ctx.currentTime;
          const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
          if (panner) {
            panner.pan.value = Math.max(-0.92, Math.min(0.92, dx / 22));
            panner.connect(this.sfxGain);
          }
          const dest = panner || this.sfxGain;

          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          let dur = 0.22;

          if (cueType === "doll_toss") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(580, t);
            osc.frequency.exponentialRampToValueAtTime(1140, t + 0.16);
            dur = 0.18;
          } else if (cueType === "doll_hit") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(980, t);
            osc.frequency.exponentialRampToValueAtTime(360, t + 0.28);
            dur = 0.30;
          } else if (cueType === "teleport_whoosh") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(240, t);
            osc.frequency.exponentialRampToValueAtTime(780, t + 0.24);
            dur = 0.26;
          } else if (cueType === "bagua_chime") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(1046.5, t);
            osc.frequency.exponentialRampToValueAtTime(1567.98, t + 0.32);
            dur = 0.35;
          } else {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(340, t);
            osc.frequency.exponentialRampToValueAtTime(170, t + 0.18);
            dur = 0.20;
          }

          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.55 * atten, t + 0.015);
          g.gain.exponentialRampToValueAtTime(0.001, t + dur);

          osc.connect(g);
          g.connect(dest);
          if (this.reverbNode) g.connect(this.reverbNode);
          osc.start(t);
          osc.stop(t + dur + 0.03);
        } catch (e) {}
      }
      updateAmbience(dt, nearestKiller = null, nearestKillerDist = 999) {
        if (!this.started || this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const isTerrorNear = Boolean(nearestKiller && killerReleased && nearestKillerDist <= 18.0);
        const terrorIntensity = isTerrorNear ? Math.max(0.08, 1 - nearestKillerDist / 18.0) : 0;

        if (this.mistFilter) {
          const targetCutoff = bloodMoonActive ? 680 : (isTerrorNear ? 740 : 960);
          this.mistFilter.frequency.setTargetAtTime(targetCutoff, now, 0.15);
        }
        if (this.bgmGain) {
          const baseScale = isTerrorNear ? 0.34 : (bloodMoonActive ? 0.72 : 0.88);
          this.bgmGain.gain.setTargetAtTime(0.56 * this.bgmVol * baseScale, now, 0.15);
        }

        while (this.nextNoteTime < now + 0.25) {
          const step = this.melodyNotes[this.melodyStep % this.melodyNotes.length];
          if (step.f > 0) this.playNote(step.f, this.nextNoteTime, step.d, bloodMoonActive ? 1.15 : 0.92);
          this.nextNoteTime += step.d;
          this.melodyStep++;
        }

        if (isTerrorNear) {
          const cadence = Math.max(0.24, 0.56 - terrorIntensity * 0.26);
          while (this.nextTerrorTime < now + 0.2) {
            this._playTerrorPulse(nearestKiller.hero.id, terrorIntensity, this.nextTerrorTime);
            this.nextTerrorTime += cadence;
          }
        } else {
          this.nextTerrorTime = now + 0.15;
        }

        this.envTimer -= dt;
        if (this.envTimer <= 0) {
          this.envTimer = 3.2 + Math.random() * 2.6;
          this.fx(1850 + Math.random() * 450, 2350, 0.11, "sine", 0.07);
        }
      }
      heartbeat(intensity, nowMs) {
        try {
          if (!this.started || this.muted || !this.ctx || intensity <= 0.05) return;
          const interval = Math.max(320, 880 - intensity * 540);
          if (nowMs - this.lastBeat < interval) return;
          this.lastBeat = nowMs;
          const t = this.ctx.currentTime;
          [0, 0.14].forEach((offset, idx) => {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(idx === 0 ? 78 : 62, t + offset);
            osc.frequency.exponentialRampToValueAtTime(28, t + offset + 0.14);
            g.gain.setValueAtTime((idx === 0 ? 0.65 : 0.45) * intensity, t + offset);
            g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.16);
            osc.connect(g);
            g.connect(this.sfxGain);
            osc.start(t + offset);
            osc.stop(t + offset + 0.17);
          });
        } catch (e) {}
      }
      fx(f1, f2, dur = 0.2, type = "triangle", vol = 0.42) {
        try {
          if (!this.started || this.muted || !this.ctx || !this.sfxGain) return;
          const t = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(f1, t);
          osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
          g.gain.setValueAtTime(vol, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + dur);
          osc.connect(g);
          g.connect(this.sfxGain);
          osc.start(t);
          osc.stop(t + dur + 0.02);
        } catch (e) {}
      }
    }
    const sound = new SoundEngine();

    // =========================================================================
    // 3. 完整角色陣容（10 名逃生者 + 6 名殺人魔）
    // =========================================================================
    const HEROES = [
      {
        id: "butcher", name: "狂暴屠夫", title: "重裝猛撲型", iconKey: "cleaver", skillName: "揮刀猛撲",
        rSkillName: "血腥震懾", rIconKey: "blood_roar", rCd: 18.0,
        side: "killer", walkSpeed: 138, runSpeed: 226, vision: 15, cd: 6.5,
        outfit: { roleStyle: "butcher", skin: "#c8a28e", torso: "#262626", apron: "#7f1d1d", pants: "#171717", hair: "#1f1f1f", prop: "cleaver" },
        stats: { speed: 92, vision: 70, control: 88 },
        skillUsage: "【操作與效果】[E] 揮刀猛撲（冷卻 6.5s）：舉刀向前高速猛撲並斬擊前方範圍；[R] 血腥震懾（冷卻 18s）：發出震耳欲聾的屠夫怒吼，使 6.5 公尺內逃生者驚恐減速 22% 持續 2.2 秒並解除蹲伏。"
      },
      {
        id: "gunman", name: "槍擊要犯", title: "遠程狙擊型", iconKey: "rifle", skillName: "遠程精準射擊",
        rSkillName: "戰術閃光彈", rIconKey: "flashbang", rCd: 20.0,
        side: "killer", walkSpeed: 126, runSpeed: 210, vision: 20, cd: 6.5,
        outfit: { roleStyle: "gunman", skin: "#c49a84", torso: "#1c1917", apron: null, pants: "#27272a", hair: "#18181b", prop: "rifle" },
        stats: { speed: 78, vision: 96, control: 92 },
        skillUsage: "【操作與效果】[E] 遠程精準射擊（冷卻 6.5s）：首槍使逃生者受傷跛行、次槍直接擊倒；[R] 戰術閃光彈（冷卻 20s）：向前方 6.5 公尺投擲閃光彈，使半徑 4.5 公尺內逃生者目眩緩速 25% 持續 2.5 秒，創造狙擊窗口。"
      },
      {
        id: "hunter", name: "失控獵戶", title: "野狼獵鷹雙追蹤", iconKey: "wolf", skillName: "野狼追擊",
        rSkillName: "獵鷹偵察", rIconKey: "falcon_eye", rCd: 22.0,
        side: "killer", walkSpeed: 116, runSpeed: 194, vision: 18.5, cd: 13.5,
        outfit: { roleStyle: "hunter", skin: "#b89078", torso: "#365314", apron: "#5c3a1e", pants: "#292524", hair: "#44403c", prop: "hatchet_light" },
        stats: { speed: 66, vision: 92, control: 92 },
        skillUsage: "【操作與效果】[E] 野狼追擊（冷卻 13.5s）：放出野狼沿橋追蹤未隱身逃生者並留下 1.12x 加速爪印；[R] 獵鷹偵察（冷卻 22s）：放出 3D 金羽獵鷹飛向 42 公尺內最近一名逃生者上空盤旋標記 5 秒（穿透樹木顯示金色追蹤光柱）並賦予獵人 +12% 追風移速！"
      },
      {
        id: "web_stalker", name: "蛛網獵殺者", title: "遠程束縛型", iconKey: "beartrap", skillName: "遠端吐出捕網",
        rSkillName: "編織地網", rIconKey: "web_snare", rCd: 19.0,
        side: "killer", walkSpeed: 130, runSpeed: 215, vision: 17, cd: 6.5,
        outfit: { roleStyle: "web_stalker", skin: "#9ca3af", torso: "#1f2937", apron: "#312e81", pants: "#111827", hair: "#09090b", prop: "none" },
        stats: { speed: 82, vision: 82, control: 94 },
        skillUsage: "【操作與效果】[E] 遠端吐出捕網（冷卻 6.5s）：發射高速捕網定身逃生者 1.3 秒；[R] 編織地網（冷卻 19s）：在腳下織出半徑 2.1 公尺的隱蔽黏性地網（持續 25 秒，最多 2 張），踩中的逃生者將被纏住 1.2 秒。"
      },
      {
        id: "yandere", name: "恐怖情人", title: "執念鎖鏈型", iconKey: "chains_heart", skillName: "執念鎖鏈",
        rSkillName: "病嬌狂熱", rIconKey: "frenzy_heart", rCd: 19.0,
        side: "killer", walkSpeed: 135, runSpeed: 222, vision: 18, cd: 7.5,
        outfit: { roleStyle: "yandere", skin: "#d6b09c", torso: "#4c0519", apron: null, pants: "#18181b", hair: "#111827", prop: "chains_heart" },
        stats: { speed: 88, vision: 86, control: 94 },
        skillUsage: "【操作與效果】[E] 執念鎖鏈（冷卻 7.5s）：視線 8.8 公尺內發射金屬鎖鏈鎖住逃生者 2 秒；[R] 病嬌狂熱（冷卻 19s）：激發病態執念，獲得 +15% 移動速度爆發持續 2.4 秒。"
      },
      {
        id: "mamas_boy", name: "媽寶男", title: "短距瞬移型", iconKey: "pacifier", skillName: "糾纏不清",
        rSkillName: "哭鬧打滾", rIconKey: "tantrum_wave", rCd: 17.0,
        side: "killer", walkSpeed: 114, runSpeed: 192, vision: 17.5, cd: 13.0,
        outfit: { roleStyle: "mamas_boy", skin: "#f0cbb8", torso: "#38bdf8", apron: "#fef08a", pants: "#1e3a8a", hair: "#292524", prop: "pacifier" },
        stats: { speed: 64, vision: 84, control: 93 },
        skillUsage: "【操作與效果】[E] 糾纏不清（冷卻 13.0s）：短距瞬移至 9.5 公尺內可見逃生者身旁 3.2 公尺（留下反應空間）；[R] 哭鬧打滾（冷卻 17s）：原地大聲哭鬧釋放半徑 5.2 公尺的音波震懾，使周遭逃生者失衡減速 24% 持續 2.2 秒。"
      },
      {
        id: "little_fu", name: "符小妹", title: "童真護體型", iconKey: "barbie", skillName: "芭比娃娃護體",
        side: "survivor", walkSpeed: 111, runSpeed: 189, vision: 15.5, cd: 12.0,
        outfit: { roleStyle: "little_fu", skin: "#f3cdb8", torso: "#f472b6", apron: "#fbcfe8", pants: "#ffffff", hair: "#3f2314", prop: "barbie" },
        stats: { speed: 74, vision: 80, control: 97 },
        skillUsage: "【操作與效果】五歲的小妹妹，身形嬌小靈活！按 [E] 舉起手上的「芭比娃娃」釋放粉金護體靈光，3 秒內無法被攻擊、免疫所有負面效果且移動速度加快 25%（冷卻 12.0s）。"
      },
      {
        id: "tai_handsome", name: "泰英俊", title: "分身誘敵型", iconKey: "autograph", skillName: "簽名照",
        side: "survivor", walkSpeed: 117, runSpeed: 199, vision: 15, cd: 6.0,
        outfit: { roleStyle: "tai_handsome", skin: "#e2baa2", torso: "#111827", apron: null, pants: "#111827", hair: "#09090b", prop: "autograph" },
        stats: { speed: 78, vision: 78, control: 92 },
        skillUsage: "【操作與效果】按 [E] 拋出閃亮「簽名照」召喚分身（維持 2 秒），分身會主動衝向最近殺人魔吸引火力並迫使殺人魔誤判追擊，同時自身獲得短暫加速脫逃（冷卻 6.0s）。"
      },
      {
        id: "mystic_master", name: "玄學大師", title: "乾坤換位型", iconKey: "yin_yang", skillName: "乾坤移位",
        side: "survivor", walkSpeed: 108, runSpeed: 184, vision: 17, cd: 7.0,
        outfit: { roleStyle: "mystic_master", skin: "#d9b29a", torso: "#1e3a8a", apron: "#172554", pants: "#1e293b", hair: "#18181b", prop: "whisk" },
        stats: { speed: 60, vision: 88, control: 95 },
        skillUsage: "【操作與效果】長袍道骨體質（基礎移速偏慢，擅長空間移形）！按 [E] 施展「乾坤移位」，隨機與場上任一位存活逃生者瞬間交換空間位置，危急時刻逆轉生死（冷卻 7.0s）。"
      },
      {
        id: "counselor", name: "輔導老師", title: "療癒感化型", iconKey: "counseling", skillName: "無條件接納",
        side: "survivor", walkSpeed: 112, runSpeed: 190, vision: 16, cd: 7.0,
        outfit: { roleStyle: "counselor", skin: "#e0b69f", torso: "#9a3412", apron: null, pants: "#27272a", hair: "#292524", prop: "badge" },
        stats: { speed: 66, vision: 84, control: 92 },
        skillUsage: "【操作與效果】按 [E] 釋放一長串「無條件接納」療癒亂碼文字飄向殺人魔，命中後深度感化並定身困住殺人魔 1.0 秒（冷卻 7.0s）。"
      },
      {
        id: "veterinarian", name: "獸醫", title: "動物擬態型", iconKey: "vet_mimic", skillName: "動物擬態",
        side: "survivor", walkSpeed: 114, runSpeed: 194, vision: 16.5, cd: 7.0,
        outfit: { roleStyle: "veterinarian", skin: "#e2b8a0", torso: "#0d9488", apron: "#f8fafc", pants: "#115e59", hair: "#292524", prop: "stethoscope" },
        stats: { speed: 72, vision: 86, control: 95 },
        skillUsage: "【操作與效果】精通森林動物習性！按 [E] 立即擬態成距離最近的野生動物（野兔、藍雀、松鼠、梅花鹿或赤狐）持續 6.0 秒（期間可自由移動且不會驚動烏鴉），不被殺人魔察覺；但若被殺人魔本體碰撞或遭殺人魔技能波及，一樣會受到影響並立即變回原形（冷卻 7.0s）。"
      },
      {
        id: "betrayer", name: "卑鄙小人", title: "推人脫身型", iconKey: "shove", skillName: "推人陷害",
        side: "survivor", walkSpeed: 120, runSpeed: 204, vision: 14.5, cd: 7.0,
        outfit: { roleStyle: "betrayer", skin: "#d9b098", torso: "#4c1d95", apron: null, pants: "#1f2937", hair: "#18181b", prop: "none" },
        stats: { speed: 84, vision: 74, control: 94 },
        skillUsage: "【操作與效果】狡猾敏捷體質！身邊 4.8 公尺內有其他存活逃生者時按 [E]，將隊友猛力推向最近殺人魔的方向使其失衡，自身借力反向高速衝刺脫身（冷卻 7.0s）。"
      },
      {
        id: "gardener", name: "園丁", title: "自然偽裝型", iconKey: "tree_mimic", skillName: "灌木偽裝",
        side: "survivor", walkSpeed: 108, runSpeed: 185, vision: 15, cd: 7.0,
        outfit: { roleStyle: "gardener", skin: "#d8ae96", torso: "#3f6212", apron: "#713f12", pants: "#365314", hair: "#422006", prop: "trowel" },
        stats: { speed: 61, vision: 78, control: 90 },
        skillUsage: "【操作與效果】隱蔽潛行體質（跑速較慢，但能完美融入自然）！按 [E] 發動「灌木偽裝」就地擬態成吉卜力雲朵樹冠樹木 5 秒（殺人魔無法看到頭頂名牌與本體，移動會提前解除，冷卻 7.0s）。"
      },
      {
        id: "skater", name: "滑板少年", title: "極速機動型", iconKey: "skateboard", skillName: "極限滑板",
        side: "survivor", walkSpeed: 124, runSpeed: 210, vision: 14, cd: 7.0,
        outfit: { roleStyle: "skater", skin: "#dfb49c", torso: "#0284c7", apron: null, pants: "#1e293b", hair: "#27272a", prop: "skateboard" },
        stats: { speed: 94, vision: 70, control: 84 },
        skillUsage: "【操作與效果】逃生者陣營最高基礎移速與爆發力！按 [E] 踏上「極限滑板」壓低重心高速滑行 3 秒並留下流光軌跡，迅速甩開追擊（冷卻 7.0s）。"
      },
      {
        id: "engineer", name: "電機工程師", title: "追蹤麻痺型", iconKey: "trap", skillName: "高壓電擊圈",
        side: "survivor", walkSpeed: 112, runSpeed: 191, vision: 15, cd: 7.0,
        outfit: { roleStyle: "engineer", skin: "#c8967a", torso: "#1d4ed8", apron: null, pants: "#1e293b", hair: "#1c1917", prop: "wrench" },
        stats: { speed: 67, vision: 76, control: 95 },
        skillUsage: "【操作與效果】按 [E] 發射追蹤高壓「電擊圈」自動飛向最近殺人魔，命中後使其觸電麻痺定身 1.5 秒並打斷追擊（冷卻 7.0s）。"
      },
      {
        id: "camper", name: "登山高手", title: "廣域煙幕型", iconKey: "smoke", skillName: "戰術信號煙幕",
        side: "survivor", walkSpeed: 118, runSpeed: 201, vision: 17.5, cd: 5.0,
        outfit: { roleStyle: "hiker", skin: "#cfa086", torso: "#3f6212", apron: null, pants: "#3f3f46", hair: "#451a03", prop: "radio_pack" },
        stats: { speed: 80, vision: 90, control: 88 },
        skillUsage: "【操作與效果】耐力越野體質（移速與野外視野俱佳）！按 [E] 投擲「戰術信號煙幕」，釋放擴大 1.5 倍（半徑 6 公尺）的濃密煙霧遮蔽身形並干擾鎖定（冷卻 5.0s）。"
      }
    ];

    const portraitCache = {};
    function generateHeroPortraitDataUrl(hero) {
      if (portraitCache[hero.id]) return portraitCache[hero.id];
      const c = document.createElement("canvas");
      c.width = 160;
      c.height = 160;
      const g = c.getContext("2d");

      const isKiller = hero.side === "killer";
      const bgGrad = g.createLinearGradient(0, 0, 0, 160);
      bgGrad.addColorStop(0, isKiller ? "#2a1215" : "#12241b");
      bgGrad.addColorStop(1, "#090d0b");
      g.fillStyle = bgGrad;
      g.fillRect(0, 0, 160, 160);

      g.fillStyle = isKiller ? "rgba(239, 68, 68, 0.16)" : "rgba(34, 197, 94, 0.16)";
      g.beginPath();
      g.arc(80, 72, 54, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = hero.outfit.torso;
      g.beginPath();
      if (g.roundRect) g.roundRect(38, 96, 84, 52, 16);
      else g.rect(38, 96, 84, 52);
      g.fill();

      if (hero.outfit.apron) {
        g.fillStyle = hero.outfit.apron;
        g.fillRect(54, 102, 52, 46);
      }

      if (hero.id === "veterinarian") {
        // 白大褂V領與聽診器頭像細節
        g.fillStyle = "#0d9488";
        g.beginPath();
        g.moveTo(68, 98); g.lineTo(80, 120); g.lineTo(92, 98);
        g.fill();
        g.strokeStyle = "#cbd5e1";
        g.lineWidth = 3.2;
        g.beginPath();
        g.arc(80, 114, 14, 0.15 * Math.PI, 0.85 * Math.PI);
        g.stroke();
        g.fillStyle = "#38bdf8";
        g.beginPath();
        g.arc(80, 132, 5.5, 0, Math.PI * 2);
        g.fill();
      } else if (hero.id === "hunter") {
        g.strokeStyle = "#78350f";
        g.lineWidth = 7;
        g.beginPath(); g.moveTo(46, 98); g.lineTo(114, 146); g.stroke();
        g.fillStyle = "#5c3a1e";
        g.fillRect(108, 72, 14, 34);
        g.fillStyle = "#fbbf24";
        g.beginPath(); g.moveTo(111, 72); g.lineTo(108, 60); g.lineTo(116, 66); g.fill();
        g.beginPath(); g.moveTo(119, 72); g.lineTo(123, 60); g.lineTo(115, 66); g.fill();
      } else if (hero.id === "tai_handsome") {
        g.fillStyle = "#f9fafb";
        g.beginPath(); g.moveTo(68, 96); g.lineTo(80, 122); g.lineTo(92, 96); g.fill();
        g.fillStyle = "#dc2626";
        g.fillRect(77, 102, 6, 36);
      } else if (hero.id === "yandere") {
        g.fillStyle = "#fb7185";
        g.beginPath(); g.arc(80, 118, 12, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#111827"; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(80, 106); g.lineTo(76, 118); g.lineTo(83, 130); g.stroke();
      } else if (hero.id === "mamas_boy") {
        g.fillStyle = "#f0cbb8";
        g.beginPath(); g.arc(62, 74, 13, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(98, 74, 13, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fef08a";
        g.beginPath(); g.arc(80, 116, 26, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#f59e0b"; g.lineWidth = 3;
        g.beginPath(); g.arc(80, 116, 26, 0, Math.PI * 2); g.stroke();
        g.fillStyle = "#38bdf8";
        g.beginPath(); g.arc(80, 82, 7, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#fde047"; g.lineWidth = 2.5;
        g.beginPath(); g.arc(80, 87, 5, 0, Math.PI * 2); g.stroke();
      } else if (hero.id === "little_fu") {
        g.fillStyle = "#3f2314";
        g.beginPath(); g.arc(48, 72, 12, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(112, 72, 12, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ec4899";
        g.beginPath(); g.moveTo(52, 56); g.lineTo(42, 50); g.lineTo(44, 62); g.fill();
        g.beginPath(); g.moveTo(108, 56); g.lineTo(118, 50); g.lineTo(116, 62); g.fill();
        g.fillStyle = "#fde68a";
        g.beginPath(); g.arc(108, 116, 6, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#db2777";
        g.beginPath(); g.moveTo(108, 122); g.lineTo(100, 138); g.lineTo(116, 138); g.fill();
      }

      g.fillStyle = hero.outfit.skin;
      g.beginPath();
      g.arc(80, 66, 26, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = hero.outfit.hair;
      g.beginPath();
      g.arc(80, 58, 27, Math.PI * 0.95, Math.PI * 2.05);
      g.fill();

      if (hero.outfit.roleStyle === "hunter") {
        g.fillStyle = "#3f2e1e";
        g.beginPath();
        g.ellipse(80, 46, 44, 9, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#4d3824";
        g.beginPath();
        if (g.roundRect) g.roundRect(56, 26, 48, 20, 8);
        else g.rect(56, 26, 48, 20);
        g.fill();
        g.fillStyle = "#b45309";
        g.fillRect(56, 40, 48, 5);
        g.fillStyle = "#f59e0b";
        g.beginPath();
        g.moveTo(100, 41); g.quadraticCurveTo(122, 24, 118, 14); g.quadraticCurveTo(108, 26, 98, 41);
        g.fill();
      } else if (hero.outfit.roleStyle === "engineer") {
        g.fillStyle = "#facc15";
        g.beginPath(); g.arc(80, 54, 28, Math.PI, Math.PI * 2); g.fill();
      } else if (hero.outfit.roleStyle === "mystic_master") {
        g.fillStyle = "#1e3a8a";
        g.fillRect(64, 34, 32, 18);
        g.fillStyle = "#fbbf24";
        g.fillRect(54, 42, 52, 4);
      } else if (hero.outfit.roleStyle === "gardener" || hero.outfit.roleStyle === "hiker") {
        g.fillStyle = hero.outfit.roleStyle === "gardener" ? "#d97706" : "#4d7c0f";
        g.fillRect(44, 48, 72, 7);
        g.fillRect(58, 36, 44, 14);
      }

      if (hero.id === "tai_handsome") {
        g.fillStyle = "#09090b";
        g.fillRect(59, 62, 18, 10);
        g.fillRect(83, 62, 18, 10);
        g.fillRect(77, 65, 6, 3);
      } else {
        g.fillStyle = "#ffffff";
        g.fillRect(65, 65, 9, 6);
        g.fillRect(86, 65, 9, 6);
        g.fillStyle = isKiller ? "#dc2626" : "#111827";
        g.fillRect(68, 66, 4, 4);
        g.fillRect(89, 66, 4, 4);
        if (hero.id === "counselor") {
          g.strokeStyle = "#d97706"; g.lineWidth = 2;
          g.beginPath(); g.arc(69.5, 68, 7.5, 0, Math.PI * 2); g.stroke();
          g.beginPath(); g.arc(90.5, 68, 7.5, 0, Math.PI * 2); g.stroke();
        }
      }

      const url = c.toDataURL("image/png");
      portraitCache[hero.id] = url;
      return url;
    }

    // =========================================================================
    // 4. 介面切換、單欄角色選單與多人連線房間同步
    // =========================================================================
    let gameMode = "single";
    let selectedSide = "survivor";
    let selectedHeroId = "tai_handsome";
    let myReadyState = false;
    let mpChannel = null;
    const mpClientId = "P_" + Math.random().toString(36).slice(2, 8);
    const mpPeers = {};

    function switchScreen(id) {
      document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
      const el = document.getElementById(id);
      if (el) el.classList.add("active");
      if (id === "screen-hero") {
        myReadyState = false;
        renderHeroRoster();
        loadSelectedHeroShowcase();
        updateMultiplayerLobbyUI();
      }
    }

    function getTakenHeroesInRoom() {
      const code = (document.getElementById("inputRoomCode").value || "FLT-404").trim().toUpperCase();
      const taken = {};
      if (gameMode !== "multi") return taken;
      const now = Date.now();
      for (const [pid, p] of Object.entries(mpPeers)) {
        if (pid !== mpClientId && p.code === code && now - (p.ts || 0) < 12000) {
          taken[p.heroId] = p.name || "其他玩家";
        }
      }
      return taken;
    }

    function renderHeroRoster() {
      const grid = document.getElementById("heroListGrid");
      if (!grid) return;
      grid.innerHTML = "";
      document.getElementById("btnTabSurv").className = "side-btn" + (selectedSide === "survivor" ? " surv-on" : "");
      document.getElementById("btnTabKill").className = "side-btn" + (selectedSide === "killer" ? " kill-on" : "");

      const takenMap = getTakenHeroesInRoom();
      const filtered = HEROES.filter((h) => h.side === selectedSide);
      if (!filtered.some((h) => h.id === selectedHeroId && !takenMap[h.id])) {
        const avail = filtered.find((h) => !takenMap[h.id]) || filtered[0];
        selectedHeroId = avail.id;
      }

      filtered.forEach((hero) => {
        const hLoc = tHero(hero);
        const lockedBy = takenMap[hero.id];
        const tile = document.createElement("div");
        tile.className = "hero-tile"
          + (hero.id === selectedHeroId ? " selected" : "")
          + (lockedBy ? " locked-peer" : "");
        const portraitUrl = generateHeroPortraitDataUrl(hero);
        tile.innerHTML = `
          <div class="tile-thumb">
            <img src="${portraitUrl}" alt="${hLoc.name}" style="width:100%;height:100%;object-fit:cover;" />
          </div>
          <div style="min-width:0;">
            <div style="font-size:13px; font-weight:800; color:#f9fafb; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${hLoc.name}</div>
            <div style="font-size:11px; color:${lockedBy ? "#fca5a5" : "#fbbf24"};">${lockedBy ? (currentLang === "en" ? "Taken by " + lockedBy : "已由 " + lockedBy + " 選擇") : hLoc.skillName}</div>
          </div>
        `;
        tile.onclick = () => {
          if (lockedBy) {
            document.getElementById("roomSyncInfo").textContent = currentLang === "en"
              ? `Hero "${hLoc.name}" is already picked by ${lockedBy}!`
              : `角色「${hLoc.name}」已被 ${lockedBy} 選走，請選擇其他角色！`;
            return;
          }
          selectedHeroId = hero.id;
          myReadyState = false;
          renderHeroRoster();
          loadSelectedHeroShowcase();
          broadcastPresence();
        };
        grid.appendChild(tile);
      });
    }

    function loadSelectedHeroShowcase() {
      const rawHero = HEROES.find((h) => h.id === selectedHeroId) || HEROES[5];
      const hero = tHero(rawHero);
      const isEn = currentLang === "en";
      document.getElementById("heroRoleBadge").textContent = `${hero.side === "killer" ? (isEn ? "Killer" : "殺人魔") : (isEn ? "Survivor" : "逃生者")} · ${hero.title}`;
      document.getElementById("heroDisplayName").textContent = hero.name;
      document.getElementById("heroPortraitImg").src = generateHeroPortraitDataUrl(rawHero);
      document.getElementById("barSpeed").style.width = `${hero.stats.speed}%`;
      document.getElementById("barVision").style.width = `${hero.stats.vision}%`;
      document.getElementById("barControl").style.width = `${hero.stats.control}%`;
      document.getElementById("infoSkillSvgBox").innerHTML = `<div style="width:22px;height:22px;">${CUSTOM_ICONS[hero.iconKey]}</div>`;
      document.getElementById("infoSkillName").textContent = `${isEn ? "Skill: " : "技能："}${hero.skillName}`;
      document.getElementById("infoSkillCd").textContent = `${isEn ? "CD: " : "冷卻："}${hero.cd.toFixed(1)}s`;
      document.getElementById("infoSkillUsage").textContent = hero.skillUsage;

      document.getElementById("customKillerWrap").style.display = selectedSide === "survivor" ? "flex" : "none";
      document.getElementById("multiRoomWrap").style.display = gameMode === "multi" ? "flex" : "none";
      document.getElementById("mpLobbyBox").style.display = gameMode === "multi" ? "flex" : "none";
      document.getElementById("heroHallTitle").textContent = gameMode === "multi"
        ? (isEn ? "Multiplayer Hero Hall · Unique Picks" : "多人連線選角大廳 · 不可重複選角")
        : (isEn ? "Hero Hall · Select Faction & Skill" : "選角大廳 · 選擇陣營與技能");

      const lockBtn = document.getElementById("btnLockHeroStart");
      if (gameMode === "multi") {
        lockBtn.textContent = myReadyState
          ? (isEn ? "✓ Ready (Click to Cancel)" : "✓ 已同意開始（點擊取消準備）")
          : (isEn ? "Ready & Agree to Start" : "同意並準備開始對局");
      } else {
        lockBtn.textContent = isEn ? "Confirm Hero & Enter Forest" : "確認角色並立即進入森林求生";
      }
    }

    function initMultiplayerChannel() {
      try {
        if (mpChannel) mpChannel.close();
        if ("BroadcastChannel" in window) {
          mpChannel = new BroadcastChannel("misty_crash_v2_sync");
          mpChannel.onmessage = (ev) => {
            const msg = ev.data;
            if (!msg || msg.id === mpClientId) return;
            if (msg.type === "presence") {
              mpPeers[msg.id] = { ...msg, ts: Date.now() };
              renderHeroRoster();
              updateMultiplayerLobbyUI();
            } else if (msg.type === "start_match" && !running) {
              const myCode = (document.getElementById("inputRoomCode").value || "FLT-404").trim().toUpperCase();
              if (msg.code === myCode) {
                document.getElementById("selectDifficulty").value = msg.diff || "nightmare";
                if (msg.killerChoice) document.getElementById("selectCustomKiller").value = msg.killerChoice;
                launchSurvivalBattle(true, msg.seed);
              }
            }
          };
        }
      } catch (e) {}
    }

    function broadcastPresence() {
      if (gameMode !== "multi") return;
      const code = (document.getElementById("inputRoomCode").value || "FLT-404").trim().toUpperCase();
      const name = (document.getElementById("inputPlayerName").value || "倖存者-01").trim();
      const payload = {
        type: "presence", id: mpClientId, code, name,
        side: selectedSide, heroId: selectedHeroId, ready: myReadyState, ts: Date.now()
      };
      mpPeers[mpClientId] = payload;
      if (mpChannel) {
        try { mpChannel.postMessage(payload); } catch (e) {}
      }
      updateMultiplayerLobbyUI();
    }

    function updateMultiplayerLobbyUI() {
      const isEn = currentLang === "en";
      if (gameMode !== "multi") {
        document.getElementById("roomSyncInfo").textContent = isEn
          ? "Move freely immediately · Killers spawn after 10s prep countdown (No speed bonus; AI tactics determine difficulty)"
          : "一進入遊戲立即自由行動 · 10 秒準備倒數後殺人魔現身（無移速難度加成，由 AI 技巧與戰術決定難度）";
        return;
      }
      const code = (document.getElementById("inputRoomCode").value || "FLT-404").trim().toUpperCase();
      const name = (document.getElementById("inputPlayerName").value || (isEn ? "Survivor-01" : "倖存者-01")).trim();
      mpPeers[mpClientId] = {
        id: mpClientId, code, name, side: selectedSide, heroId: selectedHeroId, ready: myReadyState, ts: Date.now()
      };
      const now = Date.now();
      const activeList = Object.values(mpPeers).filter((p) => p.code === code && now - (p.ts || 0) < 12000);
      const listEl = document.getElementById("mpPeerList");
      listEl.innerHTML = "";
      let readyCount = 0;
      activeList.forEach((p) => {
        if (p.ready) readyCount++;
        const hObj = tHero(HEROES.find((h) => h.id === p.heroId) || HEROES[5]);
        const row = document.createElement("div");
        row.className = "mp-peer-row";
        row.innerHTML = `
          <span><strong>${p.name}</strong> · <span style="color:${p.side === "killer" ? "#fca5a5" : "#86efac"};">${p.side === "killer" ? (isEn ? "Killer" : "殺人魔") : (isEn ? "Survivor" : "逃生者")}</span>（${hObj.name}）</span>
          <span style="color:${p.ready ? "#22c55e" : "#fbbf24"}; font-weight:800;">${p.ready ? (isEn ? "✓ Ready" : "✓ 已同意") : (isEn ? "Picking" : "選擇中")}</span>
        `;
        listEl.appendChild(row);
      });
      document.getElementById("mpAgreeCount").textContent = `${readyCount}/${activeList.length} ${isEn ? "Ready" : "已同意"}`;
      document.getElementById("roomSyncInfo").textContent =
        readyCount === activeList.length && activeList.length > 0
          ? (isEn ? "All players ready! Launching match..." : "全員已同意！正在同步啟動對局……")
          : (isEn ? `Room ${code}: ${readyCount}/${activeList.length} ready. Auto-starts when all agree.` : `房間 ${code}：目前 ${readyCount}/${activeList.length} 人同意，全員同意後自動進入遊戲`);

      if (activeList.length > 0 && readyCount === activeList.length && !running) {
        const sortedIds = activeList.map((p) => p.id).sort();
        if (sortedIds[0] === mpClientId) {
          const seed = Math.floor(Math.random() * 100000);
          launchSurvivalBattle(false, seed);
        }
      }
    }
    setInterval(() => { if (gameMode === "multi" && !running) broadcastPresence(); }, 2500);

    // =========================================================================
    // 5. 吉卜力動畫風格：自然蓬鬆柔軟雲朵狀樹冠生成器
    // =========================================================================
    let unifiedFoliageAssets = null;

    function getUnifiedOrganicFoliageAssets() {
      if (unifiedFoliageAssets) return unifiedFoliageAssets;

      function createGhibliCloudPuffGeo(radius = 1.0, seed = 0) {
        const geo = new THREE.SphereGeometry(radius, 22, 16);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const vx = pos.getX(i);
          const vy = pos.getY(i);
          const vz = pos.getZ(i);
          const len = Math.hypot(vx, vy, vz) || 1;
          const nx = vx / len, ny = vy / len, nz = vz / len;

          const softWave = 1.0
            + Math.sin(nx * 2.6 + seed) * 0.065
            + Math.cos(ny * 2.4 + seed * 1.4) * 0.055
            + Math.sin(nz * 2.6 - seed * 0.8) * 0.065;

          const yFlatten = ny < 0 ? 0.80 : 0.94;
          pos.setXYZ(i, vx * softWave, vy * softWave * yFlatten, vz * softWave);
        }
        geo.computeVertexNormals();
        return geo;
      }

      const cloudPuffGeos = [
        createGhibliCloudPuffGeo(1.0, 0.3),
        createGhibliCloudPuffGeo(1.0, 1.9),
        createGhibliCloudPuffGeo(1.0, 3.7),
        createGhibliCloudPuffGeo(1.0, 5.2)
      ];

      const ghibliGreens = {
        sunlit: new THREE.MeshLambertMaterial({ color: 0x6ba353 }),
        mid:    new THREE.MeshLambertMaterial({ color: 0x467a3e }),
        shadow: new THREE.MeshLambertMaterial({ color: 0x2b532d })
      };

      function buildFluffyFoliageBall(scale = 1.0, seed = 0, isBush = false) {
        const grp = new THREE.Group();
        const mainGeo = cloudPuffGeos[seed % cloudPuffGeos.length];

        const baseShadowPuff = new THREE.Mesh(mainGeo, ghibliGreens.shadow);
        baseShadowPuff.scale.set(0.96 * scale, (isBush ? 0.72 : 0.82) * scale, 0.96 * scale);
        baseShadowPuff.position.set(0, -0.14 * scale, 0);
        baseShadowPuff.castShadow = true;
        baseShadowPuff.receiveShadow = true;
        grp.add(baseShadowPuff);

        const midCount = isBush ? 3 : 4;
        for (let i = 0; i < midCount; i++) {
          const ang = (i / midCount) * Math.PI * 2 + seed * 0.7;
          const subGeo = cloudPuffGeos[(seed + i + 1) % cloudPuffGeos.length];
          const midPuff = new THREE.Mesh(subGeo, ghibliGreens.mid);
          const puffR = (isBush ? 0.68 : 0.74) * scale;
          const dist = (isBush ? 0.42 : 0.48) * scale;
          midPuff.scale.set(puffR, puffR * (isBush ? 0.78 : 0.88), puffR);
          midPuff.position.set(
            Math.cos(ang) * dist,
            (isBush ? 0.04 : 0.12) * scale,
            Math.sin(ang) * dist
          );
          midPuff.castShadow = true;
          midPuff.receiveShadow = true;
          grp.add(midPuff);
        }

        const topGeo = cloudPuffGeos[(seed + 2) % cloudPuffGeos.length];
        const topSunPuff = new THREE.Mesh(topGeo, ghibliGreens.sunlit);
        topSunPuff.scale.set(0.76 * scale, (isBush ? 0.60 : 0.68) * scale, 0.76 * scale);
        topSunPuff.position.set(0.08 * scale, (isBush ? 0.24 : 0.36) * scale, 0.08 * scale);
        topSunPuff.castShadow = true;
        topSunPuff.receiveShadow = true;
        grp.add(topSunPuff);

        return grp;
      }

      function createNaturalGrassTuftTexture() {
        const size = 256;
        const can = document.createElement("canvas");
        can.width = size;
        can.height = size;
        const ctx = can.getContext("2d");
        ctx.clearRect(0, 0, size, size);

        const bladeSpecs = [
          { bx: 64,  tipX: 30,  tipY: 64,  w: 15, c1: "#2b532d", c2: "#467a3e" },
          { bx: 88,  tipX: 58,  tipY: 34,  w: 17, c1: "#2b532d", c2: "#6ba353" },
          { bx: 112, tipX: 96,  tipY: 20,  w: 18, c1: "#467a3e", c2: "#6ba353" },
          { bx: 136, tipX: 142, tipY: 18,  w: 18, c1: "#467a3e", c2: "#6ba353" },
          { bx: 160, tipX: 184, tipY: 32,  w: 17, c1: "#2b532d", c2: "#6ba353" },
          { bx: 184, tipX: 218, tipY: 60,  w: 15, c1: "#2b532d", c2: "#467a3e" }
        ];

        for (const b of bladeSpecs) {
          const grad = ctx.createLinearGradient(b.bx, size, b.tipX, b.tipY);
          grad.addColorStop(0, b.c1);
          grad.addColorStop(0.55, b.c2);
          grad.addColorStop(1, "#6ba353");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(b.bx - b.w * 0.5, size);
          ctx.quadraticCurveTo(
            (b.bx + b.tipX) * 0.5 - b.w * 0.4,
            (size + b.tipY) * 0.5,
            b.tipX,
            b.tipY
          );
          ctx.quadraticCurveTo(
            (b.bx + b.tipX) * 0.5 + b.w * 0.35,
            (size + b.tipY) * 0.52,
            b.bx + b.w * 0.5,
            size
          );
          ctx.closePath();
          ctx.fill();
        }
        return new THREE.CanvasTexture(can);
      }

      const grassTuftTex = createNaturalGrassTuftTexture();

      function createCrossedGrassTuftGeo() {
        const g1 = new THREE.PlaneGeometry(0.62, 0.52, 2, 2);
        g1.translate(0, 0.25, 0);
        const p1 = g1.attributes.position;
        for (let i = 0; i < p1.count; i++) {
          const yNorm = p1.getY(i) / 0.52;
          p1.setZ(i, Math.pow(yNorm, 1.8) * 0.11);
        }
        g1.computeVertexNormals();

        const g2 = g1.clone();
        g2.rotateY(Math.PI * 0.5);

        const merged = new THREE.BufferGeometry();
        const posA = g1.attributes.position.array;
        const posB = g2.attributes.position.array;
        const normA = g1.attributes.normal.array;
        const normB = g2.attributes.normal.array;
        const uvA = g1.attributes.uv.array;
        const uvB = g2.attributes.uv.array;
        const idxA = g1.index.array;
        const idxB = g2.index.array;

        const positions = new Float32Array(posA.length + posB.length);
        positions.set(posA, 0);
        positions.set(posB, posA.length);

        const normals = new Float32Array(normA.length + normB.length);
        normals.set(normA, 0);
        normals.set(normB, normA.length);

        const uvs = new Float32Array(uvA.length + uvB.length);
        uvs.set(uvA, 0);
        uvs.set(uvB, uvA.length);

        const vertOffset = posA.length / 3;
        const indices = new Uint16Array(idxA.length + idxB.length);
        indices.set(idxA, 0);
        for (let i = 0; i < idxB.length; i++) {
          indices[idxA.length + i] = idxB[i] + vertOffset;
        }

        merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        merged.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
        merged.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
        merged.setIndex(new THREE.BufferAttribute(indices, 1));
        return merged;
      }

      const crossedGrassGeo = createCrossedGrassTuftGeo();
      const crossedGrassMat = new THREE.MeshLambertMaterial({
        map: grassTuftTex,
        alphaTest: 0.36,
        side: THREE.DoubleSide
      });

      unifiedFoliageAssets = {
        ghibliGreens,
        buildFluffyFoliageBall,
        crossedGrassGeo,
        crossedGrassMat
      };
      return unifiedFoliageAssets;
    }

    // =========================================================================
    // 6. 多關節骨骼角色建構與 3D 野狼/動物擬態建構
    // =========================================================================
    const charTexCache = {};
    function getCharacterDetailTexture(kind, hexColor) {
      const key = `${kind}_${hexColor}`;
      if (charTexCache[key]) return charTexCache[key];
      const c = document.createElement("canvas");
      c.width = 64; c.height = 64;
      const g = c.getContext("2d");
      g.fillStyle = hexColor;
      g.fillRect(0, 0, 64, 64);
      for (let i = 0; i < 180; i++) {
        g.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)";
        g.fillRect(Math.random() * 64, Math.random() * 64, 2, 2);
      }
      if (kind === "fabric") {
        g.strokeStyle = "rgba(0,0,0,0.16)";
        g.lineWidth = 1;
        for (let y = 0; y < 64; y += 6) {
          g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 3); g.stroke();
        }
        g.setLineDash([3, 3]);
        g.strokeStyle = "rgba(255,255,255,0.12)";
        g.strokeRect(4, 4, 56, 56);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      charTexCache[key] = tex;
      return tex;
    }

    function createArticulatedCharacter(heroObj) {
      if (!heroObj) heroObj = HEROES[0];
      const root = new THREE.Group();
      const isKiller = heroObj.side === "killer";
      const style = heroObj.outfit.roleStyle;
      const scale = isKiller ? 1.2 : (style === "little_fu" ? 0.74 : 1.0);

      const matSkin = new THREE.MeshStandardMaterial({ map: getCharacterDetailTexture("skin", heroObj.outfit.skin), roughness: 0.62 });
      const matTorso = new THREE.MeshStandardMaterial({ map: getCharacterDetailTexture("fabric", heroObj.outfit.torso), roughness: 0.78 });
      const matPants = new THREE.MeshStandardMaterial({ map: getCharacterDetailTexture("fabric", heroObj.outfit.pants), roughness: 0.82 });
      const matHair = new THREE.MeshStandardMaterial({ color: heroObj.outfit.hair, roughness: 0.82 });
      const matBoot = new THREE.MeshStandardMaterial({ color: "#111315", roughness: 0.65 });
      const allMaterials = [matSkin, matTorso, matPants, matHair, matBoot];
      const regMat = (m) => { allMaterials.push(m); return m; };

      const ringGeo = new THREE.RingGeometry(0.52 * scale, 0.65 * scale, 28);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = regMat(new THREE.MeshBasicMaterial({
        color: isKiller ? 0xef4444 : 0x22c55e, transparent: true, opacity: 0.65, side: THREE.DoubleSide
      }));
      const baseRing = new THREE.Mesh(ringGeo, ringMat);
      baseRing.position.y = 0.03;
      root.add(baseRing);

      const hip = new THREE.Group();
      hip.position.y = 1.02 * scale;
      root.add(hip);

      const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42 * scale, 0.22 * scale, 0.26 * scale), matPants);
      pelvisMesh.castShadow = true;
      hip.add(pelvisMesh);

      const torso = new THREE.Group();
      torso.position.y = 0.1 * scale;
      hip.add(torso);

      const isPlump = style === "mamas_boy";
      const chestW = style === "butcher" ? 0.52 : (isPlump ? 0.66 : 0.46);
      const chestD = isPlump ? 0.44 : 0.28;
      const chestMesh = new THREE.Mesh(new THREE.BoxGeometry(chestW * scale, 0.56 * scale, chestD * scale), matTorso);
      chestMesh.position.y = 0.28 * scale;
      chestMesh.castShadow = true;
      torso.add(chestMesh);

      if (isPlump) {
        const bellySphere = new THREE.Mesh(new THREE.SphereGeometry(0.36 * scale, 16, 14), matTorso);
        bellySphere.scale.set(1.12, 0.96, 1.05);
        bellySphere.position.set(0, 0.24 * scale, 0.14 * scale);
        bellySphere.castShadow = true;

        const bibMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24 * scale, 0.28 * scale, 0.04 * scale, 16),
          regMat(new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.65 }))
        );
        bibMesh.rotation.x = Math.PI * 0.44;
        bibMesh.position.set(0, 0.36 * scale, 0.34 * scale);
        torso.add(bellySphere, bibMesh);
      }

      const belt = new THREE.Mesh(
        new THREE.BoxGeometry((chestW + 0.03) * scale, 0.07 * scale, (chestD + 0.02) * scale),
        regMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.55 }))
      );
      belt.position.y = 0.04 * scale;
      const buckle = new THREE.Mesh(
        new THREE.BoxGeometry(0.08 * scale, 0.08 * scale, 0.03 * scale),
        regMat(new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8 }))
      );
      buckle.position.set(0, 0.04 * scale, (chestD * 0.5 + 0.01) * scale);
      torso.add(belt, buckle);

      if (style === "hunter") {
        const vestMat = regMat(new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.85 }));
        const vest = new THREE.Mesh(new THREE.BoxGeometry((chestW + 0.04) * scale, 0.50 * scale, 0.31 * scale), vestMat);
        vest.position.y = 0.28 * scale;
        const strapMat = regMat(new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.78 }));
        const sash = new THREE.Mesh(new THREE.BoxGeometry(0.58 * scale, 0.07 * scale, 0.34 * scale), strapMat);
        sash.position.set(0, 0.30 * scale, 0);
        sash.rotation.z = -0.62;

        const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * scale, 0.055 * scale, 0.52 * scale, 10), strapMat);
        quiver.position.set(0.10 * scale, 0.34 * scale, -0.20 * scale);
        quiver.rotation.z = -0.35;
        const fletchMat = regMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 }));
        [-0.025, 0.025].forEach((fx) => {
          const arrowEnd = new THREE.Mesh(new THREE.ConeGeometry(0.03 * scale, 0.12 * scale, 6), fletchMat);
          arrowEnd.position.set((0.18 + fx) * scale, 0.58 * scale, -0.20 * scale);
          arrowEnd.rotation.z = -0.35;
          torso.add(arrowEnd);
        });
        torso.add(vest, sash, quiver);
      } else if (style === "veterinarian") {
        // 獸醫白大褂與頸掛聽診器 3D 細節
        const coatMat = regMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 }));
        const coatLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18 * scale, 0.64 * scale, 0.31 * scale), coatMat);
        coatLeft.position.set(-0.15 * scale, 0.20 * scale, 0);
        const coatRight = new THREE.Mesh(new THREE.BoxGeometry(0.18 * scale, 0.64 * scale, 0.31 * scale), coatMat);
        coatRight.position.set(0.15 * scale, 0.20 * scale, 0);
        const coatBack = new THREE.Mesh(new THREE.BoxGeometry(0.48 * scale, 0.64 * scale, 0.06 * scale), coatMat);
        coatBack.position.set(0, 0.20 * scale, -0.14 * scale);

        const stethoTube = new THREE.Mesh(
          new THREE.TorusGeometry(0.13 * scale, 0.015 * scale, 8, 16, Math.PI * 1.15),
          regMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 }))
        );
        stethoTube.rotation.z = Math.PI;
        stethoTube.position.set(0, 0.48 * scale, 0.155 * scale);
        const stethoHead = new THREE.Mesh(
          new THREE.CylinderGeometry(0.042 * scale, 0.042 * scale, 0.02 * scale, 12),
          regMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.75, roughness: 0.25 }))
        );
        stethoHead.rotation.x = Math.PI * 0.5;
        stethoHead.position.set(0, 0.33 * scale, 0.165 * scale);
        torso.add(coatLeft, coatRight, coatBack, stethoTube, stethoHead);
      } else if (heroObj.outfit.apron && !isPlump) {
        const apronMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.48 * scale, 0.66 * scale, 0.31 * scale),
          regMat(new THREE.MeshStandardMaterial({ map: getCharacterDetailTexture("fabric", heroObj.outfit.apron), roughness: 0.65 }))
        );
        apronMesh.position.y = 0.18 * scale;
        apronMesh.castShadow = true;
        torso.add(apronMesh);
      }

      const head = new THREE.Group();
      head.position.y = 0.58 * scale;
      torso.add(head);

      const headMesh = new THREE.Mesh(new THREE.SphereGeometry((isPlump ? 0.22 : 0.18) * scale, 16, 16), matSkin);
      headMesh.scale.set(isPlump ? 1.12 : 1.0, 1.0, isPlump ? 1.08 : 1.0);
      headMesh.position.y = 0.17 * scale;
      headMesh.castShadow = true;
      head.add(headMesh);

      if (isPlump) {
        [-0.12, 0.12].forEach((cx) => {
          const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.075 * scale, 10, 10), matSkin);
          cheek.position.set(cx * scale, 0.13 * scale, 0.16 * scale);
          head.add(cheek);
        });
        const paciShield = new THREE.Mesh(
          new THREE.CylinderGeometry(0.065 * scale, 0.065 * scale, 0.025 * scale, 12),
          regMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 }))
        );
        paciShield.rotation.x = Math.PI * 0.5;
        paciShield.position.set(0, 0.11 * scale, 0.23 * scale);
        const paciRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.036 * scale, 0.01 * scale, 8, 14),
          regMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }))
        );
        paciRing.position.set(0, 0.095 * scale, 0.25 * scale);
        const babyCap = new THREE.Mesh(
          new THREE.SphereGeometry(0.23 * scale, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
          regMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.75 }))
        );
        babyCap.position.y = 0.21 * scale;
        const capPom = new THREE.Mesh(
          new THREE.SphereGeometry(0.055 * scale, 10, 10),
          regMat(new THREE.MeshStandardMaterial({ color: 0xfef08a }))
        );
        capPom.position.y = 0.44 * scale;
        head.add(paciShield, paciRing, babyCap, capPom);
      }

      const eyeWhiteMat = regMat(new THREE.MeshBasicMaterial({ color: 0xf9fafb }));
      const irisMat = regMat(new THREE.MeshBasicMaterial({ color: isKiller ? 0xdc2626 : 0x1f2937 }));
      [-0.062, 0.062].forEach((ex) => {
        const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.026 * scale, 8, 8), eyeWhiteMat);
        eyeW.position.set(ex * scale, 0.19 * scale, 0.16 * scale);
        const iris = new THREE.Mesh(new THREE.SphereGeometry(0.015 * scale, 8, 8), irisMat);
        iris.position.set(ex * scale, 0.19 * scale, 0.178 * scale);
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.055 * scale, 0.014 * scale, 0.02 * scale), matHair);
        brow.position.set(ex * scale, 0.225 * scale, 0.168 * scale);
        brow.rotation.z = (isKiller || style === "betrayer") ? (ex < 0 ? -0.25 : 0.25) : 0;
        head.add(eyeW, iris, brow);
      });

      const hairMesh = new THREE.Mesh(new THREE.SphereGeometry(0.19 * scale, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), matHair);
      hairMesh.position.y = 0.19 * scale;
      head.add(hairMesh);

      if (style === "hunter") {
        const hatMat = regMat(new THREE.MeshStandardMaterial({ color: 0x452b18, roughness: 0.86 }));
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.36 * scale, 0.38 * scale, 0.03 * scale, 18), hatMat);
        brim.position.y = 0.27 * scale;
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.21 * scale, 0.16 * scale, 16), hatMat);
        crown.position.y = 0.35 * scale;
        const band = new THREE.Mesh(
          new THREE.CylinderGeometry(0.215 * scale, 0.215 * scale, 0.035 * scale, 16),
          regMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 }))
        );
        band.position.y = 0.295 * scale;
        const feather = new THREE.Mesh(
          new THREE.BoxGeometry(0.025 * scale, 0.24 * scale, 0.06 * scale),
          regMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x78350f }))
        );
        feather.position.set(0.21 * scale, 0.39 * scale, -0.02 * scale);
        feather.rotation.set(-0.25, 0, -0.35);
        head.add(brim, crown, band, feather);
      } else if (style === "tai_handsome") {
        const shadesMat = regMat(new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.85, roughness: 0.15 }));
        const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.042, 0.025), shadesMat);
        lensL.position.set(-0.06, 0.19, 0.18);
        const lensR = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.042, 0.025), shadesMat);
        lensR.position.set(0.06, 0.19, 0.18);
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.015, 0.025), shadesMat);
        bridge.position.set(0, 0.195, 0.18);
        head.add(lensL, lensR, bridge);
      } else if (style === "mystic_master") {
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 12), regMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a })));
        crown.position.y = 0.38;
        const goldPin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), regMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9 })));
        goldPin.rotation.z = Math.PI / 2;
        goldPin.position.y = 0.38;
        head.add(crown, goldPin);
      } else if (style === "counselor") {
        const frameMat = regMat(new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.7 }));
        [-0.06, 0.06].forEach((gx) => {
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.007, 6, 14), frameMat);
          rim.position.set(gx, 0.19, 0.18);
          head.add(rim);
        });
      } else if (style === "engineer") {
        const helmetMat = regMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 }));
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), helmetMat);
        dome.position.y = 0.22;
        head.add(dome);
      } else if (style === "gardener" || style === "hiker") {
        const hatMat = regMat(new THREE.MeshStandardMaterial({ color: style === "gardener" ? 0xd97706 : 0x4d7c0f, roughness: 0.85 }));
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.30, 0.03, 16), hatMat);
        brim.position.y = 0.25;
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.11, 14), hatMat);
        crown.position.y = 0.30;
        head.add(brim, crown);
      } else if (style === "little_fu") {
        const bowMat = regMat(new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.55 }));
        [-0.19 * scale, 0.19 * scale].forEach((px) => {
          const tail = new THREE.Mesh(new THREE.SphereGeometry(0.085 * scale, 10, 10), matHair);
          tail.scale.set(0.85, 1.45, 0.85);
          tail.position.set(px, 0.14 * scale, -0.04 * scale);
          const bow = new THREE.Mesh(new THREE.BoxGeometry(0.09 * scale, 0.045 * scale, 0.04 * scale), bowMat);
          bow.position.set(px * 0.92, 0.24 * scale, 0.02 * scale);
          head.add(tail, bow);
        });
      }

      const mimicTreeGroup = new THREE.Group();
      mimicTreeGroup.visible = false;
      const mTrunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.20, 0.30, 2.2, 10),
        regMat(new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.92 }))
      );
      mTrunk.position.y = 1.1;
      mimicTreeGroup.add(mTrunk);

      const foliageAssets = getUnifiedOrganicFoliageAssets();
      const mimicCloudCrown = foliageAssets.buildFluffyFoliageBall(1.55, 1, false);
      mimicCloudCrown.position.set(0, 2.55, 0);
      mimicTreeGroup.add(mimicCloudCrown);
      root.add(mimicTreeGroup);

      // 獸醫專屬：5 種森林野生動物 3D 擬態網格容器
      const mimicAnimalGroup = new THREE.Group();
      mimicAnimalGroup.visible = false;
      const mimicAnimalModels = {};
      if (style === "veterinarian") {
        ["rabbit", "bird", "squirrel", "deer", "fox"].forEach((ak) => {
          const m = createWildlifeMesh3D(ak);
          m.visible = false;
          mimicAnimalGroup.add(m);
          mimicAnimalModels[ak] = m;
        });
      }
      root.add(mimicAnimalGroup);

      const copterProp = new THREE.Group();
      copterProp.position.set(0, 0.42 * scale, 0);
      copterProp.visible = false;
      const rotorBlade = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.025, 0.09),
        regMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x92400e }))
      );
      copterProp.add(rotorBlade);
      head.add(copterProp);

      function buildArm(sideSign) {
        const shoulder = new THREE.Group();
        shoulder.position.set(sideSign * (chestW * 0.5 + 0.07) * scale, 0.48 * scale, 0);
        torso.add(shoulder);

        const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * scale, 0.068 * scale, 0.32 * scale, 10), matTorso);
        upperArm.position.y = -0.16 * scale;
        upperArm.castShadow = true;
        shoulder.add(upperArm);

        const elbow = new THREE.Group();
        elbow.position.y = -0.32 * scale;
        shoulder.add(elbow);

        const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.064 * scale, 0.056 * scale, 0.30 * scale, 10), matSkin);
        forearm.position.y = -0.15 * scale;
        forearm.castShadow = true;
        elbow.add(forearm);

        const hand = new THREE.Group();
        hand.position.y = -0.30 * scale;
        elbow.add(hand);

        const palm = new THREE.Mesh(new THREE.BoxGeometry(0.08 * scale, 0.09 * scale, 0.06 * scale), matSkin);
        hand.add(palm);

        return { shoulder, elbow, hand };
      }

      const leftArm = buildArm(-1);
      const rightArm = buildArm(1);

      if (heroObj.outfit.prop === "cleaver") {
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.04 * scale, 0.48 * scale, 0.19 * scale),
          regMat(new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.25 }))
        );
        blade.position.set(0, -0.15 * scale, 0.18 * scale);
        rightArm.hand.add(blade);
      } else if (heroObj.outfit.prop === "rifle") {
        const rifleGrp = new THREE.Group();
        const barrel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.024 * scale, 0.028 * scale, 0.78 * scale, 8),
          regMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.85, roughness: 0.3 }))
        );
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, -0.05 * scale, 0.32 * scale);
        const stock = new THREE.Mesh(
          new THREE.BoxGeometry(0.055 * scale, 0.11 * scale, 0.34 * scale),
          regMat(new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.8 }))
        );
        stock.position.set(0, -0.07 * scale, -0.05 * scale);
        rifleGrp.add(barrel, stock);
        rightArm.hand.add(rifleGrp);
      } else if (heroObj.outfit.prop === "hatchet_light") {
        const axeGrp = new THREE.Group();
        const handle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.024 * scale, 0.028 * scale, 0.46 * scale, 8),
          regMat(new THREE.MeshStandardMaterial({ color: 0x6b3e1d, roughness: 0.85 }))
        );
        handle.rotation.x = Math.PI / 2;
        handle.position.set(0, -0.04 * scale, 0.16 * scale);
        const axeHead = new THREE.Mesh(
          new THREE.BoxGeometry(0.035 * scale, 0.16 * scale, 0.14 * scale),
          regMat(new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.88, roughness: 0.25 }))
        );
        axeHead.position.set(0, -0.09 * scale, 0.34 * scale);
        axeGrp.add(handle, axeHead);
        rightArm.hand.add(axeGrp);
      } else if (heroObj.outfit.prop === "barbie") {
        const dollGrp = new THREE.Group();
        dollGrp.position.set(0, -0.04 * scale, 0.11 * scale);
        dollGrp.rotation.x = 0.45;
        const dDress = new THREE.Mesh(
          new THREE.ConeGeometry(0.075, 0.22, 10),
          regMat(new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.6 }))
        );
        const dHead = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 10, 10),
          regMat(new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 }))
        );
        dHead.position.y = 0.14;
        const dHair = new THREE.Mesh(
          new THREE.ConeGeometry(0.055, 0.14, 8),
          regMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 }))
        );
        dHair.position.set(0, 0.12, -0.02);
        dollGrp.add(dDress, dHead, dHair);
        rightArm.hand.add(dollGrp);
      }

      const skateMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.05, 0.88),
        regMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1 }))
      );
      skateMesh.position.y = 0.06;
      skateMesh.visible = false;
      root.add(skateMesh);

      const barbieWardGroup = new THREE.Group();
      barbieWardGroup.visible = false;
      const wardBaseRingGeo = new THREE.RingGeometry(0.68 * scale, 0.88 * scale, 28);
      wardBaseRingGeo.rotateX(-Math.PI / 2);
      const wardBaseRing = new THREE.Mesh(
        wardBaseRingGeo,
        regMat(new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.82, side: THREE.DoubleSide }))
      );
      wardBaseRing.position.y = 0.06;
      const wardHaloRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.66 * scale, 0.032, 10, 28),
        regMat(new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.88 }))
      );
      wardHaloRing.rotation.x = Math.PI / 2;
      wardHaloRing.position.y = 1.05 * scale;
      const wardOrbA = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11 * scale, 0),
        regMat(new THREE.MeshBasicMaterial({ color: 0xec4899 }))
      );
      wardOrbA.position.set(0.66 * scale, 1.05 * scale, 0);
      const wardOrbB = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11 * scale, 0),
        regMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }))
      );
      wardOrbB.position.set(-0.66 * scale, 1.05 * scale, 0);
      barbieWardGroup.add(wardBaseRing, wardHaloRing, wardOrbA, wardOrbB);
      root.add(barbieWardGroup);

      const drinkCan = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.15, 10),
        regMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1 }))
      );
      drinkCan.position.set(0, -0.04, 0.09);
      drinkCan.visible = false;
      rightArm.hand.add(drinkCan);

      const baguaMirrorProp = new THREE.Group();
      baguaMirrorProp.position.set(0, -0.02, 0.16);
      baguaMirrorProp.visible = false;
      const bmFrame = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.032, 8),
        regMat(new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.65, roughness: 0.35 }))
      );
      bmFrame.rotation.x = Math.PI / 2;
      const bmReflector = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.095, 0.038, 16),
        regMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }))
      );
      bmReflector.rotation.x = Math.PI / 2;
      baguaMirrorProp.add(bmFrame, bmReflector);
      rightArm.hand.add(baguaMirrorProp);

      function buildLeg(sideSign) {
        const thighJoint = new THREE.Group();
        thighJoint.position.set(sideSign * (isPlump ? 0.17 : 0.13) * scale, -0.08 * scale, 0);
        hip.add(thighJoint);

        const legMult = isPlump ? 1.38 : 1.0;
        const thighMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.095 * scale * legMult, 0.082 * scale * legMult, 0.44 * scale, 10), matPants);
        thighMesh.position.y = -0.22 * scale;
        thighMesh.castShadow = true;
        thighJoint.add(thighMesh);

        const kneeJoint = new THREE.Group();
        kneeJoint.position.y = -0.44 * scale;
        thighJoint.add(kneeJoint);

        const shinMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.078 * scale * legMult, 0.065 * scale * legMult, 0.42 * scale, 10), matPants);
        shinMesh.position.y = -0.21 * scale;
        shinMesh.castShadow = true;
        kneeJoint.add(shinMesh);

        const footMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13 * scale, 0.09 * scale, 0.26 * scale), matBoot);
        footMesh.position.set(0, -0.42 * scale, 0.06 * scale);
        footMesh.castShadow = true;
        kneeJoint.add(footMesh);

        return { thighJoint, kneeJoint, footMesh };
      }

      const leftLeg = buildLeg(-1);
      const rightLeg = buildLeg(1);

      return {
        root, baseRing, hip, torso, head,
        leftArm, rightArm, leftLeg, rightLeg,
        copterProp, rotorBlade, drinkCan, baguaMirrorProp, skateMesh, barbieWardGroup, wardHaloRing,
        mimicTreeGroup, mimicAnimalGroup, mimicAnimalModels, allMaterials,
        scale,
        animState: "idle",
        gaitPhase: Math.random() * Math.PI * 2,
        actionTimer: 0,
        actionType: null
      };
    }

    function createWolfMesh3D() {
      const grp = new THREE.Group();
      const furDark = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.85 });
      const furBelly = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.88 });
      const eyeRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.88), furDark);
      body.position.set(0, 0.44, 0);
      body.castShadow = true;
      grp.add(body);

      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.38, 0.36), furBelly);
      chest.position.set(0, 0.46, 0.28);
      grp.add(chest);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.26, 0.32), furDark);
      head.position.set(0, 0.62, 0.56);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.24), furBelly);
      snout.position.set(0, 0.57, 0.78);
      grp.add(head, snout);

      [-0.09, 0.09].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 4), furDark);
        ear.position.set(ex, 0.80, 0.52);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), eyeRed);
        eye.position.set(ex, 0.65, 0.72);
        grp.add(ear, eye);
      });

      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.48, 6), furDark);
      tail.position.set(0, 0.46, -0.58);
      tail.rotation.x = -0.65;
      grp.add(tail);

      const legs = [];
      [
        [-0.13, 0.32], [0.13, 0.32],
        [-0.13, -0.32], [0.13, -0.32]
      ].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.36, 0.09), furDark);
        leg.position.set(lx, 0.18, lz);
        grp.add(leg);
        legs.push(leg);
      });

      grp.userData.legs = legs;
      grp.userData.tail = tail;
      return grp;
    }

    function updateCharacterSkeletalAnimation(a, dt, isChasedByKiller) {
      const rig = a.rig;
      const sc = rig.scale;

      const isTreeMimic = (a.treeMimicTimer || 0) > 0;
      const isAnimalMimic = (a.animalMimicTimer || 0) > 0 && rig.mimicAnimalGroup;
      rig.hip.visible = !isTreeMimic && !isAnimalMimic;
      rig.mimicTreeGroup.visible = isTreeMimic;
      if (rig.mimicAnimalGroup) {
        rig.mimicAnimalGroup.visible = isAnimalMimic;
        if (isAnimalMimic) {
          const kind = a.mimicAnimalKind || "rabbit";
          for (const [ak, m] of Object.entries(rig.mimicAnimalModels)) {
            m.visible = ak === kind;
          }
          const activeModel = rig.mimicAnimalModels[kind];
          if (activeModel) {
            const animSpd = a.isMoving ? (a.isRunning ? 22 : 13) : 4.5;
            rig.gaitPhase += dt * animSpd;
            if (kind === "bird") {
              activeModel.position.y = a.isMoving ? (0.35 + Math.abs(Math.sin(rig.gaitPhase)) * 0.25) : 0;
              if (activeModel.userData.leftWing && activeModel.userData.rightWing) {
                const flap = a.isMoving ? Math.sin(rig.gaitPhase * 1.45) * 0.72 : 0.14;
                activeModel.userData.leftWing.rotation.z = flap;
                activeModel.userData.rightWing.rotation.z = -flap;
              }
            } else if (kind === "rabbit") {
              activeModel.position.y = a.isMoving ? Math.abs(Math.sin(rig.gaitPhase * 0.85)) * 0.32 : 0;
              activeModel.rotation.x = a.isMoving ? Math.cos(rig.gaitPhase * 0.85) * -0.20 : 0;
            } else if (activeModel.userData.legs) {
              const s = a.isMoving ? Math.sin(rig.gaitPhase) : 0;
              activeModel.userData.legs[0].rotation.x = s * 0.65;
              activeModel.userData.legs[1].rotation.x = -s * 0.65;
              activeModel.userData.legs[2].rotation.x = -s * 0.65;
              activeModel.userData.legs[3].rotation.x = s * 0.65;
            }
          }
        }
      }
      rig.baseRing.visible = !isTreeMimic && !isAnimalMimic && !a.isGhost;

      const isFlying = a.flyTimer > 0;
      rig.copterProp.visible = isFlying;
      if (isFlying) rig.rotorBlade.rotation.y += dt * 36;

      const isSkating = (a.skateTimer || 0) > 0;
      rig.skateMesh.visible = isSkating;
      if (rig.barbieWardGroup) {
        const isWardActive = (a.barbieWardTimer || 0) > 0;
        rig.barbieWardGroup.visible = isWardActive;
        if (isWardActive) {
          rig.barbieWardGroup.rotation.y += dt * 5.2;
          if (rig.wardHaloRing) {
            rig.wardHaloRing.position.y = (0.95 + Math.sin(performance.now() * 0.01) * 0.18) * sc;
          }
        }
      }
      rig.drinkCan.visible = (rig.actionTimer > 0 && rig.actionType === "drink_soda");
      if (rig.baguaMirrorProp) {
        rig.baguaMirrorProp.visible = (rig.actionTimer > 0 && rig.actionType === "bagua_beam");
      }

      const cov = getCoverStatus(a);
      const isBushStealth = a.side === "survivor" && !a.caught && !a.isGhost && a.isCrouching && cov.inBush;
      const targetOpacity = a.isGhost
        ? (a.isPlayer ? 0.55 : 0.32)
        : ((a.cloakTimer > 0 || isBushStealth) ? (a.isPlayer ? 0.28 : 0.0) : 1.0);
      for (const m of rig.allMaterials) {
        const shouldTrans = targetOpacity < 0.99;
        if (m.transparent !== shouldTrans) {
          m.transparent = shouldTrans;
          m.needsUpdate = true;
        }
        m.opacity += (targetOpacity - m.opacity) * Math.min(1, dt * 10);
      }

      let targetState = "idle";
      if (a.isGhost) targetState = "ghost_float";
      else if (a.caught) targetState = "downed";
      else if (a.hidingInGrave) targetState = "grave_lie";
      else if ((a.staggerTimer || 0) > 0) targetState = "stagger";
      else if (a.trappedTimer > 0 || (a.webbedTimer || 0) > 0 || (a.chainedTimer || 0) > 0) targetState = "trapped";
      else if (isFlying) targetState = "flying";
      else if (isSkating) targetState = "skate_ride";
      else if (rig.actionTimer > 0) {
        rig.actionTimer = Math.max(0, rig.actionTimer - dt);
        targetState = rig.actionType || "use_item";
      } else if (a.isMoving) {
        if (a.isCrouching && a.side === "survivor") targetState = "sneak";
        else if ((a.injuredCount || 0) > 0 && a.side === "survivor") targetState = "limp_walk";
        else if (a.isRunning && isChasedByKiller && a.side === "survivor") targetState = "panic_sprint";
        else if (a.isRunning) targetState = "run";
        else targetState = "walk";
      } else {
        targetState = (a.isCrouching && a.side === "survivor") ? "crouch" : "idle";
      }
      rig.animState = targetState;

      let rootY = 0;
      let hipY = 1.02 * sc;
      let torsoPitch = 0, torsoRoll = 0, torsoYaw = 0;
      let headPitch = 0, headYaw = 0;
      let lThighX = 0, rThighX = 0, lKneeX = 0, rKneeX = 0;
      let lArmX = 0, rArmX = 0, lElbowX = -0.15, rElbowX = -0.15;
      let rootRollZ = 0;
      let rootPitchX = 0;

      if (a.hidingInGrave) {
        rootY = 0.24;
      } else {
        const elev = getTerrainElevationAt(a.x, a.z, rootY);
        if (elev !== null) rootY = elev;
      }

      if (targetState === "grave_lie") {
        hipY = 0.22 * sc;
        rootPitchX = -Math.PI / 2;
        lArmX = -0.65; rArmX = -0.65;
        lElbowX = -1.15; rElbowX = -1.15;
      } else if (targetState === "ghost_float") {
        rig.gaitPhase += dt * 3.8;
        rootY += 0.85 + Math.sin(rig.gaitPhase) * 0.22;
        torsoPitch = a.isMoving ? 0.28 : 0.12;
        lThighX = 0.22; rThighX = 0.35;
        lKneeX = 0.35; rKneeX = 0.55;
        lArmX = -0.25; rArmX = -0.25;
      } else if (targetState === "limp_walk") {
        rig.gaitPhase += dt * 8.2;
        const s = Math.sin(rig.gaitPhase);
        hipY = 0.96 * sc;
        torsoPitch = 0.22;
        torsoRoll = 0.14;
        lThighX = s * 0.65;
        rThighX = -0.15 + Math.max(0, -s) * 0.32;
        lKneeX = Math.max(0, -s) * 0.75;
        rKneeX = 0.22;
        lArmX = -s * 0.45;
        rArmX = -0.65; rElbowX = -0.95;
      } else if (targetState === "aim_rifle") {
        torsoPitch = 0.12;
        torsoYaw = -0.25;
        rArmX = -1.55; rElbowX = -0.2;
        lArmX = -1.35; lElbowX = -0.65;
      } else if (targetState === "bagua_beam") {
        torsoPitch = 0.08;
        rArmX = -1.52; rElbowX = -0.18;
        lArmX = -0.25; lElbowX = -0.25;
      } else if (targetState === "shove_push") {
        torsoPitch = 0.38;
        lArmX = -1.55; rArmX = -1.55;
        lElbowX = -0.15; rElbowX = -0.15;
      } else if (targetState === "stagger") {
        rig.gaitPhase += dt * 16;
        torsoPitch = -0.35;
        torsoRoll = Math.sin(rig.gaitPhase) * 0.22;
        lArmX = -1.2; rArmX = -1.2;
      } else if (targetState === "skate_ride") {
        rig.gaitPhase += dt * 6;
        hipY = 0.92 * sc;
        torsoPitch = 0.24;
        torsoYaw = 0.38;
        torsoRoll = Math.sin(rig.gaitPhase) * 0.12;
        lThighX = -0.38; rThighX = 0.38;
        lKneeX = 0.58; rKneeX = 0.58;
        lArmX = -0.5; rArmX = 0.5;
      } else if (targetState === "downed") {
        hipY = 0.28 * sc;
        rootPitchX = Math.PI * 0.44;
        if (a.isMoving) {
          rig.gaitPhase += dt * 7.6;
          const s = Math.sin(rig.gaitPhase);
          const c = Math.cos(rig.gaitPhase);
          const lReach = Math.max(0, s);
          const rReach = Math.max(0, -s);

          torsoYaw = s * 0.20;
          torsoRoll = c * 0.11;
          headPitch = -0.58 + c * 0.06;
          headYaw = -s * 0.14;

          lArmX = -2.42 - lReach * 0.52 + (1 - lReach) * 0.28;
          rArmX = -2.42 - rReach * 0.52 + (1 - rReach) * 0.28;
          lElbowX = -0.45 - lReach * 0.58;
          rElbowX = -0.45 - rReach * 0.58;

          rThighX = -0.22 - lReach * 0.48;
          lThighX = -0.22 - rReach * 0.48;
          rKneeX = 0.28 + lReach * 0.78;
          lKneeX = 0.28 + rReach * 0.78;
        } else {
          rig.gaitPhase += dt * 3.1;
          const breath = Math.sin(rig.gaitPhase);
          const lookAround = Math.sin(rig.gaitPhase * 0.42) * 0.22;
          hipY = (0.27 + breath * 0.014) * sc;
          torsoPitch = 0.04 + breath * 0.03;
          headPitch = -0.48 + breath * 0.05;
          headYaw = lookAround;
          lArmX = -2.28; rArmX = -2.28;
          lElbowX = -0.82; rElbowX = -0.82;
          lThighX = -0.14; rThighX = -0.14;
          lKneeX = 0.24; rKneeX = 0.24;
        }
      } else if (targetState === "trapped") {
        rig.gaitPhase += dt * 18;
        hipY = 0.74 * sc;
        torsoPitch = 0.52;
        torsoRoll = Math.sin(rig.gaitPhase) * 0.14;
        lArmX = -1.1; rArmX = -1.1;
      } else if (targetState === "flying") {
        rig.gaitPhase += dt * 6;
        rootY += 2.4 + Math.sin(rig.gaitPhase) * 0.18;
        torsoPitch = a.isMoving ? 0.28 : 0.08;
      } else if (targetState === "drink_soda") {
        torsoPitch = -0.12;
        headPitch = -0.35;
        rArmX = -2.15; rElbowX = -1.25;
      } else if (targetState === "idle") {
        rig.gaitPhase += dt * 2.0;
        hipY = 1.02 * sc;
        headYaw = Math.sin(rig.gaitPhase * 0.4) * 0.08;
        rArmX = a.side === "killer" ? -0.35 : 0.06;
        rElbowX = a.side === "killer" ? -0.65 : -0.18;
      } else if (targetState === "crouch" || targetState === "sneak") {
        rig.gaitPhase += dt * 7.5;
        const s = targetState === "sneak" ? Math.sin(rig.gaitPhase) : 0;
        hipY = 0.65 * sc;
        torsoPitch = 0.42;
        headPitch = -0.26;
        lThighX = -0.85 + s * 0.45; rThighX = -0.85 - s * 0.45;
        lKneeX = 1.45; rKneeX = 1.45;
      } else if (targetState === "walk") {
        rig.gaitPhase += dt * 9.0;
        const s = Math.sin(rig.gaitPhase), c = Math.cos(rig.gaitPhase);
        hipY = 1.01 * sc;
        torsoPitch = 0.08;
        lThighX = s * 0.58; rThighX = -s * 0.58;
        lKneeX = Math.max(0, -c) * 0.72; rKneeX = Math.max(0, c) * 0.72;
        lArmX = -s * 0.52;
        rArmX = a.side === "killer" ? -0.45 + s * 0.25 : s * 0.52;
      } else if (targetState === "run" || targetState === "panic_sprint") {
        const isPanic = targetState === "panic_sprint";
        rig.gaitPhase += dt * (isPanic ? 16.5 : 13.5);
        const s = Math.sin(rig.gaitPhase), c = Math.cos(rig.gaitPhase);
        hipY = 0.98 * sc;
        torsoPitch = isPanic ? 0.28 : 0.20;
        lThighX = s * 0.95; rThighX = -s * 0.95;
        lKneeX = Math.max(0.12, -c * 1.2); rKneeX = Math.max(0.12, c * 1.2);
        lArmX = -s * 1.0; rArmX = a.side === "killer" ? -0.75 + s * 0.35 : s * 1.0;
      } else if (targetState === "slash_lunge") {
        torsoPitch = 0.42; torsoYaw = -0.45;
        rArmX = -1.65; rElbowX = -0.25;
      } else if (targetState === "use_item") {
        torsoPitch = 0.12;
        rArmX = -1.25; rElbowX = -0.55;
      }

      const blend = Math.min(1, dt * 14);
      const lerp = (cur, tgt) => cur + (tgt - cur) * blend;

      rig.root.position.y = lerp(rig.root.position.y, rootY);
      rig.hip.position.y = lerp(rig.hip.position.y, hipY);
      rig.root.rotation.x = lerp(rig.root.rotation.x, rootPitchX);
      rig.root.rotation.z = lerp(rig.root.rotation.z, rootRollZ);
      rig.torso.rotation.x = lerp(rig.torso.rotation.x, torsoPitch);
      rig.torso.rotation.y = lerp(rig.torso.rotation.y, torsoYaw);
      rig.torso.rotation.z = lerp(rig.torso.rotation.z, torsoRoll);
      rig.head.rotation.x = lerp(rig.head.rotation.x, headPitch);
      rig.head.rotation.y = lerp(rig.head.rotation.y, headYaw);

      rig.leftLeg.thighJoint.rotation.x = lerp(rig.leftLeg.thighJoint.rotation.x, lThighX);
      rig.rightLeg.thighJoint.rotation.x = lerp(rig.rightLeg.thighJoint.rotation.x, rThighX);
      rig.leftLeg.kneeJoint.rotation.x = lerp(rig.leftLeg.kneeJoint.rotation.x, lKneeX);
      rig.rightLeg.kneeJoint.rotation.x = lerp(rig.rightLeg.kneeJoint.rotation.x, rKneeX);

      rig.leftArm.shoulder.rotation.x = lerp(rig.leftArm.shoulder.rotation.x, lArmX);
      rig.rightArm.shoulder.rotation.x = lerp(rig.rightArm.shoulder.rotation.x, rArmX);
      rig.leftArm.elbow.rotation.x = lerp(rig.leftArm.elbow.rotation.x, lElbowX);
      rig.rightArm.elbow.rotation.x = lerp(rig.rightArm.elbow.rotation.x, rElbowX);
    }

    // =========================================================================
    // 7. 3D 森林場景、橋樑防卡角導航網格與精緻野生小動物建構
    // =========================================================================
    let scene, camera, renderer, dirLight, playerFlashSpot;
    let worldGroup, actorGroup, propFxGroup;
    let riverWaterMat = null;
    let forestFoliageSwayList = [];
    let stairWalkZones = [];
    let stonePlatformColliders = [];

    let currentWeather = "clear";
    let weatherChangeTimer = 45.0;
    let baseFogDensity = 0.0135;
    let rainParticleSystem = null;
    let rainPositions = null;
    let rainVelocities = null;
    const RAIN_DROP_COUNT = 1800;

    const WORLD_HALF_W = 103;
    const WORLD_HALF_H = 74;
    const PLAYABLE_MAX_X = WORLD_HALF_W - 1.8;
    const PLAYABLE_MAX_Z = WORLD_HALF_H - 1.8;

    const BRIDGES = [
      { z: -40, halfZ: 3.8 },
      { z: 0,   halfZ: 4.2 },
      { z: 40,  halfZ: 3.8 }
    ];

    const GRAVES = [
      { x: -54, z: -42, rotY: 0,               capacity: 2, label: "荒野古墓（西北墓園）" },
      { x: -56, z: 38,  rotY: Math.PI * 0.5,   capacity: 2, label: "荒野古墓（西南墓園）" },
      { x: 54,  z: -44, rotY: -Math.PI * 0.5,  capacity: 2, label: "荒野古墓（東北墓園）" },
      { x: 56,  z: 42,  rotY: Math.PI,         capacity: 2, label: "荒野古墓（東南墓園）" }
    ];
    let graveSites = [];

    function getTerrainElevationAt(x, z, fallbackY = 0) {
      for (const sz of stairWalkZones) {
        const dx = x - sz.x, dz = z - sz.z;
        const cosR = Math.cos(-sz.rotY), sinR = Math.sin(-sz.rotY);
        const lx = dx * cosR + dz * sinR;
        const lz = -dx * sinR + dz * cosR;
        if (Math.abs(lx) <= sz.halfW + 0.15 && lz >= -0.25 && lz <= sz.length + 0.35) {
          const t = Math.max(0, Math.min(1, lz / sz.length));
          return sz.startH + (sz.endH - sz.startH) * t;
        }
      }
      for (const sp of stonePlatformColliders) {
        if (Math.abs(x - sp.x) <= sp.hx + 0.25 && Math.abs(z - sp.z) <= sp.hz + 0.25) {
          return sp.height;
        }
      }
      return fallbackY;
    }

    let wildlifeEntities = [];
    const camSettings = { fov: 78 };

    function getRiverCenterX(z) {
      return Math.sin(z * 0.068) * 10.5 + Math.cos(z * 0.036) * 4.2;
    }
    function getRiverSlopeDxDz(z) {
      return Math.cos(z * 0.068) * 10.5 * 0.068 - Math.sin(z * 0.036) * 4.2 * 0.036;
    }
    function getRiverHalfWidth(z) {
      return 3.2 + Math.sin(z * 0.095 + 0.7) * 0.9;
    }
    function getBridgeTransform(b) {
      const cx = getRiverCenterX(b.z);
      const slope = getRiverSlopeDxDz(b.z);
      const rotY = Math.atan(slope);
      const cosR = Math.cos(rotY);
      const riverNormalHalfW = getRiverHalfWidth(b.z) * cosR;
      const deckHalfLen = riverNormalHalfW + 3.2;
      const walkHalfLen = riverNormalHalfW + 6.5;
      const walkHalfWidth = Math.max(3.6, b.halfZ + 0.6);
      return { cx, cz: b.z, rotY, riverNormalHalfW, deckHalfLen, walkHalfLen, walkHalfWidth };
    }
    function getBridgeWalkInfo(x, z, extraLen = 3.5, extraHalfW = 1.2) {
      for (const b of BRIDGES) {
        const bt = getBridgeTransform(b);
        const dx = x - bt.cx;
        const dz = z - bt.cz;
        const cosR = Math.cos(-bt.rotY);
        const sinR = Math.sin(-bt.rotY);
        const lx = dx * cosR + dz * sinR;
        const lz = -dx * sinR + dz * cosR;
        if (Math.abs(lx) <= bt.walkHalfLen + extraLen && Math.abs(lz) <= bt.walkHalfWidth + extraHalfW) {
          return { bridge: b, bt, lx, lz };
        }
      }
      return null;
    }
    function isPointOnBridge(x, z) {
      return getBridgeWalkInfo(x, z, 3.5, 1.2) !== null;
    }
    function isNearBridgeZone(x, z, padX = 3.5, padZ = 3.2) {
      return getBridgeWalkInfo(x, z, padX + 2.5, padZ) !== null;
    }
    function isNearImpassableRiver(x, z, margin = 0.45) {
      if (getBridgeWalkInfo(x, z, 3.5, 1.2) !== null) return false;
      return Math.abs(x - getRiverCenterX(z)) < getRiverHalfWidth(z) + margin;
    }

    function isNonSoilZone(x, z, pad = 1.6) {
      if (isNearImpassableRiver(x, z, pad) || isNearBridgeZone(x, z, 5.2 + pad, 3.6 + pad)) return true;
      for (const gv of GRAVES) {
        if (Math.abs(x - gv.x) < 4.6 + pad && Math.abs(z - gv.z) < 4.6 + pad) return true;
      }
      if (Math.hypot(x - 33.5, z - (-6.5)) < 11.2 + pad) return true;
      for (const sp of stonePlatformColliders) {
        if (Math.abs(x - sp.x) < sp.hx + 1.5 + pad && Math.abs(z - sp.z) < sp.hz + 1.5 + pad) return true;
      }
      for (const sz of stairWalkZones) {
        if (Math.hypot(x - sz.x, z - sz.z) < sz.length + 1.8 + pad) return true;
      }
      return false;
    }

    let running = false;
    let gamePhase = "prep_countdown";
    let phaseTimer = 10.0;
    let timeLeft = 600;
    let killerReleased = false;
    let spawnedOnceGuard = false;
    let pendingKillerDefs = [];
    let precomputedKillerSpots = [];
    let spectateTargetIdx = 0;
    let lastFrame = performance.now();
    let timerAcc = 0;

    let player = null;
    let actors = [];
    let obstacles = [];
    let bushes = [];
    let groundItems = [];
    let footprints = [];
    let wolfTracks = [];
    let activeWolves = [];
    let killerTraps = [];
    let activeEffects = [];
    let smokeZones = [];
    let electricTraps = [];
    let decoys = [];
    let radioBeacons = [];
    let crowFlocks = [];
    let airdropCrates = [];
    let airdropTriggered7 = false;
    let airdropTriggered3 = false;
    let bloodMoonActive = false;

    let pointerTarget = null;
    let pointerRunFlag = false;
    let nearestGroundItem = null;
    let nearestGrave = null;
    let nearestBeacon = null;
    let aiDebugVisible = false;

    const mobileJoy = { active: false, pointerId: null, vx: 0, vz: 0, isSprint: false };
    const camFocus = { x: 25.5, y: 0, z: -12.5 };
    const CAM_HEIGHT = 9.2;
    const CAM_OFFSET_Z = 7.8;
    const CAM_LOOK_Y = 0.95;
    const keys = {};

    const NAV_CELL = 1.6;
    let navCols = 0, navRows = 0, navGrid = null;

    function isWorldPointBlocked(x, z, radius = 0.52) {
      if (Math.abs(x) > PLAYABLE_MAX_X - radius || Math.abs(z) > PLAYABLE_MAX_Z - radius) return true;
      if (isNearImpassableRiver(x, z, radius * 0.5)) return true;

      for (const sp of stonePlatformColliders) {
        if (Math.abs(x - sp.x) < sp.hx + radius * 0.85 && Math.abs(z - sp.z) < sp.hz + radius * 0.85) {
          const onStairEntry = sp.entrySide === "west"
            ? (x <= sp.x - sp.hx + 0.6 && Math.abs(z - sp.z) <= sp.entryHalfW)
            : (sp.entrySide === "east"
              ? (x >= sp.x + sp.hx - 0.6 && Math.abs(z - sp.z) <= sp.entryHalfW)
              : (sp.entrySide === "south"
                ? (z >= sp.z + sp.hz - 0.6 && Math.abs(x - sp.x) <= sp.entryHalfW)
                : (z <= sp.z - sp.hz + 0.6 && Math.abs(x - sp.x) <= sp.entryHalfW)));
          if (onStairEntry) continue;
          const insideDeck = Math.abs(x - sp.x) <= sp.hx - radius * 0.25 && Math.abs(z - sp.z) <= sp.hz - radius * 0.25;
          if (!insideDeck) return true;
        }
      }
      for (const sz of stairWalkZones) {
        const dx = x - sz.x, dz = z - sz.z;
        const cosR = Math.cos(-sz.rotY), sinR = Math.sin(-sz.rotY);
        const lx = dx * cosR + dz * sinR;
        const lz = -dx * sinR + dz * cosR;
        if (lz >= -0.2 && lz <= sz.length + 0.2) {
          if (Math.abs(lx) > sz.halfW - radius * 0.15 && Math.abs(lx) < sz.halfW + sz.cheekThick + radius * 0.65) {
            return true;
          }
        }
      }

      for (const ob of obstacles) {
        if (ob.kind === "stone_platform_shell" || ob.kind === "stone_stair_zone") continue;
        if (ob.shape === "box") {
          const dx = x - ob.x, dz = z - ob.z;
          const cosR = Math.cos(-ob.rotY), sinR = Math.sin(-ob.rotY);
          const lx = dx * cosR + dz * sinR;
          const lz = -dx * sinR + dz * cosR;
          const clx = Math.max(-ob.hx, Math.min(ob.hx, lx));
          const clz = Math.max(-ob.hz, Math.min(ob.hz, lz));
          if (Math.hypot(lx - clx, lz - clz) < radius) return true;
        } else {
          if (Math.hypot(x - ob.x, z - ob.z) < ob.r + radius) return true;
        }
      }
      return false;
    }

    function hasLineOfSight(x1, z1, x2, z2, clearance = 0.35) {
      const dist = Math.hypot(x2 - x1, z2 - z1);
      const steps = Math.max(2, Math.ceil(dist / 0.85));
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const px = x1 + (x2 - x1) * t;
        const pz = z1 + (z2 - z1) * t;
        if (isWorldPointBlocked(px, pz, clearance)) return false;
      }
      return true;
    }

    function buildNavigationGrid() {
      navCols = Math.ceil((WORLD_HALF_W * 2) / NAV_CELL);
      navRows = Math.ceil((WORLD_HALF_H * 2) / NAV_CELL);
      navGrid = new Uint8Array(navCols * navRows);
      for (let r = 0; r < navRows; r++) {
        const wz = -WORLD_HALF_H + (r + 0.5) * NAV_CELL;
        for (let c = 0; c < navCols; c++) {
          const wx = -WORLD_HALF_W + (c + 0.5) * NAV_CELL;
          navGrid[r * navCols + c] = isWorldPointBlocked(wx, wz, 0.52) ? 1 : 0;
        }
      }
      for (const b of BRIDGES) {
        const rx = getRiverCenterX(b.z);
        const spanHalfX = getRiverHalfWidth(b.z) + 8.5;
        const safeHalfZ = Math.max(2.6, b.halfZ + 0.4);
        for (let wz = b.z - safeHalfZ; wz <= b.z + safeHalfZ; wz += 0.5) {
          for (let wx = rx - spanHalfX; wx <= rx + spanHalfX; wx += 0.5) {
            const c = Math.floor((wx + WORLD_HALF_W) / NAV_CELL);
            const r = Math.floor((wz + WORLD_HALF_H) / NAV_CELL);
            if (c >= 0 && c < navCols && r >= 0 && r < navRows) navGrid[r * navCols + c] = 0;
          }
        }
      }
      for (const sp of stonePlatformColliders) {
        for (let wz = sp.z - sp.hz; wz <= sp.z + sp.hz; wz += 0.75) {
          for (let wx = sp.x - sp.hx; wx <= sp.x + sp.hx; wx += 0.75) {
            const c = Math.floor((wx + WORLD_HALF_W) / NAV_CELL);
            const r = Math.floor((wz + WORLD_HALF_H) / NAV_CELL);
            if (c >= 0 && c < navCols && r >= 0 && r < navRows) navGrid[r * navCols + c] = 0;
          }
        }
      }
      for (const sz of stairWalkZones) {
        const cosR = Math.cos(sz.rotY), sinR = Math.sin(sz.rotY);
        for (let dist = -0.5; dist <= sz.length + 0.6; dist += 0.55) {
          for (let lat = -sz.halfW * 0.75; lat <= sz.halfW * 0.75; lat += 0.55) {
            const wx = sz.x + lat * cosR + dist * sinR;
            const wz = sz.z - lat * sinR + dist * cosR;
            const c = Math.floor((wx + WORLD_HALF_W) / NAV_CELL);
            const r = Math.floor((wz + WORLD_HALF_H) / NAV_CELL);
            if (c >= 0 && c < navCols && r >= 0 && r < navRows) navGrid[r * navCols + c] = 0;
          }
        }
      }
    }

    function computeAStarPath(sx, sz, gx, gz) {
      if (!navGrid) return [{ x: gx, z: gz }];
      const toGrid = (wx, wz) => {
        let c = Math.max(0, Math.min(navCols - 1, Math.floor((wx + WORLD_HALF_W) / NAV_CELL)));
        let r = Math.max(0, Math.min(navRows - 1, Math.floor((wz + WORLD_HALF_H) / NAV_CELL)));
        if (navGrid[r * navCols + c] === 1) {
          for (let rad = 1; rad <= 5; rad++) {
            for (let dr = -rad; dr <= rad; dr++) {
              for (let dc = -rad; dc <= rad; dc++) {
                const nc = c + dc, nr = r + dr;
                if (nc >= 0 && nc < navCols && nr >= 0 && nr < navRows && navGrid[nr * navCols + nc] === 0) {
                  return { c: nc, r: nr };
                }
              }
            }
          }
        }
        return { c, r };
      };
      const start = toGrid(sx, sz);
      const goal = toGrid(gx, gz);
      const startIdx = start.r * navCols + start.c;
      const goalIdx = goal.r * navCols + goal.c;
      if (startIdx === goalIdx) return [{ x: gx, z: gz }];

      const total = navCols * navRows;
      const gScore = new Float32Array(total).fill(1e9);
      const cameFrom = new Int32Array(total).fill(-1);
      const closed = new Uint8Array(total);
      gScore[startIdx] = 0;
      const open = [{ idx: startIdx, f: Math.hypot(goal.c - start.c, goal.r - start.r) }];
      const dirs = [
        [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
        [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]
      ];
      let iter = 0;
      while (open.length > 0 && iter++ < 4200) {
        let bestI = 0;
        for (let i = 1; i < open.length; i++) if (open[i].f < open[bestI].f) bestI = i;
        const cur = open[bestI].idx;
        open.splice(bestI, 1);
        if (cur === goalIdx) {
          const pts = [];
          let curr = cur;
          while (curr !== -1 && curr !== startIdx) {
            const cc = curr % navCols;
            const rr = Math.floor(curr / navCols);
            pts.push({ x: -WORLD_HALF_W + (cc + 0.5) * NAV_CELL, z: -WORLD_HALF_H + (rr + 0.5) * NAV_CELL });
            curr = cameFrom[curr];
          }
          pts.reverse();
          pts.push({ x: gx, z: gz });
          return pts;
        }
        closed[cur] = 1;
        const cc = cur % navCols, rr = Math.floor(cur / navCols);
        for (const [dc, dr, cost] of dirs) {
          const nc = cc + dc, nr = rr + dr;
          if (nc < 0 || nc >= navCols || nr < 0 || nr >= navRows) continue;
          const nIdx = nr * navCols + nc;
          if (closed[nIdx] || navGrid[nIdx] === 1) continue;
          if (dc !== 0 && dr !== 0 && (navGrid[rr * navCols + nc] === 1 || navGrid[nr * navCols + cc] === 1)) continue;
          const ng = gScore[cur] + cost;
          if (ng < gScore[nIdx]) {
            gScore[nIdx] = ng;
            cameFrom[nIdx] = cur;
            open.push({ idx: nIdx, f: ng + Math.hypot(goal.c - nc, goal.r - nr) });
          }
        }
      }
      return [{ x: gx, z: gz }];
    }

    function getGraveApproachPoint(gv, offsetDist = 3.5) {
      const sinR = Math.sin(gv.rotY);
      const cosR = Math.cos(gv.rotY);
      const frontX = gv.x + sinR * offsetDist;
      const frontZ = gv.z + cosR * offsetDist;
      if (!isWorldPointBlocked(frontX, frontZ, 0.65)) {
        return { x: frontX, z: frontZ };
      }
      const backX = gv.x - sinR * offsetDist;
      const backZ = gv.z - cosR * offsetDist;
      if (!isWorldPointBlocked(backX, backZ, 0.65)) {
        return { x: backX, z: backZ };
      }
      return { x: gv.x, z: gv.z };
    }

    function isInsideGraveCorridor(x, z, gv) {
      const dx = x - gv.x;
      const dz = z - gv.z;
      const cosR = Math.cos(-gv.rotY);
      const sinR = Math.sin(-gv.rotY);
      const lx = dx * cosR + dz * sinR;
      const lz = -dx * sinR + dz * cosR;
      return Math.abs(lx) <= 2.25 && Math.abs(lz) <= 2.95;
    }

    function buildGraveEntryWaypoints(sx, sz, targetX, targetZ) {
      const targetGrave = graveSites.find((gv) => Math.hypot(targetX - gv.x, targetZ - gv.z) <= 3.1);
      if (!targetGrave) return null;
      if (isInsideGraveCorridor(sx, sz, targetGrave)) {
        return [{ x: targetGrave.x, z: targetGrave.z }];
      }
      const entryPt = getGraveApproachPoint(targetGrave, 3.5);
      const crossRiver = buildCrossRiverWaypoints(sx, sz, entryPt.x, entryPt.z);
      const pathToEntry = crossRiver || computeAStarPath(sx, sz, entryPt.x, entryPt.z);
      pathToEntry.push({ x: targetGrave.x, z: targetGrave.z });
      return pathToEntry;
    }

    const labelCanvas = document.getElementById("labelOverlayCanvas");
    const labelCtx = labelCanvas.getContext("2d");
    function resizeLabelCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      labelCanvas.width = Math.floor(window.innerWidth * dpr);
      labelCanvas.height = Math.floor(window.innerHeight * dpr);
      labelCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initThreeEngine() {
      const container = document.getElementById("battleViewport");
      if (!container || typeof THREE === "undefined") return;
      if (renderer) {
        renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
        return;
      }

      const initW = container.clientWidth || window.innerWidth || 1280;
      const initH = container.clientHeight || window.innerHeight || 720;

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x132019);
      scene.fog = new THREE.FogExp2(0x15221b, baseFogDensity);

      camera = new THREE.PerspectiveCamera(camSettings.fov, initW / initH, 0.5, 195);
      camera.position.set(0, CAM_HEIGHT, CAM_OFFSET_Z);

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      renderer.setSize(initW, initH);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.BasicShadowMap;
      renderer.toneMapping = THREE.NoToneMapping;
      container.appendChild(renderer.domElement);

      const hemiLight = new THREE.HemisphereLight(0x98c2a6, 0x263829, 1.02);
      scene.add(hemiLight);

      dirLight = new THREE.DirectionalLight(0xfffbeb, 1.28);
      dirLight.position.set(24, 42, 22);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 1024;
      dirLight.shadow.mapSize.height = 1024;
      dirLight.shadow.camera.near = 5;
      dirLight.shadow.camera.far = 120;
      const d = 40;
      dirLight.shadow.camera.left = -d;
      dirLight.shadow.camera.right = d;
      dirLight.shadow.camera.top = d;
      dirLight.shadow.camera.bottom = -d;
      scene.add(dirLight);
      scene.add(dirLight.target);

      playerFlashSpot = new THREE.PointLight(0xfff3c4, 1.65, 22, 1.25);
      scene.add(playerFlashSpot);

      const rainGeo = new THREE.BufferGeometry();
      rainPositions = new Float32Array(RAIN_DROP_COUNT * 3);
      rainVelocities = new Float32Array(RAIN_DROP_COUNT);
      for (let i = 0; i < RAIN_DROP_COUNT; i++) {
        rainPositions[i * 3] = (Math.random() - 0.5) * 68;
        rainPositions[i * 3 + 1] = Math.random() * 24;
        rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 68;
        rainVelocities[i] = 18 + Math.random() * 7;
      }
      rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
      const rainMat = new THREE.PointsMaterial({
        color: 0xbae6fd,
        size: 0.16,
        transparent: true,
        opacity: 0.65,
        depthWrite: false
      });
      rainParticleSystem = new THREE.Points(rainGeo, rainMat);
      rainParticleSystem.visible = false;
      scene.add(rainParticleSystem);

      worldGroup = new THREE.Group();
      actorGroup = new THREE.Group();
      propFxGroup = new THREE.Group();
      scene.add(worldGroup);
      scene.add(actorGroup);
      scene.add(propFxGroup);

      window.addEventListener("resize", () => {
        syncViewportAndCanvas();
      });

      renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
      renderer.domElement.addEventListener("pointerdown", (e) => {
        if (!running || !player || player.caught || player.trappedTimer > 0 || (player.webbedTimer || 0) > 0 || (player.chainedTimer || 0) > 0) return;
        pointerRunFlag = Boolean(keys["ShiftLeft"] || keys["ShiftRight"]);

        const ndc = new THREE.Vector2(
          (e.clientX / window.innerWidth) * 2 - 1,
          -(e.clientY / window.innerHeight) * 2 + 1
        );
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(ndc, camera);
        const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const hit = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(groundPlane, hit)) {
          pointerTarget = { x: hit.x, z: hit.z };
        }
      });
    }

    function createTerrainAndBarkTextures() {
      const turfCan = document.createElement("canvas");
      turfCan.width = 256; turfCan.height = 256;
      const tCtx = turfCan.getContext("2d");
      tCtx.fillStyle = "#2b4628";
      tCtx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1600; i++) {
        const rx = Math.random() * 256, ry = Math.random() * 256;
        const r = Math.random();
        tCtx.fillStyle = r < 0.45 ? "rgba(70, 122, 62, 0.26)" : "rgba(43, 83, 45, 0.28)";
        tCtx.fillRect(rx, ry, 3, 3);
      }
      const turfTex = new THREE.CanvasTexture(turfCan);
      turfTex.wrapS = THREE.RepeatWrapping;
      turfTex.wrapT = THREE.RepeatWrapping;
      turfTex.repeat.set(34, 26);

      const bumpCan = document.createElement("canvas");
      bumpCan.width = 128; bumpCan.height = 128;
      const bpCtx = bumpCan.getContext("2d");
      bpCtx.fillStyle = "#808080";
      bpCtx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 1400; i++) {
        const v = 95 + Math.floor(Math.random() * 65);
        bpCtx.fillStyle = `rgb(${v},${v},${v})`;
        bpCtx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
      }
      const turfBumpTex = new THREE.CanvasTexture(bumpCan);
      turfBumpTex.wrapS = THREE.RepeatWrapping;
      turfBumpTex.wrapT = THREE.RepeatWrapping;
      turfBumpTex.repeat.set(34, 26);

      const barkCan = document.createElement("canvas");
      barkCan.width = 64; barkCan.height = 128;
      const bCtx = barkCan.getContext("2d");
      bCtx.fillStyle = "#3a2719";
      bCtx.fillRect(0, 0, 64, 128);
      for (let x = 0; x < 64; x += 4) {
        bCtx.fillStyle = x % 8 === 0 ? "rgba(20, 12, 6, 0.38)" : "rgba(110, 82, 58, 0.16)";
        bCtx.fillRect(x, 0, 2, 128);
      }
      const barkTex = new THREE.CanvasTexture(barkCan);
      barkTex.wrapS = THREE.RepeatWrapping;
      barkTex.wrapT = THREE.RepeatWrapping;

      const stoneCan = document.createElement("canvas");
      stoneCan.width = 128; stoneCan.height = 128;
      const sCtx = stoneCan.getContext("2d");
      sCtx.fillStyle = "#575c58";
      sCtx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 360; i++) {
        sCtx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(18,22,20,0.14)";
        sCtx.fillRect(Math.random() * 128, Math.random() * 128, 3, 3);
      }
      const stoneTex = new THREE.CanvasTexture(stoneCan);
      stoneTex.wrapS = THREE.RepeatWrapping;
      stoneTex.wrapT = THREE.RepeatWrapping;

      return { turfTex, turfBumpTex, barkTex, stoneTex };
    }

    function createEcoZonedTreeGroup(biome, seedIdx, sc, sharedMats, sharedGeos, foliageAssets) {
      const tree = new THREE.Group();
      const barkMat = biome === "ancient" ? sharedMats.barkAncient : (biome === "broadleaf" ? sharedMats.barkBroad : sharedMats.barkSpruce);

      const trunkH = (biome === "spruce" ? 4.0 : biome === "ancient" ? 4.4 : biome === "broadleaf" ? 3.3 : 3.6) * sc;
      const trunkRBot = (biome === "ancient" ? 0.46 : 0.30) * sc;

      const trunk = new THREE.Mesh(sharedGeos.trunkGeo, barkMat);
      trunk.scale.set(trunkRBot / 0.30, trunkH / 3.6, trunkRBot / 0.30);
      trunk.position.y = trunkH * 0.5;
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      tree.add(trunk);

      for (let r = 0; r < 4; r++) {
        const ang = (r / 4) * Math.PI * 2 + seedIdx * 0.5;
        const rootSpur = new THREE.Mesh(sharedGeos.rootGeo, barkMat);
        rootSpur.scale.set(sc, sc, sc * (biome === "ancient" ? 1.35 : 1.0));
        rootSpur.position.set(Math.sin(ang) * 0.36 * sc, 0.12 * sc, Math.cos(ang) * 0.36 * sc);
        rootSpur.rotation.y = ang;
        rootSpur.rotation.x = 0.28;
        tree.add(rootSpur);
      }

      const swayGroup = new THREE.Group();
      swayGroup.position.y = trunkH * 0.68;
      tree.add(swayGroup);

      const centerCloud = foliageAssets.buildFluffyFoliageBall(1.58 * sc, seedIdx, false);
      centerCloud.position.set(0, trunkH * 0.35, 0);
      swayGroup.add(centerCloud);

      const lobeCount = biome === "ancient" ? 4 : 3;
      for (let i = 0; i < lobeCount; i++) {
        const ang = (i / lobeCount) * Math.PI * 2 + seedIdx * 0.85;
        const radialDist = (0.78 + (i % 2) * 0.14) * sc;
        const lobeY = (trunkH * 0.22) + ((i % 2) * 0.18 - 0.06) * sc;
        const lobeScale = (1.12 + ((i + seedIdx) % 3) * 0.10) * sc;

        const limb = new THREE.Mesh(sharedGeos.limbGeo, barkMat);
        limb.scale.set(sc * 0.9, radialDist * 1.1, sc * 0.9);
        limb.position.set(Math.sin(ang) * radialDist * 0.45, lobeY * 0.65, Math.cos(ang) * radialDist * 0.45);
        limb.rotation.set(Math.cos(ang) * 0.75, 0, -Math.sin(ang) * 0.75);
        swayGroup.add(limb);

        const lobeCloud = foliageAssets.buildFluffyFoliageBall(lobeScale, seedIdx + i + 1, false);
        lobeCloud.position.set(Math.sin(ang) * radialDist, lobeY, Math.cos(ang) * radialDist);
        swayGroup.add(lobeCloud);
      }

      const topCloud = foliageAssets.buildFluffyFoliageBall(1.16 * sc, seedIdx + 2, false);
      topCloud.position.set(Math.sin(seedIdx) * 0.14 * sc, trunkH * 0.60, Math.cos(seedIdx) * 0.14 * sc);
      swayGroup.add(topCloud);

      return { tree, swayGroup };
    }

    function createWildlifeMesh3D(kind) {
      const grp = new THREE.Group();
      const darkEyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });

      if (kind === "rabbit") {
        const furMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
        const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.7 });
        const tailMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });

        const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), furMat);
        body.scale.set(0.92, 0.96, 1.32);
        body.position.set(0, 0.17, 0);
        body.castShadow = true;

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), furMat);
        head.scale.set(0.94, 0.95, 1.15);
        head.position.set(0, 0.28, 0.17);
        head.castShadow = true;

        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), pinkMat);
        nose.position.set(0, 0.28, 0.31);

        const tail = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), tailMat);
        tail.position.set(0, 0.17, -0.23);

        const ears = [];
        [-0.048, 0.048].forEach((ex, idx) => {
          const earPivot = new THREE.Group();
          earPivot.position.set(ex, 0.36, 0.14);
          earPivot.rotation.z = idx === 0 ? 0.14 : -0.14;
          earPivot.rotation.x = -0.18;

          const outerEar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.24, 10), furMat);
          outerEar.scale.set(1.0, 1.0, 0.48);
          outerEar.position.y = 0.12;

          const innerEar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.19, 8), pinkMat);
          innerEar.scale.set(1.0, 1.0, 0.35);
          innerEar.position.set(0, 0.12, 0.008);

          earPivot.add(outerEar, innerEar);
          grp.add(earPivot);
          ears.push(earPivot);

          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), darkEyeMat);
          eye.position.set(ex * 1.65, 0.30, 0.24);
          grp.add(eye);
        });

        [-0.085, 0.085].forEach((lx) => {
          const hindFoot = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, 0.16), furMat);
          hindFoot.position.set(lx, 0.025, -0.04);
          const frontPaw = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.07), furMat);
          frontPaw.position.set(lx * 0.85, 0.04, 0.14);
          grp.add(hindFoot, frontPaw);
        });

        grp.add(body, head, nose, tail);
        grp.userData.ears = ears;
        return grp;
      }

      if (kind === "bird") {
        const featherMain = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.72 });
        const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 });
        const wingMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.68 });
        const beakMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });

        const body = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), featherMain);
        body.scale.set(0.88, 0.92, 1.48);
        body.position.set(0, 0.13, 0);
        body.castShadow = true;

        const chest = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), bellyMat);
        chest.scale.set(0.84, 0.85, 1.2);
        chest.position.set(0, 0.11, 0.04);

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), featherMain);
        head.position.set(0, 0.22, 0.13);

        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 6), beakMat);
        beak.rotation.x = Math.PI * 0.5;
        beak.position.set(0, 0.215, 0.235);

        const tailFeather = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.16), wingMat);
        tailFeather.position.set(0, 0.15, -0.20);
        tailFeather.rotation.x = 0.25;

        const leftWingPivot = new THREE.Group();
        leftWingPivot.position.set(-0.09, 0.16, 0.01);
        const leftWingBlade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.14), wingMat);
        leftWingBlade.position.set(-0.11, 0, -0.02);
        leftWingPivot.add(leftWingBlade);

        const rightWingPivot = new THREE.Group();
        rightWingPivot.position.set(0.09, 0.16, 0.01);
        const rightWingBlade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.14), wingMat);
        rightWingBlade.position.set(0.11, 0, -0.02);
        rightWingPivot.add(rightWingBlade);

        [-0.055, 0.055].forEach((ex) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), darkEyeMat);
          eye.position.set(ex, 0.235, 0.175);
          grp.add(eye);
        });

        [-0.035, 0.035].forEach((lx) => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 6), beakMat);
          leg.position.set(lx, 0.035, 0.01);
          grp.add(leg);
        });

        grp.add(body, chest, head, beak, tailFeather, leftWingPivot, rightWingPivot);
        grp.userData.leftWing = leftWingPivot;
        grp.userData.rightWing = rightWingPivot;
        return grp;
      }

      if (kind === "deer") {
        const coatMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82 });
        const spotMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.85 });
        const antlerMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.78 });

        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.76), coatMat);
        torso.position.set(0, 0.56, 0);
        torso.castShadow = true;

        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.38, 10), coatMat);
        neck.position.set(0, 0.80, 0.32);
        neck.rotation.x = 0.28;

        const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.28), coatMat);
        head.position.set(0, 0.96, 0.42);

        const tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), spotMat);
        tail.position.set(0, 0.66, -0.40);
        tail.rotation.x = -0.6;

        [-0.06, 0.06].forEach((ax) => {
          const antlerMain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.28, 6), antlerMat);
          antlerMain.position.set(ax, 1.14, 0.38);
          antlerMain.rotation.z = ax < 0 ? 0.22 : -0.22;
          const antlerBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.14, 6), antlerMat);
          antlerBranch.position.set(ax * 1.4, 1.16, 0.42);
          antlerBranch.rotation.set(0.4, 0, ax < 0 ? 0.5 : -0.5);
          grp.add(antlerMain, antlerBranch);
        });

        const legs = [];
        [[-0.11, 0.26], [0.11, 0.26], [-0.11, -0.26], [0.11, -0.26]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.42, 8), coatMat);
          leg.position.set(lx, 0.21, lz);
          grp.add(leg);
          legs.push(leg);
        });

        grp.add(torso, neck, head, tail);
        grp.userData.legs = legs;
        return grp;
      }

      if (kind === "fox") {
        const foxOrange = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.8 });
        const foxWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });

        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.54), foxOrange);
        torso.position.set(0, 0.25, 0);
        torso.castShadow = true;

        const head = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.17, 0.20), foxOrange);
        head.position.set(0, 0.34, 0.30);

        const snout = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 6), foxWhite);
        snout.rotation.x = Math.PI * 0.5;
        snout.position.set(0, 0.31, 0.45);

        [-0.065, 0.065].forEach((ex) => {
          const ear = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.11, 4), foxOrange);
          ear.position.set(ex, 0.46, 0.27);
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), darkEyeMat);
          eye.position.set(ex * 1.1, 0.36, 0.39);
          grp.add(ear, eye);
        });

        const tailBase = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), foxOrange);
        tailBase.scale.set(0.85, 0.85, 1.9);
        tailBase.position.set(0, 0.27, -0.38);
        tailBase.rotation.x = 0.25;

        const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), foxWhite);
        tailTip.position.set(0, 0.31, -0.54);

        const legs = [];
        [[-0.08, 0.18], [0.08, 0.18], [-0.08, -0.18], [0.08, -0.18]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.055), foxOrange);
          leg.position.set(lx, 0.09, lz);
          grp.add(leg);
          legs.push(leg);
        });

        grp.add(torso, head, snout, tailBase, tailTip);
        grp.userData.legs = legs;
        return grp;
      }

      const sqBrown = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82 });
      const sqBelly = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.85 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), sqBrown);
      body.scale.set(0.9, 1.1, 1.25);
      body.position.set(0, 0.13, 0);
      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), sqBelly);
      belly.position.set(0, 0.12, 0.04);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), sqBrown);
      head.position.set(0, 0.22, 0.11);
      [-0.045, 0.045].forEach((ex) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), sqBrown);
        ear.position.set(ex, 0.29, 0.09);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), darkEyeMat);
        eye.position.set(ex * 1.3, 0.23, 0.17);
        grp.add(ear, eye);
      });
      const tailLower = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), sqBrown);
      tailLower.scale.set(0.85, 1.4, 0.9);
      tailLower.position.set(0, 0.20, -0.13);
      tailLower.rotation.x = -0.35;
      const tailUpper = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 10), sqBrown);
      tailUpper.position.set(0, 0.33, -0.10);
      grp.add(body, belly, head, tailLower, tailUpper);
      return grp;
    }

    function buildSurvivalForest3D() {
      while (worldGroup.children.length > 0) worldGroup.remove(worldGroup.children[0]);
      obstacles = [];
      bushes = [];
      wildlifeEntities = [];
      forestFoliageSwayList = [];
      stairWalkZones = [];
      stonePlatformColliders = [];

      const foliageAssets = getUnifiedOrganicFoliageAssets();
      const { turfTex, turfBumpTex, barkTex, stoneTex } = createTerrainAndBarkTextures();

      const floorGeo = new THREE.PlaneGeometry(WORLD_HALF_W * 2 + 24, WORLD_HALF_H * 2 + 24);
      floorGeo.rotateX(-Math.PI / 2);
      const floorMat = new THREE.MeshStandardMaterial({
        map: turfTex,
        bumpMap: turfBumpTex,
        bumpScale: 0.16,
        color: 0x8ea388,
        roughness: 0.92
      });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.receiveShadow = true;
      worldGroup.add(floorMesh);

      const cliffMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.94 });
      for (let x = -WORLD_HALF_W; x <= WORLD_HALF_W; x += 6.5) {
        [-WORLD_HALF_H - 0.8, WORLD_HALF_H + 0.8].forEach((cz) => {
          const cRock = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4 + (Math.abs(x) % 3) * 0.6, 0), cliffMat);
          cRock.position.set(x, 1.8, cz);
          cRock.scale.set(1.3, 1.1, 0.9);
          worldGroup.add(cRock);
        });
      }
      for (let z = -WORLD_HALF_H; z <= WORLD_HALF_H; z += 6.5) {
        [-WORLD_HALF_W - 0.8, WORLD_HALF_W + 0.8].forEach((cx) => {
          const cRock = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4 + (Math.abs(z) % 3) * 0.6, 0), cliffMat);
          cRock.position.set(cx, 1.8, z);
          cRock.scale.set(0.9, 1.1, 1.3);
          worldGroup.add(cRock);
        });
      }
      obstacles.push({ shape: "box", x: 0, z: -WORLD_HALF_H - 1.2, hx: WORLD_HALF_W + 8, hz: 3.0, rotY: 0, kind: "boundary_cliff" });
      obstacles.push({ shape: "box", x: 0, z: WORLD_HALF_H + 1.2, hx: WORLD_HALF_W + 8, hz: 3.0, rotY: 0, kind: "boundary_cliff" });
      obstacles.push({ shape: "box", x: -WORLD_HALF_W - 1.2, z: 0, hx: 3.0, hz: WORLD_HALF_H + 8, rotY: 0, kind: "boundary_cliff" });
      obstacles.push({ shape: "box", x: WORLD_HALF_W + 1.2, z: 0, hx: 3.0, hz: WORLD_HALF_H + 8, rotY: 0, kind: "boundary_cliff" });

      const segs = 180;
      const zMin = -WORLD_HALF_H - 12;
      const zMax = WORLD_HALF_H + 12;
      const waterVerts = [], waterUvs = [], waterIndices = [], bankVerts = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const z = zMin + t * (zMax - zMin);
        const cx = getRiverCenterX(z);
        const hw = getRiverHalfWidth(z);
        const bankOuter = hw + 1.65;
        waterVerts.push(cx - hw, 0.08, z, cx + hw, 0.08, z);
        waterUvs.push(0, t * 24, 1, t * 24);
        bankVerts.push(cx - bankOuter, 0.03, z, cx + bankOuter, 0.03, z);
        if (i < segs) {
          const row = i * 2;
          waterIndices.push(row, row + 1, row + 2, row + 1, row + 3, row + 2);
        }
      }
      const bankGeo = new THREE.BufferGeometry();
      bankGeo.setAttribute("position", new THREE.Float32BufferAttribute(bankVerts, 3));
      bankGeo.setIndex(waterIndices);
      bankGeo.computeVertexNormals();
      const bankMesh = new THREE.Mesh(bankGeo, new THREE.MeshStandardMaterial({ color: 0x3b2c1d, roughness: 0.95, side: THREE.DoubleSide }));
      bankMesh.receiveShadow = true;
      worldGroup.add(bankMesh);

      const wCan = document.createElement("canvas");
      wCan.width = 128; wCan.height = 128;
      const wCtx = wCan.getContext("2d");
      wCtx.fillStyle = "#0e4356";
      wCtx.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 128; y += 8) {
        wCtx.strokeStyle = y % 16 === 0 ? "rgba(186, 230, 253, 0.42)" : "rgba(56, 189, 248, 0.25)";
        wCtx.lineWidth = 1.8;
        wCtx.beginPath();
        for (let x = 0; x <= 128; x += 8) {
          const wy = y + Math.sin((x / 128) * Math.PI * 2) * 2.5;
          if (x === 0) wCtx.moveTo(x, wy); else wCtx.lineTo(x, wy);
        }
        wCtx.stroke();
      }
      const waterTex = new THREE.CanvasTexture(wCan);
      waterTex.wrapS = THREE.RepeatWrapping;
      waterTex.wrapT = THREE.RepeatWrapping;

      const waterGeo = new THREE.BufferGeometry();
      waterGeo.setAttribute("position", new THREE.Float32BufferAttribute(waterVerts, 3));
      waterGeo.setAttribute("uv", new THREE.Float32BufferAttribute(waterUvs, 2));
      waterGeo.setIndex(waterIndices);
      waterGeo.computeVertexNormals();
      riverWaterMat = new THREE.MeshStandardMaterial({
        map: waterTex, color: 0x0ea5e9, emissive: 0x082f49, emissiveIntensity: 0.35, roughness: 0.16, metalness: 0.45, side: THREE.DoubleSide
      });
      const riverMesh = new THREE.Mesh(waterGeo, riverWaterMat);
      riverMesh.receiveShadow = true;
      worldGroup.add(riverMesh);

      const landCausewayMat = new THREE.MeshStandardMaterial({
        map: turfTex,
        bumpMap: turfBumpTex,
        bumpScale: 0.14,
        color: 0x7b6a53,
        roughness: 0.94
      });
      const landPathGravelMat = new THREE.MeshStandardMaterial({
        map: stoneTex,
        color: 0x6b6359,
        roughness: 0.92
      });
      const pebbleStoneMat = new THREE.MeshStandardMaterial({
        map: stoneTex,
        color: 0x57534e,
        roughness: 0.9
      });

      for (const b of BRIDGES) {
        const bt = getBridgeTransform(b);
        const landBridgeGrp = new THREE.Group();
        landBridgeGrp.position.set(bt.cx, 0, bt.cz);
        landBridgeGrp.rotation.y = bt.rotY;

        const causewayLen = bt.deckHalfLen * 2 + 2.8;
        const causewayWidth = bt.walkHalfWidth * 2 + 1.4;

        const earthCauseway = new THREE.Mesh(
          new THREE.BoxGeometry(causewayLen, 0.24, causewayWidth),
          landCausewayMat
        );
        earthCauseway.position.set(0, 0.01, 0);
        earthCauseway.receiveShadow = true;
        landBridgeGrp.add(earthCauseway);

        const centerTrail = new THREE.Mesh(
          new THREE.BoxGeometry(causewayLen + 2.2, 0.04, causewayWidth * 0.68),
          landPathGravelMat
        );
        centerTrail.position.set(0, 0.125, 0);
        centerTrail.receiveShadow = true;
        landBridgeGrp.add(centerTrail);

        const stoneCount = 7;
        [-causewayWidth * 0.46, causewayWidth * 0.46].forEach((sz) => {
          for (let k = 0; k < stoneCount; k++) {
            const sx = -bt.deckHalfLen + (k / (stoneCount - 1)) * (bt.deckHalfLen * 2);
            const pebble = new THREE.Mesh(
              new THREE.DodecahedronGeometry(0.24 + (k % 2) * 0.06, 0),
              pebbleStoneMat
            );
            pebble.scale.set(1.2, 0.55, 1.0);
            pebble.position.set(sx, 0.14, sz);
            pebble.receiveShadow = true;
            landBridgeGrp.add(pebble);
          }
        });

        worldGroup.add(landBridgeGrp);
      }

      graveSites = [];
      const graveStoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x4b5563, roughness: 0.94 });
      const graveDarkStoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, color: 0x27272a, roughness: 0.96 });
      const graveSoilMat = new THREE.MeshStandardMaterial({ color: 0x261a11, roughness: 0.98 });
      const coffinWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2110, roughness: 0.88 });
      const ironFenceMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.82, roughness: 0.35 });

      GRAVES.forEach((gv, idx) => {
        const graveGrp = new THREE.Group();
        graveGrp.position.set(gv.x, 0, gv.z);
        graveGrp.rotation.y = gv.rotY;

        const mound = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 4.8), graveSoilMat);
        mound.position.y = 0.07;
        mound.receiveShadow = true;
        graveGrp.add(mound);

        const mainHeadstone = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.85, 0.34), graveStoneMat);
        mainHeadstone.position.set(0, 0.98, -1.75);
        mainHeadstone.castShadow = true;
        const headstoneArch = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.34, 16), graveStoneMat);
        headstoneArch.rotation.x = Math.PI / 2;
        headstoneArch.position.set(0, 1.9, -1.75);
        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.08), graveDarkStoneMat);
        crossV.position.set(0, 1.35, -1.55);
        const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.08), graveDarkStoneMat);
        crossH.position.set(0, 1.5, -1.55);
        graveGrp.add(mainHeadstone, headstoneArch, crossV, crossH);

        [-2.65, 2.65].forEach((fx) => {
          const sideRailTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 4.4), ironFenceMat);
          sideRailTop.position.set(fx, 0.88, -0.1);
          const sideRailBot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 4.4), ironFenceMat);
          sideRailBot.position.set(fx, 0.25, -0.1);
          graveGrp.add(sideRailTop, sideRailBot);
          for (let pz = -2.2; pz <= 2.0; pz += 0.52) {
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.96, 6), ironFenceMat);
            bar.position.set(fx, 0.52, pz);
            graveGrp.add(bar);
          }
          const cosR = Math.cos(gv.rotY), sinR = Math.sin(gv.rotY);
          obstacles.push({
            shape: "box",
            x: gv.x + fx * cosR - 0.1 * sinR,
            z: gv.z - fx * sinR - 0.1 * cosR,
            hx: 0.14,
            hz: 2.2,
            rotY: gv.rotY,
            kind: "grave_fence"
          });
        });

        const slots = [];
        const cosR = Math.cos(gv.rotY), sinR = Math.sin(gv.rotY);

        [-1.15, 1.15].forEach((sxLocal, sIdx) => {
          const coffinGrp = new THREE.Group();
          coffinGrp.position.set(sxLocal, 0.14, 0.15);

          const subStone = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.95, 0.2), graveStoneMat);
          subStone.position.set(0, 0.48, -1.25);
          subStone.castShadow = true;

          const baseBed = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.12, 2.15), graveDarkStoneMat);
          baseBed.position.set(0, 0.06, 0);
          const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 2.15), coffinWoodMat);
          wallL.position.set(-0.44, 0.24, 0);
          const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 2.15), coffinWoodMat);
          wallR.position.set(0.44, 0.24, 0);
          const wallHead = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.44, 0.14), coffinWoodMat);
          wallHead.position.set(0, 0.24, -1.02);
          const wallFoot = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.44, 0.14), coffinWoodMat);
          wallFoot.position.set(0, 0.24, 1.02);

          const lid = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.1, 2.1), graveStoneMat);
          lid.position.set(sIdx === 0 ? -0.32 : 0.32, 0.56, -0.05);
          lid.rotation.set(0.05, sIdx === 0 ? 0.24 : -0.24, sIdx === 0 ? 0.42 : -0.42);
          lid.castShadow = true;

          coffinGrp.add(subStone, baseBed, wallL, wallR, wallHead, wallFoot, lid);
          graveGrp.add(coffinGrp);

          const slotWorldX = gv.x + sxLocal * cosR + 0.15 * sinR;
          const slotWorldZ = gv.z - sxLocal * sinR + 0.15 * cosR;
          slots.push({
            slotIndex: sIdx,
            x: slotWorldX,
            z: slotWorldZ,
            rotY: gv.rotY,
            occupant: null
          });
        });

        worldGroup.add(graveGrp);
        graveSites.push({
          id: `grave_${idx}`,
          label: gv.label,
          x: gv.x,
          z: gv.z,
          rotY: gv.rotY,
          radius: 3.4,
          slots
        });
      });

      if (navGrid) {
        for (const gv of graveSites) {
          const cosR = Math.cos(gv.rotY);
          const sinR = Math.sin(gv.rotY);
          for (let lz = -3.8; lz <= 3.8; lz += 0.55) {
            for (let lx = -1.95; lx <= 1.95; lx += 0.55) {
              const wx = gv.x + lx * cosR + lz * sinR;
              const wz = gv.z - lx * sinR + lz * cosR;
              const c = Math.floor((wx + WORLD_HALF_W) / NAV_CELL);
              const r = Math.floor((wz + WORLD_HALF_H) / NAV_CELL);
              if (c >= 0 && c < navCols && r >= 0 && r < navRows) {
                navGrid[r * navCols + c] = 0;
              }
            }
          }
        }
      }

      const wreckX = 33.5, wreckZ = -6.5, wreckRotY = -0.28;
      const wreckGroup = new THREE.Group();
      wreckGroup.position.set(wreckX, 0, wreckZ);
      wreckGroup.rotation.y = wreckRotY;

      const hullWhite = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.45, roughness: 0.45 });
      const hullStripe = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.42, roughness: 0.45 });
      const rustMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, metalness: 0.35, roughness: 0.85 });
      const sootMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.95 });
      const interiorDark = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.92, roughness: 0.12 });
      const gearSteel = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.85, roughness: 0.35 });

      const frontHull = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.98, 9.6, 22), hullWhite);
      frontHull.rotation.z = Math.PI / 2;
      frontHull.position.set(-2.4, 1.5, 0);
      frontHull.castShadow = true;

      const noseCone = new THREE.Mesh(new THREE.SphereGeometry(1.9, 20, 16), hullWhite);
      noseCone.scale.set(1.55, 0.94, 0.94);
      noseCone.position.set(-7.1, 1.38, 0);

      const stripeBand = new THREE.Mesh(new THREE.CylinderGeometry(1.93, 2.01, 9.2, 22), hullStripe);
      stripeBand.rotation.z = Math.PI / 2;
      stripeBand.position.set(-2.4, 1.5, 0);

      for (let s = 0; s < 5; s++) {
        const seam = new THREE.Mesh(new THREE.TorusGeometry(1.96, 0.02, 6, 24), interiorDark);
        seam.rotation.y = Math.PI / 2;
        seam.position.set(-6.0 + s * 1.8, 1.5, 0);
        wreckGroup.add(seam);
      }

      const rustPatch = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 3.96), rustMat);
      rustPatch.position.set(-1.5, 1.1, 0);
      rustPatch.rotation.z = 0.08;

      const scorchMark = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 1.65), sootMat);
      scorchMark.position.set(-2.8, 0.72, 3.9);

      [-0.58, 0.58].forEach((wz) => {
        const cockpitGlass = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.48), glassMat);
        cockpitGlass.position.set(-7.6, 2.05, wz);
        cockpitGlass.rotation.z = -0.35;
        wreckGroup.add(cockpitGlass);
      });

      for (let w = 0; w < 9; w++) {
        const wx = -5.6 + w * 0.88;
        [-1.92, 1.92].forEach((wz, sIdx) => {
          if (w === 3 && sIdx === 0) return;
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.12), glassMat);
          win.position.set(wx, 1.82, wz);
          wreckGroup.add(win);
        });
      }

      const leftWing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 9.2), hullWhite);
      leftWing.position.set(-1.6, 1.15, 5.2);
      leftWing.rotation.set(0.14, -0.22, 0.1);

      const rightWing = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.22, 7.6), hullWhite);
      rightWing.position.set(-0.9, 0.92, -4.5);
      rightWing.rotation.set(-0.18, 0.26, -0.14);

      const engineL = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.72, 2.3, 18), interiorDark);
      engineL.rotation.z = Math.PI / 2;
      engineL.position.set(-3.1, 0.78, 4.6);

      const engineR = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.7, 2.1, 18), interiorDark);
      engineR.rotation.z = Math.PI / 2;
      engineR.position.set(-2.4, 0.72, -3.9);

      const gearStrutL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 1.15, 8), gearSteel);
      gearStrutL.position.set(-2.2, 0.45, 2.2);
      gearStrutL.rotation.z = 0.42;

      const tailFin = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.6, 0.26), hullStripe);
      tailFin.position.set(5.6, 2.6, 0.6);
      tailFin.rotation.z = -0.32;

      const tailHoriz = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 3.6), hullWhite);
      tailHoriz.position.set(5.8, 1.45, 0.6);
      tailHoriz.rotation.y = 0.15;

      const beaconLight = new THREE.PointLight(0xef4444, 3.2, 20);
      beaconLight.position.set(-1.5, 3.8, 0);
      wreckGroup.add(
        frontHull, noseCone, stripeBand, rustPatch, scorchMark, leftWing, rightWing,
        engineL, engineR, gearStrutL, tailFin, tailHoriz, beaconLight
      );
      wreckGroup.userData.beaconLight = beaconLight;
      worldGroup.add(wreckGroup);

      const addWreckCollider = (lx, lz, hx, hz, localRotY = 0) => {
        const cosR = Math.cos(wreckRotY), sinR = Math.sin(wreckRotY);
        const wx = wreckX + lx * cosR + lz * sinR;
        const wz = wreckZ - lx * sinR + lz * cosR;
        obstacles.push({ shape: "box", x: wx, z: wz, hx, hz, rotY: wreckRotY + localRotY, kind: "wreck", mesh: wreckGroup });
      };
      addWreckCollider(-2.6, 0, 5.2, 1.85, 0);
      addWreckCollider(-1.8, 5.1, 1.65, 4.3, -0.22);
      addWreckCollider(-0.9, -4.4, 1.5, 3.5, 0.26);

      const sharedMats = {
        barkSpruce: new THREE.MeshStandardMaterial({ map: barkTex, color: 0x4d3322, roughness: 0.92 }),
        barkBroad: new THREE.MeshStandardMaterial({ map: barkTex, color: 0x6b5d52, roughness: 0.9 }),
        barkAncient: new THREE.MeshStandardMaterial({ map: barkTex, color: 0x3b281c, roughness: 0.94 })
      };
      const sharedGeos = {
        trunkGeo: new THREE.CylinderGeometry(0.18, 0.30, 3.6, 10),
        rootGeo: new THREE.BoxGeometry(0.14, 0.28, 0.72),
        limbGeo: new THREE.CylinderGeometry(0.04, 0.08, 1.0, 6)
      };

      let placedTrees = 0, attempts = 0;
      while (placedTrees < 265 && attempts < 1900) {
        attempts++;
        const tx = -WORLD_HALF_W + 4.5 + Math.random() * (WORLD_HALF_W * 2 - 9);
        const tz = -WORLD_HALF_H + 4.5 + Math.random() * (WORLD_HALF_H * 2 - 9);
        if (isNonSoilZone(tx, tz, 2.2)) continue;
        if (BRIDGES.some((b) => Math.hypot(tx - getRiverCenterX(b.z), tz - b.z) < 9.5)) continue;
        if (obstacles.some((o) => o.kind === "tree" && Math.hypot(o.x - tx, o.z - tz) < 3.2)) continue;

        let biome = "mixed";
        if (tx < -12 && tz < -6) biome = "spruce";
        else if (tx > 12 && tz < -6) biome = "broadleaf";
        else if (tx < -12 && tz > 6) biome = "ancient";
        else biome = "mixed";

        placedTrees++;
        const sc = (biome === "ancient" ? 1.05 : 0.82) + Math.random() * 0.55;
        const { tree, swayGroup } = createEcoZonedTreeGroup(biome, placedTrees, sc, sharedMats, sharedGeos, foliageAssets);
        tree.position.set(tx, 0, tz);
        worldGroup.add(tree);

        forestFoliageSwayList.push({
          mesh: swayGroup,
          x: tx, z: tz,
          phase: Math.random() * Math.PI * 2,
          freq: 1.1 + Math.random() * 0.8,
          amp: 0.022 + Math.random() * 0.02
        });
        obstacles.push({ shape: "circle", x: tx, z: tz, r: 0.58 * sc, kind: "tree" });
      }

      const grassCount = 3200;
      const grassInst = new THREE.InstancedMesh(foliageAssets.crossedGrassGeo, foliageAssets.crossedGrassMat, grassCount);
      grassInst.receiveShadow = true;

      const dummy = new THREE.Object3D();
      const tmpColor = new THREE.Color();
      const grassPalette = [0xffffff, 0xe8f5e3, 0xd8edd2];
      let placedGrass = 0, gTries = 0;
      while (placedGrass < grassCount && gTries < grassCount * 6) {
        gTries++;
        const gx = -WORLD_HALF_W + 2.5 + Math.random() * (WORLD_HALF_W * 2 - 5);
        const gz = -WORLD_HALF_H + 2.5 + Math.random() * (WORLD_HALF_H * 2 - 5);
        if (isNonSoilZone(gx, gz, 0.4)) continue;
        dummy.position.set(gx, 0, gz);
        dummy.rotation.set((Math.random() - 0.5) * 0.14, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.14);
        const gs = 0.82 + Math.random() * 0.78;
        dummy.scale.set(gs * 1.15, gs, gs * 1.15);
        dummy.updateMatrix();
        grassInst.setMatrixAt(placedGrass, dummy.matrix);
        tmpColor.setHex(grassPalette[placedGrass % grassPalette.length]);
        grassInst.setColorAt(placedGrass, tmpColor);
        placedGrass++;
      }
      grassInst.count = placedGrass;
      grassInst.instanceMatrix.needsUpdate = true;
      if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
      worldGroup.add(grassInst);

      let placedBushes = 0, bTries = 0;
      while (placedBushes < 95 && bTries < 1300) {
        bTries++;
        const bx = -WORLD_HALF_W + 4.5 + Math.random() * (WORLD_HALF_W * 2 - 9);
        const bz = -WORLD_HALF_H + 4.5 + Math.random() * (WORLD_HALF_H * 2 - 9);
        if (isNonSoilZone(bx, bz, 0.9)) continue;
        if (bushes.some((existing) => Math.hypot(existing.x - bx, existing.z - bz) < 5.5)) continue;

        const isDense = (placedBushes % 3 === 0);
        const bScale = (isDense ? 1.12 : 0.86) + Math.random() * 0.28;
        const bushGroup = new THREE.Group();
        bushGroup.position.set(bx, 0, bz);

        const cloudBush = foliageAssets.buildFluffyFoliageBall(bScale, placedBushes, true);
        cloudBush.position.set(0, 0.44 * bScale, 0);
        bushGroup.add(cloudBush);

        worldGroup.add(bushGroup);
        forestFoliageSwayList.push({
          mesh: bushGroup,
          x: bx, z: bz,
          phase: Math.random() * Math.PI * 2,
          freq: 1.6 + Math.random() * 1.1,
          amp: 0.032 + Math.random() * 0.025
        });
        bushes.push({ x: bx, z: bz, r: 1.75 * bScale, isDense });
        placedBushes++;
      }

      const animalSpecs = ["rabbit", "bird", "squirrel", "deer", "fox", "rabbit", "bird", "deer", "bird", "rabbit", "fox", "squirrel"];
      animalSpecs.forEach((kind, idx) => {
        let ax = -74 + ((idx * 29) % 148);
        let az = -52 + ((idx * 31) % 104);
        if (isNonSoilZone(ax, az, 2.5)) ax += 13.5;
        const aGrp = createWildlifeMesh3D(kind);
        aGrp.position.set(ax, 0, az);
        worldGroup.add(aGrp);
        wildlifeEntities.push({
          kind, grp: aGrp, x: ax, z: az, y: 0,
          rotY: Math.random() * Math.PI * 2, stateTimer: 1 + Math.random() * 2,
          fleeTimer: 0, flyHeight: 0, animPhase: Math.random() * Math.PI * 2
        });
      });

      buildNavigationGrid();
    }

    function createGroundItemMesh(itemId, gx, gz) {
      const grp = new THREE.Group();
      grp.position.set(gx, 0, gz);
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.42), new THREE.MeshStandardMaterial({ color: 0x3f2e1e, roughness: 0.85 }));
      crate.position.y = 0.17;
      grp.add(crate);

      const colorMap = { cloak: 0x38bdf8, copter: 0xfbbf24, supau: 0x0284c7, medkit: 0xdc2626, bagua: 0xfef08a };
      const propMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.32, 8),
        new THREE.MeshStandardMaterial({ color: colorMap[itemId] || 0x22c55e, emissive: colorMap[itemId] || 0x15803d, emissiveIntensity: 0.45 })
      );
      propMesh.position.y = 0.48;
      grp.add(propMesh);
      propFxGroup.add(grp);
      groundItems.push({ id: itemId, x: gx, z: gz, collected: false, grp, propMesh });
    }

    function spawnWorldItems() {
      groundItems = [];
    }

    function spawnRunnerFootprint(x, z, rotY) {
      const fpGeo = new THREE.PlaneGeometry(0.22, 0.42);
      fpGeo.rotateX(-Math.PI / 2);
      const fpMat = new THREE.MeshBasicMaterial({ color: 0x111815, transparent: true, opacity: 0.72, depthWrite: false });
      const mesh = new THREE.Mesh(fpGeo, fpMat);
      mesh.position.set(x, 0.04, z);
      mesh.rotation.y = rotY;
      propFxGroup.add(mesh);
      footprints.push({ x, z, mesh, life: 9.0, maxLife: 9.0 });
    }

    function spawnWolfPawPrint(x, z, rotY) {
      const pawGeo = new THREE.CircleGeometry(0.22, 10);
      pawGeo.rotateX(-Math.PI / 2);
      const pawMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.85, depthWrite: false });
      const mesh = new THREE.Mesh(pawGeo, pawMat);
      mesh.position.set(x, 0.05, z);
      mesh.rotation.y = rotY;
      propFxGroup.add(mesh);
      wolfTracks.push({ x, z, mesh, life: 11.0, maxLife: 11.0 });
    }

    function pickRandomBeaconSpot(zoneCfg, usedSpots) {
      for (let tries = 0; tries < 140; tries++) {
        const minX = Math.max(-PLAYABLE_MAX_X + 6, zoneCfg.xMin);
        const maxX = Math.min(PLAYABLE_MAX_X - 6, zoneCfg.xMax);
        const minZ = Math.max(-PLAYABLE_MAX_Z + 6, zoneCfg.zMin);
        const maxZ = Math.min(PLAYABLE_MAX_Z - 6, zoneCfg.zMax);
        const rx = minX + Math.random() * Math.max(4, maxX - minX);
        const rz = minZ + Math.random() * Math.max(4, maxZ - minZ);
        if (isNonSoilZone(rx, rz, 2.2)) continue;
        if (isWorldPointBlocked(rx, rz, 1.1)) continue;
        if (usedSpots.some((u) => Math.hypot(u.x - rx, u.z - rz) < 22)) continue;
        return { x: rx, z: rz };
      }
      return { x: zoneCfg.fallbackX, z: zoneCfg.fallbackZ };
    }

    function spawnRadioBeacons() {
      radioBeacons = [];
      const zonePool = [
        { xMin: -90, xMax: -22, zMin: -60, zMax: -12, fallbackX: -52.0, fallbackZ: -36.0, label: "西北林區無線電塔", labelEn: "NW Forest Radio Beacon" },
        { xMin: -90, xMax: -22, zMin: 12,  zMax: 60,  fallbackX: -54.0, fallbackZ: 28.0,  label: "西南林區無線電塔", labelEn: "SW Forest Radio Beacon" },
        { xMin: 22,  xMax: 90,  zMin: -60, zMax: -16, fallbackX: 52.0,  fallbackZ: -34.0, label: "東北林區無線電塔", labelEn: "NE Forest Radio Beacon" },
        { xMin: 22,  xMax: 90,  zMin: 12,  zMax: 60,  fallbackX: 51.0,  fallbackZ: 36.0,  label: "東南林區無線電塔", labelEn: "SE Forest Radio Beacon" },
        { xMin: -16, xMax: 16,  zMin: -56, zMax: 56,  fallbackX: -4.5,  fallbackZ: 22.0,  label: "河畔荒野無線電塔", labelEn: "Riverside Wild Radio Beacon" }
      ];
      const shuffledZones = zonePool.slice().sort(() => Math.random() - 0.5).slice(0, 3);
      const chosenSpots = [];
      const beaconSpots = shuffledZones.map((zc) => {
        const pt = pickRandomBeaconSpot(zc, chosenSpots);
        chosenSpots.push(pt);
        return { x: pt.x, z: pt.z, label: zc.label, labelEn: zc.labelEn };
      });

      const baseMat = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.75, roughness: 0.4 });
      const amberMat = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x92400e, emissiveIntensity: 0.5 });

      beaconSpots.forEach((sp, idx) => {
        const grp = new THREE.Group();
        grp.position.set(sp.x, 0, sp.z);

        const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.75), baseMat);
        pedestal.position.y = 0.52;
        pedestal.castShadow = true;

        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.42, 0.12), amberMat);
        panel.position.set(0, 0.72, 0.36);

        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 2.35, 8), baseMat);
        mast.position.set(0, 2.15, -0.15);

        const beaconLightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const beaconBulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), beaconLightMat);
        beaconBulb.position.set(0, 3.38, -0.15);

        grp.add(pedestal, panel, mast, beaconBulb);
        propFxGroup.add(grp);

        radioBeacons.push({
          id: `beacon_${idx}`,
          x: sp.x,
          z: sp.z,
          label: sp.label,
          labelEn: sp.labelEn,
          progress: 0,
          maxProgress: 3.0,
          completed: false,
          grp,
          bulb: beaconBulb,
          bulbMat: beaconLightMat
        });
      });
    }

    function spawnCrowFlocks() {
      crowFlocks = [];
      const flockCenters = [
        { x: -24, z: -30 }, { x: 24, z: -32 }, { x: -28, z: 24 },
        { x: 26, z: 28 },   { x: -72, z: -10 }, { x: 72, z: -20 },
        { x: -16, z: 54 },  { x: 18, z: -54 }
      ];
      const crowBodyMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.75 });
      const crowWingMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.7 });

      flockCenters.forEach((fc) => {
        const grp = new THREE.Group();
        grp.position.set(fc.x, 0, fc.z);
        const birds = [];
        for (let i = 0; i < 4; i++) {
          const bGrp = new THREE.Group();
          const ang = (i / 4) * Math.PI * 2;
          bGrp.position.set(Math.cos(ang) * 0.75, 0.14, Math.sin(ang) * 0.75);
          bGrp.rotation.y = ang + 1.2;

          const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), crowBodyMat);
          body.scale.set(0.85, 0.85, 1.45);
          const lWing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.12), crowWingMat);
          lWing.position.set(-0.12, 0.03, 0);
          const rWing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.12), crowWingMat);
          rWing.position.set(0.12, 0.03, 0);
          bGrp.add(body, lWing, rWing);
          grp.add(bGrp);
          birds.push({ mesh: bGrp, lWing, rWing, baseAng: ang });
        }
        propFxGroup.add(grp);
        crowFlocks.push({
          x: fc.x,
          z: fc.z,
          grp,
          birds,
          alertTimer: 0,
          cooldown: 0,
          alertBannerTimer: 0
        });
      });
    }

    function triggerAirdropSupplyCrate() {
      const candidates = [
        { x: -30, z: -12 }, { x: 20, z: 18 }, { x: -20, z: 32 },
        { x: 28, z: -34 },  { x: -42, z: 6 }, { x: 60, z: -10 }
      ];
      let spot = candidates[Math.floor(Math.random() * candidates.length)];
      for (const c of candidates) {
        if (!isWorldPointBlocked(c.x, c.z, 1.0)) {
          spot = c;
          break;
        }
      }
      const rarePool = ["bagua", "cloak", "copter", "medkit", "supau"];
      const shuffledPool = rarePool.slice().sort(() => Math.random() - 0.5);
      const dropItems = shuffledPool.slice(0, 3);

      const grp = new THREE.Group();
      grp.position.set(spot.x, 16.0, spot.z);

      const crateMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.75, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x15803d, emissive: 0x064e3b, roughness: 0.5 })
      );
      crateMesh.position.y = 0.38;
      crateMesh.castShadow = true;

      const chuteMesh = new THREE.Mesh(
        new THREE.SphereGeometry(1.45, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, side: THREE.DoubleSide, roughness: 0.85 })
      );
      chuteMesh.position.y = 2.6;

      grp.add(crateMesh, chuteMesh);
      propFxGroup.add(grp);

      airdropCrates.push({
        x: spot.x,
        z: spot.z,
        y: 16.0,
        landed: false,
        opened: false,
        items: dropItems,
        grp,
        chuteMesh,
        smokeTimer: 0
      });

      sound.fx(320, 640, 0.45, "triangle", 0.55);
      const isEn = currentLang === "en";
      document.getElementById("battleTipBanner").textContent = isEn
        ? `🪂 AIRDROP INBOUND! A supply crate carrying 3 items is landing near (${Math.round(spot.x)}, ${Math.round(spot.z)})!`
        : `🪂 空投緊急補給箱已空降！內含 3 件稀有物資的補給箱正降落在森林中！`;
    }

    function activateKillerRadarSkill(killerActor) {
      if (!killerActor || killerActor.side !== "killer" || killerActor.caught || !killerReleased || (killerActor.radarCd || 0) > 0 || (killerActor.skillSilenceTimer || 0) > 0) return;
      killerActor.radarCd = 120.0;
      killerActor.radarTimer = 3.0;
      spawnGlowRingPulse(killerActor.x, killerActor.z, 0x38bdf8, 6.5, 0.75);
      sound.fx(520, 1080, 0.32, "sine", 0.55);
      if (killerActor.isPlayer) {
        document.getElementById("radarMinimapPanel").style.display = "block";
        document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? "📡 Radar Scan Active! All survivor positions are revealed on the top-right minimap for 3s!"
          : "📡 已啟動「雷達偵測」！右上角小地圖已標示所有逃生者位置（持續 3 秒）！";
      }
    }

    function renderRadarMinimap(killerActor) {
      const panel = document.getElementById("radarMinimapPanel");
      if (!panel) return;
      if (!killerActor || killerActor.side !== "killer" || (killerActor.radarTimer || 0) <= 0 || !running) {
        panel.style.display = "none";
        return;
      }
      panel.style.display = "block";
      const timerEl = document.getElementById("radarTimerBadge");
      if (timerEl) timerEl.textContent = `${killerActor.radarTimer.toFixed(1)}s`;

      const can = document.getElementById("radarMinimapCanvas");
      if (!can) return;
      const ctx = can.getContext("2d");
      const w = can.width;
      const h = can.height;

      const toMapX = (wx) => ((wx + WORLD_HALF_W) / (WORLD_HALF_W * 2)) * w;
      const toMapY = (wz) => ((wz + WORLD_HALF_H) / (WORLD_HALF_H * 2)) * h;

      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = "#0b1711";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= w; gx += 30) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      for (let gy = 0; gy <= h; gy += 30) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }

      ctx.strokeStyle = "rgba(14, 165, 233, 0.55)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      for (let wz = -WORLD_HALF_H; wz <= WORLD_HALF_H; wz += 4) {
        const mx = toMapX(getRiverCenterX(wz));
        const my = toMapY(wz);
        if (wz === -WORLD_HALF_H) ctx.moveTo(mx, my);
        else ctx.lineTo(mx, my);
      }
      ctx.stroke();

      ctx.fillStyle = "#b45309";
      for (const b of BRIDGES) {
        const bx = toMapX(getRiverCenterX(b.z));
        const by = toMapY(b.z);
        ctx.fillRect(bx - 8, by - 3, 16, 6);
      }

      ctx.fillStyle = "#6b7280";
      for (const gv of GRAVES) {
        ctx.fillRect(toMapX(gv.x) - 3, toMapY(gv.z) - 3, 6, 6);
      }

      const pulse = 3.6 + Math.sin(performance.now() * 0.014) * 1.2;
      for (const s of actors) {
        if (s.side !== "survivor" || s.caught || s.isGhost) continue;
        const sx = toMapX(s.x);
        const sy = toMapY(s.z);

        ctx.strokeStyle = "rgba(239, 68, 68, 0.5)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(sx, sy, pulse + 2.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(sx, sy, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }

      const kx = toMapX(killerActor.x);
      const ky = toMapY(killerActor.z);
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(-killerActor.rotY + Math.PI);
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(0, -5.5);
      ctx.lineTo(4.2, 4.5);
      ctx.lineTo(-4.2, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 解除獸醫的動物擬態並變回原形（受殺人魔本體或技能影響時觸發）
    function breakAnimalMimicIfActive(s, reasonTextZh = "", reasonTextEn = "") {
      if (!s || (s.animalMimicTimer || 0) <= 0) return false;
      s.animalMimicTimer = 0;
      s.mimicAnimalKind = null;
      spawnGlowRingPulse(s.x, s.z, 0x2dd4bf, 3.0, 0.55);
      sound.fx(420, 190, 0.22, "triangle", 0.5);
      if (s.isPlayer) {
        document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? (reasonTextEn || "🐾 Hit by killer! Your Animal Mimicry broke and you reverted to human form!")
          : (reasonTextZh || "🐾 遭到殺人魔波及！「動物擬態」已被解除並變回原形！");
      }
      return true;
    }

    function getAnimalDisplayName(kind) {
      const isEn = currentLang === "en";
      const mapZh = { rabbit: "野兔", bird: "藍雀", squirrel: "松鼠", deer: "梅花鹿", fox: "赤狐" };
      const mapEn = { rabbit: "Wild Rabbit", bird: "Forest Bluebird", squirrel: "Tree Squirrel", deer: "Sika Deer", fox: "Red Fox" };
      return isEn ? (mapEn[kind] || "Wild Animal") : (mapZh[kind] || "森林小動物");
    }

    function convertSurvivorToGhost(s) {
      if (!s || s.isGhost) return;
      if (s.hidingInGrave) exitGraveHiding(s, false);
      s.caught = true;
      s.downedTimer = 0;
      s.isGhost = true;
      s.isCrouching = false;
      s.treeMimicTimer = 0;
      s.animalMimicTimer = 0;
      s.trappedTimer = 0;
      s.webbedTimer = 0;
      s.chainedTimer = 0;
      if (s.isPlayer) {
        document.getElementById("btnCrouchToggle").style.display = "none";
        document.getElementById("btnSkillE").style.display = "none";
        document.getElementById("btnSkillSpace").style.display = "none";
        document.getElementById("invDivider").style.display = "none";
        document.getElementById("btnInvSlot0").style.display = "none";
        document.getElementById("btnGhostCycle").style.display = "flex";
        document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? "You entered Ghost Spectator Mode! Fly through walls with WASD / Walking Pad · Press [Tab] to cycle players"
          : "你已進入幽靈觀戰模式！WASD / 左下搖桿穿牆自由飛行 · 按 [Tab] 切換跟隨其他玩家";
      }
    }

    function handleKillerStrikeSurvivor(k, s) {
      if (!s || s.side !== "survivor" || s.isGhost) return;
      if ((s.barbieWardTimer || 0) > 0) {
        spawnGlowRingPulse(s.x, s.z, 0xf472b6, 2.8, 0.45);
        sound.playSkillCue("doll_toss", s.x, s.z, player ? player.x : s.x, player ? player.z : s.z);
        return;
      }
      // 獸醫在動物擬態狀態下被殺人魔本體碰撞擊中：解除擬態變回原形並正常承受傷害
      breakAnimalMimicIfActive(
        s,
        "🐾 被殺人魔本體碰到了！「動物擬態」解除變回原形並受到攻擊！",
        "🐾 Touched by the killer! Animal Mimicry broke and you took the hit!"
      );
      if (s.shield > 0) {
        s.shield = 0;
        const pushAng = Math.atan2(s.x - k.x, s.z - k.z);
        s.x += Math.sin(pushAng) * 2.2;
        s.z += Math.cos(pushAng) * 2.2;
        resolveWorldCollision(s, s.x, s.z);
        k.attackRecoveryTimer = 1.2;
        sound.fx(280, 140, 0.22, "triangle", 0.55);
        return;
      }

      if (s.hidingInGrave) exitGraveHiding(s, false);
      s.isCrouching = false;
      s.treeMimicTimer = 0;
      s.animalMimicTimer = 0;
      k.rig.actionType = "slash_lunge";
      k.rig.actionTimer = 0.5;
      k.attackRecoveryTimer = 1.85;

      const aliveMates = actors.filter((m) => m !== s && m.side === "survivor" && !m.caught && !m.isGhost);
      const isFatalHit = !(!s.caught && (s.rescueCount || 0) < 1 && aliveMates.length > 0);
      sound.playSurvivorRoleScream(
        s.hero.id,
        s.x,
        s.z,
        player ? player.x : s.x,
        player ? player.z : s.z,
        isFatalHit
      );

      if (!isFatalHit) {
        s.caught = true;
        s.downedTimer = 20.0;
        spawnGlowRingPulse(s.x, s.z, 0xef4444, 3.2, 0.65);
        const isEn = currentLang === "en";
        if (s.isPlayer) {
          document.getElementById("battleTipBanner").textContent = isEn
            ? "🩸 DOWNED! Crawl away and wait for a teammate to press [F] to rescue you within 20s!"
            : "🩸 你已重傷倒地！可緩慢爬行，20 秒內等待隊友靠近按 [F] 扶起救援！";
        } else if (k.isPlayer) {
          document.getElementById("battleTipBanner").textContent = isEn
            ? `🩸 Downed [${s.name}]! Watch out for teammates coming to rescue within 20s!`
            : `🩸 已擊倒【${s.name}】（20 秒瀕死倒數）！留意前來救援的其他逃生者！`;
        } else if (player && player.side === "survivor" && !player.caught && !player.isGhost) {
          document.getElementById("battleTipBanner").textContent = isEn
            ? `🆘 Teammate [${s.name}] is downed! Approach and press [F] within 20s to rescue!`
            : `🆘 隊友【${s.name}】重傷倒地！快靠近按 [F] 扶起救援（剩餘 20 秒）！`;
        }
      } else {
        convertSurvivorToGhost(s);
      }
    }

    function cycleGhostSpectateTarget() {
      if (!player || !player.isGhost) return;
      const candidates = actors.filter((a) => a !== player && !a.isGhost && !a.caught);
      if (candidates.length === 0) return;
      spectateTargetIdx = (spectateTargetIdx + 1) % candidates.length;
      const target = candidates[spectateTargetIdx];
      player.x = target.x;
      player.z = target.z + 2.5;
      pointerTarget = null;
      document.getElementById("battleTipBanner").textContent = currentLang === "en"
        ? `Spectating [${target.name}] (Move anytime to fly freely)`
        : `幽靈觀戰視角已切換至【${target.name}】（可隨時脫離自由穿牆飛行）`;
    }

    function findNearbyGrave(actor) {
      if (!actor || actor.side !== "survivor" || actor.caught || actor.isGhost) return null;
      let bestGrave = null;
      let bestDist = 3.5;
      for (const gv of graveSites) {
        const hasFreeSlot = gv.slots.some((sl) => !sl.occupant || sl.occupant.caught || sl.occupant.isGhost || sl.occupant.hidingInGrave !== gv);
        if (!hasFreeSlot) continue;
        const d = Math.hypot(actor.x - gv.x, actor.z - gv.z);
        if (d <= bestDist) {
          bestDist = d;
          bestGrave = gv;
        }
      }
      return bestGrave;
    }

    function enterGraveHiding(actor, graveSite) {
      if (!actor || actor.side !== "survivor" || actor.caught || actor.isGhost || actor.hidingInGrave || !graveSite) return false;
      const freeSlot = graveSite.slots.find((sl) => !sl.occupant || sl.occupant.caught || sl.occupant.isGhost || sl.occupant.hidingInGrave !== graveSite);
      if (!freeSlot) return false;
      if (actor.isPlayer) pointerTarget = null;
      freeSlot.occupant = actor;
      actor.hidingInGrave = graveSite;
      actor.graveSlot = freeSlot;
      actor.graveHideDuration = 0;
      actor.x = freeSlot.x;
      actor.z = freeSlot.z;
      actor.rotY = freeSlot.rotY;
      actor.isCrouching = false;
      actor.treeMimicTimer = 0;
      actor.animalMimicTimer = 0;
      sound.fx(160, 95, 0.25, "sine", 0.42);
      if (actor.isPlayer) {
        document.getElementById("btnCrouchToggle").classList.remove("active-toggle");
        document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? `⚰️ Hidden inside [${tGraveLabel(graveSite)}] (invisible to killers)! Press [F] or move to exit`
          : `⚰️ 已躺進【${tGraveLabel(graveSite)}】隱藏中（殺人魔無法發現）！按 [F] 或移動即可起身離開`;
      }
      return true;
    }

    function exitGraveHiding(actor, announce = true) {
      if (!actor || !actor.hidingInGrave) return;
      const gv = actor.hidingInGrave;
      if (actor.graveSlot && actor.graveSlot.occupant === actor) {
        actor.graveSlot.occupant = null;
      }
      const exitDist = 1.65;
      const candX = actor.x + Math.sin(gv.rotY) * exitDist;
      const candZ = actor.z + Math.cos(gv.rotY) * exitDist;
      if (!isWorldPointBlocked(candX, candZ, 0.45)) {
        actor.x = candX;
        actor.z = candZ;
      }
      actor.hidingInGrave = null;
      actor.graveSlot = null;
      actor.graveHideDuration = 0;
      sound.fx(210, 320, 0.2, "sine", 0.38);
      if (actor.isPlayer && announce) {
        document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? "Exited the grave coffin; stealth disabled!"
          : "已離開墳墓棺木，解除隱藏狀態！";
      }
    }

    function findNearbyTrappedMate(actor) {
      if (!actor || actor.side !== "survivor" || actor.caught || actor.isGhost) return null;
      let best = null, bestD = 2.6;
      for (const m of actors) {
        if (m !== actor && m.side === "survivor" && !m.isGhost &&
            ((m.caught && (m.downedTimer || 0) > 0) ||
             (!m.caught && ((m.chainedTimer || 0) > 0 || m.trappedTimer > 0 || (m.webbedTimer || 0) > 0)))) {
          const d = Math.hypot(actor.x - m.x, actor.z - m.z);
          if (d < bestD) { bestD = d; best = m; }
        }
      }
      return best;
    }

    function findNearbyRadioBeacon(actor) {
      if (!actor || actor.side !== "survivor" || actor.caught || actor.isGhost) return null;
      for (const bc of radioBeacons) {
        if (!bc.completed && Math.hypot(actor.x - bc.x, actor.z - bc.z) <= 3.8) {
          return bc;
        }
      }
      return null;
    }

    function completeRadioBeaconCalibration(bc) {
      if (!bc || bc.completed) return;
      bc.completed = true;
      bc.progress = bc.maxProgress;
      if (bc.bulbMat) bc.bulbMat.color.setHex(0x22c55e);
      timeLeft = Math.max(15, timeLeft - 45);
      spawnGlowRingPulse(bc.x, bc.z, 0x22c55e, 6.2, 0.85);
      sound.fx(620, 1180, 0.35, "sine", 0.65);
      if (player && player.side === "survivor") {
        document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? "📡 Radio Tower Activated! Rescue countdown reduced by 45 seconds!"
          : "📡 無線電塔已啟動！救援抵達倒數大幅縮短 45 秒！";
      }
    }

    function tryPickupNearbyItem() {
      if (!player || player.caught || player.isGhost || player.side === "killer") return;
      if (player.hidingInGrave) {
        exitGraveHiding(player, true);
        return;
      }
      const trappedMate = findNearbyTrappedMate(player);
      if (trappedMate) {
        if (trappedMate.caught && (trappedMate.downedTimer || 0) > 0) {
          trappedMate.caught = false;
          trappedMate.downedTimer = 0;
          trappedMate.rescueCount = (trappedMate.rescueCount || 0) + 1;
          trappedMate.injuredCount = 1;
          spawnGlowRingPulse(trappedMate.x, trappedMate.z, 0x22c55e, 3.4, 0.65);
          sound.fx(460, 920, 0.28, "sine", 0.6);
          document.getElementById("battleTipBanner").textContent = currentLang === "en"
            ? `🆘 Rescued downed teammate [${trappedMate.name}] back onto their feet!`
            : `🆘 成功扶起倒地隊友【${trappedMate.name}】！快一起撤離！`;
          return;
        }
        trappedMate.chainedTimer = 0;
        trappedMate.trappedTimer = 0;
        trappedMate.webbedTimer = 0;
        spawnGlowRingPulse(trappedMate.x, trappedMate.z, 0x22c55e, 2.8, 0.55);
        sound.fx(420, 840, 0.22, "sine", 0.55);
        document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? `Freed teammate [${trappedMate.name}] from restraints!`
          : `已協助【${trappedMate.name}】掙脫束縛！`;
        return;
      }
      if (nearestBeacon && !nearestBeacon.completed) {
        nearestBeacon.progress = Math.min(nearestBeacon.maxProgress, nearestBeacon.progress + 1.25);
        spawnGlowRingPulse(nearestBeacon.x, nearestBeacon.z, 0xfbbf24, 3.2, 0.55);
        sound.fx(520, 780, 0.18, "triangle", 0.5);
        if (nearestBeacon.progress >= nearestBeacon.maxProgress) {
          completeRadioBeaconCalibration(nearestBeacon);
        } else {
          const pct = Math.round((nearestBeacon.progress / nearestBeacon.maxProgress) * 100);
          document.getElementById("battleTipBanner").textContent = currentLang === "en"
            ? `📡 Calibrating Radio Tower (${pct}%)... Keep pressing [F] or stay close!`
            : `📡 正在校準無線電塔（${pct}%）……繼續按 [F] 或停留靠近加速校準！`;
        }
        return;
      }
      if (nearestGrave) {
        enterGraveHiding(player, nearestGrave);
        return;
      }
      if (!nearestGroundItem) return;
      if (player.inventory.length >= 1) {
        const curName = tItem(player.inventory[0])?.name || (currentLang === "en" ? "Item" : "道具");
        document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? `Inventory full (Max 1)! Press [1] to use or [G] to drop [${curName}] first`
          : `已持有【${curName}】（最多攜帶 1 件）！請先按 [1] 使用或按 [G] 丟棄`;
        return;
      }
      nearestGroundItem.collected = true;
      propFxGroup.remove(nearestGroundItem.grp);
      player.inventory.push(nearestGroundItem.id);
      sound.fx(520, 880, 0.16, "sine", 0.5);
      const pickedName = tItem(nearestGroundItem.id).name;
      document.getElementById("battleTipBanner").textContent = currentLang === "en"
        ? `Picked up [${pickedName}]! Press [1] to use or [G] to drop`
        : `已拾取「${pickedName}」！按 [1] 使用，或按 [G] 丟棄`;
      nearestGroundItem = null;
      document.getElementById("pickupPrompt").style.display = "none";
      refreshInventoryHud();
    }

    function dropCurrentInventoryItem() {
      if (!player || player.side !== "survivor" || player.caught || player.isGhost || player.inventory.length === 0) return;
      const droppedId = player.inventory.shift();
      refreshInventoryHud();
      createGroundItemMesh(droppedId, player.x + Math.sin(player.rotY) * 1.1, player.z + Math.cos(player.rotY) * 1.1);
      sound.fx(320, 180, 0.14, "triangle", 0.4);
    }

    function activateSurvivorItem(actor, slotIdx = 0) {
      if (!actor || actor.side !== "survivor" || actor.caught || actor.isGhost || actor.trappedTimer > 0 || (actor.chainedTimer || 0) > 0) return false;
      const itemId = actor.inventory[slotIdx];
      if (!itemId) return false;
      actor.inventory.splice(slotIdx, 1);
      if (actor.isPlayer) refreshInventoryHud();
      const isEn = currentLang === "en";

      if (itemId === "cloak") {
        actor.cloakTimer = 3.0;
        actor.isCrouching = false;
        sound.fx(440, 880, 0.28, "sine", 0.5);
        if (actor.isPlayer) {
          document.getElementById("battleTipBanner").textContent = isEn
            ? "Activated [Invisibility Cloak]! Fully invisible to killers for 3s!"
            : "已披上【隱形斗篷】！身體已漸隱透明 3 秒！";
        }
      } else if (itemId === "copter") {
        actor.flyTimer = 3.0;
        actor.isCrouching = false;
        sound.fx(260, 740, 0.35, "triangle", 0.55);
        if (actor.isPlayer) {
          document.getElementById("battleTipBanner").textContent = isEn
            ? "[Bamboo Copter] launched! Flying above obstacles for 3s!"
            : "【竹蜻蜓】高速旋轉啟動！身體離地升空飛行 3 秒！";
        }
      } else if (itemId === "supau") {
        actor.sodaTimer = 5.0;
        actor.rig.actionType = "drink_soda";
        actor.rig.actionTimer = 0.85;
        sound.fx(380, 680, 0.25, "sine", 0.5);
        if (actor.isPlayer) {
          document.getElementById("battleTipBanner").textContent = isEn
            ? "Drank [Energy Drink]! Speed boosted for 5s!"
            : "飲用了【舒跑飲料】！移動速度提升持續 5 秒！";
        }
      } else if (itemId === "medkit") {
        actor.shield = 1;
        actor.injuredCount = 0;
        sound.fx(360, 720, 0.25, "sine", 0.5);
        if (actor.isPlayer) {
          document.getElementById("battleTipBanner").textContent = isEn
            ? "Used [First-Aid Kit]! Healed injuries and gained 1 shield!"
            : "已使用【急救包】治療傷勢並獲得一次防護護盾！";
        }
      } else if (itemId === "bagua") {
        actor.rig.actionType = "bagua_beam";
        actor.rig.actionTimer = 0.85;
        const dirX = Math.sin(actor.rotY);
        const dirZ = Math.cos(actor.rotY);

        const beamLen = 9.0;
        const beamGroup = new THREE.Group();
        beamGroup.position.set(actor.x + dirX * 0.7, 1.25, actor.z + dirZ * 0.7);
        beamGroup.rotation.y = actor.rotY;

        const coneGeo = new THREE.ConeGeometry(2.3, beamLen, 20, 1, true);
        coneGeo.translate(0, -beamLen * 0.5, 0);
        coneGeo.rotateX(-Math.PI * 0.5);
        const coneMat = new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.52,
          side: THREE.DoubleSide,
          depthWrite: false
        });
        const coneMesh = new THREE.Mesh(coneGeo, coneMat);

        const coreGeo = new THREE.ConeGeometry(0.95, beamLen * 0.88, 16, 1, true);
        coreGeo.translate(0, -beamLen * 0.44, 0);
        coreGeo.rotateX(-Math.PI * 0.5);
        const coreMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.82,
          side: THREE.DoubleSide,
          depthWrite: false
        });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);

        const flareMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 })
        );

        beamGroup.add(coneMesh, coreMesh, flareMesh);
        propFxGroup.add(beamGroup);
        activeEffects.push({
          kind: "bagua_beam",
          mesh: beamGroup,
          coneMat,
          coreMat,
          owner: actor,
          life: 0.85,
          maxLife: 0.85
        });

        spawnGlowRingPulse(actor.x + dirX * 1.4, actor.z + dirZ * 1.4, 0xfef08a, 4.8, 0.55);

        let blindedCount = 0;
        for (const k of actors.filter((x) => x.side === "killer")) {
          const dx = k.x - actor.x;
          const dz = k.z - actor.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 9.2 && dist > 0.05 && hasLineOfSight(actor.x, actor.z, k.x, k.z, 0.3)) {
            const dot = (dx / dist) * dirX + (dz / dist) * dirZ;
            if (dot >= 0.78) {
              k.stunTimer = 2.6;
              blindedCount++;
              spawnGlowRingPulse(k.x, k.z, 0xfef08a, 3.4, 0.65);
            }
          }
        }
        if (blindedCount > 0) {
          sound.playSkillCue("bagua_chime", actor.x, actor.z, player ? player.x : actor.x, player ? player.z : actor.z);
        } else {
          sound.fx(760, 1280, 0.22, "sine", 0.58);
        }
        if (actor.isPlayer) {
          document.getElementById("battleTipBanner").textContent = blindedCount > 0
            ? (isEn ? "☯️ Bagua Mirror shone directly on the killer—stunned for 2.6s!" : "☯️ 【八卦鏡】金光正面照中殺人魔！成功鎮煞定身 2.6 秒！")
            : (isEn ? "☯️ Bagua Mirror beam missed! You must face and shine directly on the killer." : "☯️ 【八卦鏡】未正面照到殺人魔，未能觸發鎮煞效果！");
        }
      }
      return true;
    }

    function useInventorySlot(slotIdx = 0) {
      activateSurvivorItem(player, slotIdx);
    }

    function refreshInventoryHud() {
      if (!player) return;
      const isSurv = player.side === "survivor" && !player.isGhost;
      document.getElementById("invDivider").style.display = isSurv ? "block" : "none";
      document.getElementById("btnInvSlot0").style.display = isSurv ? "flex" : "none";
      if (!isSurv) return;

      const btn = document.getElementById("btnInvSlot0");
      const iconBox = document.getElementById("invSlot0Icon");
      const label = document.getElementById("invSlot0Name");
      const id = player.inventory[0];
      if (id && ITEM_CATALOG[id]) {
        const it = tItem(id);
        btn.classList.remove("inv-empty");
        iconBox.innerHTML = CUSTOM_ICONS[it.iconKey];
        label.textContent = it.name;
      } else {
        btn.classList.add("inv-empty");
        iconBox.innerHTML = "";
        label.textContent = currentLang === "en" ? "Empty" : "空道具";
      }
    }

    function spawnGlowRingPulse(x, z, colorHex, maxRadius = 3.5, life = 0.55) {
      const geo = new THREE.RingGeometry(0.3, 0.55, 28);
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
      mesh.position.set(x, 0.14, z);
      propFxGroup.add(mesh);
      activeEffects.push({ kind: "glow_ring", mesh, maxRadius, life, maxLife: life });
    }

    function spawnPhysicalSkillEffect(actor) {
      const id = actor.hero.id;
      const dirX = Math.sin(actor.rotY);
      const dirZ = Math.cos(actor.rotY);
      const listenerX = player ? player.x : actor.x;
      const listenerZ = player ? player.z : actor.z;
      sound.playHeroSkillSound(id, "E", actor.x, actor.z, listenerX, listenerZ);

      if (id === "butcher") {
        actor.rig.actionType = "slash_lunge";
        actor.rig.actionTimer = 0.55;
        actor.dashTimer = 0.52;
        spawnGlowRingPulse(actor.x + dirX * 1.1, actor.z + dirZ * 1.1, 0xdc2626, 3.8, 0.5);
        for (const s of actors) {
          if (s.side === "survivor" && !s.caught && !s.isGhost && s.flyTimer <= 0 &&
              Math.hypot(s.x - actor.x, s.z - actor.z) <= actor.r + s.r + 0.95 &&
              hasLineOfSight(actor.x, actor.z, s.x, s.z, 0.25)) {
            handleKillerStrikeSurvivor(actor, s);
          }
        }
      } else if (id === "gunman") {
        actor.rig.actionType = "aim_rifle";
        actor.rig.actionTimer = 0.65;
        spawnGlowRingPulse(actor.x + dirX * 1.0, actor.z + dirZ * 1.0, 0xfbbf24, 1.8, 0.32);
        const bulletMesh = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        bulletMesh.position.set(actor.x + dirX * 1.1, 1.32, actor.z + dirZ * 1.1);
        propFxGroup.add(bulletMesh);
        activeEffects.push({ kind: "gun_bullet", mesh: bulletMesh, shooter: actor, vx: dirX * 26.0, vz: dirZ * 26.0, life: 1.05, maxLife: 1.05 });
      } else if (id === "web_stalker") {
        actor.rig.actionType = "slash_lunge";
        actor.rig.actionTimer = 0.45;
        spawnGlowRingPulse(actor.x + dirX * 1.0, actor.z + dirZ * 1.0, 0xa855f7, 2.2, 0.4);
        const webMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.46, 0.46, 0.08, 12),
          new THREE.MeshBasicMaterial({ color: 0xf3f4f6, wireframe: true })
        );
        webMesh.position.set(actor.x + dirX * 1.1, 1.15, actor.z + dirZ * 1.1);
        propFxGroup.add(webMesh);
        activeEffects.push({ kind: "web_shot", mesh: webMesh, shooter: actor, vx: dirX * 14.8, vz: dirZ * 14.8, life: 1.35, maxLife: 1.35 });
      } else if (id === "yandere") {
        actor.rig.actionType = "slash_lunge";
        actor.rig.actionTimer = 0.5;
        let lockedTarget = null, bestD = 8.8;
        for (const s of actors) {
          if (s.side !== "survivor" || s.caught || s.isGhost || s.flyTimer > 0 || (s.barbieWardTimer || 0) > 0) continue;
          const d = Math.hypot(s.x - actor.x, s.z - actor.z);
          if (d <= bestD && hasLineOfSight(actor.x, actor.z, s.x, s.z, 0.3)) {
            bestD = d;
            lockedTarget = s;
          }
        }
        if (lockedTarget) {
          breakAnimalMimicIfActive(
            lockedTarget,
            "🐾 被恐怖情人的「執念鎖鏈」鎖中！「動物擬態」解除並變回原形！",
            "🐾 Bound by Obsessive Chains! Animal Mimicry broke and you reverted to human form!"
          );
          lockedTarget.chainedTimer = 2.0;
          lockedTarget.isCrouching = false;
          lockedTarget.treeMimicTimer = 0;
          actor.rotY = Math.atan2(lockedTarget.x - actor.x, lockedTarget.z - actor.z);
          const chainGeo = new THREE.CylinderGeometry(0.05, 0.05, bestD, 8);
          const chainMesh = new THREE.Mesh(chainGeo, new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
          chainMesh.position.set((actor.x + lockedTarget.x) * 0.5, 1.1, (actor.z + lockedTarget.z) * 0.5);
          chainMesh.lookAt(lockedTarget.x, 1.1, lockedTarget.z);
          chainMesh.rotateX(Math.PI / 2);
          propFxGroup.add(chainMesh);
          activeEffects.push({ kind: "yandere_chain", mesh: chainMesh, source: actor, target: lockedTarget, life: 2.0, maxLife: 2.0 });
          spawnGlowRingPulse(lockedTarget.x, lockedTarget.z, 0xf43f5e, 2.8, 0.65);
          if (lockedTarget.isPlayer) {
            document.getElementById("battleTipBanner").textContent = currentLang === "en"
              ? "⚠️ Bound by Obsessive Lover's Chains for 2 seconds!"
              : "⚠️ 你被恐怖情人的「執念鎖鏈」鎖住了 2 秒！";
          } else if (actor.isPlayer) {
            document.getElementById("battleTipBanner").textContent = currentLang === "en"
              ? `Obsession Chains bound [${lockedTarget.name}] for 2s! Move in!`
              : `執念鎖鏈已鎖住【${lockedTarget.name}】2 秒！快上前追擊！`;
          }
        } else {
          spawnGlowRingPulse(actor.x + dirX * 2.0, actor.z + dirZ * 2.0, 0xf43f5e, 3.6, 0.45);
          if (actor.isPlayer) {
            document.getElementById("battleTipBanner").textContent = currentLang === "en"
              ? "No unobstructed survivor within 8.8m sightline—chains missed!"
              : "視線 8.8 公尺內沒有無遮蔽的逃生者，執念鎖鏈未能鎖定目標！";
          }
        }
      } else if (id === "mamas_boy") {
        actor.rig.actionType = "slash_lunge";
        actor.rig.actionTimer = 0.55;
        let targetSurv = null, bestD = 9.5;
        for (const s of actors) {
          if (s.side !== "survivor" || s.caught || s.isGhost || s.cloakTimer > 0 || s.hidingInGrave || (s.animalMimicTimer || 0) > 0) continue;
          const cov = getCoverStatus(s);
          if (s.isCrouching && cov.inBush) continue;
          const d = Math.hypot(s.x - actor.x, s.z - actor.z);
          if (d >= 2.2 && d <= bestD && hasLineOfSight(actor.x, actor.z, s.x, s.z, 0.3)) {
            bestD = d;
            targetSurv = s;
          }
        }
        if (targetSurv) {
          const oldX = actor.x, oldZ = actor.z;
          const angFromTarget = Math.atan2(actor.x - targetSurv.x, actor.z - targetSurv.z);
          const candidateOffsets = [0, 0.65, -0.65, 1.3, -1.3, Math.PI];
          let destX = null, destZ = null;
          for (const off of candidateOffsets) {
            const testAng = angFromTarget + off;
            const tx = targetSurv.x + Math.sin(testAng) * 3.2;
            const tz = targetSurv.z + Math.cos(testAng) * 3.2;
            if (!isWorldPointBlocked(tx, tz, 0.72)) {
              destX = tx; destZ = tz;
              break;
            }
          }
          if (destX !== null) {
            spawnGlowRingPulse(oldX, oldZ, 0x38bdf8, 3.0, 0.55);
            actor.x = destX;
            actor.z = destZ;
            actor.rotY = Math.atan2(targetSurv.x - actor.x, targetSurv.z - actor.z);
            actor.aiAngle = actor.rotY;
            actor.attackRecoveryTimer = Math.max(actor.attackRecoveryTimer || 0, 0.65);
            actor.navPath = [];
            spawnGlowRingPulse(actor.x, actor.z, 0xfef08a, 3.6, 0.65);
            sound.playKillerEerieLaugh("mamas_boy", actor.x, actor.z, player ? player.x : actor.x, player ? player.z : actor.z);
            if (actor.isPlayer) {
              document.getElementById("battleTipBanner").textContent = currentLang === "en"
                ? `🍼 Teleported near [${targetSurv.name}] (3.2m)! Don't let them escape!`
                : `🍼 發動「糾纏不清」短距瞬移出現在【${targetSurv.name}】身旁！快纏上去！`;
            } else if (targetSurv.isPlayer) {
              document.getElementById("battleTipBanner").textContent = currentLang === "en"
                ? "⚠️ Mama's Boy teleported near you! Run!"
                : "⚠️ 媽寶男發動「糾纏不清」短距瞬移到你附近了！快跑！";
            }
          } else {
            actor.skillCd = 1.5;
          }
        } else {
          actor.skillCd = 1.5;
          spawnGlowRingPulse(actor.x, actor.z, 0x38bdf8, 2.5, 0.4);
          if (actor.isPlayer) {
            document.getElementById("battleTipBanner").textContent = currentLang === "en"
              ? "No visible survivor within 9.5m sightline to cling onto!"
              : "視線 9.5 公尺內沒有可見的逃生者，無法發動「糾纏不清」！";
          }
        }
      } else if (id === "hunter") {
        actor.rig.actionType = "use_item";
        actor.rig.actionTimer = 0.5;
        for (let i = activeWolves.length - 1; i >= 0; i--) {
          if (activeWolves[i].owner === actor) {
            propFxGroup.remove(activeWolves[i].mesh);
            activeWolves.splice(i, 1);
          }
        }
        let nearestSurv = null, bestD = 38.0;
        for (const s of actors) {
          if (s.side !== "survivor" || s.caught || s.isGhost || s.cloakTimer > 0 || s.hidingInGrave || (s.animalMimicTimer || 0) > 0) continue;
          if (s.isCrouching && getCoverStatus(s).inBush) continue;
          const d = Math.hypot(s.x - actor.x, s.z - actor.z);
          if (d < bestD) { bestD = d; nearestSurv = s; }
        }
        let wx = actor.x + dirX * 1.2;
        let wz = actor.z + dirZ * 1.2;
        if (isWorldPointBlocked(wx, wz, 0.45)) {
          wx = actor.x;
          wz = actor.z;
        }
        const wolfMesh = createWolfMesh3D();
        wolfMesh.position.set(wx, 0, wz);
        propFxGroup.add(wolfMesh);
        activeWolves.push({
          owner: actor,
          target: nearestSurv,
          mesh: wolfMesh,
          x: wx, z: wz,
          rotY: nearestSurv ? Math.atan2(nearestSurv.x - wx, nearestSurv.z - wz) : actor.rotY,
          life: 5.0,
          pawAccum: 0,
          gait: 0,
          navPath: nearestSurv ? computeAStarPath(wx, wz, nearestSurv.x, nearestSurv.z) : [],
          navRepathTimer: 0.4
        });
        spawnGlowRingPulse(wx, wz, 0xf59e0b, 3.0, 0.55);
        if (actor.isPlayer) {
          if (currentLang === "en") {
            document.getElementById("battleTipBanner").textContent = nearestSurv
              ? `🐺 Hunting Wolf tracking [${nearestSurv.name}] via river bridges (5s)! Follow paw prints for 1.12x speed!`
              : "🐺 Hunting Wolf unleashed to search nearby survivors (5s)!";
          } else {
            document.getElementById("battleTipBanner").textContent = nearestSurv
              ? `🐺 野狼已出擊追蹤【${nearestSurv.name}】（存在 5 秒，會沿跨河橋樑追擊）！沿著爪印走可獲得 1.12 倍追蹤加速！`
              : "🐺 野狼已出擊搜索附近逃生者（存在 5 秒）！";
          }
        }
      } else if (id === "little_fu") {
        actor.rig.actionType = "use_item";
        actor.rig.actionTimer = 0.55;
        actor.barbieWardTimer = 3.0;
        actor.staggerTimer = 0;
        actor.trappedTimer = 0;
        actor.webbedTimer = 0;
        actor.chainedTimer = 0;
        actor.pushTimer = 0;
        actor.pushVx = 0;
        actor.pushVz = 0;
        spawnGlowRingPulse(actor.x, actor.z, 0xf472b6, 3.4, 0.65);
        if (actor.isPlayer) {
          document.getElementById("battleTipBanner").textContent = currentLang === "en"
            ? "🎀 Barbie Doll Ward active for 3.0s! Invulnerable, immune to all debuffs, and +25% speed!"
            : "🎀 發動「芭比娃娃護體」！3 秒內無法被攻擊、免疫所有負面效果且移動速度加快！";
        }
      } else if (id === "tai_handsome") {
        actor.rig.actionType = "use_item";
        actor.rig.actionTimer = 0.45;
        actor.dashTimer = 1.4;
        spawnGlowRingPulse(actor.x, actor.z, 0xfbbf24, 3.2, 0.55);
        const cloneRig = createArticulatedCharacter(actor.hero);
        let sx = actor.x + dirX * 1.2;
        let sz = actor.z + dirZ * 1.2;
        if (isWorldPointBlocked(sx, sz, 0.48)) {
          sx = actor.x;
          sz = actor.z;
        }
        cloneRig.root.position.set(sx, 0, sz);
        propFxGroup.add(cloneRig.root);
        decoys.push({
          kind: "tai_clone", name: currentLang === "en" ? "Handsome Tai (Decoy)" : "泰英俊(簽名分身)", x: sx, z: sz,
          vx: dirX * 7.5, vz: dirZ * 7.5, life: 2.0, rig: cloneRig
        });
        if (actor.isPlayer) document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? "Tossed [Signed Photo]! Decoy charges the killer for 2s—run now!"
          : "已拋出「簽名照」！分身將在 2 秒內衝向殺人魔吸引注意，趁現在快逃！";
      } else if (id === "mystic_master") {
        const mates = actors.filter((m) => m !== actor && m.side === "survivor" && !m.caught && !m.isGhost);
        if (mates.length === 0) {
          actor.skillCd = 0;
          if (actor.isPlayer) document.getElementById("battleTipBanner").textContent = currentLang === "en"
            ? "No other surviving teammates to swap positions with!"
            : "場上已無其他存活逃生者可進行「乾坤移位」！";
          return;
        }
        const swapMate = mates[Math.floor(Math.random() * mates.length)];
        const oldX = actor.x, oldZ = actor.z;
        actor.x = swapMate.x; actor.z = swapMate.z;
        swapMate.x = oldX; swapMate.z = oldZ;
        if (actor.isPlayer) pointerTarget = null;
        spawnGlowRingPulse(actor.x, actor.z, 0xfacc15, 3.6, 0.65);
        spawnGlowRingPulse(swapMate.x, swapMate.z, 0x38bdf8, 3.6, 0.65);
        if (actor.isPlayer) document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? `Cast [Yin-Yang Shift] and swapped locations with [${swapMate.name}]!`
          : `施展「乾坤移位」，已與【${swapMate.name}】瞬間交換位置！`;
      } else if (id === "counselor") {
        actor.rig.actionType = "use_item";
        actor.rig.actionTimer = 0.5;
        const killers = actors.filter((k) => k.side === "killer" && !k.caught);
        let targetK = null, bestD = 18.0;
        for (const k of killers) {
          const d = Math.hypot(k.x - actor.x, k.z - actor.z);
          if (d < bestD) { bestD = d; targetK = k; }
        }
        const aimAng = targetK ? Math.atan2(targetK.x - actor.x, targetK.z - actor.z) : actor.rotY;
        const waveMesh = new THREE.Mesh(
          new THREE.TorusGeometry(0.65, 0.08, 8, 20),
          new THREE.MeshBasicMaterial({ color: 0x5eead4 })
        );
        waveMesh.rotation.x = Math.PI / 2;
        waveMesh.position.set(actor.x + Math.sin(aimAng) * 1.1, 1.25, actor.z + Math.cos(aimAng) * 1.1);
        propFxGroup.add(waveMesh);
        activeEffects.push({
          kind: "counseling_text", mesh: waveMesh, caster: actor, targetKiller: targetK,
          x: waveMesh.position.x, z: waveMesh.position.z,
          vx: Math.sin(aimAng) * 15.5, vz: Math.cos(aimAng) * 15.5,
          textStr: currentLang === "en"
            ? "@#$% UNCONDITIONAL ACCEPTANCE &*!~ EMBRACE YOUR FEELINGS @#%"
            : "＠＃＄％無條件接納＆＊！～接納你的情緒波動＠＃％",
          life: 1.4, maxLife: 1.4
        });
        if (actor.isPlayer) document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? "Launched [Unconditional Acceptance] wave toward the killer!"
          : "已釋放「無條件接納」療癒亂碼波動飄向殺人魔！";
      } else if (id === "veterinarian") {
        // 獸醫專屬技能「動物擬態」：自動偵測場上距離最近的野生動物外型擬態 6.0 秒
        let nearestAnimal = null;
        let bestAnimalDist = Infinity;
        for (const w of wildlifeEntities) {
          const d = Math.hypot(w.x - actor.x, w.z - actor.z);
          if (d < bestAnimalDist) {
            bestAnimalDist = d;
            nearestAnimal = w;
          }
        }
        const chosenKind = nearestAnimal ? nearestAnimal.kind : "rabbit";
        actor.animalMimicTimer = 6.0;
        actor.mimicAnimalKind = chosenKind;
        actor.isCrouching = false;
        actor.treeMimicTimer = 0;
        spawnGlowRingPulse(actor.x, actor.z, 0x2dd4bf, 3.2, 0.65);
        if (actor.isPlayer) {
          const aName = getAnimalDisplayName(chosenKind);
          document.getElementById("battleTipBanner").textContent = currentLang === "en"
            ? `🐾 Animal Mimicry! Disguised as a [${aName}] for 6.0s (undetected by killers, reverts if hit)!`
            : `🐾 發動「動物擬態」！已化身為最近的【${aName}】（持續 6.0 秒，不被殺人魔察覺，受擊將變回原形）！`;
        }
      } else if (id === "betrayer") {
        let victim = null, bestD = 4.8;
        for (const s of actors) {
          if (s !== actor && s.side === "survivor" && !s.caught && !s.isGhost && (s.barbieWardTimer || 0) <= 0) {
            const d = Math.hypot(s.x - actor.x, s.z - actor.z);
            if (d < bestD) { bestD = d; victim = s; }
          }
        }
        if (!victim) {
          actor.skillCd = 0;
          if (actor.isPlayer) document.getElementById("battleTipBanner").textContent = currentLang === "en"
            ? "No surviving ally nearby to shove!"
            : "附近沒有其他存活逃生者，無法發動「推人陷害」！";
          return;
        }
        actor.rig.actionType = "shove_push";
        actor.rig.actionTimer = 0.5;
        const killers = actors.filter((k) => k.side === "killer" && !k.caught);
        let pushAng = actor.rotY;
        if (killers.length > 0) {
          const nk = killers.reduce((b, k) => Math.hypot(k.x - victim.x, k.z - victim.z) < Math.hypot(b.x - victim.x, b.z - victim.z) ? k : b, killers[0]);
          pushAng = Math.atan2(nk.x - victim.x, nk.z - victim.z);
        }
        actor.rotY = pushAng + Math.PI;
        victim.pushVx = Math.sin(pushAng) * 11.5;
        victim.pushVz = Math.cos(pushAng) * 11.5;
        victim.pushTimer = 0.45;
        victim.staggerTimer = 1.6;
        victim.isCrouching = false;
        actor.dashTimer = 1.5;
        spawnGlowRingPulse(victim.x, victim.z, 0xa855f7, 3.4, 0.55);
        if (actor.isPlayer) document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? `Shoved [${victim.name}] toward the killer and sprinted away!`
          : `已將【${victim.name}】推向殺人魔方向，並借力反向衝刺脫身！`;
      } else if (id === "gardener") {
        actor.treeMimicTimer = 5.0;
        actor.isCrouching = false;
        spawnGlowRingPulse(actor.x, actor.z, 0x22c55e, 3.2, 0.65);
      } else if (id === "skater") {
        actor.skateTimer = 3.0;
        actor.dashTimer = 3.0;
        spawnGlowRingPulse(actor.x, actor.z, 0x38bdf8, 3.6, 0.6);
      } else if (id === "engineer") {
        actor.rig.actionType = "use_item";
        actor.rig.actionTimer = 0.45;
        const killers = actors.filter((k) => k.side === "killer" && !k.caught);
        let targetK = null, bestD = 22.0;
        for (const k of killers) {
          const d = Math.hypot(k.x - actor.x, k.z - actor.z);
          if (d < bestD) { bestD = d; targetK = k; }
        }
        const aimAng = targetK ? Math.atan2(targetK.x - actor.x, targetK.z - actor.z) : actor.rotY;
        const ringMesh = new THREE.Mesh(
          new THREE.TorusGeometry(0.45, 0.07, 8, 20),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.position.set(actor.x + Math.sin(aimAng) * 1.0, 1.15, actor.z + Math.cos(aimAng) * 1.0);
        propFxGroup.add(ringMesh);
        activeEffects.push({
          kind: "homing_shock_ring", mesh: ringMesh, targetKiller: targetK,
          vx: Math.sin(aimAng) * 16.5, vz: Math.cos(aimAng) * 16.5,
          life: 1.8, maxLife: 1.8
        });
        if (actor.isPlayer) document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? "Fired homing [High-Voltage Ring] toward the nearest killer!"
          : "已發射追蹤高壓「電擊圈」飛向殺人魔！";
      } else if (id === "camper") {
        actor.rig.actionType = "use_item";
        actor.rig.actionTimer = 0.45;
        const smokeR = 6.0;
        spawnGlowRingPulse(actor.x + dirX * 2.4, actor.z + dirZ * 2.4, 0x9ca3af, smokeR, 0.55);
        const smokeGroup = new THREE.Group();
        smokeGroup.position.set(actor.x + dirX * 2.4, 0.2, actor.z + dirZ * 2.4);
        const puffs = [];
        const puffMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.68, roughness: 1 });
        for (let i = 0; i < 16; i++) {
          const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), puffMat);
          puff.position.set((Math.random() - 0.5) * 5.2, 0.9 + Math.random() * 1.4, (Math.random() - 0.5) * 5.2);
          smokeGroup.add(puff);
          puffs.push(puff);
        }
        propFxGroup.add(smokeGroup);
        smokeZones.push({ x: smokeGroup.position.x, z: smokeGroup.position.z, r: smokeR, life: 7.5, group: smokeGroup, puffs });
      }
    }

    function activateKillerSecondarySkill(killerActor) {
      if (!killerActor || killerActor.side !== "killer" || killerActor.caught || !killerReleased) return;
      if ((killerActor.trapCd || 0) > 0 || (killerActor.skillSilenceTimer || 0) > 0) return;

      const id = killerActor.hero.id;
      const isEn = currentLang === "en";
      const dirX = Math.sin(killerActor.rotY);
      const dirZ = Math.cos(killerActor.rotY);
      killerActor.trapCd = killerActor.hero.rCd || 18.0;
      const listenerX = player ? player.x : killerActor.x;
      const listenerZ = player ? player.z : killerActor.z;
      sound.playHeroSkillSound(id, "R", killerActor.x, killerActor.z, listenerX, listenerZ);

      if (id === "butcher") {
        killerActor.rig.actionType = "slash_lunge";
        killerActor.rig.actionTimer = 0.5;
        spawnGlowRingPulse(killerActor.x, killerActor.z, 0xdc2626, 6.5, 0.65);
        let hitCnt = 0;
        for (const s of actors) {
          if (s.side !== "survivor" || s.caught || s.isGhost || s.hidingInGrave || (s.barbieWardTimer || 0) > 0) continue;
          if (Math.hypot(s.x - killerActor.x, s.z - killerActor.z) <= 6.5) {
            breakAnimalMimicIfActive(
              s,
              "🩸 被狂暴屠夫的「血腥震懾」波及！「動物擬態」解除變回原形並被驚恐減速！",
              "🩸 Caught in Butcher's Blood Roar! Animal Mimicry broke and you are slowed!"
            );
            s.staggerTimer = Math.max(s.staggerTimer || 0, 2.2);
            s.isCrouching = false;
            hitCnt++;
            if (s.isPlayer && !s.animalMimicTimer) {
              document.getElementById("battleTipBanner").textContent = isEn
                ? "🩸 Terrified by Butcher's Blood Roar! Movement slowed for 2.2s!"
                : "🩸 被狂暴屠夫的「血腥震懾」嚇得雙腿發軟！移動減速 2.2 秒！";
            }
          }
        }
        if (killerActor.isPlayer) {
          document.getElementById("battleTipBanner").textContent = hitCnt > 0
            ? (isEn ? `🩸 Blood Roar terrified ${hitCnt} survivor(s)!` : `🩸 「血腥震懾」震懾了 ${hitCnt} 名逃生者！快追擊！`)
            : (isEn ? "🩸 Unleashed Blood Roar! No survivors within 6.5m." : "🩸 發動「血腥震懾」！（6.5 公尺內無逃生者）");
        }
      } else if (id === "gunman") {
        killerActor.rig.actionType = "use_item";
        killerActor.rig.actionTimer = 0.45;
        const gx = killerActor.x + dirX * 6.5;
        const gz = killerActor.z + dirZ * 6.5;
        spawnGlowRingPulse(gx, gz, 0xfef08a, 4.8, 0.55);
        let blindedCnt = 0;
        for (const s of actors) {
          if (s.side !== "survivor" || s.caught || s.isGhost || s.hidingInGrave || (s.barbieWardTimer || 0) > 0) continue;
          if (Math.hypot(s.x - gx, s.z - gz) <= 4.5 && hasLineOfSight(gx, gz, s.x, s.z, 0.3)) {
            breakAnimalMimicIfActive(
              s,
              "💥 被「戰術閃光彈」波及！「動物擬態」解除變回原形並目眩減速！",
              "💥 Hit by Flashbang! Animal Mimicry broke and you are disoriented!"
            );
            s.staggerTimer = Math.max(s.staggerTimer || 0, 2.5);
            s.isCrouching = false;
            blindedCnt++;
            if (s.isPlayer) {
              document.getElementById("battleTipBanner").textContent = isEn
                ? "💥 Disoriented by Gunman's Tactical Flashbang! Slowed for 2.5s!"
                : "💥 被槍擊要犯的「戰術閃光彈」閃花雙眼！移動減速 2.5 秒！";
            }
          }
        }
        if (killerActor.isPlayer) {
          document.getElementById("battleTipBanner").textContent = blindedCnt > 0
            ? (isEn ? `💥 Flashbang disoriented ${blindedCnt} survivor(s)!` : `💥 「戰術閃光彈」命中 ${blindedCnt} 名逃生者！趁現在舉槍瞄準！`)
            : (isEn ? "💥 Threw Tactical Flashbang ahead!" : "💥 已向前投擲「戰術閃光彈」！範圍內無人受影響。");
        }
      } else if (id === "hunter") {
        killerActor.rig.actionType = "use_item";
        killerActor.rig.actionTimer = 0.45;
        spawnGlowRingPulse(killerActor.x, killerActor.z, 0xf59e0b, 5.5, 0.6);
        let nearestS = null, bestD = 42.0;
        for (const s of actors) {
          if (s.side !== "survivor" || s.caught || s.isGhost || s.cloakTimer > 0) continue;
          const d = Math.hypot(s.x - killerActor.x, s.z - killerActor.z);
          if (d < bestD) { bestD = d; nearestS = s; }
        }
        if (nearestS) {
          breakAnimalMimicIfActive(
            nearestS,
            "🦅 被失控獵戶的「獵鷹偵察」識破並標記！「動物擬態」已解除變回原形！",
            "🦅 Spotted by Feral Hunter's Falcon! Animal Mimicry broke and you reverted to human form!"
          );
          killerActor.falconBoostTimer = 5.0;
          killerActor.rotY = Math.atan2(nearestS.x - killerActor.x, nearestS.z - killerActor.z);

          const falconGrp = new THREE.Group();
          const fBody = new THREE.Mesh(
            new THREE.ConeGeometry(0.22, 0.65, 8),
            new THREE.MeshBasicMaterial({ color: 0xf59e0b })
          );
          fBody.rotation.x = Math.PI * 0.5;
          const fWings = new THREE.Mesh(
            new THREE.BoxGeometry(1.45, 0.05, 0.32),
            new THREE.MeshBasicMaterial({ color: 0xfef08a })
          );
          const beamMat = new THREE.MeshBasicMaterial({
            color: 0xfbbf24,
            transparent: true,
            opacity: 0.36,
            side: THREE.DoubleSide,
            depthWrite: false
          });
          const trackBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.85, 6.2, 14, 1, true), beamMat);
          trackBeam.position.y = -3.1;
          falconGrp.add(fBody, fWings, trackBeam);
          falconGrp.position.set(killerActor.x, 4.2, killerActor.z);
          propFxGroup.add(falconGrp);

          activeEffects.push({
            kind: "falcon_recon",
            mesh: falconGrp,
            wings: fWings,
            beamMat,
            owner: killerActor,
            target: nearestS,
            x: killerActor.x,
            z: killerActor.z,
            pulseCd: 0.2,
            life: 5.0,
            maxLife: 5.0
          });

          if (killerActor.isPlayer) {
            document.getElementById("battleTipBanner").textContent = isEn
              ? `🦅 Falcon locked onto [${nearestS.name}] (${bestD.toFixed(1)}m)! Golden beacon & +12% pursuit speed for 5s!`
              : `🦅 獵鷹已鎖定【${nearestS.name}】（距離 ${bestD.toFixed(1)}m）！高空金色光柱持續標記 5 秒並獲得 +12% 追風加速！`;
          } else if (nearestS.isPlayer) {
            document.getElementById("battleTipBanner").textContent = isEn
              ? "🦅 Feral Hunter's Falcon spotted you from above! Break line of sight!"
              : "🦅 失控獵戶的「獵鷹偵察」在高空發現了你的蹤跡！快改變移動方向！";
          }
        } else if (killerActor.isPlayer) {
          killerActor.trapCd = 8.0;
          document.getElementById("battleTipBanner").textContent = isEn
            ? "🦅 Falcon Recon found no survivors within 42m (CD refunded to 8s)."
            : "🦅 「獵鷹偵察」高空盤旋，42 公尺內暫無逃生者蹤跡（冷卻縮減為 8 秒）。";
        }
      } else if (id === "web_stalker") {
        killerActor.rig.actionType = "use_item";
        killerActor.rig.actionTimer = 0.35;
        const activeWebs = killerTraps.filter((t) => t.kind === "floor_web");
        if (activeWebs.length >= 2) {
          const oldest = activeWebs[0];
          propFxGroup.remove(oldest.grp);
          const idx = killerTraps.indexOf(oldest);
          if (idx >= 0) killerTraps.splice(idx, 1);
        }
        const wx = killerActor.x + dirX * 1.1;
        const wz = killerActor.z + dirZ * 1.1;
        const grp = new THREE.Group();
        grp.position.set(wx, 0.04, wz);
        const webDisc = new THREE.Mesh(
          new THREE.CircleGeometry(2.1, 16),
          new THREE.MeshBasicMaterial({ color: 0xe5e7eb, wireframe: true, transparent: true, opacity: 0.72 })
        );
        webDisc.rotation.x = -Math.PI / 2;
        grp.add(webDisc);
        propFxGroup.add(grp);
        killerTraps.push({ kind: "floor_web", x: wx, z: wz, r: 2.1, life: 25.0, triggered: false, grp });
        if (killerActor.isPlayer) {
          document.getElementById("battleTipBanner").textContent = isEn
            ? "🕸️ Wove a Floor Web Snare (2.2m radius, 25s)! Stepping on it roots survivors for 1.2s."
            : "🕸️ 已編織「黏性地網」（半徑 2.1 公尺，持續 25 秒），踩中的逃生者將被纏住 1.2 秒！";
        }
      } else if (id === "yandere") {
        killerActor.frenzyTimer = 2.4;
        spawnGlowRingPulse(killerActor.x, killerActor.z, 0xf43f5e, 3.8, 0.6);
        if (killerActor.isPlayer) {
          document.getElementById("battleTipBanner").textContent = isEn
            ? "💗 Obsessive Frenzy activated! +15% movement speed for 2.4s!"
            : "💗 發動「病嬌狂熱」！移動速度提升 +15%（持續 2.4 秒）！";
        }
      } else if (id === "mamas_boy") {
        killerActor.rig.actionType = "stagger";
        killerActor.rig.actionTimer = 0.5;
        spawnGlowRingPulse(killerActor.x, killerActor.z, 0x38bdf8, 5.2, 0.65);
        sound.playKillerEerieLaugh("mamas_boy", killerActor.x, killerActor.z, player ? player.x : killerActor.x, player ? player.z : killerActor.z);
        let hitCnt = 0;
        for (const s of actors) {
          if (s.side !== "survivor" || s.caught || s.isGhost || s.hidingInGrave || (s.barbieWardTimer || 0) > 0) continue;
          if (Math.hypot(s.x - killerActor.x, s.z - killerActor.z) <= 5.2) {
            breakAnimalMimicIfActive(
              s,
              "🍼 被媽寶男「哭鬧打滾」的音波震到！「動物擬態」解除變回原形並減速！",
              "🍼 Hit by Mama's Boy's Crying Tantrum! Animal Mimicry broke and you are slowed!"
            );
            s.staggerTimer = Math.max(s.staggerTimer || 0, 2.2);
            s.isCrouching = false;
            hitCnt++;
            if (s.isPlayer) {
              document.getElementById("battleTipBanner").textContent = isEn
                ? "🍼 Slowed by Mama's Boy's Crying Tantrum shockwave for 2.2s!"
                : "🍼 被媽寶男「哭鬧打滾」的音波震到失衡！減速 2.2 秒！";
            }
          }
        }
        if (killerActor.isPlayer) {
          document.getElementById("battleTipBanner").textContent = hitCnt > 0
            ? (isEn ? `🍼 Crying Tantrum slowed ${hitCnt} nearby survivor(s)!` : `🍼 「哭鬧打滾」震懾了周圍 ${hitCnt} 名逃生者！快追上去！`)
            : (isEn ? "🍼 Threw a Crying Tantrum! No survivors within 5.2m." : "🍼 原地發動「哭鬧打滾」！（周圍 5.2 公尺內無逃生者）");
        }
      }
    }

    // =========================================================================
    // 8. 鍵盤事件、手機虛擬搖桿、開局任務提示與主遊戲迴圈
    // =========================================================================
    window.addEventListener("keydown", (e) => {
      if (document.activeElement && ["INPUT", "SELECT"].includes(document.activeElement.tagName)) return;
      keys[e.code] = true;
      if (!running) return;
      if (e.code === "Tab") {
        e.preventDefault();
        if (player && player.isGhost) cycleGhostSpectateTarget();
      }
      if (e.code === "F3") {
        e.preventDefault();
        aiDebugVisible = !aiDebugVisible;
        document.getElementById("aiDebugPanel").style.display = aiDebugVisible ? "block" : "none";
      }
      if (e.code === "Space") {
        e.preventDefault();
        if (player && player.isGhost) return;
        if (player && player.side === "killer") activateKillerSecondarySkill(player);
        else if (player && !player.caught && player.trappedTimer <= 0 && (player.webbedTimer || 0) <= 0 && (player.chainedTimer || 0) <= 0 && player.dashCd <= 0) {
          player.dashTimer = 0.65;
          player.dashCd = 3.2;
          player.isCrouching = false;
          sound.fx(180, 340, 0.16, "triangle", 0.38);
        }
      }
      if (e.code === "KeyR") {
        e.preventDefault();
        if (player && player.side === "killer") activateKillerSecondarySkill(player);
      }
      if (e.code === "KeyQ") {
        e.preventDefault();
        if (player && player.side === "killer") activateKillerRadarSkill(player);
      }
      if (e.code === "KeyE") {
        e.preventDefault();
        if (player && !player.caught && !player.isGhost && !player.hidingInGrave && player.skillCd <= 0 &&
            ((player.hero.id === "little_fu") || (player.trappedTimer <= 0 && (player.webbedTimer || 0) <= 0 && (player.chainedTimer || 0) <= 0 && (player.skillSilenceTimer || 0) <= 0)) &&
            !(player.side === "killer" && !killerReleased)) {
          player.skillCd = player.hero.cd;
          player.skillTimer = player.hero.id === "veterinarian" ? 6.0 : 3.0;
          spawnPhysicalSkillEffect(player);
        } else if (player && player.side === "killer" && (player.skillSilenceTimer || 0) > 0) {
          document.getElementById("battleTipBanner").textContent = currentLang === "en"
            ? `🎀 Silenced by Little Fu's Barbie Doll! Cannot use skills for ${player.skillSilenceTimer.toFixed(1)}s!`
            : `🎀 被符小妹的「芭比娃娃」砸中，禁止使用技能中（剩餘 ${player.skillSilenceTimer.toFixed(1)} 秒）！`;
        }
      }
      if (e.code === "KeyC") {
        e.preventDefault();
        if (player && player.side === "survivor" && !player.caught && !player.isGhost && !player.hidingInGrave && (player.animalMimicTimer || 0) <= 0 && player.trappedTimer <= 0 && (player.chainedTimer || 0) <= 0 && player.flyTimer <= 0) {
          player.isCrouching = !player.isCrouching;
          document.getElementById("btnCrouchToggle").classList.toggle("active-toggle", player.isCrouching);
        }
      }
      if (e.code === "KeyF") {
        e.preventDefault();
        tryPickupNearbyItem();
      }
      if (e.code === "KeyG") {
        e.preventDefault();
        dropCurrentInventoryItem();
      }
      if (e.code === "Digit1") {
        e.preventDefault();
        useInventorySlot(0);
      }
    });
    window.addEventListener("keyup", (e) => { keys[e.code] = false; });

    (function setupMobileMovePad() {
      const pad = document.getElementById("mobileMovePad");
      const knob = document.getElementById("mobileMoveKnob");
      const label = document.getElementById("uiMobileWalkLabel");
      if (!pad || !knob) return;

      const updateStickFromClient = (clientX, clientY) => {
        const rect = pad.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const maxR = Math.max(28, rect.width * 0.36);
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        const norm = Math.min(1, dist / maxR);
        if (norm > 0.14) {
          mobileJoy.vx = dx / Math.max(1, dist);
          mobileJoy.vz = dy / Math.max(1, dist);
          mobileJoy.isSprint = norm >= 0.78;
          pad.classList.toggle("sprint-touch", mobileJoy.isSprint);
          if (label) {
            label.textContent = mobileJoy.isSprint
              ? (currentLang === "en" ? "RUN" : "奔跑")
              : (currentLang === "en" ? "MOVE" : "走路");
          }
        } else {
          mobileJoy.vx = 0;
          mobileJoy.vz = 0;
          mobileJoy.isSprint = false;
          pad.classList.remove("sprint-touch");
          if (label) label.textContent = currentLang === "en" ? "MOVE" : "走路";
        }
      };

      const resetStick = () => {
        mobileJoy.active = false;
        mobileJoy.pointerId = null;
        mobileJoy.vx = 0;
        mobileJoy.vz = 0;
        mobileJoy.isSprint = false;
        knob.style.transform = "translate(0px, 0px)";
        pad.classList.remove("active-touch", "sprint-touch");
        if (label) label.textContent = currentLang === "en" ? "MOVE" : "走路";
      };

      pad.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        sound.init();
        mobileJoy.active = true;
        mobileJoy.pointerId = e.pointerId;
        pad.classList.add("active-touch");
        if (pad.setPointerCapture) {
          try { pad.setPointerCapture(e.pointerId); } catch (err) {}
        }
        updateStickFromClient(e.clientX, e.clientY);
      });

      pad.addEventListener("pointermove", (e) => {
        if (!mobileJoy.active || e.pointerId !== mobileJoy.pointerId) return;
        e.preventDefault();
        updateStickFromClient(e.clientX, e.clientY);
      });

      pad.addEventListener("pointerup", (e) => {
        if (e.pointerId === mobileJoy.pointerId) resetStick();
      });
      pad.addEventListener("pointercancel", (e) => {
        if (e.pointerId === mobileJoy.pointerId) resetStick();
      });
    })();

    function findValidKillerSpawn(survActors, usedSpots = []) {
      for (let tries = 0; tries < 220; tries++) {
        const kx = -WORLD_HALF_W + 7 + Math.random() * (WORLD_HALF_W * 2 - 14);
        const kz = -WORLD_HALF_H + 7 + Math.random() * (WORLD_HALF_H * 2 - 14);
        if (isWorldPointBlocked(kx, kz, 1.1)) continue;
        if (survActors.some((s) => Math.hypot(s.x - kx, s.z - kz) < 28)) continue;
        if (usedSpots.some((u) => Math.hypot(u.x - kx, u.z - kz) < 14)) continue;
        return { x: kx, z: kz };
      }
      return { x: -42, z: -26 };
    }

    function applyCharacterVisionAndFog(activeHeroObj) {
      if (!scene || !playerFlashSpot || !activeHeroObj) return;
      const v = activeHeroObj.vision || 15;
      baseFogDensity = Math.max(0.0085, 0.022 - v * 0.00052);
      scene.fog.density = baseFogDensity;
      playerFlashSpot.distance = 14 + v * 0.85;
      playerFlashSpot.intensity = 1.35 + (v - 14) * 0.06;
    }

    function setRandomWeather(forcedWeather = null, announce = true) {
      const modes = ["clear", "rain", "heavy_fog"];
      let next = forcedWeather;
      if (!next) {
        const pool = modes.filter((m) => m !== currentWeather);
        next = pool[Math.floor(Math.random() * pool.length)];
      }
      currentWeather = next;
      weatherChangeTimer = 42 + Math.random() * 28;
      const isEn = currentLang === "en";

      const badge = document.getElementById("weatherBadge");
      const tipBanner = document.getElementById("battleTipBanner");

      if (currentWeather === "rain") {
        if (rainParticleSystem) rainParticleSystem.visible = true;
        if (scene) {
          scene.background.setHex(0x0c171d);
          scene.fog.color.setHex(0x0f1d24);
        }
        if (dirLight) dirLight.intensity = 0.92;
        if (badge) {
          badge.textContent = isEn ? "🌧️ Forest Rainstorm" : "🌧️ 森林暴雨";
          badge.style.background = "rgba(14, 116, 144, 0.35)";
          badge.style.color = "#67e8f9";
          badge.style.borderColor = "rgba(34, 211, 238, 0.65)";
        }
        sound.fx(240, 140, 0.45, "sine", 0.32);
        if (announce && tipBanner) {
          tipBanner.textContent = isEn
            ? "🌧️ Weather Shift: A heavy rainstorm hits the forest, obscuring vision and footsteps!"
            : "🌧️ 天氣變化：森林降下傾盆暴雨，雨聲與水氣干擾視線與腳步聲！";
        }
      } else if (currentWeather === "heavy_fog") {
        if (rainParticleSystem) rainParticleSystem.visible = false;
        if (scene) {
          scene.background.setHex(0x1b2621);
          scene.fog.color.setHex(0x1f2c26);
        }
        if (dirLight) dirLight.intensity = 0.82;
        if (badge) {
          badge.textContent = isEn ? "🌫️ Heavy Fog" : "🌫️ 濃霧瀰漫";
          badge.style.background = "rgba(75, 85, 99, 0.45)";
          badge.style.color = "#e5e7eb";
          badge.style.borderColor = "rgba(156, 163, 175, 0.7)";
        }
        sound.fx(180, 120, 0.4, "sine", 0.28);
        if (announce && tipBanner) {
          tipBanner.textContent = isEn
            ? "🌫️ Weather Shift: Dense fog blankets the forest! Watch closely for lurking killers!"
            : "🌫️ 天氣變化：森林突然起大霧！能見度大幅降低，小心暗處逼近的身影！";
        }
      } else {
        if (rainParticleSystem) rainParticleSystem.visible = false;
        if (scene) {
          scene.background.setHex(0x132019);
          scene.fog.color.setHex(0x15221b);
        }
        if (dirLight) dirLight.intensity = 1.28;
        if (badge) {
          badge.textContent = isEn ? "☁️ Misty Breeze" : "☁️ 陰霧微風";
          badge.style.background = "rgba(30, 58, 138, 0.32)";
          badge.style.color = "#93c5fd";
          badge.style.borderColor = "rgba(59, 130, 246, 0.65)";
        }
        if (announce && tipBanner) {
          tipBanner.textContent = isEn
            ? "☁️ Weather Shift: Fog thins out into a calm misty breeze."
            : "☁️ 天氣變化：霧氣稍散，森林恢復陰霧微風能見度。";
        }
      }
    }

    let missionBannerTimeout1 = null;
    let missionBannerTimeout2 = null;
    function showMissionIntroBanner() {
      const mb = document.getElementById("missionIntroBanner");
      if (!mb) return;
      if (missionBannerTimeout1) clearTimeout(missionBannerTimeout1);
      if (missionBannerTimeout2) clearTimeout(missionBannerTimeout2);
      mb.textContent = currentLang === "en"
        ? "Severe weather forced your plane down in the forest—killers are closing in. Survive until rescue arrives!"
        : "天候惡劣導致飛機迫降森林，黑暗中殺人魔正在逼近……撐到救援抵達，活下去！";
      mb.style.display = "block";
      mb.style.opacity = "1";
      missionBannerTimeout1 = setTimeout(() => {
        mb.style.opacity = "0";
        missionBannerTimeout2 = setTimeout(() => {
          mb.style.display = "none";
        }, 680);
      }, 4500);
    }

    function launchSurvivalBattle(fromPeer = false, customSeed = null) {
      try {
        if (document.activeElement) document.activeElement.blur();
        sound.init();
        initThreeEngine();
        resizeLabelCanvas();

        const code = (document.getElementById("inputRoomCode").value || "FLT-404").trim().toUpperCase();
        const isEn = currentLang === "en";
        const playerName = (document.getElementById("inputPlayerName").value || (isEn ? "Survivor-01" : "倖存者-01")).trim();
        const diff = document.getElementById("selectDifficulty").value;
        activeDifficulty = diff;
        const killerChoice = document.getElementById("selectCustomKiller").value;
        const seed = customSeed !== null ? customSeed : Math.floor(Math.random() * 100000);

        if (gameMode === "multi" && mpChannel && !fromPeer) {
          try { mpChannel.postMessage({ type: "start_match", id: mpClientId, code, diff, killerChoice, seed }); } catch (e) {}
        }

        switchScreen("screen-game");
        syncViewportAndCanvas();
        buildSurvivalForest3D();

        while (actorGroup.children.length > 0) actorGroup.remove(actorGroup.children[0]);
        while (propFxGroup.children.length > 0) propFxGroup.remove(propFxGroup.children[0]);

        spawnWorldItems();
        spawnRadioBeacons();
        spawnCrowFlocks();

        gamePhase = "prep_countdown";
        phaseTimer = 10.0;
        timeLeft = 600;
        killerReleased = false;
        spawnedOnceGuard = false;
        pendingKillerDefs = [];
        precomputedKillerSpots = [];
        pointerTarget = null;
        nearestGroundItem = null;
        nearestGrave = null;
        nearestBeacon = null;
        airdropCrates = [];
        airdropTriggered7 = false;
        airdropTriggered3 = false;
        bloodMoonActive = false;
        document.getElementById("bloodMoonBanner").style.display = "none";
        document.getElementById("fearOverlay").style.background = "none";
        footprints = [];
        wolfTracks = [];
        activeWolves = [];
        killerTraps = [];
        activeEffects = [];
        smokeZones = [];
        electricTraps = [];
        decoys = [];
        actors = [];

        const chosenHero = HEROES.find((h) => h.id === selectedHeroId) || HEROES[5];
        const allKillers = HEROES.filter((h) => h.side === "killer");
        const diffBonus = 0.0;

        const spawnSurvivor = (name, hObj, isPlayer, x, z, sectorIdx = 0) => {
          const rig = createArticulatedCharacter(hObj);
          rig.root.position.set(x, 0, z);
          actorGroup.add(rig.root);
          const homeSectors = [
            { x: -72, z: -52 }, { x: -72, z: 52 }, { x: 72, z: -52 },
            { x: 72, z: 52 },   { x: -30, z: -58 }, { x: 30, z: 58 }
          ];
          const speedScale = isPlayer ? 1.08 : 0.90;
          return {
            name, hero: hObj, side: "survivor", isPlayer, rig,
            x, z, prevFrameX: x, prevFrameZ: z, vxEst: 0, vzEst: 0,
            rotY: -Math.PI * 0.5, r: hObj.id === "little_fu" ? 0.42 : 0.5,
            walkSpeed: (hObj.walkSpeed / 22) * speedScale,
            runSpeed: (hObj.runSpeed / 22) * speedScale,
            currentSpeed: 0, dashSurge: 0,
            isMoving: false, isRunning: false, isCrouching: false, isGhost: false,
            dashTimer: 0, dashCd: 0, skillTimer: 0, skillCd: 0, skillSilenceTimer: 0,
            trapCd: 0, trappedTimer: 0, webbedTimer: 0, chainedTimer: 0,
            treeMimicTimer: 0, animalMimicTimer: 0, mimicAnimalKind: null,
            skateTimer: 0, barbieWardTimer: 0,
            pushVx: 0, pushVz: 0, pushTimer: 0, staggerTimer: 0,
            hidingInGrave: null, graveSlot: null, graveHideDuration: 0, injuredCount: 0,
            downedTimer: 0, rescueCount: 0, rescueTargetId: null, bushRustleCd: 0,
            cloakTimer: 0, flyTimer: 0, sodaTimer: 0,
            inventory: [],
            stunTimer: 0, shield: 0, caught: false,
            stepAccum: 0, stepSide: 1,
            homeSector: homeSectors[sectorIdx % homeSectors.length],
            aiTimer: 0, aiAngle: Math.random() * Math.PI * 2,
            aiGoal: null, aiGoalTimer: 0,
            navPath: [], navTargetX: null, navTargetZ: null, navRepathTimer: 0,
            stuckCheckTimer: 0, lastCheckX: x, lastCheckZ: z, stuckFlip: false,
            aiStateLabel: "展開撤離行動", aiSkillReason: "技能就緒"
          };
        };

        const crashSpots = [
          { x: 25.5, z: -12.5 }, { x: 23.8, z: -9.5 }, { x: 24.5, z: -2.2 },
          { x: 26.8, z: 0.8 },  { x: 38.5, z: -12.0 }, { x: 40.5, z: -4.5 }, { x: 37.5, z: 1.5 }
        ];

        if (chosenHero.side === "killer") {
          player = null;
          pendingKillerDefs.push({ name: playerName, hero: chosenHero, isPlayer: true, diffBonus });
          const survPool = HEROES.filter((h) => h.side === "survivor");
          for (let i = 0; i < 6; i++) {
            const h = survPool[i % survPool.length];
            const sp = crashSpots[i % crashSpots.length];
            actors.push(spawnSurvivor(tHero(h).name, h, false, sp.x, sp.z, i));
          }
        } else {
          player = spawnSurvivor(playerName, chosenHero, true, crashSpots[0].x, crashSpots[0].z, 0);
          actors.push(player);

          const firstKiller = killerChoice === "random"
            ? allKillers[Math.floor(Math.random() * allKillers.length)]
            : (allKillers.find((k) => k.id === killerChoice) || allKillers[0]);
          pendingKillerDefs.push({ name: tHero(firstKiller).name, hero: firstKiller, isPlayer: false, diffBonus });

          if (diff === "hell") {
            const remainKillers = allKillers.filter((k) => k.id !== firstKiller.id);
            const secondKiller = remainKillers[Math.floor(Math.random() * remainKillers.length)] || allKillers[1];
            pendingKillerDefs.push({ name: tHero(secondKiller).name, hero: secondKiller, isPlayer: false, diffBonus });
          }

          const survPool = HEROES.filter((h) => h.side === "survivor" && h.id !== chosenHero.id);
          for (let i = 0; i < 6; i++) {
            const h = survPool[i % survPool.length];
            const sp = crashSpots[(i + 1) % crashSpots.length];
            actors.push(spawnSurvivor(tHero(h).name, h, false, sp.x, sp.z, i + 1));
          }
        }

        const survActors = actors.filter((a) => a.side === "survivor");
        for (const kd of pendingKillerDefs) {
          const spot = findValidKillerSpawn(survActors, precomputedKillerSpots);
          precomputedKillerSpots.push(spot);
          const preRig = createArticulatedCharacter(kd.hero);
          preRig.root.position.set(spot.x, 0, spot.z);
          preRig.root.visible = false;
          actorGroup.add(preRig.root);
          kd.preBuiltRig = preRig;
        }

        const activeHero = player ? player.hero : chosenHero;
        const activeHeroLoc = tHero(activeHero);
        applyCharacterVisionAndFog(activeHero);

        const initialWeathers = ["clear", "rain", "heavy_fog"];
        setRandomWeather(initialWeathers[Math.floor(Math.random() * initialWeathers.length)], false);

        document.getElementById("dockPortrait").innerHTML = `<img src="${generateHeroPortraitDataUrl(activeHero)}" alt="${activeHeroLoc.name}" style="width:100%;height:100%;object-fit:cover;border-radius:6px;" />`;
        document.getElementById("dockHeroName").textContent = `${playerName} · ${activeHeroLoc.name}`;
        document.getElementById("wheelSkillSvgBox").innerHTML = CUSTOM_ICONS[activeHero.iconKey];
        document.getElementById("wheelSkillName").textContent = activeHeroLoc.skillName;
        document.getElementById("btnGhostCycle").style.display = "none";
        document.getElementById("btnCrouchToggle").classList.remove("active-toggle");
        document.getElementById("btnSkillE").style.display = "flex";
        document.getElementById("btnSkillSpace").style.display = "flex";

        if (chosenHero.side === "killer") {
          const hLoc = tHero(chosenHero);
          document.getElementById("btnCrouchToggle").style.display = "none";
          document.getElementById("btnKillerRadar").style.display = "flex";
          document.getElementById("svgIconSprint").innerHTML = CUSTOM_ICONS[chosenHero.rIconKey || "blood_roar"];
          document.getElementById("keycapSpaceBadge").textContent = "R";
          document.getElementById("wheelAuxLabel").textContent = hLoc.rSkillName || (isEn ? "R-Skill" : "副技能");
          document.getElementById("battleTipBanner").textContent = isEn
            ? `Killer spawns in 10s! Move with WASD / Bottom-Left Pad · [E] ${hLoc.skillName} · [R] ${hLoc.rSkillName} · [Q] Radar (2m CD)!`
            : `殺人魔現身倒數 10 秒！倒數結束後可移動、按 [E] ${hLoc.skillName}、[R] ${hLoc.rSkillName}、[Q] 雷達偵測（冷卻 2 分鐘）！`;
        } else {
          document.getElementById("btnCrouchToggle").style.display = "flex";
          document.getElementById("btnKillerRadar").style.display = "none";
          document.getElementById("svgIconSprint").innerHTML = CUSTOM_ICONS.sprint;
          document.getElementById("keycapSpaceBadge").textContent = "Space";
          document.getElementById("wheelAuxLabel").textContent = isEn ? "Sprint" : "衝刺";
          const kNames = pendingKillerDefs.map((k) => k.name).join(isEn ? ", " : "、");
          document.getElementById("battleTipBanner").textContent = isEn
            ? `Evacuate the wreckage & await Airdrops! [${kNames}] arrives in 10 seconds!`
            : `快撤離機骸並留意空投補給箱！10 秒後【${kNames}】即將現身追獵！`;
        }
        document.getElementById("radarMinimapPanel").style.display = "none";
        showMissionIntroBanner();
        refreshInventoryHud();
        const startTarget = player || survActors[0];
        camFocus.x = startTarget ? startTarget.x : 25.5;
        camFocus.y = 0;
        camFocus.z = startTarget ? startTarget.z : -12.5;
        camera.position.set(camFocus.x, CAM_HEIGHT, camFocus.z + CAM_OFFSET_Z);
        camera.lookAt(camFocus.x, CAM_LOOK_Y, camFocus.z);
        if (renderer && scene && camera) {
          renderer.compile(scene, camera);
        }

        running = true;
        lastFrame = performance.now();
        timerAcc = 0;
      } catch (err) {
        console.error("Launch error:", err);
        document.getElementById("roomSyncInfo").textContent = currentLang === "en"
          ? "Initialization issue occurred. Please click Confirm again."
          : "進入戰場時發生初始化問題，請再點擊一次確認按鈕。";
      }
    }

    function spawnKillersIntoBattle() {
      if (spawnedOnceGuard) return;
      spawnedOnceGuard = true;
      const survActors = actors.filter((a) => a.side === "survivor");

      pendingKillerDefs.forEach((kd, idx) => {
        const spot = precomputedKillerSpots[idx] || findValidKillerSpawn(survActors, precomputedKillerSpots);
        const rig = kd.preBuiltRig || createArticulatedCharacter(kd.hero);
        rig.root.position.set(spot.x, 0, spot.z);
        rig.root.visible = true;
        if (!kd.preBuiltRig) actorGroup.add(rig.root);

        const killerSpeedScale = kd.isPlayer ? 1.18 : 1.00;
        const baseWalk = (kd.hero.walkSpeed / 22) * killerSpeedScale;
        const baseRun = (kd.hero.runSpeed / 22) * killerSpeedScale;

        const kActor = {
          name: kd.name, hero: kd.hero, side: "killer", isPlayer: kd.isPlayer, rig,
          x: spot.x, z: spot.z, prevFrameX: spot.x, prevFrameZ: spot.z, vxEst: 0, vzEst: 0,
          rotY: 0, r: 0.72,
          walkSpeed: baseWalk,
          runSpeed: baseRun,
          currentSpeed: 0, dashSurge: 0,
          isMoving: false, isRunning: false, isCrouching: false, isGhost: false,
          dashTimer: 0, dashCd: 0, skillTimer: 0, skillCd: 0, skillSilenceTimer: 0,
          trapCd: 0, radarCd: 0, radarTimer: 0, attackRecoveryTimer: 0,
          laughCd: 4.0 + idx * 3.0,
          trappedTimer: 0, webbedTimer: 0, chainedTimer: 0,
          treeMimicTimer: 0, animalMimicTimer: 0, skateTimer: 0,
          pushVx: 0, pushVz: 0, pushTimer: 0, staggerTimer: 0,
          hidingInGrave: null, graveSlot: null, injuredCount: 0,
          cloakTimer: 0, flyTimer: 0, sodaTimer: 0,
          wolfTrailBoostTimer: 0,
          frenzyTimer: 0,
          inventory: [],
          stunTimer: 0, shield: 0, caught: false,
          stepAccum: 0, stepSide: 1,
          aiTimer: 0, aiAngle: Math.random() * Math.PI * 2,
          aiStateLabel: "狩獵開始", aiSkillReason: "技能就緒",
          navPath: [], navTargetX: null, navTargetZ: null, navRepathTimer: 0,
          patrolQueue: [], currentPatrolGoal: null,
          inspectSpot: null, inspectTimer: 0, checkedSpots: [],
          stuckCheckTimer: 0, lastCheckX: spot.x, lastCheckZ: spot.z, stuckFlip: false,
          chaseTarget: null, catchPhraseIdx: 0
        };
        actors.push(kActor);
        if (kd.isPlayer) player = kActor;
      });
      killerReleased = true;
      sound.fx(110, 260, 0.45, "sawtooth", 0.55);
      if (player && player.side === "killer") {
        document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? "You have arrived! Touch survivors to down them · [E] Skill · [Q] Radar (2m CD) · [R] Skill!"
          : "你已現身！碰觸逃生者即可擊倒 · [E] 專屬技能 · [Q] 雷達偵測（冷卻 2 分鐘） · [R] 專屬副技能！";
      } else {
        document.getElementById("battleTipBanner").textContent = currentLang === "en"
          ? "10s prep is over! The Killer has entered the forest—survive or activate Radio Beacons!"
          : "10 秒準備結束！殺人魔已現身展開追獵，可啟動無線電信標縮短救援時間！";
      }
    }

    function buildFullMapPatrolPoints() {
      const rawPoints = [
        { x: -90, z: -60, label: "西北極深林角" },
        { x: -90, z: 0,   label: "西側林緣中段" },
        { x: -90, z: 60,  label: "西南極深林角" },
        { x: -54, z: -42, label: "西北荒野古墓" },
        { x: -56, z: 38,  label: "西南荒野古墓" },
        { x: -32, z: -60, label: "中北河西林角" },
        { x: -32, z: 60,  label: "中南河西林角" },
        { x: 0,   z: -40, label: "北橋渡口要道" },
        { x: 0,   z: 0,   label: "中央主橋要道" },
        { x: 0,   z: 40,  label: "南橋渡口要道" },
        { x: 32,  z: -60, label: "中北河東林角" },
        { x: 32,  z: 60,  label: "中南河東林角" },
        { x: 33,  z: -6,  label: "客機墜毀殘骸區" },
        { x: 54,  z: -44, label: "東北荒野古墓" },
        { x: 56,  z: 42,  label: "東南荒野古墓" },
        { x: 90,  z: -60, label: "東北極深林角" },
        { x: 90,  z: 0,   label: "東側林緣中段" },
        { x: 90,  z: 60,  label: "東南極深林角" }
      ];
      const validPoints = [];
      for (const pt of rawPoints) {
        let vx = pt.x, vz = pt.z;
        if (isWorldPointBlocked(vx, vz, 0.85)) {
          for (let r = 2; r <= 8; r += 2) {
            let found = false;
            for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
              const tx = pt.x + Math.cos(a) * r;
              const tz = pt.z + Math.sin(a) * r;
              if (!isWorldPointBlocked(tx, tz, 0.85)) {
                vx = tx; vz = tz; found = true; break;
              }
            }
            if (found) break;
          }
        }
        validPoints.push({ x: vx, z: vz, label: pt.label });
      }
      for (let i = validPoints.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [validPoints[i], validPoints[j]] = [validPoints[j], validPoints[i]];
      }
      return validPoints;
    }

    function buildCrossRiverWaypoints(sx, sz, tx, tz) {
      const sRiverX = getRiverCenterX(sz);
      const tRiverX = getRiverCenterX(tz);
      const sSide = sx < sRiverX ? -1 : 1;
      const tSide = tx < tRiverX ? -1 : 1;

      const onBridgeInfo = getBridgeWalkInfo(sx, sz, 2.5, 2.0);
      if (onBridgeInfo) {
        const bt = onBridgeInfo.bt;
        const cosR = Math.cos(bt.rotY);
        const sinR = Math.sin(bt.rotY);
        const entryOffset = bt.walkHalfLen + 3.2;
        const exitSide = tx < bt.cx ? -1 : 1;
        const exitPt = {
          x: bt.cx + exitSide * entryOffset * cosR,
          z: bt.cz - exitSide * entryOffset * sinR
        };
        const tailPath = computeAStarPath(exitPt.x, exitPt.z, tx, tz);
        return [exitPt, ...tailPath];
      }

      if (sSide === tSide) return null;

      let bestB = BRIDGES[0];
      let bestCost = 1e9;
      for (const b of BRIDGES) {
        const bx = getRiverCenterX(b.z);
        const cost = Math.hypot(sx - bx, sz - b.z) + Math.hypot(tx - bx, tz - b.z);
        if (cost < bestCost) {
          bestCost = cost;
          bestB = b;
        }
      }
      const bt = getBridgeTransform(bestB);
      const cosR = Math.cos(bt.rotY);
      const sinR = Math.sin(bt.rotY);
      const entryOffset = bt.walkHalfLen + 3.2;

      const westApproach = { x: bt.cx - entryOffset * cosR, z: bt.cz + entryOffset * sinR };
      const bridgeCenter = { x: bt.cx, z: bt.cz };
      const eastApproach = { x: bt.cx + entryOffset * cosR, z: bt.cz - entryOffset * sinR };

      const firstAppr = sSide < 0 ? westApproach : eastApproach;
      const secondAppr = sSide < 0 ? eastApproach : westApproach;

      const path = computeAStarPath(sx, sz, firstAppr.x, firstAppr.z);
      if (Math.hypot(sx - firstAppr.x, sz - firstAppr.z) < 4.5) {
        path.length = 0;
      }
      path.push(bridgeCenter);
      path.push(secondAppr);
      const tailPath = computeAStarPath(secondAppr.x, secondAppr.z, tx, tz);
      for (const p of tailPath) path.push(p);
      return path;
    }

    function predictTargetAimPoint(shooter, target, projectileSpeed) {
      const dist = Math.hypot(target.x - shooter.x, target.z - shooter.z);
      const travelTime = Math.min(0.85, dist / Math.max(1, projectileSpeed));
      const predX = target.x + (target.vxEst || 0) * travelTime * 0.85;
      const predZ = target.z + (target.vzEst || 0) * travelTime * 0.85;
      if (!isWorldPointBlocked(predX, predZ, 0.35) && hasLineOfSight(shooter.x, shooter.z, predX, predZ, 0.3)) {
        return { x: predX, z: predZ };
      }
      return { x: target.x, z: target.z };
    }

    function evaluateKillerTacticalAction(k, dt, killers) {
      const aiCfg = getAiDifficultyConfig(activeDifficulty);
      let bestTarget = null;
      let bestScore = -1e9;
      let targetReason = "巡邏搜索林區";

      const nowSec = performance.now() * 0.001;
      if (!k.checkedSpots) k.checkedSpots = [];
      k.checkedSpots = k.checkedSpots.filter((item) => nowSec - item.time < 28);

      if (aiCfg.allowActiveSkills && (k.radarCd || 0) <= 0 && (k.skillSilenceTimer || 0) <= 0 && !k.chaseTarget && (k.noTargetTimer || 0) > aiCfg.radarNoTargetThreshold) {
        activateKillerRadarSkill(k);
        k.noTargetTimer = 0;
      }

      for (const dcy of decoys) {
        const d = Math.hypot(k.x - dcy.x, k.z - dcy.z);
        if (d < 24 && dcy.kind === "tai_clone") {
          bestTarget = dcy;
          targetReason = "追擊【泰英俊】簽名分身";
          break;
        }
      }

      for (const gv of graveSites) {
        const distToGraveCenter = Math.hypot(k.x - gv.x, k.z - gv.z);
        if (distToGraveCenter <= 2.95 && isInsideGraveCorridor(k.x, k.z, gv)) {
          const hiddenSlot = gv.slots.find((sl) => sl.occupant && sl.occupant.side === "survivor" && !sl.occupant.caught && !sl.occupant.isGhost && sl.occupant.hidingInGrave === gv);
          if (hiddenSlot) {
            const victim = hiddenSlot.occupant;
            exitGraveHiding(victim, true);
            victim.isCrouching = false;
            k.inspectSpot = null;
            k.inspectTimer = 0;
            k.rotY = Math.atan2(victim.x - k.x, victim.z - k.z);
            k.aiAngle = k.rotY;
            if ((k.attackRecoveryTimer || 0) <= 0 && k.stunTimer <= 0) {
              handleKillerStrikeSurvivor(k, victim);
            }
            k.chaseTarget = victim;
            k.aiStateLabel = `掀開墳墓棺木揪出【${victim.name}】！`;
            return victim;
          }
        }
      }

      if (!bestTarget) {
        const radarActive = (k.radarTimer || 0) > 0;
        for (const s of actors) {
          if (s.side !== "survivor" || s.caught || s.isGhost) continue;
          if (!radarActive && s.cloakTimer > 0) continue;
          // 獸醫在「動物擬態」期間不被殺人魔 AI 察覺（視為普通野生動物忽略），除非雷達掃描啟動
          if (!radarActive && (s.animalMimicTimer || 0) > 0) continue;
          const cov = getCoverStatus(s);
          const d = Math.hypot(k.x - s.x, k.z - s.z);

          const isStealthHidden = (s.isCrouching && cov.inBush) || Boolean(s.hidingInGrave);
          if (isStealthHidden && !radarActive) {
            if (s.hidingInGrave && Math.hypot(k.x - s.hidingInGrave.x, k.z - s.hidingInGrave.z) <= 2.95 && isInsideGraveCorridor(k.x, k.z, s.hidingInGrave)) {
              exitGraveHiding(s, true);
              s.isCrouching = false;
              bestTarget = s;
              bestScore = 999;
              targetReason = `搜查墳墓揪出【${s.name}】！`;
              break;
            }
            if (d <= 2.35 && (k.inspectTimer || 0) > 0 && !s.hidingInGrave) {
              s.isCrouching = false;
              bestTarget = s;
              bestScore = 999;
              targetReason = `搜查草叢揪出【${s.name}】！`;
              break;
            }
            continue;
          }

          const detectRange = radarActive ? 220.0 : (cov.anyCover ? aiCfg.coverDetectRange : aiCfg.unobstructedDetectRange);
          if (d > detectRange) continue;

          let score = 60 - d * (radarActive ? 0.35 : 0.85);
          if ((s.injuredCount || 0) > 0) score += 16;
          if (s.trappedTimer > 0 || (s.webbedTimer || 0) > 0 || (s.chainedTimer || 0) > 0) score += 28;
          if (hasLineOfSight(k.x, k.z, s.x, s.z, 0.35)) score += 12;
          if (killers.length > 1 && killers.some((other) => other !== k && other.chaseTarget === s)) {
            score -= aiCfg.cooperateBonus;
          }

          if (score > bestScore) {
            bestScore = score;
            bestTarget = s;
            targetReason = radarActive
              ? `📡 雷達鎖定【${s.name}】(距離 ${d.toFixed(1)}m)`
              : `鎖定【${s.name}】(距離 ${d.toFixed(1)}m)`;
          }
        }
      }

      if (!bestTarget && wolfTracks.length > 0 && aiCfg.key !== "easy") {
        const latestPaw = wolfTracks[wolfTracks.length - 1];
        if (Math.hypot(k.x - latestPaw.x, k.z - latestPaw.z) < 55) {
          bestTarget = latestPaw;
          targetReason = "沿野狼爪印追蹤方向";
        }
      }

      if (!bestTarget && footprints.length > 0 && aiCfg.key !== "easy") {
        const latestFp = footprints[footprints.length - 1];
        if (Math.hypot(k.x - latestFp.x, k.z - latestFp.z) < 48) {
          bestTarget = latestFp;
          targetReason = "追蹤地面跑步腳印";
        }
      }

      if (!bestTarget) {
        if ((k.inspectTimer || 0) > 0 && k.inspectSpot) {
          k.inspectTimer = Math.max(0, k.inspectTimer - dt);
          bestTarget = k.inspectSpot;
          targetReason = `仔細搜查【${k.inspectSpot.label}】`;
          if (k.inspectTimer === 0) {
            k.checkedSpots.push({ key: k.inspectSpot.key, time: nowSec });
            k.inspectSpot = null;
          }
        } else if (aiCfg.key !== "easy") {
          let candSpot = null;
          let bestSpotDist = aiCfg.key === "hell" || aiCfg.key === "nightmare" ? 44.0 : 34.0;

          for (const gv of graveSites) {
            const key = `grave_${gv.id}`;
            if (k.checkedSpots.some((c) => c.key === key)) continue;
            const d = Math.hypot(k.x - gv.x, k.z - gv.z);
            if (d < bestSpotDist) {
              bestSpotDist = d;
              candSpot = { x: gv.x, z: gv.z, key, label: gv.label };
            }
          }

          for (let si = 0; si < smokeZones.length; si++) {
            const sm = smokeZones[si];
            const key = `smoke_${Math.round(sm.x)}_${Math.round(sm.z)}`;
            if (k.checkedSpots.some((c) => c.key === key)) continue;
            const d = Math.hypot(k.x - sm.x, k.z - sm.z);
            if (d < bestSpotDist) {
              bestSpotDist = d;
              candSpot = { x: sm.x, z: sm.z, key, label: "濃密煙幕區" };
            }
          }

          if (!candSpot) {
            for (let bi = 0; bi < bushes.length; bi++) {
              const b = bushes[bi];
              if (!b.isDense) continue;
              const key = `bush_${bi}`;
              if (k.checkedSpots.some((c) => c.key === key)) continue;
              const d = Math.hypot(k.x - b.x, k.z - b.z);
              if (d < 26.0 && d < bestSpotDist) {
                bestSpotDist = d;
                candSpot = { x: b.x, z: b.z, key, label: "濃密草叢掩體" };
              }
            }
          }

          if (candSpot) {
            bestTarget = candSpot;
            targetReason = `前往檢查【${candSpot.label}】`;
            const isGraveInspect = candSpot.key.startsWith("grave_");
            const reachRadius = isGraveInspect ? 1.85 : 2.8;
            if (bestSpotDist < reachRadius) {
              k.inspectSpot = candSpot;
              k.inspectTimer = aiCfg.inspectDuration;
              targetReason = `走入墓穴仔細搜查【${candSpot.label}】`;
            }
          }
        }
      } else {
        k.inspectSpot = null;
        k.inspectTimer = 0;
      }

      if (!bestTarget) {
        if (!k.patrolQueue || k.patrolQueue.length === 0) {
          k.patrolQueue = buildFullMapPatrolPoints();
        }
        if (!k.currentPatrolGoal || Math.hypot(k.x - k.currentPatrolGoal.x, k.z - k.currentPatrolGoal.z) < 4.2) {
          k.currentPatrolGoal = k.patrolQueue.shift();
          if (!k.currentPatrolGoal) {
            k.patrolQueue = buildFullMapPatrolPoints();
            k.currentPatrolGoal = k.patrolQueue.shift();
          }
        }
        if (k.currentPatrolGoal) {
          bestTarget = k.currentPatrolGoal;
          targetReason = `全圖角落搜尋：前往【${k.currentPatrolGoal.label}】`;
        }
      }

      k.chaseTarget = (bestTarget && bestTarget.side === "survivor") ? bestTarget : null;
      k.noTargetTimer = k.chaseTarget ? 0 : ((k.noTargetTimer || 0) + dt);
      k.aiStateLabel = bestTarget ? targetReason : "全圖角落搜尋中";

      if (!aiCfg.allowActiveSkills) {
        k.aiSkillReason = "低強度新手 AI：不主動施放技能";
        return bestTarget;
      }

      const isHighSkill = aiCfg.key === "nightmare" || aiCfg.key === "hell";

      if ((k.skillSilenceTimer || 0) > 0) {
        k.aiSkillReason = `🎀 遭芭比娃娃封印技能 (${k.skillSilenceTimer.toFixed(1)}s)`;
      } else if (k.skillCd > 0) {
        k.aiSkillReason = `技能冷卻中 (${k.skillCd.toFixed(1)}s)`;
      } else if (k.hero.id === "hunter") {
        const hasActiveWolf = activeWolves.some((w) => w.owner === k);
        if (hasActiveWolf) {
          k.aiSkillReason = "野狼正在場上追蹤中";
        } else {
          const anyAliveSurv = actors.some((s) => s.side === "survivor" && !s.caught && !s.isGhost && (s.animalMimicTimer || 0) <= 0);
          if (anyAliveSurv && (!k.chaseTarget || Math.hypot(k.chaseTarget.x - k.x, k.z - k.z) > 4.2)) {
            k.skillCd = k.hero.cd;
            k.skillTimer = 5.0;
            k.aiSkillReason = "積極發動【野狼追擊】跨橋追蹤";
            spawnPhysicalSkillEffect(k);
          } else {
            k.aiSkillReason = "目標已在近身範圍，保留野狼";
          }
        }
      } else if (!k.chaseTarget) {
        k.aiSkillReason = "無直接追擊目標，保留技能";
      } else {
        const t = k.chaseTarget;
        const dist = Math.hypot(t.x - k.x, t.z - k.z);
        const los = hasLineOfSight(k.x, k.z, t.x, t.z, 0.3);
        let utility = 0;
        let rejectReason = "距離或角度未達最佳條件";
        let aimTarget = { x: t.x, z: t.z };

        if (k.hero.id === "butcher") {
          const maxLunge = isHighSkill ? 4.8 : 4.2;
          if (dist <= maxLunge && los) utility = 94;
          else rejectReason = dist > maxLunge ? "目標超出揮刀猛撲距離" : "路徑有障礙物阻擋";
        } else if (k.hero.id === "gunman") {
          const maxRange = isHighSkill ? 28.0 : 23.0;
          if (dist >= 2.2 && dist <= maxRange && los) {
            aimTarget = predictTargetAimPoint(k, t, 26.0);
            utility = 90 + ((t.injuredCount || 0) > 0 ? 15 : 0);
          } else rejectReason = !los ? "射線被障礙物阻擋" : "不在理想射擊射程內";
        } else if (k.hero.id === "web_stalker") {
          const maxWeb = isHighSkill ? 20.0 : 16.5;
          if (dist >= 2.0 && dist <= maxWeb && los && (t.webbedTimer || 0) <= 0) {
            aimTarget = predictTargetAimPoint(k, t, 14.8);
            utility = 92;
          } else rejectReason = !los ? "捕網路徑受阻" : "超出捕網有效範圍";
        } else if (k.hero.id === "yandere") {
          if (dist <= 8.8 && los && (t.chainedTimer || 0) <= 0) utility = 95;
          else rejectReason = !los ? "執念鎖鏈視線受阻" : "目標超出 8.8 公尺鎖鏈範圍";
        } else if (k.hero.id === "mamas_boy") {
          if (dist >= 3.6 && dist <= 9.5 && los) utility = 94;
          else rejectReason = dist < 3.6 ? "已貼近目標無需瞬移" : (!los ? "視線被障礙物阻擋" : "超出 9.5 公尺糾纏瞬移距離");
        }

        if (utility >= 75) {
          k.rotY = Math.atan2(aimTarget.x - k.x, aimTarget.z - k.z);
          k.aiAngle = k.rotY;
          k.skillCd = k.hero.cd;
          k.skillTimer = 2.0;
          k.aiSkillReason = `預判發動【${k.hero.skillName}】(評分 ${utility})`;
          spawnPhysicalSkillEffect(k);
        } else {
          k.aiSkillReason = `保留技能：${rejectReason}`;
        }
      }

      if (k.trapCd <= 0 && (k.skillSilenceTimer || 0) <= 0) {
        if (k.hero.id === "butcher" && k.chaseTarget && Math.hypot(k.chaseTarget.x - k.x, k.chaseTarget.z - k.z) < 6.0) {
          activateKillerSecondarySkill(k);
        } else if (k.hero.id === "gunman" && k.chaseTarget) {
          const d = Math.hypot(k.chaseTarget.x - k.x, k.chaseTarget.z - k.z);
          if (d >= 4.5 && d <= (isHighSkill ? 11.0 : 9.0)) activateKillerSecondarySkill(k);
        } else if (k.hero.id === "hunter" && !k.chaseTarget && (k.noTargetTimer || 0) > (isHighSkill ? 3.5 : 5.5)) {
          activateKillerSecondarySkill(k);
        } else if (k.hero.id === "web_stalker" && (!k.chaseTarget || Math.hypot(k.chaseTarget.x - k.x, k.chaseTarget.z - k.z) > 7.5)) {
          const nearChoke = BRIDGES.some((b) => Math.abs(k.z - b.z) < 7.0 && Math.abs(k.x - getRiverCenterX(b.z)) < 12.5)
                         || GRAVES.some((gv) => Math.hypot(k.x - gv.x, k.z - gv.z) < 8.5);
          if (nearChoke && Math.random() < (isHighSkill ? 0.28 : 0.14)) activateKillerSecondarySkill(k);
        } else if (k.hero.id === "yandere" && k.chaseTarget) {
          const d = Math.hypot(k.chaseTarget.x - k.x, k.chaseTarget.z - k.z);
          if (d >= 5.0 && d <= (isHighSkill ? 16.5 : 13.0)) activateKillerSecondarySkill(k);
        } else if (k.hero.id === "mamas_boy" && k.chaseTarget && Math.hypot(k.chaseTarget.x - k.x, k.chaseTarget.z - k.z) < 4.8) {
          activateKillerSecondarySkill(k);
        }
      }

      return bestTarget;
    }

    function steerSurvivorViaAStar(a, goalX, goalZ, dt) {
      a.navRepathTimer = (a.navRepathTimer || 0) - dt;
      const goalChanged = a.navTargetX === null || Math.hypot(goalX - a.navTargetX, goalZ - a.navTargetZ) > 2.8;
      if (!a.navPath || a.navPath.length === 0 || a.navRepathTimer <= 0 || goalChanged) {
        const bridgeWaypoints = buildCrossRiverWaypoints(a.x, a.z, goalX, goalZ);
        a.navPath = bridgeWaypoints || computeAStarPath(a.x, a.z, goalX, goalZ);
        a.navTargetX = goalX;
        a.navTargetZ = goalZ;
        a.navRepathTimer = 0.95;
      }
      while (a.navPath.length > 1 && Math.hypot(a.navPath[0].x - a.x, a.navPath[0].z - a.z) < 2.6) {
        a.navPath.shift();
      }
      const wp = a.navPath.length > 1 ? a.navPath[0] : { x: goalX, z: goalZ };
      let steerX = wp.x - a.x;
      let steerZ = wp.z - a.z;
      const distToWp = Math.hypot(steerX, steerZ);

      if (distToWp > 2.8) {
        for (const mate of actors) {
          if (mate === a || mate.side !== "survivor" || mate.caught || mate.isGhost || mate.hidingInGrave) continue;
          const mdx = a.x - mate.x;
          const mdz = a.z - mate.z;
          const md = Math.hypot(mdx, mdz);
          if (md > 0.05 && md < 5.2) {
            const pushWeight = ((5.2 - md) / 5.2) * 0.75;
            steerX += (mdx / md) * pushWeight;
            steerZ += (mdz / md) * pushWeight;
          }
        }
      }

      const desiredAng = Math.atan2(steerX, steerZ);
      let angDiff = desiredAng - a.aiAngle;
      while (angDiff > Math.PI) angDiff -= Math.PI * 2;
      while (angDiff < -Math.PI) angDiff += Math.PI * 2;
      if (Math.abs(angDiff) > 0.08) {
        a.aiAngle += Math.sign(angDiff) * Math.min(Math.abs(angDiff), dt * 7.2);
      }
      return { vx: Math.sin(a.aiAngle), vz: Math.cos(a.aiAngle) };
    }

    function unstuckSurvivorNearRiverOrBridge(a) {
      const rx = getRiverCenterX(a.z);
      const rhw = getRiverHalfWidth(a.z);
      const nearB = BRIDGES.find((b) => Math.abs(a.z - b.z) < b.halfZ + 4.8 && Math.abs(a.x - getRiverCenterX(b.z)) < getRiverHalfWidth(b.z) + 5.6);
      if (nearB) {
        const bt = getBridgeTransform(nearB);
        const cosR = Math.cos(bt.rotY);
        const sinR = Math.sin(bt.rotY);
        const dirSign = a.x < bt.cx ? 1 : -1;
        const exitX = bt.cx + dirSign * (bt.walkHalfLen + 2.8) * cosR;
        const exitZ = bt.cz - dirSign * (bt.walkHalfLen + 2.8) * sinR;
        a.navPath = [
          { x: bt.cx, z: bt.cz },
          { x: exitX, z: exitZ }
        ];
        a.navTargetX = exitX;
        a.navTargetZ = exitZ;
        a.navRepathTimer = 1.4;
        a.aiAngle = Math.atan2(bt.cx - a.x, bt.cz - a.z);
        return true;
      }
      if (Math.abs(a.x - rx) < rhw + 3.2) {
        const inlandSign = a.x < rx ? -1 : 1;
        const safeX = Math.max(-PLAYABLE_MAX_X + 6, Math.min(PLAYABLE_MAX_X - 6, rx + inlandSign * (rhw + 10.0)));
        const safeZ = Math.max(-PLAYABLE_MAX_Z + 6, Math.min(PLAYABLE_MAX_Z - 6, a.z + ((a.stuckFlip = !(a.stuckFlip || false)) ? 7.0 : -7.0)));
        a.navPath = computeAStarPath(a.x, a.z, safeX, safeZ);
        a.navTargetX = safeX;
        a.navTargetZ = safeZ;
        a.navRepathTimer = 1.1;
        a.aiAngle = Math.atan2(safeX - a.x, safeZ - a.z);
        return true;
      }
      return false;
    }

    function pickStrategicSurvivorHideout(a, killers) {
      const candidates = [];
      const sector = a.homeSector || { x: 0, z: 0 };
      const allies = actors.filter((m) => m !== a && m.side === "survivor" && !m.caught && !m.isGhost);

      const countAlliesNearPoint = (px, pz, rad = 9.0) => {
        let cnt = 0;
        for (const m of allies) {
          if (Math.hypot(m.x - px, m.z - pz) < rad) cnt++;
          if (m.aiGoal && Math.hypot(m.aiGoal.x - px, m.aiGoal.z - pz) < rad) cnt++;
        }
        return cnt;
      };

      for (const gv of graveSites) {
        const occCount = gv.slots.filter((sl) => sl.occupant && !sl.occupant.caught && !sl.occupant.isGhost && sl.occupant.hidingInGrave === gv).length;
        if (occCount >= 1) continue;
        const crowdCount = countAlliesNearPoint(gv.x, gv.z, 10.0);
        if (crowdCount >= 1) continue;
        const distSelf = Math.hypot(gv.x - a.x, gv.z - a.z);
        const distSector = Math.hypot(gv.x - sector.x, gv.z - sector.z);
        const minKillerD = killers.length > 0
          ? Math.min(...killers.map((k) => Math.hypot(gv.x - k.x, gv.z - k.z)))
          : 40;
        const score = minKillerD * 1.3 - distSector * 0.65 - distSelf * 0.25 + Math.random() * 12;
        candidates.push({ x: gv.x, z: gv.z, kind: "grave", score, label: gv.label });
      }

      for (let i = 0; i < bushes.length; i += 2) {
        const b = bushes[i];
        if (!b) continue;
        const crowdCount = countAlliesNearPoint(b.x, b.z, 9.5);
        if (crowdCount >= 1) continue;
        const distSelf = Math.hypot(b.x - a.x, b.z - a.z);
        if (distSelf < 7.0) continue;
        const distSector = Math.hypot(b.x - sector.x, b.z - sector.z);
        const minKillerD = killers.length > 0
          ? Math.min(...killers.map((k) => Math.hypot(b.x - k.x, b.z - k.z)))
          : 40;
        const score = minKillerD * 1.2 - distSector * 0.7 - distSelf * 0.2 + (b.isDense ? 8 : 0) + Math.random() * 14;
        candidates.push({ x: b.x, z: b.z, kind: "bush", score, label: "獨立林間草叢" });
      }

      if (candidates.length === 0) {
        const rx = Math.max(-PLAYABLE_MAX_X + 8, Math.min(PLAYABLE_MAX_X - 8, sector.x + (Math.random() - 0.5) * 24));
        const rz = Math.max(-PLAYABLE_MAX_Z + 8, Math.min(PLAYABLE_MAX_Z - 8, sector.z + (Math.random() - 0.5) * 24));
        return { x: rx, z: rz, kind: "roam", label: "分區警戒巡遊" };
      }
      candidates.sort((c1, c2) => c2.score - c1.score);
      return candidates[0];
    }

    function evaluateSurvivorTacticalAction(a, dt, killers) {
      let nearK = null, bestD = 22.0;
      for (const k of killers) {
        const d = Math.hypot(a.x - k.x, a.z - k.z);
        if (d < bestD) { bestD = d; nearK = k; }
      }

      if (a.hidingInGrave) {
        a.graveHideDuration = (a.graveHideDuration || 0) + dt;
        a.aiStateLabel = "墳墓棺木中屏息隱藏";
        if (nearK && bestD < 3.5 && killerReleased) {
          exitGraveHiding(a, false);
          a.aiGoal = null;
        } else if (!nearK && a.graveHideDuration > 22.0) {
          exitGraveHiding(a, false);
          a.aiGoal = pickStrategicSurvivorHideout(a, killers);
          a.aiGoalTimer = 18.0;
        } else {
          return { vx: 0, vz: 0 };
        }
      }

      if (a.inventory.length === 0) {
        for (const gi of groundItems) {
          if (!gi.collected && Math.hypot(a.x - gi.x, a.z - gi.z) < 2.2) {
            gi.collected = true;
            propFxGroup.remove(gi.grp);
            a.inventory.push(gi.id);
            break;
          }
        }
      }

      if (nearK && killerReleased) {
        a.aiGoal = null;
        a.aiStateLabel = `遭【${nearK.name}】追擊 (${bestD.toFixed(1)}m)`;
        const los = hasLineOfSight(a.x, a.z, nearK.x, nearK.z, 0.35);

        if (a.inventory.length > 0) {
          const held = a.inventory[0];
          if ((held === "bagua" && bestD < 8.5 && los) ||
              (held === "cloak" && bestD < 9.5) ||
              (held === "copter" && bestD < 7.0) ||
              (held === "supau" && bestD < 12.5) ||
              (held === "medkit" && ((a.injuredCount || 0) > 0 || bestD < 6.5))) {
            if (held === "bagua") {
              a.rotY = Math.atan2(nearK.x - a.x, nearK.z - a.z);
            }
            activateSurvivorItem(a, 0);
          }
        }

        if (a.skillCd <= 0) {
          let useSkill = false;
          if (a.hero.id === "betrayer") {
            const victim = actors.find((m) => m !== a && m.side === "survivor" && !m.caught && !m.isGhost && (m.barbieWardTimer || 0) <= 0 && Math.hypot(m.x - a.x, m.z - a.z) <= 4.6);
            if (victim && bestD < 11.5) useSkill = true;
          } else if (a.hero.id === "mystic_master") {
            if (bestD < 6.5) useSkill = true;
          } else if (a.hero.id === "gardener") {
            if (bestD > 5.0 && bestD < 12.5 && !los) useSkill = true;
          } else if (a.hero.id === "veterinarian") {
            if (bestD < 15.0) useSkill = true;
          } else if (a.hero.id === "little_fu") {
            if (bestD < 8.5 || (a.injuredCount || 0) > 0) useSkill = true;
          } else if (["tai_handsome", "counselor", "skater", "engineer", "camper"].includes(a.hero.id)) {
            if (bestD < 13.5) {
              a.rotY = Math.atan2(nearK.x - a.x, nearK.z - a.z);
              useSkill = true;
            }
          }

          if (useSkill) {
            a.skillCd = a.hero.cd;
            a.skillTimer = a.hero.id === "veterinarian" ? 6.0 : (a.hero.id === "gardener" ? 5.0 : 3.0);
            a.aiSkillReason = `危急施放【${a.hero.skillName}】`;
            spawnPhysicalSkillEffect(a);
          }
        }

        if ((a.treeMimicTimer || 0) > 0) return { vx: 0, vz: 0 };

        const nearGv = findNearbyGrave(a);
        if (nearGv && bestD > 5.2 && !los) {
          if (enterGraveHiding(a, nearGv)) return { vx: 0, vz: 0 };
        }

        const awayAng = Math.atan2(a.x - nearK.x, a.z - nearK.z);
        let bestDest = null;
        let bestFleeScore = -1e9;
        for (let i = 0; i < 12; i++) {
          const testAng = awayAng + (i - 6) * (Math.PI / 6);
          const candX = Math.max(-PLAYABLE_MAX_X + 6, Math.min(PLAYABLE_MAX_X - 6, a.x + Math.sin(testAng) * 15.0));
          const candZ = Math.max(-PLAYABLE_MAX_Z + 6, Math.min(PLAYABLE_MAX_Z - 6, a.z + Math.cos(testAng) * 15.0));
          if (isWorldPointBlocked(candX, candZ, 0.85)) continue;

          const distFromKiller = Math.hypot(candX - nearK.x, candZ - nearK.z);
          const edgePenalty = (Math.abs(candX) > PLAYABLE_MAX_X - 9 ? 14 : 0) + (Math.abs(candZ) > PLAYABLE_MAX_Z - 9 ? 14 : 0);
          const riverEdgePenalty = (!isPointOnBridge(candX, candZ) && Math.abs(candX - getRiverCenterX(candZ)) < getRiverHalfWidth(candZ) + 2.4) ? 16 : 0;
          const coverBonus = bushes.some((b) => Math.hypot(candX - b.x, candZ - b.z) < b.r + 1.5) ? 6.5 : 0;
          const sc = distFromKiller * 1.6 + coverBonus - edgePenalty - riverEdgePenalty - Math.abs(i - 6) * 1.1;
          if (sc > bestFleeScore) {
            bestFleeScore = sc;
            bestDest = { x: candX, z: candZ };
          }
        }

        a.isRunning = (a.animalMimicTimer || 0) <= 0;
        a.isCrouching = false;

        a.stuckCheckTimer = (a.stuckCheckTimer || 0) + dt;
        if (a.stuckCheckTimer >= 0.5) {
          const moved = Math.hypot(a.x - (a.lastCheckX || a.x), a.z - (a.lastCheckZ || a.z));
          if (moved < 0.45) {
            if (!unstuckSurvivorNearRiverOrBridge(a)) {
              a.navPath = [];
              a.navRepathTimer = 0;
              a.aiAngle += ((a.stuckFlip = !(a.stuckFlip || false)) ? 1 : -1) * 1.55;
            }
          }
          a.lastCheckX = a.x;
          a.lastCheckZ = a.z;
          a.stuckCheckTimer = 0;
        }

        if (bestDest) {
          return steerSurvivorViaAStar(a, bestDest.x, bestDest.z, dt);
        }
        return { vx: Math.sin(a.aiAngle), vz: Math.cos(a.aiAngle) };
      }

      let trappedMate = null, bestMateD = 22.0;
      for (const mate of actors) {
        if (mate !== a && mate.side === "survivor" && !mate.isGhost &&
            ((mate.caught && (mate.downedTimer || 0) > 0) ||
             (!mate.caught && (mate.trappedTimer > 0 || (mate.webbedTimer || 0) > 0 || (mate.chainedTimer || 0) > 0)))) {
          const alreadyRescuing = actors.some((other) => other !== a && other.side === "survivor" && !other.caught && !other.isGhost && other.rescueTargetId === mate.name);
          if (alreadyRescuing) continue;
          const md = Math.hypot(a.x - mate.x, a.z - mate.z);
          if (md < bestMateD) { bestMateD = md; trappedMate = mate; }
        }
      }
      if (trappedMate && (!nearK || bestD > 11.5)) {
        a.rescueTargetId = trappedMate.name;
        a.aiStateLabel = `單兵前往救援【${trappedMate.name}】`;
        a.isRunning = true;
        a.isCrouching = false;
        if (bestMateD < 1.95) {
          a.rescueTargetId = null;
          if (trappedMate.caught && (trappedMate.downedTimer || 0) > 0) {
            trappedMate.caught = false;
            trappedMate.downedTimer = 0;
            trappedMate.rescueCount = (trappedMate.rescueCount || 0) + 1;
            trappedMate.injuredCount = 1;
            spawnGlowRingPulse(trappedMate.x, trappedMate.z, 0x22c55e, 3.2, 0.6);
          } else {
            trappedMate.trappedTimer = 0;
            trappedMate.webbedTimer = 0;
            trappedMate.chainedTimer = 0;
            spawnGlowRingPulse(trappedMate.x, trappedMate.z, 0x22c55e, 2.4, 0.5);
          }
          return { vx: 0, vz: 0 };
        }
        return steerSurvivorViaAStar(a, trappedMate.x, trappedMate.z, dt);
      } else {
        a.rescueTargetId = null;
      }

      const activeBeacon = radioBeacons.find((bc) => {
        if (bc.completed || Math.hypot(bc.x - a.x, bc.z - a.z) >= 24.0) return false;
        const otherWorking = actors.some((m) => m !== a && m.side === "survivor" && !m.caught && !m.isGhost && Math.hypot(m.x - bc.x, m.z - bc.z) < 4.5);
        return !otherWorking;
      });
      if (activeBeacon && (!nearK || bestD > 14.0)) {
        const bd = Math.hypot(activeBeacon.x - a.x, activeBeacon.z - a.z);
        if (bd <= 2.3) {
          a.aiStateLabel = "發送緊急無線電求救信號";
          activeBeacon.progress += dt * 0.75;
          if (activeBeacon.progress >= activeBeacon.maxProgress) {
            activeBeacon.completed = true;
            activeBeacon.bulbMat.color.setHex(0x22c55e);
            timeLeft = Math.max(15, timeLeft - 45);
            spawnGlowRingPulse(activeBeacon.x, activeBeacon.z, 0x22c55e, 5.5, 0.75);
          }
          return { vx: 0, vz: 0 };
        }
        a.aiStateLabel = `前往啟動【${activeBeacon.label}】`;
        a.isRunning = true;
        a.isCrouching = false;
        return steerSurvivorViaAStar(a, activeBeacon.x, activeBeacon.z, dt);
      }

      if (a.inventory.length === 0) {
        let nearLoot = null, bestLootD = 14.0;
        for (const gi of groundItems) {
          if (gi.collected) continue;
          const ld = Math.hypot(gi.x - a.x, gi.z - a.z);
          if (ld < bestLootD) { bestLootD = ld; nearLoot = gi; }
        }
        if (nearLoot) {
          a.aiStateLabel = `搜刮物資【${tItem(nearLoot.id).name}】`;
          a.isRunning = true;
          a.isCrouching = false;
          return steerSurvivorViaAStar(a, nearLoot.x, nearLoot.z, dt);
        }
      }

      a.aiGoalTimer = (a.aiGoalTimer || 0) - dt;
      if (!a.aiGoal || a.aiGoalTimer <= 0) {
        a.aiGoal = pickStrategicSurvivorHideout(a, killers);
        a.aiGoalTimer = 15.0 + Math.random() * 8.0;
        a.navPath = [];
      }

      const distToGoal = Math.hypot(a.aiGoal.x - a.x, a.aiGoal.z - a.z);
      if (distToGoal > 2.3) {
        a.aiStateLabel = `戰術轉移至【${a.aiGoal.label}】`;
        a.isCrouching = false;
        a.isRunning = false;

        a.stuckCheckTimer = (a.stuckCheckTimer || 0) + dt;
        if (a.stuckCheckTimer >= 0.55) {
          const moved = Math.hypot(a.x - (a.lastCheckX || a.x), a.z - (a.lastCheckZ || a.z));
          if (moved < 0.42) {
            if (!unstuckSurvivorNearRiverOrBridge(a)) {
              a.aiGoal = pickStrategicSurvivorHideout(a, killers);
              a.navPath = [];
              a.navRepathTimer = 0;
            }
          }
          a.lastCheckX = a.x;
          a.lastCheckZ = a.z;
          a.stuckCheckTimer = 0;
        }

        const nearGvNow = findNearbyGrave(a);
        if (nearGvNow && a.aiGoal.kind === "grave" && enterGraveHiding(a, nearGvNow)) {
          return { vx: 0, vz: 0 };
        }
        return steerSurvivorViaAStar(a, a.aiGoal.x, a.aiGoal.z, dt);
      }

      if (a.aiGoal.kind === "grave") {
        const nearGvNow = findNearbyGrave(a);
        if (nearGvNow && enterGraveHiding(a, nearGvNow)) return { vx: 0, vz: 0 };
      }

      if (isInsideCover(a)) {
        a.aiStateLabel = "草叢／墓園潛行警戒中";
        a.isCrouching = true;
        return { vx: 0, vz: 0 };
      }

      a.aiGoal = pickStrategicSurvivorHideout(a, killers);
      a.aiGoalTimer = 14.0;
      return { vx: 0, vz: 0 };
    }

    function pushOutOfObstacle(a, ob) {
      if (ob.shape === "box") {
        const dx = a.x - ob.x, dz = a.z - ob.z;
        const cosR = Math.cos(-ob.rotY), sinR = Math.sin(-ob.rotY);
        const lx = dx * cosR + dz * sinR;
        const lz = -dx * sinR + dz * cosR;
        const clx = Math.max(-ob.hx, Math.min(ob.hx, lx));
        const clz = Math.max(-ob.hz, Math.min(ob.hz, lz));
        const diffX = lx - clx, diffZ = lz - clz;
        const distSq = diffX * diffX + diffZ * diffZ;
        if (distSq < a.r * a.r) {
          let pushLx = 0, pushLz = 0;
          if (distSq > 0.00001) {
            const dist = Math.sqrt(distSq);
            const pen = a.r - dist;
            pushLx = (diffX / dist) * pen;
            pushLz = (diffZ / dist) * pen;
          } else {
            const penX = ob.hx - Math.abs(lx) + a.r;
            const penZ = ob.hz - Math.abs(lz) + a.r;
            if (penX < penZ) pushLx = (lx >= 0 ? 1 : -1) * penX;
            else pushLz = (lz >= 0 ? 1 : -1) * penZ;
          }
          const invCos = Math.cos(ob.rotY), invSin = Math.sin(ob.rotY);
          a.x += pushLx * invCos + pushLz * invSin;
          a.z += -pushLx * invSin + pushLz * invCos;
        }
      } else {
        const minD = ob.r + a.r;
        const dx = a.x - ob.x, dz = a.z - ob.z;
        const d = Math.hypot(dx, dz);
        if (d < minD) {
          const nx = d > 0.001 ? dx / d : 1;
          const nz = d > 0.001 ? dz / d : 0;
          a.x = ob.x + nx * minD;
          a.z = ob.z + nz * minD;
        }
      }
    }

    function clampToPlayableBoundary(a) {
      const rPad = a.r || 0.5;
      a.x = Math.max(-PLAYABLE_MAX_X + rPad, Math.min(PLAYABLE_MAX_X - rPad, a.x));
      a.z = Math.max(-PLAYABLE_MAX_Z + rPad, Math.min(PLAYABLE_MAX_Z - rPad, a.z));
    }

    function resolveWorldCollision(a, prevX, prevZ) {
      clampToPlayableBoundary(a);
      if (a.isGhost || a.hidingInGrave) return;

      if (a.flyTimer <= 0) {
        const prevElev = getTerrainElevationAt(prevX, prevZ, 0);
        for (const sp of stonePlatformColliders) {
          const insideNew = Math.abs(a.x - sp.x) < sp.hx + a.r * 0.45 && Math.abs(a.z - sp.z) < sp.hz + a.r * 0.45;
          if (insideNew && prevElev < sp.height * 0.65) {
            const inStairOpening = sp.entrySide === "west"
              ? (a.x <= sp.x - sp.hx + 0.6 && Math.abs(a.z - sp.z) <= sp.entryHalfW)
              : (sp.entrySide === "east"
                ? (a.x >= sp.x + sp.hx - 0.6 && Math.abs(a.z - sp.z) <= sp.entryHalfW)
                : (sp.entrySide === "south"
                  ? (a.z >= sp.z + sp.hz - 0.6 && Math.abs(a.x - sp.x) <= sp.entryHalfW)
                  : (a.z <= sp.z - sp.hz + 0.6 && Math.abs(a.x - sp.x) <= sp.entryHalfW)));
            if (!inStairOpening) {
              const penX = (sp.hx + a.r * 0.45) - Math.abs(a.x - sp.x);
              const penZ = (sp.hz + a.r * 0.45) - Math.abs(a.z - sp.z);
              if (penX < penZ) a.x = sp.x + (a.x >= sp.x ? 1 : -1) * (sp.hx + a.r * 0.45);
              else a.z = sp.z + (a.z >= sp.z ? 1 : -1) * (sp.hz + a.r * 0.45);
            }
          }
        }
      }

      if (a.flyTimer <= 0 && isNearImpassableRiver(a.x, a.z, a.r * 0.5)) {
        if (!isNearImpassableRiver(prevX, a.z, a.r * 0.5)) {
          a.x = prevX;
        } else if (!isNearImpassableRiver(a.x, prevZ, a.r * 0.5)) {
          a.z = prevZ;
        } else {
          const rx = getRiverCenterX(a.z);
          const safeOffset = getRiverHalfWidth(a.z) + a.r * 0.5 + 0.15;
          a.x = rx + (a.x >= rx ? 1 : -1) * safeOffset;
        }
      }

      for (let iter = 0; iter < 2; iter++) {
        for (const ob of obstacles) {
          if (ob.kind === "stone_platform_shell" || ob.kind === "stone_stair_zone") continue;
          if (a.flyTimer > 0 && (ob.kind === "bridge_rail" || ob.kind === "player_fence")) continue;
          pushOutOfObstacle(a, ob);
        }
      }
      clampToPlayableBoundary(a);
    }

    function resolveCharacterToCharacterCollisions() {
      for (let i = 0; i < actors.length; i++) {
        const a = actors[i];
        if (a.caught || a.isGhost || a.hidingInGrave) continue;
        for (let j = i + 1; j < actors.length; j++) {
          const b = actors[j];
          if (b.caught || b.isGhost || b.hidingInGrave) continue;
          if ((a.flyTimer > 0) !== (b.flyTimer > 0)) continue;
          const minDist = a.r + b.r + 0.12;
          let dx = b.x - a.x, dz = b.z - a.z;
          let d = Math.hypot(dx, dz);
          if (d < minDist) {
            if (d < 0.001) { dx = 1; dz = 0; d = 1; }
            const overlap = (minDist - d) * 0.5;
            a.x -= (dx / d) * overlap; a.z -= (dz / d) * overlap;
            b.x += (dx / d) * overlap; b.z += (dz / d) * overlap;
            clampToPlayableBoundary(a);
            clampToPlayableBoundary(b);
          }
        }
      }
    }

    function getCoverStatus(a) {
      let inBush = false, inDenseBush = false;
      for (const b of bushes) {
        if (Math.hypot(a.x - b.x, a.z - b.z) < b.r) {
          inBush = true;
          if (b.isDense) inDenseBush = true;
        }
      }
      const inSmoke = smokeZones.some((sm) => Math.hypot(a.x - sm.x, a.z - sm.z) < sm.r);
      const inGrave = Boolean(a.hidingInGrave) || GRAVES.some((gv) => Math.abs(a.x - gv.x) < 2.8 && Math.abs(a.z - gv.z) < 2.5);
      return { inBush, inDenseBush, inSmoke, inGrave, anyCover: inBush || inSmoke || inGrave };
    }

    function isInsideCover(a) {
      return getCoverStatus(a).anyCover;
    }

    function updateBattle(dt, nowMs) {
      const aiCfg = getAiDifficultyConfig(activeDifficulty);
      const activeKillersForAudio = actors.filter((a) => a.side === "killer" && !a.caught);
      let closestKiller = null;
      let closestKillerDist = 999;
      if (player && player.side === "survivor" && !player.isGhost && activeKillersForAudio.length > 0) {
        for (const k of activeKillersForAudio) {
          const d = Math.hypot(k.x - player.x, k.z - player.z);
          if (d < closestKillerDist) {
            closestKillerDist = d;
            closestKiller = k;
          }
        }
      }
      sound.updateAmbience(dt, closestKiller, closestKillerDist);
      if (riverWaterMat && riverWaterMat.map) riverWaterMat.map.offset.y -= dt * 0.45;

      weatherChangeTimer -= dt;
      if (weatherChangeTimer <= 0) {
        setRandomWeather(null, true);
      }
      if (scene && scene.fog) {
        const targetFog = bloodMoonActive
          ? Math.max(0.02, baseFogDensity * 1.45)
          : (currentWeather === "heavy_fog"
            ? Math.min(0.036, baseFogDensity * 2.35)
            : (currentWeather === "rain" ? Math.min(0.025, baseFogDensity * 1.55) : baseFogDensity));
        scene.fog.density += (targetFog - scene.fog.density) * Math.min(1, dt * 0.85);
      }
      if (rainParticleSystem && rainParticleSystem.visible && rainPositions) {
        rainParticleSystem.position.set(camFocus.x, 0, camFocus.z);
        for (let i = 0; i < RAIN_DROP_COUNT; i++) {
          const idx = i * 3;
          rainPositions[idx] -= dt * 2.2;
          rainPositions[idx + 1] -= rainVelocities[i] * dt;
          if (rainPositions[idx + 1] < 0) {
            rainPositions[idx] = (Math.random() - 0.5) * 68;
            rainPositions[idx + 1] = 20 + Math.random() * 6;
            rainPositions[idx + 2] = (Math.random() - 0.5) * 68;
          }
        }
        rainParticleSystem.geometry.attributes.position.needsUpdate = true;
      }

      const tSec = nowMs * 0.001;
      for (const sw of forestFoliageSwayList) {
        if (Math.abs(sw.x - camFocus.x) > 36 || Math.abs(sw.z - camFocus.z) > 32) continue;
        sw.mesh.rotation.z = Math.sin(tSec * sw.freq + sw.phase) * sw.amp;
        sw.mesh.rotation.x = Math.cos(tSec * sw.freq * 0.85 + sw.phase) * sw.amp * 0.75;
      }

      for (const w of wildlifeEntities) {
        w.animPhase = (w.animPhase || 0) + dt * (w.fleeTimer > 0 ? 22 : 6);
        let threatD = 999, threatAng = 0;
        for (const a of actors) {
          if (a.isGhost) continue;
          const d = Math.hypot(a.x - w.x, a.z - w.z);
          if (d < threatD) { threatD = d; threatAng = Math.atan2(w.x - a.x, w.z - a.z); }
        }
        if (threatD < 7.8) {
          w.fleeTimer = 2.6;
          w.rotY = threatAng;
        }
        if (w.fleeTimer > 0) {
          w.fleeTimer -= dt;
          const spd = w.kind === "bird" ? 7.8 : (w.kind === "deer" || w.kind === "fox" ? 6.6 : 5.4);
          const prevWx = w.x;
          const prevWz = w.z;
          let nextWx = w.x + Math.sin(w.rotY) * spd * dt;
          let nextWz = w.z + Math.cos(w.rotY) * spd * dt;

          const canFlyOverWater = w.kind === "bird" && w.flyHeight > 0.6;
          if (!canFlyOverWater && isNearImpassableRiver(nextWx, nextWz, 0.45)) {
            if (!isNearImpassableRiver(nextWx, prevWz, 0.45)) {
              w.x = nextWx;
              w.rotY = Math.atan2(Math.sin(w.rotY), 0);
            } else if (!isNearImpassableRiver(prevWx, nextWz, 0.45)) {
              w.z = nextWz;
              w.rotY = Math.atan2(0, Math.cos(w.rotY));
            } else {
              const rx = getRiverCenterX(prevWz);
              const awayFromRiver = prevWx < rx ? -1 : 1;
              w.rotY = Math.atan2(awayFromRiver * 0.6, Math.cos(w.rotY) >= 0 ? 0.8 : -0.8);
            }
          } else {
            w.x = nextWx;
            w.z = nextWz;
          }
          if (w.kind === "bird") {
            w.flyHeight = Math.min(5.2, w.flyHeight + dt * 4.2);
            if (w.grp.userData.leftWing && w.grp.userData.rightWing) {
              const flap = Math.sin(w.animPhase * 1.45) * 0.75;
              w.grp.userData.leftWing.rotation.z = flap;
              w.grp.userData.rightWing.rotation.z = -flap;
            }
          } else if (w.kind === "rabbit") {
            w.y = Math.abs(Math.sin(w.animPhase * 0.85)) * 0.34;
            w.grp.rotation.x = Math.cos(w.animPhase * 0.85) * -0.22;
            if (w.grp.userData.ears) {
              w.grp.userData.ears[0].rotation.x = -0.25 + Math.sin(w.animPhase) * 0.14;
              w.grp.userData.ears[1].rotation.x = -0.25 - Math.sin(w.animPhase) * 0.14;
            }
          } else if (w.grp.userData.legs) {
            const s = Math.sin(w.animPhase);
            w.grp.userData.legs[0].rotation.x = s * 0.65;
            w.grp.userData.legs[1].rotation.x = -s * 0.65;
            w.grp.userData.legs[2].rotation.x = -s * 0.65;
            w.grp.userData.legs[3].rotation.x = s * 0.65;
          }
        } else {
          w.stateTimer -= dt;
          if (w.stateTimer <= 0) {
            w.stateTimer = 2.0 + Math.random() * 3.0;
            w.rotY += (Math.random() - 0.5) * 2.2;
          }
          if (w.kind === "bird") {
            w.flyHeight = Math.max(0, w.flyHeight - dt * 2.2);
            if (w.flyHeight < 0.75 && isNearImpassableRiver(w.x, w.z, 0.5)) {
              w.flyHeight = Math.max(0.85, w.flyHeight);
              const rx = getRiverCenterX(w.z);
              const shoreDir = w.x < rx ? -1 : 1;
              w.x += shoreDir * 3.2 * dt;
              w.rotY = Math.atan2(shoreDir, Math.cos(w.rotY));
            }
            if (w.grp.userData.leftWing && w.grp.userData.rightWing) {
              const isLanding = w.flyHeight > 0.08;
              const flap = isLanding ? Math.sin(w.animPhase * 1.2) * 0.55 : 0.15;
              w.grp.userData.leftWing.rotation.z = flap;
              w.grp.userData.rightWing.rotation.z = -flap;
            }
            w.grp.rotation.x = w.flyHeight <= 0.05 ? Math.max(0, Math.sin(w.animPhase * 0.7)) * 0.25 : -0.15;
          } else {
            w.y = 0;
            w.grp.rotation.x = 0;
            if (w.grp.userData.legs) {
              w.grp.userData.legs.forEach((lg) => { lg.rotation.x = 0; });
            }
          }
        }
        w.x = Math.max(-WORLD_HALF_W + 4, Math.min(WORLD_HALF_W - 4, w.x));
        w.z = Math.max(-WORLD_HALF_H + 4, Math.min(WORLD_HALF_H - 4, w.z));
        if (!(w.kind === "bird" && w.flyHeight > 0.6) && isNearImpassableRiver(w.x, w.z, 0.4)) {
          const rx = getRiverCenterX(w.z);
          const safeOffset = getRiverHalfWidth(w.z) + 0.55;
          w.x = rx + (w.x >= rx ? 1 : -1) * safeOffset;
        }
        w.grp.position.set(w.x, w.kind === "bird" ? w.flyHeight : w.y, w.z);
        w.grp.rotation.y = w.rotY;
      }

      if (gamePhase === "prep_countdown") {
        phaseTimer = Math.max(0, phaseTimer - dt);
        if (phaseTimer <= 0) {
          gamePhase = "active_hunt";
          spawnKillersIntoBattle();
        }
      } else if (gamePhase === "active_hunt") {
        timerAcc += dt;
        if (timerAcc >= 1) {
          timerAcc -= 1;
          timeLeft = Math.max(0, timeLeft - 1);

          if (!airdropTriggered7 && timeLeft <= 420) {
            airdropTriggered7 = true;
            triggerAirdropSupplyCrate();
          }
          if (!airdropTriggered3 && timeLeft <= 210) {
            airdropTriggered3 = true;
            triggerAirdropSupplyCrate();
          }
          if (!bloodMoonActive && timeLeft <= 120 && timeLeft > 0) {
            bloodMoonActive = true;
            if (scene) {
              scene.background.setHex(0x280c0e);
              scene.fog.color.setHex(0x331012);
            }
            if (dirLight) {
              dirLight.color.setHex(0xfca5a5);
              dirLight.intensity = 1.15;
            }
            const bmBanner = document.getElementById("bloodMoonBanner");
            if (bmBanner) {
              bmBanner.textContent = currentLang === "en"
                ? "🌕 BLOOD MOON FRENZY! Killers gain +8% speed & 50% faster Radar cooldown!"
                : "🌕 血月狂暴時刻！殺人魔移速提升 8%、雷達偵測冷卻減半！";
              bmBanner.style.display = "block";
            }
            sound.fx(140, 80, 0.5, "sawtooth", 0.55);
          }
        }
      }

      for (const bc of radioBeacons) {
        if (!bc.completed && bc.bulb) {
          bc.bulb.visible = Math.sin(nowMs * 0.009) > 0;
          if (player && player.side === "survivor" && !player.caught && !player.isGhost && !player.hidingInGrave) {
            if (Math.hypot(player.x - bc.x, player.z - bc.z) <= 3.6) {
              bc.progress = Math.min(bc.maxProgress, bc.progress + dt * 1.15);
              if (bc.progress >= bc.maxProgress) {
                completeRadioBeaconCalibration(bc);
              }
            }
          }
        }
      }

      for (let ci = airdropCrates.length - 1; ci >= 0; ci--) {
        const cr = airdropCrates[ci];
        if (!cr.landed) {
          cr.y = Math.max(0, cr.y - dt * 5.2);
          cr.grp.position.y = cr.y;
          cr.grp.rotation.y += dt * 0.6;
          if (cr.y <= 0.05) {
            cr.y = 0;
            cr.landed = true;
            if (cr.chuteMesh) cr.chuteMesh.visible = false;
            spawnGlowRingPulse(cr.x, cr.z, 0x22c55e, 5.2, 0.85);
            sound.fx(220, 110, 0.3, "triangle", 0.5);
          }
        } else {
          cr.smokeTimer -= dt;
          if (cr.smokeTimer <= 0) {
            cr.smokeTimer = 1.6;
            spawnGlowRingPulse(cr.x, cr.z, 0x22c55e, 3.0, 1.1);
          }
          for (const s of actors) {
            if (s.side === "survivor" && !s.caught && !s.isGhost && Math.hypot(s.x - cr.x, s.z - cr.z) < 1.8) {
              cr.opened = true;
              propFxGroup.remove(cr.grp);
              const itemsToDrop = Array.isArray(cr.items) ? cr.items : [cr.itemId || "bagua"];
              itemsToDrop.forEach((itId, idx) => {
                const ang = (idx / itemsToDrop.length) * Math.PI * 2 + 0.4;
                const dist = 1.25;
                let ix = cr.x + Math.cos(ang) * dist;
                let iz = cr.z + Math.sin(ang) * dist;
                if (isWorldPointBlocked(ix, iz, 0.5)) {
                  ix = cr.x;
                  iz = cr.z;
                }
                createGroundItemMesh(itId, ix, iz);
              });
              spawnGlowRingPulse(cr.x, cr.z, 0xfbbf24, 4.4, 0.65);
              sound.fx(480, 960, 0.25, "sine", 0.6);
              airdropCrates.splice(ci, 1);
              break;
            }
          }
        }
      }

      for (const fl of crowFlocks) {
        if (fl.cooldown > 0) fl.cooldown = Math.max(0, fl.cooldown - dt);
        if (fl.alertTimer > 0) {
          fl.alertTimer = Math.max(0, fl.alertTimer - dt);
          fl.birds.forEach((b, idx) => {
            const p = 1 - fl.alertTimer / 3.0;
            const orbitAng = b.baseAng + p * Math.PI * 3.5;
            const rad = 0.75 + p * 2.8;
            b.mesh.position.set(Math.cos(orbitAng) * rad, 0.14 + Math.sin(p * Math.PI) * 5.8, Math.sin(orbitAng) * rad);
            b.mesh.rotation.y = -orbitAng;
            const flap = Math.sin(nowMs * 0.032 + idx) * 0.85;
            b.lWing.rotation.z = flap;
            b.rWing.rotation.z = -flap;
          });
        } else {
          fl.birds.forEach((b) => {
            b.mesh.position.set(Math.cos(b.baseAng) * 0.75, 0.14, Math.sin(b.baseAng) * 0.75);
            b.lWing.rotation.z = 0.15;
            b.rWing.rotation.z = -0.15;
          });
          if (fl.cooldown <= 0) {
            for (const s of actors) {
              if (s.side === "survivor" && !s.caught && !s.isGhost && s.isRunning && !s.isCrouching && s.cloakTimer <= 0 && (s.animalMimicTimer || 0) <= 0 &&
                  Math.hypot(s.x - fl.x, s.z - fl.z) < 4.2) {
                fl.alertTimer = 3.0;
                fl.cooldown = 16.0;
                spawnGlowRingPulse(fl.x, fl.z, 0xef4444, 5.5, 0.85);
                sound.fx(920, 640, 0.25, "sawtooth", 0.55);
                if (player && player.side === "killer") {
                  document.getElementById("battleTipBanner").textContent = currentLang === "en"
                    ? `🐦‍⬛ Startled Crows! Someone sprinted past crows near (${Math.round(fl.x)}, ${Math.round(fl.z)})!`
                    : `🐦‍⬛ 烏鴉群受驚起飛！有逃生者全速奔跑驚動了林間鳥群！`;
                } else if (s.isPlayer) {
                  document.getElementById("battleTipBanner").textContent = currentLang === "en"
                    ? "🐦‍⬛ You startled a flock of crows while sprinting! Crouch [C] to sneak past quietly!"
                    : "🐦‍⬛ 奔跑驚動了烏鴉群，位置已暴露！經過鳥群請按 [C] 蹲下潛行！";
                }
                break;
              }
            }
          }
        }
      }

      const wreckOb = obstacles.find((o) => o.kind === "wreck");
      if (wreckOb && wreckOb.mesh.userData.beaconLight) {
        wreckOb.mesh.userData.beaconLight.intensity = Math.sin(nowMs * 0.008) > 0.2 ? 3.5 : 0.2;
      }

      nearestGroundItem = null;
      nearestGrave = null;
      nearestBeacon = null;
      let nearestTrappedMate = null;
      if (player && !player.caught && !player.isGhost) {
        if (player.side === "survivor") {
          nearestGrave = findNearbyGrave(player);
          nearestTrappedMate = findNearbyTrappedMate(player);
          nearestBeacon = findNearbyRadioBeacon(player);
          let bestItemDist = 2.4;
          for (const gi of groundItems) {
            if (gi.collected) continue;
            gi.propMesh.rotation.y += dt * 1.8;
            const d = Math.hypot(player.x - gi.x, player.z - gi.z);
            if (d < bestItemDist) { bestItemDist = d; nearestGroundItem = gi; }
          }
        }
      }

      const promptEl = document.getElementById("pickupPrompt");
      const isEn = currentLang === "en";
      if (player && player.hidingInGrave) {
        promptEl.style.display = "block";
        promptEl.textContent = isEn
          ? `⚰️ [F] / Tap: Hidden inside [${tGraveLabel(player.hidingInGrave)}] · Exit coffin`
          : `⚰️ 按 [F] 或點擊：離開【${tGraveLabel(player.hidingInGrave)}】棺木`;
      } else if (nearestTrappedMate) {
        const isDowned = nearestTrappedMate.caught && (nearestTrappedMate.downedTimer || 0) > 0;
        promptEl.style.display = "block";
        promptEl.textContent = isDowned
          ? (isEn ? `🆘 [F] / Tap: Revive downed [${nearestTrappedMate.name}] (${Math.ceil(nearestTrappedMate.downedTimer)}s left)!` : `🆘 按 [F] 或點擊：扶起倒地隊友【${nearestTrappedMate.name}】（剩餘 ${Math.ceil(nearestTrappedMate.downedTimer)} 秒）！`)
          : (isEn ? `🆘 [F] / Tap: Rescue [${nearestTrappedMate.name}]!` : `🆘 按 [F] 或點擊：協助【${nearestTrappedMate.name}】掙脫束縛！`);
      } else if (nearestBeacon) {
        const pct = Math.round((nearestBeacon.progress / nearestBeacon.maxProgress) * 100);
        promptEl.style.display = "block";
        promptEl.textContent = isEn
          ? `📡 [F] / Tap: Calibrate [${nearestBeacon.labelEn}] (${pct}%) · Cuts 45s`
          : `📡 按 [F] 或點擊：校準【${nearestBeacon.label}】（${pct}%）· 完成縮短 45 秒`;
      } else if (nearestGrave) {
        const occCount = nearestGrave.slots.filter((sl) => sl.occupant && !sl.occupant.caught && !sl.occupant.isGhost && sl.occupant.hidingInGrave === nearestGrave).length;
        promptEl.style.display = "block";
        promptEl.textContent = isEn
          ? `⚰️ [F] / Tap: Hide in [${tGraveLabel(nearestGrave)}] (${occCount}/2 inside)`
          : `⚰️ 按 [F] 或點擊：躺進【${tGraveLabel(nearestGrave)}】隱藏（${occCount}/2 人）`;
      } else if (nearestGroundItem) {
        promptEl.style.display = "block";
        const itemLoc = tItem(nearestGroundItem.id);
        promptEl.textContent = player.inventory.length >= 1
          ? (isEn ? `Bag full (Max 1) · Press [1] to use or [G] to drop before looting [${itemLoc.name}]` : `背包已滿（限 1 件）· 先按 [1] 使用或 [G] 丟棄後再拾取【${itemLoc.name}】`)
          : (isEn ? `📦 [F] / Tap: Loot [${itemLoc.name}] (${itemLoc.shortDesc})` : `📦 按 [F] 或點擊：拾取【${itemLoc.name}】（${itemLoc.shortDesc}）`);
      } else {
        promptEl.style.display = "none";
      }

      const killers = actors.filter((a) => a.side === "killer");

      for (const a of actors) {
        a.vxEst = (a.x - (a.prevFrameX !== undefined ? a.prevFrameX : a.x)) / Math.max(0.001, dt);
        a.vzEst = (a.z - (a.prevFrameZ !== undefined ? a.prevFrameZ : a.z)) / Math.max(0.001, dt);
        a.prevFrameX = a.x;
        a.prevFrameZ = a.z;

        a.isMoving = false;
        a.isRunning = false;
        if (a.side === "killer") a.isCrouching = false;

        if (a.caught && !a.isGhost && (a.downedTimer || 0) > 0) {
          a.downedTimer = Math.max(0, a.downedTimer - dt);
          if (a.downedTimer <= 0) {
            convertSurvivorToGhost(a);
            continue;
          }
        }

        if (!a.caught || a.isGhost) {
          if (a.dashTimer > 0) a.dashTimer = Math.max(0, a.dashTimer - dt);
          if (a.dashCd > 0) a.dashCd = Math.max(0, a.dashCd - (bloodMoonActive && a.side === "survivor" ? dt * 1.25 : dt));
          if (a.skillTimer > 0) a.skillTimer = Math.max(0, a.skillTimer - dt);
          if (a.skillCd > 0) a.skillCd = Math.max(0, a.skillCd - dt);
          if ((a.skillSilenceTimer || 0) > 0) a.skillSilenceTimer = Math.max(0, a.skillSilenceTimer - dt);
          if (a.trapCd > 0) a.trapCd = Math.max(0, a.trapCd - dt);
          if ((a.radarCd || 0) > 0) a.radarCd = Math.max(0, a.radarCd - (bloodMoonActive ? dt * 2.0 : dt));
          if ((a.radarTimer || 0) > 0) a.radarTimer = Math.max(0, a.radarTimer - dt);
          if ((a.attackRecoveryTimer || 0) > 0) a.attackRecoveryTimer = Math.max(0, a.attackRecoveryTimer - dt);
          if ((a.laughCd || 0) > 0) a.laughCd = Math.max(0, a.laughCd - dt);
          if ((a.bushRustleCd || 0) > 0) a.bushRustleCd = Math.max(0, a.bushRustleCd - dt);
          if (a.stunTimer > 0) a.stunTimer = Math.max(0, a.stunTimer - dt);
          if (a.trappedTimer > 0) a.trappedTimer = Math.max(0, a.trappedTimer - dt);
          if ((a.webbedTimer || 0) > 0) a.webbedTimer = Math.max(0, a.webbedTimer - dt);
          if ((a.chainedTimer || 0) > 0) a.chainedTimer = Math.max(0, a.chainedTimer - dt);
          if ((a.treeMimicTimer || 0) > 0) a.treeMimicTimer = Math.max(0, a.treeMimicTimer - dt);
          if ((a.animalMimicTimer || 0) > 0) {
            a.animalMimicTimer = Math.max(0, a.animalMimicTimer - dt);
            if (a.animalMimicTimer === 0) {
              a.mimicAnimalKind = null;
              spawnGlowRingPulse(a.x, a.z, 0x2dd4bf, 2.4, 0.45);
              if (a.isPlayer) {
                document.getElementById("battleTipBanner").textContent = currentLang === "en"
                  ? "🐾 Animal Mimicry duration ended—you returned to human form."
                  : "🐾 「動物擬態」時間結束，已恢復原本樣貌。";
              }
            }
          }
          if ((a.skateTimer || 0) > 0) a.skateTimer = Math.max(0, a.skateTimer - dt);
          if ((a.barbieWardTimer || 0) > 0) a.barbieWardTimer = Math.max(0, a.barbieWardTimer - dt);
          if ((a.staggerTimer || 0) > 0) a.staggerTimer = Math.max(0, a.staggerTimer - dt);
          if (a.cloakTimer > 0) a.cloakTimer = Math.max(0, a.cloakTimer - dt);
          if (a.flyTimer > 0) a.flyTimer = Math.max(0, a.flyTimer - dt);
          if (a.sodaTimer > 0) a.sodaTimer = Math.max(0, a.sodaTimer - dt);
          if ((a.wolfTrailBoostTimer || 0) > 0) a.wolfTrailBoostTimer = Math.max(0, a.wolfTrailBoostTimer - dt);
          if ((a.falconBoostTimer || 0) > 0) a.falconBoostTimer = Math.max(0, a.falconBoostTimer - dt);
          if ((a.frenzyTimer || 0) > 0) a.frenzyTimer = Math.max(0, a.frenzyTimer - dt);

          if (a.side === "killer" && killerReleased && a.stunTimer <= 0 && (a.laughCd || 0) <= 0) {
            let minSurvDist = 999;
            for (const s of actors) {
              if (s.side !== "survivor" || s.caught || s.isGhost) continue;
              const d = Math.hypot(s.x - a.x, s.z - a.z);
              if (d < minSurvDist) minSurvDist = d;
            }
            if (minSurvDist <= 13.5) {
              a.laughCd = 22.0 + Math.random() * 6.0;
              const listener = player || actors.find((x) => x.side === "survivor" && !x.isGhost) || a;
              sound.playKillerEerieLaugh(a.hero.id, a.x, a.z, listener.x, listener.z);
            }
          }

          if (a.side === "killer" && a.hero.id === "hunter" && wolfTracks.length > 0) {
            for (let wi = wolfTracks.length - 1; wi >= 0; wi--) {
              const wt = wolfTracks[wi];
              if (Math.hypot(a.x - wt.x, a.z - wt.z) < 1.35) {
                a.wolfTrailBoostTimer = 0.5;
                break;
              }
            }
          }

          if ((a.pushTimer || 0) > 0) {
            a.pushTimer = Math.max(0, a.pushTimer - dt);
            if (a.hidingInGrave) exitGraveHiding(a, false);
            const px = a.x, pz = a.z;
            a.x += (a.pushVx || 0) * dt;
            a.z += (a.pushVz || 0) * dt;
            resolveWorldCollision(a, px, pz);
          }
        }

        const isDownedCrawling = a.caught && !a.isGhost && (a.downedTimer || 0) > 0;
        const canAct = (a.isGhost || isDownedCrawling || (!a.caught && a.stunTimer <= 0 && a.trappedTimer <= 0 && (a.webbedTimer || 0) <= 0 && (a.chainedTimer || 0) <= 0 && !(a.side === "killer" && !killerReleased)));
        let vx = 0, vz = 0;

        if (canAct) {
          if (a.isPlayer) {
            if (keys["KeyW"] || keys["ArrowUp"]) vz -= 1;
            if (keys["KeyS"] || keys["ArrowDown"]) vz += 1;
            if (keys["KeyA"] || keys["ArrowLeft"]) vx -= 1;
            if (keys["KeyD"] || keys["ArrowRight"]) vx += 1;

            if (mobileJoy.active && (mobileJoy.vx !== 0 || mobileJoy.vz !== 0)) {
              vx = mobileJoy.vx;
              vz = mobileJoy.vz;
            }

            if (vx !== 0 || vz !== 0) {
              if (a.hidingInGrave) exitGraveHiding(a, true);
              pointerTarget = null;
              a.isRunning = !isDownedCrawling && Boolean(
                keys["ShiftLeft"] || keys["ShiftRight"] ||
                (mobileJoy.active && mobileJoy.isSprint) ||
                a.dashTimer > 0 || a.sodaTimer > 0 || (a.skateTimer || 0) > 0 || (a.barbieWardTimer || 0) > 0
              );
            } else if (pointerTarget) {
              if (a.hidingInGrave) exitGraveHiding(a, true);
              const dx = pointerTarget.x - a.x, dz = pointerTarget.z - a.z;
              const d = Math.hypot(dx, dz);
              if (d > 0.25) {
                vx = dx / d; vz = dz / d;
                a.isRunning = !isDownedCrawling && Boolean(pointerRunFlag || a.dashTimer > 0 || a.sodaTimer > 0 || (a.skateTimer || 0) > 0 || (a.barbieWardTimer || 0) > 0);
              } else pointerTarget = null;
            }
          } else if (isDownedCrawling) {
            if (killers.length > 0) {
              const nk = killers.reduce((b, k) => Math.hypot(k.x - a.x, k.z - a.z) < Math.hypot(b.x - a.x, b.z - a.z) ? k : b, killers[0]);
              const crawlAng = Math.atan2(a.x - nk.x, a.z - nk.z);
              vx = Math.sin(crawlAng);
              vz = Math.cos(crawlAng);
            }
          } else if (!a.isGhost) {
            a.aiTimer -= dt;
            if (a.side === "killer") {
              const target = evaluateKillerTacticalAction(a, dt, killers);
              if (target) {
                const targetDist = Math.hypot(target.x - a.x, target.z - a.z);
                const isGraveTarget = Boolean(target.key && target.key.startsWith("grave_")) || graveSites.some((gv) => Math.hypot(target.x - gv.x, target.z - gv.z) < 1.5);
                const stopDist = isGraveTarget ? 1.35 : 1.45;
                if ((a.inspectTimer > 0 && targetDist < stopDist) || targetDist < stopDist) {
                  vx = 0;
                  vz = 0;
                  a.isRunning = false;
                  a.navPath = [];
                } else {
                  a.navRepathTimer = (a.navRepathTimer || 0) - dt;
                  const onBridgeNow = isPointOnBridge(a.x, a.z);
                  const targetMoved = a.navTargetX === null || Math.hypot(target.x - a.navTargetX, target.z - a.navTargetZ) > 3.5;
                  if (!a.navPath || a.navPath.length === 0 || (!onBridgeNow && (a.navRepathTimer <= 0 || targetMoved))) {
                    const graveRoute = buildGraveEntryWaypoints(a.x, a.z, target.x, target.z);
                    const bridgeRoute = graveRoute || buildCrossRiverWaypoints(a.x, a.z, target.x, target.z);
                    a.navPath = bridgeRoute || computeAStarPath(a.x, a.z, target.x, target.z);
                    a.navTargetX = target.x;
                    a.navTargetZ = target.z;
                    a.navRepathTimer = aiCfg.repathInterval;
                  }
                  while (a.navPath.length > 1 && Math.hypot(a.navPath[0].x - a.x, a.navPath[0].z - a.z) < 2.2) {
                    a.navPath.shift();
                  }
                  const wp = a.navPath.length > 1 ? a.navPath[0] : target;
                  let steerX = wp.x - a.x, steerZ = wp.z - a.z;
                  const desiredAng = Math.atan2(steerX, steerZ);
                  let angDiff = desiredAng - a.aiAngle;
                  while (angDiff > Math.PI) angDiff -= Math.PI * 2;
                  while (angDiff < -Math.PI) angDiff += Math.PI * 2;
                  if (Math.abs(angDiff) > 0.06) {
                    a.aiAngle += Math.sign(angDiff) * Math.min(Math.abs(angDiff), dt * aiCfg.turnSpeed);
                  }
                  const isActivelyChasing = Boolean(a.chaseTarget || target.kind === "tai_clone");
                  a.isRunning = isActivelyChasing && targetDist < 36 && Math.abs(angDiff) < 0.85;
                  vx = Math.sin(a.aiAngle);
                  vz = Math.cos(a.aiAngle);
                }
              } else {
                a.isRunning = false;
                if (!a.navPath || a.navPath.length === 0 || a.aiTimer <= 0) {
                  const patrolPts = [
                    { x: 28, z: -6 }, { x: -42, z: -30 }, { x: -42, z: 28 },
                    { x: 42, z: -32 }, { x: 42, z: 30 }, { x: 0, z: 0 }
                  ];
                  const pt = patrolPts[Math.floor(Math.random() * patrolPts.length)];
                  const bridgeRoute = buildCrossRiverWaypoints(a.x, a.z, pt.x, pt.z);
                  a.navPath = bridgeRoute || computeAStarPath(a.x, a.z, pt.x, pt.z);
                  a.aiTimer = 4.5;
                }
                while (a.navPath.length > 1 && Math.hypot(a.navPath[0].x - a.x, a.navPath[0].z - a.z) < 2.1) {
                  a.navPath.shift();
                }
                if (a.navPath.length > 0) {
                  const desiredAng = Math.atan2(a.navPath[0].x - a.x, a.navPath[0].z - a.z);
                  let angDiff = desiredAng - a.aiAngle;
                  while (angDiff > Math.PI) angDiff -= Math.PI * 2;
                  while (angDiff < -Math.PI) angDiff += Math.PI * 2;
                  if (Math.abs(angDiff) > 0.03) {
                    a.aiAngle += Math.sign(angDiff) * Math.min(Math.abs(angDiff), dt * aiCfg.turnSpeed);
                  }
                }
                vx = Math.sin(a.aiAngle);
                vz = Math.cos(a.aiAngle);
              }

              a.stuckCheckTimer = (a.stuckCheckTimer || 0) + dt;
              if (a.stuckCheckTimer >= 0.55 && !(a.inspectTimer > 0)) {
                const movedDist = Math.hypot(a.x - (a.lastCheckX || a.x), a.z - (a.lastCheckZ || a.z));
                if (movedDist < 0.35) {
                  const nearBlockedGrave = graveSites.find((gv) => Math.hypot(a.x - gv.x, a.z - gv.z) < 5.5 && !isInsideGraveCorridor(a.x, a.z, gv));
                  if (nearBlockedGrave) {
                    const entryPt = getGraveApproachPoint(nearBlockedGrave, 3.6);
                    a.navPath = [entryPt, { x: nearBlockedGrave.x, z: nearBlockedGrave.z }];
                    a.navRepathTimer = 1.8;
                    a.aiAngle = Math.atan2(entryPt.x - a.x, entryPt.z - a.z);
                  } else {
                    const nearB = BRIDGES.find((b) => Math.abs(a.z - b.z) < b.halfZ + 6.5 && Math.abs(a.x - getRiverCenterX(b.z)) < getRiverHalfWidth(b.z) + 7.5);
                    if (nearB) {
                      const bt = getBridgeTransform(nearB);
                      const cosR = Math.cos(bt.rotY);
                      const sinR = Math.sin(bt.rotY);
                      const goalX = a.chaseTarget ? a.chaseTarget.x : (a.x < bt.cx ? bt.cx + 15 : bt.cx - 15);
                      const dirSign = goalX >= bt.cx ? 1 : -1;
                      const exitX = bt.cx + dirSign * (bt.walkHalfLen + 3.5) * cosR;
                      const exitZ = bt.cz - dirSign * (bt.walkHalfLen + 3.5) * sinR;
                      a.navPath = [{ x: exitX, z: exitZ }];
                      a.navRepathTimer = 1.6;
                      a.aiAngle = Math.atan2(exitX - a.x, exitZ - a.z);
                    } else {
                      a.navPath = [];
                      a.navRepathTimer = 0;
                      a.currentPatrolGoal = null;
                      const sideSign = ((a.stuckFlip = !(a.stuckFlip || false)) ? 1 : -1);
                      a.aiAngle += sideSign * 1.25;
                    }
                  }
                }
                a.lastCheckX = a.x;
                a.lastCheckZ = a.z;
                a.stuckCheckTimer = 0;
              }
            } else {
              const mv = evaluateSurvivorTacticalAction(a, dt, killers);
              vx = mv.vx;
              vz = mv.vz;
            }
          }
        }

        const wantSurge = (a.dashTimer > 0 || a.sodaTimer > 0 || (a.skateTimer || 0) > 0) ? 1 : 0;
        const surgeRate = wantSurge ? 2.4 : 4.2;
        a.dashSurge = (a.dashSurge || 0) + (wantSurge - (a.dashSurge || 0)) * Math.min(1, dt * surgeRate);

        const len = Math.hypot(vx, vz);
        let targetSpd = 0;
        if (len > 0.01) {
          vx /= len; vz /= len;
          a.isMoving = true;
          if (a.isRunning) a.isCrouching = false;
          if ((a.treeMimicTimer || 0) > 0) a.treeMimicTimer = 0;

          const targetRot = Math.atan2(vx, vz);
          let diffAng = targetRot - a.rotY;
          while (diffAng > Math.PI) diffAng -= Math.PI * 2;
          while (diffAng < -Math.PI) diffAng += Math.PI * 2;
          a.rotY += diffAng * Math.min(1, dt * 8.5);

          if (a.isGhost) {
            targetSpd = a.isRunning ? 12.5 : 8.2;
          } else if (isDownedCrawling) {
            targetSpd = a.walkSpeed * 0.28;
          } else {
            const baseSpd = a.isCrouching
              ? a.walkSpeed * 0.58
              : ((a.injuredCount || 0) > 0 && a.side === "survivor"
                ? a.walkSpeed * 0.68
                : ((a.staggerTimer || 0) > 0 ? a.walkSpeed * 0.52 : (a.isRunning ? a.runSpeed : a.walkSpeed)));
            const maxBonus = a.side === "killer" ? 0.05 : (((a.skateTimer || 0) > 0 || a.hero.id === "skater") ? 0.34 : 0.24);
            const barbieWardMult = (a.side === "survivor" && (a.barbieWardTimer || 0) > 0) ? 1.25 : 1.0;
            const wolfTrailMult = (a.side === "killer" && a.hero.id === "hunter" && (a.wolfTrailBoostTimer || 0) > 0) ? 1.12 : 1.0;
            const falconMult = (a.side === "killer" && a.hero.id === "hunter" && (a.falconBoostTimer || 0) > 0) ? 1.12 : 1.0;
            const frenzyMult = (a.side === "killer" && (a.frenzyTimer || 0) > 0) ? 1.15 : 1.0;
            const bloodMoonMult = (a.side === "killer" && bloodMoonActive) ? 1.08 : 1.0;
            targetSpd = baseSpd * (1 + (a.dashSurge || 0) * maxBonus) * barbieWardMult * wolfTrailMult * falconMult * frenzyMult * bloodMoonMult;
          }

          a.currentSpeed = (a.currentSpeed || 0) + (targetSpd - (a.currentSpeed || 0)) * Math.min(1, dt * 5.0);
          const prevX = a.x, prevZ = a.z;
          const stepDist = a.currentSpeed * dt;
          a.x += vx * stepDist;
          a.z += vz * stepDist;
          resolveWorldCollision(a, prevX, prevZ);

          if (!a.isGhost && a.side === "survivor" && a.isRunning && !a.isCrouching && a.flyTimer <= 0 && a.cloakTimer <= 0 && (a.animalMimicTimer || 0) <= 0) {
            a.stepAccum = (a.stepAccum || 0) + stepDist;
            if (a.stepAccum >= 1.35) {
              a.stepAccum = 0;
              a.stepSide = -(a.stepSide || 1);
              const offX = Math.cos(a.rotY) * 0.14 * a.stepSide;
              const offZ = -Math.sin(a.rotY) * 0.14 * a.stepSide;
              spawnRunnerFootprint(a.x + offX, a.z + offZ, a.rotY);
            }
            if ((a.bushRustleCd || 0) <= 0 && getCoverStatus(a).inBush) {
              a.bushRustleCd = 2.4;
              spawnGlowRingPulse(a.x, a.z, 0x86efac, 2.2, 0.45);
              sound.fx(280, 190, 0.14, "triangle", 0.35);
            }
          }
        } else {
          a.currentSpeed = (a.currentSpeed || 0) * Math.max(0, 1 - dt * 10);
        }

        if (!a.isGhost && a.side === "survivor" && !a.caught && a.trappedTimer <= 0 && a.flyTimer <= 0 && (a.barbieWardTimer || 0) <= 0) {
          for (let tIdx = killerTraps.length - 1; tIdx >= 0; tIdx--) {
            const tr = killerTraps[tIdx];
            if (tr.life !== undefined) {
              tr.life -= dt;
              if (tr.life <= 0) {
                propFxGroup.remove(tr.grp);
                killerTraps.splice(tIdx, 1);
                continue;
              }
            }
            if ((a.webbedTimer || 0) <= 0 && !tr.triggered && Math.hypot(a.x - tr.x, a.z - tr.z) < tr.r) {
              tr.triggered = true;
              breakAnimalMimicIfActive(
                a,
                "🕸️ 踩中黏性地網！「動物擬態」解除變回原形並被蛛網纏住 1.2 秒！",
                "🕸️ Stepped in a Floor Web! Animal Mimicry broke and you are snared for 1.2s!"
              );
              a.webbedTimer = 1.2;
              propFxGroup.remove(tr.grp);
              killerTraps.splice(tIdx, 1);
              spawnGlowRingPulse(a.x, a.z, 0xe5e7eb, 2.5, 0.55);
              sound.fx(240, 120, 0.22, "triangle", 0.65);
              sound.playSurvivorRoleScream(a.hero.id, a.x, a.z, player ? player.x : a.x, player ? player.z : a.z, false);
              if (player && player.side === "killer") {
                const banner = document.getElementById("trapAlertBanner");
                banner.textContent = currentLang === "en"
                  ? `🕸️ Floor Web Triggered! [${a.name}] is snared for 1.2s!`
                  : `🕸️ 黏性地網已觸發！「${a.name}」已被蛛網纏住 1.2 秒！`;
                banner.style.display = "block";
                setTimeout(() => { banner.style.display = "none"; }, 3200);
              }
              break;
            }
          }
        }
      }

      resolveCharacterToCharacterCollisions();
      for (const a of actors) {
        if (!a.caught && !a.isGhost && !a.hidingInGrave) resolveWorldCollision(a, a.x, a.z);
        a.rig.root.position.x = a.x;
        a.rig.root.position.z = a.z;
        a.rig.root.rotation.y = a.rotY;
        const chased = a.side === "survivor" && !a.isGhost && killerReleased && killers.some((k) => Math.hypot(k.x - a.x, k.z - a.z) < 12.0);
        updateCharacterSkeletalAnimation(a, dt, chased);
      }

      if (killerReleased) {
        for (const k of killers) {
          if (k.caught || k.stunTimer > 0) continue;
          if (k.isPlayer) {
            k.chaseTarget = actors.find((s) => {
              if (s.side !== "survivor" || s.caught || s.isGhost || s.cloakTimer > 0 || s.hidingInGrave || (s.animalMimicTimer || 0) > 0) return false;
              const cov = getCoverStatus(s);
              if (s.isCrouching && cov.inBush) return false;
              return Math.hypot(s.x - k.x, s.z - k.z) < 11.0 && hasLineOfSight(k.x, k.z, s.x, s.z, 0.35);
            }) || null;
          }
          if ((k.attackRecoveryTimer || 0) > 0) continue;
          for (const s of actors) {
            if (s.side !== "survivor" || s.isGhost || s.flyTimer > 0 || s.hidingInGrave) continue;
            if (s.caught && (s.downedTimer || 0) > 18.0) continue;
            const d = Math.hypot(k.x - s.x, k.z - s.z);
            if (d <= k.r + s.r + 0.25 && hasLineOfSight(k.x, k.z, s.x, s.z, 0.25)) {
              handleKillerStrikeSurvivor(k, s);
              break;
            }
          }
        }
      }

      for (let i = activeWolves.length - 1; i >= 0; i--) {
        const w = activeWolves[i];
        w.life -= dt;
        w.gait += dt * 18;
        if (!w.target || w.target.caught || w.target.isGhost || w.target.cloakTimer > 0 || w.target.hidingInGrave || (w.target.animalMimicTimer || 0) > 0 || (w.target.isCrouching && getCoverStatus(w.target).inBush)) {
          let bestS = null, bestD = 38.0;
          for (const s of actors) {
            if (s.side !== "survivor" || s.caught || s.isGhost || s.cloakTimer > 0 || s.hidingInGrave || (s.animalMimicTimer || 0) > 0) continue;
            if (s.isCrouching && getCoverStatus(s).inBush) continue;
            const d = Math.hypot(s.x - w.x, s.z - w.z);
            if (d < bestD) { bestD = d; bestS = s; }
          }
          w.target = bestS;
        }
        if (w.target) {
          const distToTarget = Math.hypot(w.target.x - w.x, w.target.z - w.z);
          if (distToTarget < 0.95 && w.target.flyTimer <= 0 && !w.target.hidingInGrave && (w.target.barbieWardTimer || 0) <= 0) {
            breakAnimalMimicIfActive(
              w.target,
              "🐺 被失控獵戶的野狼撲中！「動物擬態」解除變回原形並被咬住 0.8 秒！",
              "🐺 Pounced by Feral Hunter's Wolf! Animal Mimicry broke and you are pinned for 0.8s!"
            );
            w.target.trappedTimer = Math.max(w.target.trappedTimer, 0.8);
            w.target.isCrouching = false;
            w.target.treeMimicTimer = 0;
            spawnGlowRingPulse(w.target.x, w.target.z, 0xf59e0b, 3.0, 0.65);
            sound.fx(160, 320, 0.3, "sawtooth", 0.68);
            if (w.target.isPlayer) {
              document.getElementById("battleTipBanner").textContent = currentLang === "en"
                ? "🐺 Pounced by Feral Hunter's Wolf! Pinned for 0.8s!"
                : "🐺 你被失控獵戶的野狼撲中咬住困住了 0.8 秒！";
            } else if (w.owner && w.owner.isPlayer) {
              document.getElementById("battleTipBanner").textContent = currentLang === "en"
                ? `🐺 Your Hunting Wolf pounced and pinned [${w.target.name}] for 0.8s!`
                : `🐺 野狼已撲中並困住【${w.target.name}】0.8 秒！`;
            }
            w.life = 0;
          } else {
            w.navRepathTimer = (w.navRepathTimer || 0) - dt;
            const targetMoved = w.navTargetX === null || Math.hypot(w.target.x - w.navTargetX, w.target.z - w.navTargetZ) > 2.2;
            if (!w.navPath || w.navPath.length === 0 || w.navRepathTimer <= 0 || targetMoved) {
              const wolfBridgePath = buildCrossRiverWaypoints(w.x, w.z, w.target.x, w.target.z);
              w.navPath = wolfBridgePath || computeAStarPath(w.x, w.z, w.target.x, w.target.z);
              w.navTargetX = w.target.x;
              w.navTargetZ = w.target.z;
              w.navRepathTimer = 0.65;
            }
            while (w.navPath.length > 1 && Math.hypot(w.navPath[0].x - w.x, w.navPath[0].z - w.z) < 2.2) {
              w.navPath.shift();
            }
            const wp = w.navPath.length > 1 ? w.navPath[0] : w.target;
            const desiredAng = Math.atan2(wp.x - w.x, wp.z - w.z);
            let angDiff = desiredAng - w.rotY;
            while (angDiff > Math.PI) angDiff -= Math.PI * 2;
            while (angDiff < -Math.PI) angDiff += Math.PI * 2;
            if (Math.abs(angDiff) > 0.04) {
              w.rotY += Math.sign(angDiff) * Math.min(Math.abs(angDiff), dt * 9.0);
            }
            const step = 7.6 * dt;
            const prevWx = w.x, prevWz = w.z;
            let nextWx = w.x + Math.sin(w.rotY) * step;
            let nextWz = w.z + Math.cos(w.rotY) * step;

            if (!isWorldPointBlocked(nextWx, nextWz, 0.35)) {
              w.x = nextWx;
              w.z = nextWz;
            } else if (!isWorldPointBlocked(nextWx, prevWz, 0.35)) {
              w.x = nextWx;
            } else if (!isWorldPointBlocked(prevWx, nextWz, 0.35)) {
              w.z = nextWz;
            } else {
              w.navPath = computeAStarPath(w.x, w.z, w.target.x, w.target.z);
              w.navRepathTimer = 0.5;
            }

            const actualMoved = Math.hypot(w.x - prevWx, w.z - prevWz);
            w.pawAccum += actualMoved;
            if (w.pawAccum >= 1.1) {
              w.pawAccum = 0;
              spawnWolfPawPrint(w.x, w.z, w.rotY);
            }
          }
        }
        w.mesh.position.set(w.x, Math.abs(Math.sin(w.gait)) * 0.14, w.z);
        w.mesh.rotation.y = w.rotY;
        if (w.mesh.userData.legs) {
          const s = Math.sin(w.gait);
          w.mesh.userData.legs[0].rotation.x = s * 0.7;
          w.mesh.userData.legs[1].rotation.x = -s * 0.7;
          w.mesh.userData.legs[2].rotation.x = -s * 0.7;
          w.mesh.userData.legs[3].rotation.x = s * 0.7;
        }
        if (w.life <= 0) {
          propFxGroup.remove(w.mesh);
          activeWolves.splice(i, 1);
        }
      }

      for (let i = wolfTracks.length - 1; i >= 0; i--) {
        const wt = wolfTracks[i];
        wt.life -= dt;
        wt.mesh.material.opacity = Math.max(0, (wt.life / wt.maxLife) * 0.85);
        if (wt.life <= 0) {
          propFxGroup.remove(wt.mesh);
          wolfTracks.splice(i, 1);
        }
      }

      for (let i = footprints.length - 1; i >= 0; i--) {
        const fp = footprints[i];
        fp.life -= dt;
        fp.mesh.material.opacity = Math.max(0, (fp.life / fp.maxLife) * 0.72);
        if (fp.life <= 0) {
          propFxGroup.remove(fp.mesh);
          footprints.splice(i, 1);
        }
      }

      for (let i = activeEffects.length - 1; i >= 0; i--) {
        const ef = activeEffects[i];
        ef.life -= dt;
        if (ef.kind === "glow_ring") {
          const p = 1 - Math.max(0, ef.life / ef.maxLife);
          const sc = 1 + p * (ef.maxRadius || 3.5);
          ef.mesh.scale.set(sc, sc, 1);
          ef.mesh.material.opacity = (1 - p) * 0.85;
        } else if (ef.kind === "wood_splinter") {
          ef.mesh.position.x += ef.vx * dt;
          ef.mesh.position.y = Math.max(0.05, ef.mesh.position.y + ef.vy * dt);
          ef.vy -= 9.8 * dt;
          ef.mesh.position.z += ef.vz * dt;
          ef.mesh.rotation.x += dt * 11;
          ef.mesh.rotation.z += dt * 9;
        } else if (ef.kind === "bagua_beam") {
          const ratio = Math.max(0, ef.life / ef.maxLife);
          if (ef.owner) {
            const dx = Math.sin(ef.owner.rotY);
            const dz = Math.cos(ef.owner.rotY);
            ef.mesh.position.set(ef.owner.x + dx * 0.7, 1.25, ef.owner.z + dz * 0.7);
            ef.mesh.rotation.y = ef.owner.rotY;
          }
          if (ef.coneMat) ef.coneMat.opacity = ratio * 0.52;
          if (ef.coreMat) ef.coreMat.opacity = ratio * 0.82;
        } else if (ef.kind === "yandere_chain") {
          if (!ef.target || ef.target.caught || (ef.target.chainedTimer || 0) <= 0) {
            ef.life = 0;
          } else {
            const dist = Math.max(0.2, Math.hypot(ef.target.x - ef.source.x, ef.target.z - ef.source.z));
            ef.mesh.position.set((ef.source.x + ef.target.x) * 0.5, 1.1, (ef.source.z + ef.target.z) * 0.5);
            ef.mesh.lookAt(ef.target.x, 1.1, ef.target.z);
            ef.mesh.rotateX(Math.PI / 2);
            ef.mesh.scale.set(1, dist / Math.max(0.2, ef.mesh.geometry.parameters.height), 1);
          }
        } else if (ef.kind === "counseling_text") {
          if (ef.targetKiller && !ef.targetKiller.caught) {
            const ang = Math.atan2(ef.targetKiller.x - ef.x, ef.targetKiller.z - ef.z);
            ef.vx = Math.sin(ang) * 16.0;
            ef.vz = Math.cos(ang) * 16.0;
          }
          ef.x += ef.vx * dt;
          ef.z += ef.vz * dt;
          for (const k of killers) {
            if (Math.hypot(k.x - ef.x, k.z - ef.z) < 1.1) {
              k.stunTimer = Math.max(k.stunTimer, 1.0);
              ef.life = 0;
              spawnGlowRingPulse(k.x, k.z, 0x5eead4, 2.8, 0.55);
              sound.fx(620, 980, 0.25, "sine", 0.6);
              if (ef.caster && ef.caster.isPlayer) {
                document.getElementById("battleTipBanner").textContent = currentLang === "en"
                  ? `[Unconditional Acceptance] stunned [${k.name}] for 1.0s!`
                  : `「無條件接納」成功感化【${k.name}】，使其定身 1.0 秒！`;
              }
              break;
            }
          }
        } else if (ef.kind === "homing_shock_ring") {
          if (ef.targetKiller && !ef.targetKiller.caught) {
            const ang = Math.atan2(ef.targetKiller.x - ef.mesh.position.x, ef.targetKiller.z - ef.mesh.position.z);
            ef.vx = Math.sin(ang) * 17.5;
            ef.vz = Math.cos(ang) * 17.5;
          }
          ef.mesh.position.x += ef.vx * dt;
          ef.mesh.position.z += ef.vz * dt;
          ef.mesh.rotation.z += dt * 14;
          for (const k of killers) {
            if (Math.hypot(k.x - ef.mesh.position.x, k.z - ef.mesh.position.z) < 1.05) {
              k.stunTimer = Math.max(k.stunTimer, 1.5);
              ef.life = 0;
              spawnGlowRingPulse(k.x, k.z, 0x38bdf8, 3.2, 0.55);
              sound.fx(820, 240, 0.28, "sawtooth", 0.65);
              break;
            }
          }
        } else if (ef.kind === "gun_bullet") {
          ef.mesh.position.x += ef.vx * dt;
          ef.mesh.position.z += ef.vz * dt;
          const bx = ef.mesh.position.x, bz = ef.mesh.position.z;
          if (isWorldPointBlocked(bx, bz, 0.18)) {
            ef.life = 0;
            spawnGlowRingPulse(bx, bz, 0xfbbf24, 1.4, 0.35);
          } else {
            for (const s of actors) {
              if (s.side !== "survivor" || s.caught || s.isGhost || s.flyTimer > 0) continue;
              if (Math.hypot(s.x - bx, s.z - bz) < 0.72) {
                ef.life = 0;
                if ((s.barbieWardTimer || 0) > 0) {
                  spawnGlowRingPulse(s.x, s.z, 0xf472b6, 2.4, 0.4);
                } else {
                  breakAnimalMimicIfActive(
                    s,
                    "🐾 被槍擊要犯的子彈擊中！「動物擬態」解除變回原形並受傷！",
                    "🐾 Shot by Wanted Gunman! Animal Mimicry broke and you took damage!"
                  );
                  if (s.shield > 0) {
                    s.shield = 0;
                    sound.fx(280, 140, 0.2, "triangle", 0.5);
                  } else {
                    s.injuredCount = (s.injuredCount || 0) + 1;
                    s.isCrouching = false;
                    s.treeMimicTimer = 0;
                    spawnGlowRingPulse(s.x, s.z, 0xef4444, 2.8, 0.55);
                    if (s.injuredCount >= 2) {
                      handleKillerStrikeSurvivor(ef.shooter, s);
                    } else {
                      sound.fx(220, 95, 0.25, "sawtooth", 0.6);
                      if (s.isPlayer) {
                        document.getElementById("battleTipBanner").textContent = currentLang === "en"
                          ? "⚠️ Shot by Wanted Gunman! You are limping and slowed—one more shot downs you!"
                          : "⚠️ 你被槍擊要犯射中了！腿部受傷跛行且速度下降，再中一槍將會倒地！";
                      }
                    }
                  }
                }
                break;
              }
            }
          }
        } else if (ef.kind === "web_shot") {
          ef.mesh.position.x += ef.vx * dt;
          ef.mesh.position.z += ef.vz * dt;
          ef.mesh.rotation.y += dt * 10;
          const wx = ef.mesh.position.x, wz = ef.mesh.position.z;
          if (isWorldPointBlocked(wx, wz, 0.25)) {
            ef.life = 0;
          } else {
            for (const s of actors) {
              if (s.side !== "survivor" || s.caught || s.isGhost || s.flyTimer > 0) continue;
              if (Math.hypot(s.x - wx, s.z - wz) < 0.85) {
                ef.life = 0;
                if ((s.barbieWardTimer || 0) > 0) {
                  spawnGlowRingPulse(s.x, s.z, 0xf472b6, 2.4, 0.4);
                } else {
                  breakAnimalMimicIfActive(
                    s,
                    "🕸️ 被蛛網獵殺者的捕網擊中！「動物擬態」解除變回原形並被定身 1.3 秒！",
                    "🕸️ Hit by Venom Web Shot! Animal Mimicry broke and you are rooted for 1.3s!"
                  );
                  s.webbedTimer = 1.3;
                  spawnGlowRingPulse(s.x, s.z, 0xe5e7eb, 2.2, 0.6);
                  sound.playSkillCue("web_snare_hit", s.x, s.z, player ? player.x : s.x, player ? player.z : s.z);
                }
                break;
              }
            }
          }
        } else if (ef.kind === "falcon_recon") {
          if (!ef.target || ef.target.caught || ef.target.isGhost) {
            ef.life = 0;
          } else {
            const tx = ef.target.x;
            const tz = ef.target.z;
            const dx = tx - ef.x;
            const dz = tz - ef.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.6) {
              const step = Math.min(dist, 22.0 * dt);
              ef.x += (dx / dist) * step;
              ef.z += (dz / dist) * step;
              ef.mesh.rotation.y = Math.atan2(dx, dz);
            } else {
              ef.mesh.rotation.y += dt * 4.5;
            }
            const hoverY = 5.4 + Math.sin(nowMs * 0.008) * 0.35;
            ef.mesh.position.set(ef.x, hoverY, ef.z);
            if (ef.wings) {
              ef.wings.rotation.z = Math.sin(nowMs * 0.024) * 0.35;
            }
            if (ef.beamMat) {
              ef.beamMat.opacity = 0.24 + Math.sin(nowMs * 0.012) * 0.12;
            }
            ef.pulseCd -= dt;
            if (ef.pulseCd <= 0) {
              ef.pulseCd = 0.85;
              spawnGlowRingPulse(ef.x, ef.z, 0xfbbf24, 3.8, 0.7);
            }
          }
        }
        if (ef.life <= 0) {
          if (ef.mesh) propFxGroup.remove(ef.mesh);
          activeEffects.splice(i, 1);
        }
      }

      for (let i = electricTraps.length - 1; i >= 0; i--) {
        const tr = electricTraps[i];
        tr.life -= dt;
        if (tr.life <= 0) { propFxGroup.remove(tr.group); electricTraps.splice(i, 1); }
      }

      for (let i = smokeZones.length - 1; i >= 0; i--) {
        const sm = smokeZones[i];
        sm.life -= dt;
        if (sm.life <= 0) { propFxGroup.remove(sm.group); smokeZones.splice(i, 1); }
      }

      for (let i = decoys.length - 1; i >= 0; i--) {
        const dcy = decoys[i];
        dcy.life -= dt;
        if (dcy.kind === "tai_clone" && killers.length > 0) {
          const nk = killers.reduce((b, k) => Math.hypot(k.x - dcy.x, k.z - dcy.z) < Math.hypot(b.x - dcy.x, b.z - dcy.z) ? k : b, killers[0]);
          const ang = Math.atan2(nk.x - dcy.x, nk.z - dcy.z);
          const distK = Math.hypot(nk.x - dcy.x, nk.z - dcy.z);
          if (distK > 2.2) {
            const px = dcy.x, pz = dcy.z;
            dcy.x += Math.sin(ang) * 7.8 * dt;
            dcy.z += Math.cos(ang) * 7.8 * dt;
            if (isWorldPointBlocked(dcy.x, dcy.z, 0.5)) { dcy.x = px; dcy.z = pz; }
          }
          if (dcy.rig) {
            dcy.rig.root.position.set(dcy.x, 0, dcy.z);
            dcy.rig.root.rotation.y = ang;
            updateCharacterSkeletalAnimation({
              rig: dcy.rig, x: dcy.x, z: dcy.z, isMoving: distK > 2.2, isRunning: true,
              isCrouching: false, isGhost: false, caught: false, flyTimer: 0, trappedTimer: 0, side: "survivor"
            }, dt, true);
          }
        }
        if (dcy.life <= 0) {
          if (dcy.kind === "tai_clone") {
            spawnGlowRingPulse(dcy.x, dcy.z, 0xfbbf24, 2.4, 0.45);
          }
          if (dcy.mesh) propFxGroup.remove(dcy.mesh);
          if (dcy.rig) propFxGroup.remove(dcy.rig.root);
          decoys.splice(i, 1);
        }
      }

      const camTarget = player || actors.find((a) => !a.isGhost) || actors[0];
      if (camTarget) {
        const camSmooth = 1 - Math.exp(-16.0 * dt);
        const targetElev = getTerrainElevationAt(camTarget.x, camTarget.z, 0);
        camFocus.x += (camTarget.x - camFocus.x) * camSmooth;
        camFocus.y += (targetElev - camFocus.y) * (1 - Math.exp(-8.0 * dt));
        camFocus.z += (camTarget.z - camFocus.z) * camSmooth;
        camera.position.set(camFocus.x, camFocus.y + CAM_HEIGHT, camFocus.z + CAM_OFFSET_Z);
        camera.lookAt(camFocus.x, camFocus.y + CAM_LOOK_Y, camFocus.z);
        playerFlashSpot.position.set(camTarget.x, camFocus.y + 3.2, camTarget.z);
        dirLight.position.set(camFocus.x + 22, 40, camFocus.z + 20);
        dirLight.target.position.set(camFocus.x, 0, camFocus.z);
      }

      const fearEl = document.getElementById("fearOverlay");
      if (killerReleased && player && player.side === "survivor" && !player.isGhost && killers.length) {
        const minD = Math.min(...killers.map((k) => Math.hypot(player.x - k.x, player.z - k.z)));
        const tension = Math.max(0, 1 - minD / 14);
        if (!player.caught) sound.heartbeat(tension, nowMs);
        if (fearEl) {
          const pulse = 0.72 + 0.28 * Math.sin(nowMs * 0.012);
          const alpha = (tension * 0.58 * pulse).toFixed(3);
          fearEl.style.background = tension > 0.04
            ? `radial-gradient(circle at 50% 50%, rgba(185, 28, 28, 0) 46%, rgba(185, 28, 28, ${alpha}) 100%)`
            : "none";
        }
      } else if (fearEl) {
        fearEl.style.background = bloodMoonActive
          ? "radial-gradient(circle at 50% 50%, rgba(127, 29, 29, 0) 58%, rgba(127, 29, 29, 0.22) 100%)"
          : "none";
      }

      updateBattleHud();

      const aliveCount = actors.filter((a) => a.side === "survivor" && !a.caught && !a.isGhost).length;
      if (gamePhase === "active_hunt" && (timeLeft <= 0 || aliveCount === 0)) {
        running = false;
        const isEn = currentLang === "en";
        document.getElementById("resultHeading").textContent = aliveCount === 0
          ? (isEn ? "Hunt Complete · No Survivors" : "獵殺完成 · 無人生還")
          : (isEn ? "10:00 Reached · Rescue Arrived!" : "10:00 時間到 · 救援抵達！");
        document.getElementById("resultBody").textContent = aliveCount === 0
          ? (isEn ? "All survivors have been eliminated. Silence returns to the misty forest." : "所有逃生者皆已被殺人魔擊倒，森林再次陷入寂靜。")
          : (isEn ? `The 10-minute survival countdown ended! ${aliveCount} survivor(s) made it out alive!` : `10 分鐘生存倒數結束！共有 ${aliveCount} 名倖存乘客成功熬過危機並撤離墜機森林！`);
        document.getElementById("modalResult").style.display = "flex";
      }
    }

    function updateBattleHud() {
      const m = String(Math.floor(timeLeft / 60)).padStart(2, "0");
      const s = String(timeLeft % 60).padStart(2, "0");
      document.getElementById("timerText").textContent = `${m}:${s}`;
      const isEn = currentLang === "en";

      const badge = document.getElementById("phaseBadge");
      if (gamePhase === "prep_countdown") {
        badge.textContent = isEn ? `Killer Arrives: ${Math.ceil(phaseTimer)}s` : `殺人魔現身倒數：${Math.ceil(phaseTimer)}s`;
        badge.className = "phase-pill";
      } else if (player && player.isGhost) {
        badge.textContent = isEn ? "Ghost Spectating" : "幽靈自由觀戰中";
        badge.className = "phase-pill ghost";
      } else {
        badge.textContent = isEn ? "Active Hunt" : "殺人魔追獵中";
        badge.className = "phase-pill hunt";
      }

      const alive = actors.filter((a) => a.side === "survivor" && !a.caught && !a.isGhost).length;
      document.getElementById("battleStatusText").textContent = isEn
        ? `Survivors Alive: ${alive} · Misty Forest`
        : `存活逃生者 ${alive} 人 · 生態森林`;

      if (!player) return;
      const cov = getCoverStatus(player);
      const isHiddenInBush = player.side === "survivor" && !player.caught && !player.isGhost && player.isCrouching && cov.inBush;
      const isHiddenInGrave = player.side === "survivor" && !player.caught && !player.isGhost && Boolean(player.hidingInGrave);
      const isAnimalMimic = player.side === "survivor" && !player.caught && !player.isGhost && (player.animalMimicTimer || 0) > 0;

      const stateLabels = isEn
        ? {
            idle: "Idle", walk: "Walking", run: "Sprinting", panic_sprint: "Panic Sprint",
            grave_lie: "⚰️ Hidden (Inside Grave Coffin)",
            limp_walk: "🩸 Injured Limp", aim_rifle: "🎯 Aiming Rifle", bagua_beam: "☯️ Shining Bagua Mirror",
            crouch: isHiddenInBush ? "🌿 Hidden (Bush Stealth)" : "Crouching (Enter bush to hide)",
            sneak: isHiddenInBush ? "🌿 Hidden (Bush Stealth)" : "Sneaking (Enter bush to hide)",
            ghost_float: "👻 Ghost Free-Flight",
            shove_push: "Shoving Ally", stagger: "⚠️ Staggered",
            skate_ride: "🛹 Riding Skateboard", trapped: "⚠️ Restrained (Wait for [F] rescue)", flying: "🚁 Bamboo Copter Flight",
            drink_soda: "🥤 Drinking Energy Drink", slash_lunge: "Cleaver Lunge", downed: "Downed"
          }
        : {
            idle: "待機呼吸", walk: "穩健步行", run: "快速奔跑", panic_sprint: "受驚全力奔跑",
            grave_lie: "⚰️ 隱藏中（平躺於墳墓棺木內）",
            limp_walk: "🩸 中彈受傷跛行", aim_rifle: "🎯 舉槍瞄準射擊", bagua_beam: "☯️ 八卦鏡鎮煞照射中",
            crouch: isHiddenInBush ? "🌿 隱藏中（草叢完全隱蔽）" : "蹲下潛行（進入草叢可隱藏）",
            sneak: isHiddenInBush ? "🌿 隱藏中（草叢完全隱蔽）" : "壓低重心潛行（進入草叢可隱藏）",
            ghost_float: "👻 幽靈觀戰自由飛行中",
            shove_push: "發動推人陷害", stagger: "⚠️ 遭推擠踉蹌失衡",
            skate_ride: "🛹 極限滑板疾馳中", trapped: "⚠️ 被束縛困住（等待隊友 [F] 救援）", flying: "🚁 竹蜻蜓升空飛行",
            drink_soda: "🥤 飲用舒跑飲料", slash_lunge: "前傾猛撲", downed: "受傷倒地"
          };
      let statusLine = `${isEn ? "Status: " : "狀態："}${stateLabels[player.rig.animState] || (isEn ? "Normal" : "正常")}`;
      if (player.isGhost) statusLine = isEn ? "Status: 👻 Ghost Spectator (WASD / Pad · [Tab] switch)" : "狀態：👻 幽靈觀戰中（WASD / 搖桿穿牆飛行 · [Tab] 切換）";
      else if (player.caught && (player.downedTimer || 0) > 0) statusLine = isEn ? `Status: 🩸 Downed (${player.downedTimer.toFixed(1)}s left for rescue)` : `狀態：🩸 重傷倒地（剩餘 ${player.downedTimer.toFixed(1)} 秒等待隊友 [F] 救援）`;
      else if (isAnimalMimic) {
        const aName = getAnimalDisplayName(player.mimicAnimalKind);
        statusLine = isEn
          ? `Status: 🐾 Animal Mimicry [${aName}] (${player.animalMimicTimer.toFixed(1)}s · Undetected)`
          : `狀態：🐾 動物擬態【${aName}】(${player.animalMimicTimer.toFixed(1)}s · 殺人魔無法察覺)`;
      }
      else if (isHiddenInGrave) statusLine = isEn ? `Status: ⚰️ Hidden (${tGraveLabel(player.hidingInGrave)})` : `狀態：⚰️ 隱藏中（已躺進${tGraveLabel(player.hidingInGrave)}·殺人魔無法看見）`;
      else if (player.side === "killer" && (player.skillSilenceTimer || 0) > 0) statusLine = isEn ? `Status: 🎀 Skills Silenced (${player.skillSilenceTimer.toFixed(1)}s)` : `狀態：🎀 遭芭比娃娃封印技能中 (${player.skillSilenceTimer.toFixed(1)}s)`;
      else if (player.side === "killer" && player.hero.id === "hunter" && (player.falconBoostTimer || 0) > 0) statusLine = isEn ? `Status: 🦅 Falcon Pursuit +12% Speed (${player.falconBoostTimer.toFixed(1)}s)` : `狀態：🦅 獵鷹鎖定目標！追風加速 +12% (${player.falconBoostTimer.toFixed(1)}s)`;
      else if (player.side === "killer" && player.hero.id === "hunter" && (player.wolfTrailBoostTimer || 0) > 0) statusLine = isEn ? "Status: 🐺 Wolf Trail 1.12x Speed Boost!" : "狀態：🐺 追蹤野狼腳印 1.12x 加速中！";
      else if (isHiddenInBush) statusLine = isEn ? "Status: 🌿 Hidden (Bush Stealth)" : "狀態：🌿 隱藏中（草叢蹲伏·殺人魔無法看見）";
      else if ((player.chainedTimer || 0) > 0) statusLine = isEn ? `Status: ⛓️ Chained (${player.chainedTimer.toFixed(1)}s)` : `狀態：⛓️ 遭恐怖情人執念鎖鏈鎖住 (${player.chainedTimer.toFixed(1)}s)`;
      else if ((player.barbieWardTimer || 0) > 0) statusLine = isEn ? `Status: 🎀 Barbie Doll Ward - Invulnerable & Speed Up (${player.barbieWardTimer.toFixed(1)}s)` : `狀態：🎀 芭比娃娃護體中（無敵免疫負面＋加速 ${player.barbieWardTimer.toFixed(1)}s）`;
      else if ((player.injuredCount || 0) > 0 && player.side === "survivor") statusLine = isEn ? "Status: 🩸 Limping (1 more shot is fatal)" : "狀態：🩸 槍傷跛行中（速度下降，再中一槍即死亡）";
      else if ((player.treeMimicTimer || 0) > 0) statusLine = isEn ? `Status: 🌲 Tree Disguise (${player.treeMimicTimer.toFixed(1)}s)` : `狀態：🌲 灌木偽裝中 (${player.treeMimicTimer.toFixed(1)}s)`;
      else if (player.cloakTimer > 0) statusLine = isEn ? `Status: 👻 Invisibility Cloak (${player.cloakTimer.toFixed(1)}s)` : `狀態：👻 隱形斗篷生效中 (${player.cloakTimer.toFixed(1)}s)`;
      else if (player.flyTimer > 0) statusLine = isEn ? `Status: 🚁 Bamboo Copter (${player.flyTimer.toFixed(1)}s)` : `狀態：🚁 竹蜻蜓飛行中 (${player.flyTimer.toFixed(1)}s)`;
      else if (player.sodaTimer > 0) statusLine = isEn ? `Status: ⚡ Energy Drink Boost (${player.sodaTimer.toFixed(1)}s)` : `狀態：⚡ 舒跑加速中 (${player.sodaTimer.toFixed(1)}s)`;
      else if (player.shield > 0) statusLine += isEn ? " (Medkit Shield)" : "（急救護盾）";
      document.getElementById("dockStateText").textContent = statusLine;

      const setCd = (id, val) => {
        const el = document.getElementById(id);
        if (val > 0) { el.style.display = "flex"; el.textContent = val.toFixed(1); }
        else el.style.display = "none";
      };
      setCd("cdOverlayE", Math.max(player.skillCd, player.skillSilenceTimer || 0));
      setCd("cdOverlaySpace", player.side === "killer" ? Math.max(player.trapCd, player.skillSilenceTimer || 0) : player.dashCd);
      if (player.side === "killer") {
        setCd("cdOverlayRadar", Math.max(player.radarCd || 0, player.skillSilenceTimer || 0));
        renderRadarMinimap(player);
      } else {
        document.getElementById("radarMinimapPanel").style.display = "none";
      }

      if (aiDebugVisible) {
        const lines = actors.filter((a) => !a.isPlayer && !a.isGhost).slice(0, 7).map((a) => {
          const roleTag = a.side === "killer" ? `<span style="color:#fca5a5;">[鬼]</span>` : `<span style="color:#86efac;">[逃]</span>`;
          return `${roleTag} <strong>${a.name}</strong>：${a.aiStateLabel || "巡邏"} ｜ ${a.aiSkillReason || "就緒"}`;
        });
        document.getElementById("aiDebugContent").innerHTML = lines.join("<br/>");
      }
    }

    const YANDERE_QUOTES = [
      "寶貝我來找你了。",
      "可惡竟然敢拒絕我。",
      "我絕對不會放過你的。"
    ];
    const YANDERE_QUOTES_EN = [
      "Darling, I'm coming for you.",
      "How dare you reject me!",
      "I will never let you go."
    ];
    const MAMAS_BOY_QUOTES = [
      "我要跟我媽說喔…",
      "媽～他們都欺負我跑這麼快！",
      "我媽說你們不可以躲起來！",
      "等一下我就打電話給我媽！"
    ];
    const MAMAS_BOY_QUOTES_EN = [
      "I'm gonna tell my mom...",
      "Mom~ they're bullying me by running so fast!",
      "My mom said you're not allowed to hide!",
      "I'm calling my mom right now!"
    ];

    function renderActorLabels() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isEn = currentLang === "en";
      labelCtx.clearRect(0, 0, vw, vh);
      if (!camera) return;

      for (const w of activeWolves) {
        const pos = new THREE.Vector3(w.x, 1.35, w.z);
        pos.project(camera);
        if (pos.z > 1) continue;
        const sx = (pos.x * 0.5 + 0.5) * vw;
        const sy = (-pos.y * 0.5 + 0.5) * vh;
        labelCtx.font = "bold 11px sans-serif";
        labelCtx.textAlign = "center";
        labelCtx.fillStyle = "rgba(120, 53, 15, 0.9)";
        labelCtx.fillRect(sx - 42, sy - 14, 84, 18);
        labelCtx.fillStyle = "#fde68a";
        labelCtx.fillText(isEn ? "🐺 Hunting Wolf" : "🐺 狩獵野狼", sx, sy - 1);
      }

      for (const dcy of decoys) {
        if (dcy.kind !== "tai_clone") continue;
        const pos = new THREE.Vector3(dcy.x, 2.5, dcy.z);
        pos.project(camera);
        if (pos.z > 1) continue;
        const sx = (pos.x * 0.5 + 0.5) * vw;
        const sy = (-pos.y * 0.5 + 0.5) * vh;
        labelCtx.font = "bold 12px sans-serif";
        labelCtx.textAlign = "center";
        labelCtx.fillStyle = "rgba(12, 16, 15, 0.88)";
        labelCtx.fillRect(sx - 56, sy - 16, 112, 20);
        labelCtx.fillStyle = "#fde047";
        labelCtx.fillText(isEn ? "Handsome Tai" : "泰英俊", sx, sy - 2);
      }

      for (const ef of activeEffects) {
        if (ef.kind !== "counseling_text") continue;
        const pos = new THREE.Vector3(ef.x, 2.1, ef.z);
        pos.project(camera);
        if (pos.z > 1) continue;
        const sx = (pos.x * 0.5 + 0.5) * vw;
        const sy = (-pos.y * 0.5 + 0.5) * vh;
        labelCtx.font = "bold 13px sans-serif";
        labelCtx.textAlign = "center";
        const tw = labelCtx.measureText(ef.textStr).width + 16;
        labelCtx.fillStyle = "rgba(19, 78, 74, 0.92)";
        labelCtx.fillRect(sx - tw / 2, sy - 16, tw, 22);
        labelCtx.fillStyle = "#5eead4";
        labelCtx.fillText(ef.textStr, sx, sy - 1);
      }

      for (const a of actors) {
        if (a.isGhost && !a.isPlayer) continue;
        const cov = getCoverStatus(a);
        const isDownedNow = a.caught && !a.isGhost && (a.downedTimer || 0) > 0;
        const isBushHidden = a.side === "survivor" && !a.caught && !a.isGhost && a.isCrouching && cov.inBush;
        const isGraveHidden = a.side === "survivor" && !a.caught && !a.isGhost && Boolean(a.hidingInGrave);
        const isAnimalMimic = a.side === "survivor" && !a.caught && !a.isGhost && (a.animalMimicTimer || 0) > 0;
        const hiddenByCloak = a.side === "survivor" && a.cloakTimer > 0 && !a.isPlayer && player && player.side === "killer";
        const hiddenByMimic = a.side === "survivor" && (a.treeMimicTimer || 0) > 0 && !a.isPlayer && player && player.side === "killer";
        const hiddenByAnimalForKiller = isAnimalMimic && !a.isPlayer && player && player.side === "killer";
        const hiddenByBushForKiller = isBushHidden && !a.isPlayer && player && player.side === "killer";
        const hiddenByGraveForKiller = isGraveHidden && !a.isPlayer && player && player.side === "killer";
        const blockedByWall = a.side === "survivor" && !a.isPlayer && !a.caught &&
          player && player.side === "killer" && !hasLineOfSight(player.x, player.z, a.x, a.z, 0.35);

        a.rig.root.visible = !(hiddenByCloak || hiddenByBushForKiller || hiddenByGraveForKiller);
        if (hiddenByCloak || hiddenByMimic || hiddenByAnimalForKiller || hiddenByBushForKiller || hiddenByGraveForKiller || blockedByWall) continue;

        const worldPos = new THREE.Vector3(a.x, ((a.caught && !a.isGhost) || isGraveHidden || isAnimalMimic ? 1.15 : (a.side === "killer" ? 3.05 : 2.6)) + (a.flyTimer > 0 ? 2.4 : 0), a.z);
        worldPos.project(camera);
        if (worldPos.z > 1) continue;

        const sx = (worldPos.x * 0.5 + 0.5) * vw;
        const sy = (-worldPos.y * 0.5 + 0.5) * vh;

        const isKiller = a.side === "killer";
        const isAnyHidden = isBushHidden || isGraveHidden || isAnimalMimic;
        const tag = a.isGhost
          ? `${a.name} ${isEn ? "[Ghost]" : "[幽靈]"}`
          : (isDownedNow
            ? `${a.name} ${isEn ? `[Downed ${Math.ceil(a.downedTimer)}s]` : `[倒地求救 ${Math.ceil(a.downedTimer)}s]`}`
            : (isAnimalMimic
              ? `${a.name} ${isEn ? `[Mimic: ${getAnimalDisplayName(a.mimicAnimalKind)}]` : `[擬態·${getAnimalDisplayName(a.mimicAnimalKind)}]`}`
              : (isAnyHidden ? `${a.name} ${isEn ? "[Hidden]" : "[隱藏中]"}` : a.name)));

        labelCtx.font = "bold 12px sans-serif";
        labelCtx.textAlign = "center";
        const tw = labelCtx.measureText(tag).width + 16;

        labelCtx.fillStyle = (isKiller || isDownedNow)
          ? "rgba(127, 29, 29, 0.9)"
          : (isAnyHidden ? "rgba(20, 83, 45, 0.92)" : "rgba(12, 16, 15, 0.88)");
        labelCtx.beginPath();
        if (labelCtx.roundRect) labelCtx.roundRect(sx - tw / 2, sy - 16, tw, 21, 5);
        else labelCtx.rect(sx - tw / 2, sy - 16, tw, 21);
        labelCtx.fill();
        labelCtx.strokeStyle = (isKiller || isDownedNow) ? "#ef4444" : (isAnyHidden ? "#22c55e" : "#4b5563");
        labelCtx.lineWidth = 1.2;
        labelCtx.stroke();

        labelCtx.fillStyle = isDownedNow ? "#fecaca" : (isAnyHidden ? "#bbf7d0" : "#f9fafb");
        labelCtx.fillText(tag, sx, sy - 1);

        if (isKiller && killerReleased) {
          const nowSec = performance.now() * 0.001;
          let line = null;
          let bubbleBg = "rgba(185, 28, 28, 0.92)";

          if (a.hero.id === "mamas_boy") {
            if (!a.nextTalkTime) {
              a.nextTalkTime = nowSec + 4.0 + Math.random() * 5.0;
              a.talkEndTime = 0;
              a.talkLineIdx = 0;
            }
            if (nowSec >= a.nextTalkTime) {
              a.talkEndTime = nowSec + 3.2;
              a.nextTalkTime = nowSec + 14.0 + Math.random() * 7.0;
              a.talkLineIdx = Math.floor(Math.random() * MAMAS_BOY_QUOTES.length);
            }
            if (nowSec < (a.talkEndTime || 0)) {
              const pool = isEn ? MAMAS_BOY_QUOTES_EN : MAMAS_BOY_QUOTES;
              line = `💬 ${pool[a.talkLineIdx % pool.length]}`;
              bubbleBg = "rgba(12, 74, 110, 0.88)";
            }
          } else if (a.chaseTarget || a.hero.id === "yandere") {
            const idx = Math.floor(nowSec / 2.6) % 3;
            if (a.hero.id === "yandere") {
              line = isEn ? YANDERE_QUOTES_EN[idx] : YANDERE_QUOTES[idx];
            } else if (a.chaseTarget) {
              line = isEn
                ? (idx % 2 === 0 ? "You can't escape!" : "I'll find you soon!")
                : (idx % 2 === 0 ? "你逃不了的！" : "我馬上就找到你了！");
            }
          }

          if (line) {
            labelCtx.font = "bold 12px sans-serif";
            const bw = labelCtx.measureText(line).width + 18;
            labelCtx.fillStyle = bubbleBg;
            labelCtx.beginPath();
            if (labelCtx.roundRect) labelCtx.roundRect(sx - bw / 2, sy - 42, bw, 21, 6);
            else labelCtx.rect(sx - bw / 2, sy - 42, bw, 21);
            labelCtx.fill();
            labelCtx.fillStyle = "#fef2f2";
            labelCtx.fillText(line, sx, sy - 27);
          }
        }
      }
    }

    function mainLoop(nowMs) {
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrame) / 1000));
      lastFrame = nowMs;
      try {
        if (running && renderer && scene && camera) {
          updateBattle(dt, nowMs);
          renderer.render(scene, camera);
          renderActorLabels();
        }
      } catch (err) {
        console.error("Battle loop error:", err);
      }
      requestAnimationFrame(mainLoop);
    }

    // =========================================================================
    // 9. UI 事件綁定與穩定啟動
    // =========================================================================
    document.getElementById("svgIconCrouch").innerHTML = CUSTOM_ICONS.crouch;
    document.getElementById("svgIconSprint").innerHTML = CUSTOM_ICONS.sprint;
    document.getElementById("svgIconRadar").innerHTML = CUSTOM_ICONS.radar;

    document.getElementById("btnLangZh").addEventListener("click", () => applyLanguageUI("zh"));
    document.getElementById("btnLangEn").addEventListener("click", () => applyLanguageUI("en"));

    document.getElementById("btnDismissPortraitToast").addEventListener("click", () => {
      document.body.classList.add("hide-portrait-toast");
    });

    document.getElementById("btnStartFlow").addEventListener("click", () => {
      sound.init();
      switchScreen("screen-mode");
    });

    document.getElementById("btnPreviewMusic").addEventListener("click", () => {
      sound.init();
      const now = sound.ctx ? sound.ctx.currentTime : 0;
      sound.playNote(587.33, now + 0.02, 0.45);
      sound.playNote(622.25, now + 0.45, 0.45);
      sound.playNote(830.61, now + 0.88, 0.75);
      sound.playNote(698.46, now + 2.20, 0.65);
    });

    document.getElementById("btnShowGuide").addEventListener("click", () => { document.getElementById("modalGuide").style.display = "flex"; });
    document.getElementById("btnCloseGuide").addEventListener("click", () => { document.getElementById("modalGuide").style.display = "none"; });
    document.getElementById("btnShowSettings").addEventListener("click", () => { document.getElementById("modalSettings").style.display = "flex"; });
    document.getElementById("btnCloseSettings").addEventListener("click", () => { document.getElementById("modalSettings").style.display = "none"; });

    document.getElementById("btnBackTitle").addEventListener("click", () => switchScreen("screen-title"));
    document.getElementById("btnBackMode").addEventListener("click", () => switchScreen("screen-mode"));

    document.getElementById("cardSingleMode").addEventListener("click", () => {
      gameMode = "single";
      switchScreen("screen-hero");
    });
    document.getElementById("cardMultiMode").addEventListener("click", () => {
      gameMode = "multi";
      initMultiplayerChannel();
      switchScreen("screen-hero");
      broadcastPresence();
    });

    document.getElementById("btnTabSurv").addEventListener("click", () => {
      selectedSide = "survivor";
      myReadyState = false;
      renderHeroRoster();
      loadSelectedHeroShowcase();
      broadcastPresence();
    });
    document.getElementById("btnTabKill").addEventListener("click", () => {
      selectedSide = "killer";
      myReadyState = false;
      renderHeroRoster();
      loadSelectedHeroShowcase();
      broadcastPresence();
    });

    document.getElementById("btnCopyRoom").addEventListener("click", () => {
      const code = (document.getElementById("inputRoomCode").value || "FLT-404").trim().toUpperCase();
      const url = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(code)}`;
      const tmp = document.createElement("input");
      tmp.value = url;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand("copy");
      document.body.removeChild(tmp);
      document.getElementById("roomSyncInfo").textContent = currentLang === "en"
        ? `Copied invite link for Room ${code}!`
        : `已複製航班 ${code} 邀請連結！`;
    });

    document.getElementById("btnLockHeroStart").addEventListener("click", () => {
      if (gameMode === "multi") {
        myReadyState = !myReadyState;
        loadSelectedHeroShowcase();
        broadcastPresence();
      } else {
        launchSurvivalBattle(false);
      }
    });

    document.getElementById("pickupPrompt").addEventListener("click", () => tryPickupNearbyItem());
    document.getElementById("btnInvSlot0").addEventListener("click", () => useInventorySlot(0));
    document.getElementById("btnGhostCycle").addEventListener("click", () => cycleGhostSpectateTarget());

    document.getElementById("btnCrouchToggle").addEventListener("click", () => {
      if (!player || player.side !== "survivor" || player.caught || player.isGhost || (player.animalMimicTimer || 0) > 0 || player.trappedTimer > 0 || (player.chainedTimer || 0) > 0 || player.flyTimer > 0) return;
      player.isCrouching = !player.isCrouching;
      document.getElementById("btnCrouchToggle").classList.toggle("active-toggle", player.isCrouching);
    });
    document.getElementById("btnSkillE").addEventListener("click", () => {
      if (!player || player.caught || player.isGhost || player.hidingInGrave || player.skillCd > 0) return;
      if (player.hero.id !== "little_fu" && (player.trappedTimer > 0 || (player.webbedTimer || 0) > 0 || (player.chainedTimer || 0) > 0 || (player.skillSilenceTimer || 0) > 0)) return;
      if (player.side === "killer" && !killerReleased) return;
      player.skillCd = player.hero.cd;
      player.skillTimer = player.hero.id === "veterinarian" ? 6.0 : 3.0;
      spawnPhysicalSkillEffect(player);
    });
    document.getElementById("btnSkillSpace").addEventListener("click", () => {
      if (!player || player.caught || player.isGhost) return;
      if (player.side === "killer") {
        activateKillerSecondarySkill(player);
        return;
      }
      if (player.trappedTimer > 0 || (player.chainedTimer || 0) > 0 || player.dashCd > 0) return;
      player.dashTimer = 0.65;
      player.dashCd = 3.2;
      player.isCrouching = false;
      sound.fx(180, 340, 0.16, "triangle", 0.38);
    });
    document.getElementById("btnKillerRadar").addEventListener("click", () => {
      if (!player || player.caught || player.isGhost || player.side !== "killer" || (player.skillSilenceTimer || 0) > 0) return;
      activateKillerRadarSkill(player);
    });

    const returnToHall = () => {
      running = false;
      document.getElementById("radarMinimapPanel").style.display = "none";
      document.getElementById("modalResult").style.display = "none";
      switchScreen("screen-hero");
    };
    document.getElementById("btnExitBattle").addEventListener("click", returnToHall);
    document.getElementById("btnResultReturn").addEventListener("click", returnToHall);

    document.getElementById("btnInGameAudio").addEventListener("click", () => {
      const m = sound.toggleMute();
      document.getElementById("btnInGameAudio").textContent = m
        ? (currentLang === "en" ? "Muted" : "靜音")
        : (currentLang === "en" ? "Audio" : "音效");
    });

    const syncBgm = (v) => {
      sound.init();
      sound.setBgmVolume(parseInt(v, 10));
      document.getElementById("bgmVolRange").value = v;
      document.getElementById("bgmVolText").textContent = `${v}%`;
    };
    const syncSfx = (v) => {
      sound.init();
      sound.setSfxVolume(parseInt(v, 10));
      document.getElementById("inGameVol").value = v;
      document.getElementById("sfxVolRange").value = v;
      document.getElementById("sfxVolText").textContent = `${v}%`;
    };
    document.getElementById("bgmVolRange").addEventListener("input", (e) => syncBgm(e.target.value));
    document.getElementById("sfxVolRange").addEventListener("input", (e) => syncSfx(e.target.value));
    document.getElementById("inGameVol").addEventListener("input", (e) => { syncBgm(e.target.value); syncSfx(e.target.value); });

    document.getElementById("camFovRange").addEventListener("input", (e) => {
      const v = Math.max(75, Math.min(85, parseInt(e.target.value, 10)));
      camSettings.fov = v;
      document.getElementById("camFovText").textContent = `${v}°`;
      if (camera) { camera.fov = v; camera.updateProjectionMatrix(); }
    });

    function bootApplication() {
      try {
        HEROES.forEach((h) => generateHeroPortraitDataUrl(h));
        const params = new URLSearchParams(window.location.search);
        const roomParam = params.get("room");
        if (roomParam) {
          document.getElementById("inputRoomCode").value = roomParam.toUpperCase().slice(0, 10);
          gameMode = "multi";
          initMultiplayerChannel();
          switchScreen("screen-hero");
          broadcastPresence();
        }
      } catch (e) {}
      if (!window.__battleLoopStarted) {
        window.__battleLoopStarted = true;
        lastFrame = performance.now();
        requestAnimationFrame(mainLoop);
      }
    }

    if (document.readyState === "complete" || document.readyState === "interactive") {
      bootApplication();
    } else {
      window.addEventListener("DOMContentLoaded", bootApplication, { once: true });
      window.addEventListener("load", bootApplication, { once: true });
    }
  </script>
</body>
</html>