const admin = require('firebase-admin');

const SITE_URL = 'https://drycleanplus.co.uk';
const APP_STORE_URL = 'https://apps.apple.com/app/id6797293315';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.drycleanplus.service.uk.app';
const SUMUP_PAY_URL = 'https://pay.sumup.com/b2c/Q3MO3NEP';
const SUPPORT_PHONE = '+44 7424 866802';
const SUPPORT_WA = 'https://wa.me/447424866802';

function detectPlatform(ua = '') {
  const s = String(ua).toLowerCase();
  if (/iphone|ipad|ipod|ios/.test(s)) return 'ios';
  if (/android/.test(s)) return 'android';
  return 'other';
}

function normPhone(p = '') {
  return String(p || '').replace(/\D+/g, '').slice(-9);
}

function parsePriceNum(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const n = parseFloat(String(v || '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function genOrderId() {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `DCP-${n}`;
}

const DEFAULT_CATALOG = [
  {
    id: 'dry_cleaning',
    name: 'Dry Cleaning',
    description: 'Suits, coats, dresses & delicate designer garments',
    items: [
      { name: '2-Piece Suit', price: '£14.95' },
      { name: 'Coat / Trench', price: '£15.95' },
      { name: 'Dress (Standard)', price: '£12.95' },
      { name: 'Trousers / Chinos', price: '£7.95' },
      { name: 'Silk Blouse', price: '£8.95' },
      { name: 'Jacket / Blazer', price: '£10.95' },
    ],
  },
  {
    id: 'wash_iron',
    name: 'Wash & Iron',
    description: 'Washed, crisp-pressed & returned ready on hangers',
    items: [
      { name: 'Shirt (Wash & Press)', price: '£2.95' },
      { name: '5 Shirts Bundle', price: '£13.50' },
      { name: 'Trousers (Wash & Iron)', price: '£5.45' },
      { name: 'T-Shirt / Polo', price: '£2.45' },
      { name: 'Jumper / Knitwear', price: '£5.95' },
    ],
  },
  {
    id: 'laundry',
    name: 'Wash & Fold Laundry',
    description: 'Everyday laundry washed, dried & neatly folded',
    items: [
      { name: 'Standard Bag (up to 6kg)', price: '£17.95' },
      { name: 'Large Bag (up to 10kg)', price: '£26.95' },
      { name: 'Towels & Gym Kit (5kg)', price: '£14.95' },
    ],
  },
  {
    id: 'duvets_bedding',
    name: 'Duvets & Bedding',
    description: 'Deep sanitized duvet, pillow & linen care',
    items: [
      { name: 'Single Duvet', price: '£16.95' },
      { name: 'Double / King Duvet', price: '£21.95' },
      { name: 'Super King Duvet', price: '£24.95' },
      { name: 'Bed Sheet & Pillowcases', price: '£7.95' },
    ],
  },
];

const DEFAULT_PREPAID = [
  {
    id: 'shirts_pack',
    name: 'Shirts Prepaid Pack',
    description: 'For wash & iron hung shirts',
    discounts: [
      { count: '5', label: 'Shirts', old: '14.75', new: '13.50', off: '8%' },
      { count: '10', label: 'Shirts', old: '29.50', new: '25.00', off: '15%' },
    ],
  },
  {
    id: 'trousers_pack',
    name: 'Trousers Prepaid Pack',
    description: 'For dry cleaning or wash & iron',
    discounts: [
      { count: '5', label: 'Trousers', old: '39.75', new: '37.00', off: '7%' },
      { count: '10', label: 'Trousers', old: '79.50', new: '68.00', off: '14%' },
    ],
  },
  {
    id: 'suits_pack',
    name: '2-Piece Suits Pack',
    description: 'For crisp dry cleaning',
    discounts: [
      { count: '5', label: 'Suits', old: '74.75', new: '69.00', off: '8%' },
      { count: '10', label: 'Suits', old: '149.50', new: '127.00', off: '15%' },
    ],
  },
];

function buildWebPreviewHtml({ platform }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0C2A76">
<title>DrycleanPlus+ · Interactive App Preview & Online Booking</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800;900&family=Satisfy&display=swap" rel="stylesheet">
<style>
  :root{
    --blue:#1553D6;--navy:#081D58;--sky:#358BFF;--gold:#FFD25E;--amber:#F5B82E;
    --bg:#1245B5;--ink:#0B1F5B;--mut:#5C6C99;--line:#E2EAFA;
    --green:#1B5E20;--red:#E5262D;
  }
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
  html,body{margin:0;padding:0;background:#07174A;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,sans-serif;color:#fff;min-height:100%;}
  .shell{max-width:440px;margin:0 auto;min-height:100dvh;background:linear-gradient(175deg,#1A68EC 0%,#1245B5 48%,#0B2D84 100%);display:flex;flex-direction:column;position:relative;box-shadow:0 24px 64px rgba(0,0,0,.48);}

  /* Top OS Smart Banner */
  .smart-bar{position:sticky;top:0;z-index:70;background:rgba(7,23,74,.96);backdrop-filter:blur(10px);padding:9px 12px;display:flex;align-items:center;gap:9px;border-bottom:1px solid rgba(255,255,255,.14);}
  .smart-ico{width:34px;height:34px;border-radius:9px;object-fit:cover;flex-shrink:0;border:1px solid rgba(255,255,255,.25);}
  .smart-meta{flex:1;min-width:0;}
  .smart-t{font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .smart-s{font-size:10.5px;color:#BAE6FD;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .store-btn{display:inline-flex;align-items:center;gap:5px;background:var(--gold);color:#091945;text-decoration:none;font-size:11px;font-weight:800;padding:7px 11px;border-radius:999px;flex-shrink:0;box-shadow:0 4px 12px rgba(255,210,94,.28);}
  .store-btn img{width:13px;height:13px;object-fit:contain;}
  .site-mini{color:#E0EEFF;text-decoration:none;font-size:10.5px;font-weight:700;padding:6px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.22);white-space:nowrap;}

  /* App Top Header matching HomeScreen (_buildHeader) */
  .app-top{padding:14px 16px 12px;display:flex;align-items:flex-start;justify-content:space-between;gap:10px;}
  .greet-box small{display:block;font-size:14px;color:#fff;font-weight:500;}
  .greet-box b{display:block;font-size:27px;font-weight:800;letter-spacing:-.5px;line-height:1.12;margin:2px 0 6px;}
  .greet-box span{display:block;font-size:13px;color:#E6EFFF;font-weight:500;}
  .top-actions{display:flex;align-items:center;gap:8px;flex-shrink:0;}
  .help-pill{background:#FFC20E;color:#0B1F5B;border:0;border-radius:999px;padding:7px 14px;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,.25);}
  .bell-btn{width:38px;height:38px;border-radius:999px;border:0;background:rgba(255,255,255,.20);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;}
  .bell-dot{position:absolute;top:7px;right:8px;width:8px;height:8px;border-radius:999px;background:#FFC20E;}

  .main{flex:1;padding:0 14px 110px;}

  /* White Loyalty Hint Card matching LoyaltyMiniCard (_stampPassCard) */
  .hint-card{background:linear-gradient(145deg,#FFFFFF 0%,#F6FAFF 60%,#EBF3FF 100%);border-radius:22px;border:1.4px solid #FFE29A;box-shadow:0 10px 22px rgba(3,18,66,.22);padding:13px 13px 12px;margin-bottom:13px;color:var(--ink);}
  .hint-top{display:flex;align-items:center;gap:10px;}
  .hint-ico-wrap{width:40px;height:40px;border-radius:13px;background:#EFF6FF;border:1px solid #D2E2FC;display:flex;align-items:center;justify-content:center;flex-shrink:0;position:relative;}
  .dc-badge{width:30px;height:30px;border-radius:9px 16px 16px 9px;background:#071F14;color:#fff;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center;letter-spacing:-.5px;}
  .dc-badge span{color:var(--red);margin-left:1px;}
  .hint-dot{position:absolute;right:-2px;top:-2px;width:10px;height:10px;border-radius:999px;background:#10B981;border:2px solid #fff;}
  .hint-mid{flex:1;min-width:0;}
  .hint-tag{font-size:9.5px;font-weight:900;color:#1553D6;letter-spacing:.5px;}
  .hint-round{display:inline-block;font-size:9px;font-weight:800;color:#B45309;background:#FFF4CE;border:1px solid #F6C744;border-radius:999px;padding:1px 7px;margin-left:4px;}
  .hint-h{font-size:13px;font-weight:800;color:#0B1F5B;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .hint-amt{background:#ECFDF5;border:1px solid #A7F3D0;border-radius:12px;padding:4px 9px;text-align:right;flex-shrink:0;}
  .hint-amt b{display:block;font-size:13.5px;font-weight:900;color:#059669;line-height:1.1;}
  .hint-amt span{display:block;font-size:9px;font-weight:700;color:#64748B;}
  .hint-dock{margin-top:10px;background:#F1F6FF;border:1px solid #D8E5FA;border-radius:16px;padding:8px 9px;display:flex;align-items:center;gap:4px;}
  .coin{width:25px;height:25px;border-radius:999px;background:#fff;border:1.5px solid #CBD8EF;color:#64748B;font-size:10.5px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
  .coin.done{background:linear-gradient(135deg,#10B981,#059669);border:1.5px solid #fff;color:#fff;}
  .coin.next{border-color:#3B82F6;color:#1553D6;}
  .track-line{flex:1;height:3.5px;border-radius:999px;background:#E2E8F0;}
  .track-line.done{background:#10B981;}
  .free-pill{background:linear-gradient(135deg,#FFE27A,#F59E0B);border:1px solid #D97706;color:#0B1F5B;font-size:10px;font-weight:900;padding:4px 9px;border-radius:999px;flex-shrink:0;}

  /* Home Hero Banner matching _buildShopBanner */
  .hero-card{border-radius:24px;background:linear-gradient(135deg,#09235E 0%,#0E3894 55%,#154DB8 100%);border:1.2px solid rgba(255,255,255,.20);box-shadow:0 12px 28px rgba(2,16,76,.35);padding:15px 12px 15px 16px;display:flex;align-items:center;gap:8px;margin-bottom:13px;position:relative;overflow:hidden;cursor:pointer;}
  .hero-badge{display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;background:rgba(254,240,138,.16);border:1px solid rgba(255,210,94,.85);color:#FFD25E;font-size:9.5px;font-weight:800;letter-spacing:.4px;}
  .hero-h{margin:8px 0 4px;font-size:18.5px;font-weight:900;line-height:1.15;}
  .hero-h span{color:#FFD25E;display:block;}
  .hero-p{margin:0 0 10px;font-size:11px;color:#BAE6FD;line-height:1.3;}
  .hero-cta{display:inline-flex;align-items:center;gap:5px;background:#FFC20E;color:#0B1F5B;font-size:12px;font-weight:800;padding:7px 13px;border-radius:999px;border:0;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,.25);}
  .hero-img{width:112px;height:142px;object-fit:contain;flex-shrink:0;}

  /* Sapphire-Gold Loyalty Card matching LoyaltyMiniCard */
  .loyalty-card{background:linear-gradient(135deg,#071647 0%,#10338C 55%,#1D54D4 100%);border-radius:22px;padding:15px;border:1.2px solid rgba(255,210,94,.48);box-shadow:0 14px 28px rgba(4,16,58,.32);margin-bottom:13px;}
  .l-top{display:flex;justify-content:space-between;align-items:center;gap:8px;}
  .l-badge{font-size:10px;font-weight:800;color:#FFD25E;background:rgba(255,210,94,.14);border:1px solid rgba(255,210,94,.38);padding:4px 9px;border-radius:999px;}
  .l-link{font-size:11px;font-weight:800;color:#FFD25E;background:transparent;border:0;cursor:pointer;}
  .l-title{font-size:15.5px;font-weight:800;margin:8px 0 3px;}
  .l-sub{font-size:11.5px;color:#D6E6FF;margin:0 0 10px;line-height:1.35;}
  .stamps{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;}
  .st{height:35px;border-radius:11px;background:rgba(255,255,255,.10);border:1px dashed rgba(255,255,255,.32);display:flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;color:#CFE2FF;}
  .st.on{background:linear-gradient(135deg,#FFE07D,#F59E0B);border:0;color:#081B54;}

  /* Getting Started & Blue Cards matching HomeScreen */
  .blue-card{background:#1245B5;border-radius:22px;border:1.5px solid #F5B82E;padding:16px;box-shadow:0 8px 20px rgba(0,0,0,.18);display:flex;align-items:center;gap:12px;margin-bottom:13px;cursor:pointer;}
  .blue-card h3{margin:0 0 5px;font-size:16.5px;font-weight:800;}
  .blue-card p{margin:0 0 11px;font-size:12.5px;color:#E8F0FF;line-height:1.35;}
  .white-btn{display:inline-flex;align-items:center;justify-content:center;background:#fff;color:#1553D6;font-size:13.5px;font-weight:800;padding:9px 20px;border-radius:12px;border:0;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.2);}

  /* White Content Cards (for overview, prices, forms, orders) */
  .wcard{background:#fff;color:var(--ink);border-radius:22px;padding:16px;box-shadow:0 10px 28px rgba(4,16,58,.20);margin-bottom:13px;}
  .pill{display:inline-block;font-size:11px;font-weight:700;padding:5px 10px;border-radius:999px;background:#EEF4FF;color:#1553D6;}
  .hub-pills{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}

  .svc-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:10px;}
  .svc-tile{background:#F4F8FF;border:1.5px solid #DCE7FC;border-radius:16px;padding:12px;text-align:left;cursor:pointer;}
  .svc-tile b{display:block;font-size:13px;color:var(--ink);margin-bottom:2px;}
  .svc-tile span{font-size:11px;color:var(--mut);display:block;line-height:1.3;}

  .cats{display:flex;gap:7px;overflow-x:auto;padding-bottom:9px;scrollbar-width:none;}
  .cat-btn{border:1px solid var(--line);background:#F5F8FF;color:var(--mut);font-family:inherit;font-size:12px;font-weight:700;padding:8px 13px;border-radius:999px;white-space:nowrap;cursor:pointer;}
  .cat-btn.on{background:var(--blue);color:#fff;border-color:var(--blue);}
  .item-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #EEF3FC;}
  .item-row:last-child{border-bottom:none;}
  .qty-box{display:flex;align-items:center;gap:7px;}
  .qbtn{width:30px;height:30px;border-radius:10px;border:1.5px solid #D3E0FA;background:#F7FAFF;color:var(--ink);font-size:16px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;}
  .qbtn.add{background:var(--blue);border-color:var(--blue);color:#fff;}

  label.fl{display:block;font-size:11px;font-weight:800;color:var(--mut);margin:10px 0 4px;text-transform:uppercase;letter-spacing:.4px;}
  input.fi,select.fi,textarea.fi{width:100%;padding:11px 12px;border-radius:12px;border:1.5px solid #D9E4FA;background:#F8FAFF;font-family:inherit;font-size:14px;color:var(--ink);outline:none;}
  input.fi:focus,select.fi:focus,textarea.fi:focus{border-color:var(--blue);background:#fff;}
  .row-inline{display:flex;gap:8px;align-items:center;}

  .cta-yellow{width:100%;border:0;border-radius:999px;background:linear-gradient(135deg,#FFE594,#FFB81C);color:#091B52;font-family:inherit;font-size:14.5px;font-weight:800;padding:13px 16px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 8px 20px rgba(245,158,11,.28);}
  .cta-blue{width:100%;border:0;border-radius:14px;background:linear-gradient(135deg,#1553D6,#2674F9);color:#fff;font-family:inherit;font-size:14px;font-weight:800;padding:12px 16px;cursor:pointer;}
  .cta-outline{width:100%;border:1.5px solid #CBD8F5;border-radius:14px;background:#fff;color:var(--ink);font-family:inherit;font-size:13px;font-weight:800;padding:10px 12px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;}

  .step-line{display:flex;flex-direction:column;gap:8px;margin:12px 0;}
  .step-item{display:flex;align-items:center;gap:10px;font-size:12.5px;font-weight:700;color:#8A97B8;}
  .step-item.done{color:var(--ink);}
  .dot{width:18px;height:18px;border-radius:999px;background:#E2EAFA;display:flex;align-items:center;justify-content:center;font-size:10px;color:#fff;flex-shrink:0;}
  .step-item.done .dot{background:#16A34A;} .step-item.cur .dot{background:var(--blue);box-shadow:0 0 0 4px rgba(21,83,214,.18);}

  /* Floating Bag Bar */
  .bag-float{position:fixed;bottom:86px;left:50%;transform:translateX(-50%);width:calc(100% - 28px);max-width:412px;background:#081B54;color:#fff;border-radius:16px;padding:10px 14px;display:none;align-items:center;justify-content:space-between;box-shadow:0 12px 30px rgba(0,0,0,.45);border:1px solid rgba(255,210,94,.4);z-index:55;}

  /* EXACT 5-Item _HomeHtmlFooter matching persistent_footer_app.dart */
  .footer-wrap{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:440px;z-index:60;pointer-events:none;}
  .footer-bar{pointer-events:auto;height:calc(64px + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom);background:linear-gradient(180deg,rgba(12,42,118,.97),rgba(7,26,77,.98));border-top:1px solid rgba(255,255,255,.22);border-radius:24px 24px 0 0;box-shadow:0 -8px 28px rgba(2,14,56,.45);display:grid;grid-template-columns:1fr 1fr 82px 1fr 1fr;align-items:stretch;position:relative;}
  .f-tab{border:0;background:transparent;color:rgba(255,255,255,.68);font-family:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11px;font-weight:700;cursor:pointer;padding:0;}
  .f-tab.on{color:#fff;}
  .f-tab svg{width:21px;height:21px;}
  .f-center{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:7px;cursor:pointer;}
  .f-center span{font-size:11px;font-weight:800;color:#FFD86B;letter-spacing:.15px;}
  .f-fab{position:absolute;left:50%;bottom:calc(30px + env(safe-area-inset-bottom));transform:translateX(-50%);width:56px;height:56px;border-radius:999px;background:linear-gradient(135deg,#FFE594,#FFB81C);border:3px solid #0A2468;box-shadow:0 8px 20px rgba(255,184,28,.45);display:flex;align-items:center;justify-content:center;color:#081D58;cursor:pointer;pointer-events:auto;}

  .view{display:none;} .view.on{display:block;}
  .toast{position:fixed;top:66px;left:50%;transform:translateX(-50%);background:#081B54;color:#fff;padding:10px 16px;border-radius:999px;font-size:12.5px;font-weight:700;z-index:95;display:none;box-shadow:0 10px 25px rgba(0,0,0,.38);border:1px solid rgba(255,210,94,.4);}
</style>
</head>
<body>
<div class="shell">
  <!-- Smart OS Banner -->
  <div class="smart-bar">
    <img class="smart-ico" src="/assets/app-icon.png" alt="DC+">
    <div class="smart-meta">
      <div class="smart-t" id="smartTitle">DrycleanPlus+ App Preview</div>
      <div class="smart-s" id="smartSub">Book &amp; manage orders or install native app</div>
    </div>
    <div id="smartActions" style="display:flex;gap:6px;align-items:center;"></div>
  </div>

  <!-- App Header matching HomeScreen (_buildHeader — NO white logo pill!) -->
  <div class="app-top">
    <div class="greet-box">
      <small>Good evening,</small>
      <b id="pageHeading">Guest</b>
      <span>Schedule your first order.</span>
    </div>
    <div class="top-actions">
      <button class="help-pill" onclick="switchTab('orders')">Help</button>
      <button class="bell-btn" onclick="switchTab('orders')" title="Track & Notifications">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        <span class="bell-dot"></span>
      </button>
    </div>
  </div>

  <div class="main">
    <!-- VIEW 1: HOME (Matches HomeScreen: Hint Card -> Hero Banner -> Getting Started) -->
    <div class="view on" id="view-home">
      <!-- Real White Loyalty Hint Card (LoyaltyMiniCard) -->
      <div class="hint-card" onclick="showLoyaltyInfo()" style="cursor:pointer;">
        <div class="hint-top">
          <div class="hint-ico-wrap">
            <div class="dc-badge">DC<span>+</span></div>
            <span class="hint-dot"></span>
          </div>
          <div class="hint-mid">
            <div><span class="hint-tag">LOYALTY CARD</span><span class="hint-round">Round 1</span></div>
            <div class="hint-h">5 orders = Average order FREE</div>
          </div>
          <div class="hint-amt"><b>20%</b><span>back</span></div>
        </div>
        <div class="hint-dock">
          <span class="coin done">✓</span><span class="track-line done"></span>
          <span class="coin done">✓</span><span class="track-line done"></span>
          <span class="coin done">✓</span><span class="track-line done"></span>
          <span class="coin done">✓</span><span class="track-line"></span>
          <span class="coin next">5</span><span class="track-line"></span>
          <span class="free-pill">FREE</span>
        </div>
      </div>

      <div class="hero-card" onclick="openServiceOverview('Dry Cleaning')">
        <div style="flex:1;min-width:0;">
          <div class="hero-badge">⚡ 24H EXPRESS SERVICE</div>
          <div class="hero-h">Fresh Clothes,<span>To Your Door.</span></div>
          <p class="hero-p">Free collection &amp; delivery on orders £20+</p>
          <button class="hero-cta" type="button" onclick="event.stopPropagation();switchTab('book')">Book now →</button>
        </div>
        <img class="hero-img" src="/assets/hero-brand.webp" alt="DrycleanPlus">
      </div>

      <!-- Getting Started Card (_buildCard1GettingStarted) -->
      <div class="blue-card" onclick="openServiceOverview('Dry Cleaning')">
        <div style="flex:1;">
          <h3>Getting started?</h3>
          <p>Explore service overview, itemized prices &amp; how DrycleanPlus works.</p>
          <button class="white-btn" type="button">Start now</button>
        </div>
        <img src="/assets/app-icon.png" width="56" height="56" style="border-radius:16px;" alt="">
      </div>

      <!-- Prepaid & Membership Quick Strip -->
      <div class="wcard">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <b style="font-size:15px;">Explore Services &amp; Track</b>
          <a href="${SITE_URL}/track" target="_blank" rel="noopener" style="font-size:12px;font-weight:800;color:var(--blue);text-decoration:none;">Track on Website ↗</a>
        </div>
        <div class="svc-grid">
          <button class="svc-tile" onclick="openServiceOverview('Dry Cleaning')"><b>Dry Cleaning</b><span>Suits, dresses &amp; coats</span></button>
          <button class="svc-tile" onclick="openServiceOverview('Wash & Iron')"><b>Wash &amp; Iron</b><span>Hung shirts &amp; trousers</span></button>
          <button class="svc-tile" onclick="openServiceOverview('Wash & Fold Laundry')"><b>Wash &amp; Fold</b><span>By-the-bag everyday</span></button>
          <button class="svc-tile" onclick="openServiceOverview('Duvets & Bedding')"><b>Duvets &amp; Linen</b><span>Sanitized bedding care</span></button>
        </div>
      </div>

      <div class="wcard" style="text-align:center;">
        <div style="font-size:14px;font-weight:800;margin-bottom:4px;">Want Push Alerts &amp; Your Live Loyalty Card?</div>
        <div style="font-size:11.5px;color:var(--mut);margin-bottom:10px;">Available on iOS App Store &amp; Android Google Play</div>
        <div class="row-inline">
          <a class="cta-outline" href="${APP_STORE_URL}" target="_blank" rel="noopener"><img src="/assets/apple-badge.png" width="15" height="15" alt=""> App Store</a>
          <a class="cta-outline" href="${PLAY_STORE_URL}" target="_blank" rel="noopener"><img src="/assets/play-icon.png" width="15" height="15" alt=""> Google Play</a>
        </div>
      </div>
    </div>

    <!-- VIEW 2: SERVICE OVERVIEW (Interactive replica of ServiceOverviewScreen) -->
    <div class="view" id="view-overview">
      <div class="wcard">
        <button onclick="switchTab('home')" style="border:0;background:#EEF4FF;color:var(--blue);font-family:inherit;font-size:12px;font-weight:800;padding:6px 11px;border-radius:999px;cursor:pointer;margin-bottom:10px;">← Back to Home</button>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-size:19px;font-weight:900;" id="ovTitle">Dry Cleaning</div>
            <div style="font-size:12px;color:var(--mut);" id="ovDesc">Collected, professionally cleaned &amp; returned to your door</div>
          </div>
          <button class="qbtn add" style="width:auto;padding:0 12px;font-size:11.5px;" onclick="selectQuickBag()">Quick Bag</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:12px 0;text-align:center;">
          <div style="background:#F5F8FF;border-radius:12px;padding:9px 6px;"><b style="font-size:11.5px;display:block;">1. Collect</b><span style="font-size:10.5px;color:var(--mut);">From your door</span></div>
          <div style="background:#F5F8FF;border-radius:12px;padding:9px 6px;"><b style="font-size:11.5px;display:block;">2. Clean</b><span style="font-size:10.5px;color:var(--mut);">Eco-safe 24h care</span></div>
          <div style="background:#F5F8FF;border-radius:12px;padding:9px 6px;"><b style="font-size:11.5px;display:block;">3. Deliver</b><span style="font-size:10.5px;color:var(--mut);">Fresh &amp; pressed</span></div>
        </div>
        <div id="ovItems"></div>
        <label class="fl">Special Cleaning Instructions</label>
        <textarea class="fi" id="ovNotes" rows="2" placeholder="Stains, delicate trims, folding preference..."></textarea>
        <div style="height:10px"></div>
        <button class="cta-yellow" onclick="proceedFromOverview()">Continue to Book →</button>
      </div>
    </div>

    <!-- VIEW 3: PRICES (Matches PricesScreen) -->
    <div class="view" id="view-prices">
      <div class="wcard">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div>
            <b style="font-size:16px;">Live Price List</b>
            <div style="font-size:11.5px;color:var(--mut);">Synced live with DrycleanPlus catalog</div>
          </div>
          <button class="qbtn add" style="width:auto;padding:0 12px;font-size:11.5px;" onclick="selectQuickBag()">Quick Bag</button>
        </div>
        <input class="fi" id="priceSearch" placeholder="Search garments (e.g. suit, shirt, duvet)..." oninput="renderCatalog()" style="margin-bottom:10px;">
        <div class="cats" id="catTabs"></div>
        <div id="catalogList">Loading prices...</div>
      </div>
    </div>

    <!-- VIEW 4: PREPAID PACKS (Matches PrepaidPacksScreen) -->
    <div class="view" id="view-prepaid">
      <div class="wcard">
        <b style="font-size:16px;">Prepaid Credit Packs</b>
        <div style="font-size:12px;color:var(--mut);margin-bottom:10px;">Save up to 15% on regular laundry &amp; dry cleaning items</div>
        <div id="prepaidList">Loading packs...</div>
      </div>
    </div>

    <!-- VIEW 5: BOOK NOW (Realtime Firestore Order Creation) -->
    <div class="view" id="view-book">
      <div class="wcard">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <b style="font-size:17px;">Book Pickup &amp; Delivery</b>
          <span class="pill" id="bagModePill">Quick Bag</span>
        </div>

        <label class="fl">Order Type</label>
        <div class="row-inline">
          <button class="cat-btn on" id="modeQuickBtn" type="button" onclick="setOrderMode('quick')">Quick Bag (Estimate)</button>
          <button class="cat-btn" id="modeItemsBtn" type="button" onclick="switchTab('prices')">Selected Items (<span id="bagCountTxt">0</span>)</button>
        </div>
        <div id="selectedBagSummary" style="margin-top:8px;font-size:12px;color:var(--mut);"></div>

        <div id="quickServicesWrap">
          <label class="fl">Service Category</label>
          <select class="fi" id="quickServiceSelect">
            <option>Dry Cleaning</option>
            <option>Wash &amp; Iron</option>
            <option>Wash &amp; Fold Laundry</option>
            <option>Duvets &amp; Bedding</option>
            <option>Alterations &amp; Repairs</option>
          </select>
        </div>

        <label class="fl">UK Postcode &amp; Pickup Address</label>
        <div class="row-inline">
          <input class="fi" id="fPostcode" placeholder="e.g. NG24 1ES" style="text-transform:uppercase;">
          <button type="button" class="qbtn add" style="width:auto;padding:0 14px;height:42px;font-size:12px;flex-shrink:0;" onclick="lookupPostcode()">Find</button>
        </div>
        <div style="height:8px"></div>
        <input class="fi" id="fLine1" placeholder="House no. &amp; street address">
        <div style="height:8px"></div>
        <input class="fi" id="fCity" placeholder="Town / City (e.g. Newark, Birmingham, Sheffield)">

        <label class="fl">Collection Slot</label>
        <div class="row-inline">
          <select class="fi" id="fColDate"></select>
          <select class="fi" id="fColTime">
            <option>08:00 - 11:00</option>
            <option>11:00 - 14:00</option>
            <option>14:00 - 17:00</option>
            <option selected>17:00 - 22:00</option>
          </select>
        </div>

        <label class="fl">Delivery Slot</label>
        <div class="row-inline">
          <select class="fi" id="fDelDate"></select>
          <select class="fi" id="fDelTime">
            <option>08:00 - 11:00</option>
            <option>11:00 - 14:00</option>
            <option>14:00 - 17:00</option>
            <option selected>17:00 - 22:00</option>
          </select>
        </div>

        <label class="fl">Your Contact Details</label>
        <div class="row-inline">
          <input class="fi" id="fFirst" placeholder="First name">
          <input class="fi" id="fLast" placeholder="Last name">
        </div>
        <div style="height:8px"></div>
        <input class="fi" id="fPhone" type="tel" placeholder="UK Mobile (e.g. 07424 866802)">
        <div style="height:8px"></div>
        <input class="fi" id="fEmail" type="email" placeholder="Email (for receipt &amp; invoice)">

        <label class="fl">Garment / Driver Notes</label>
        <textarea class="fi" id="fNotes" rows="2" placeholder="Stains, flat number, or doorstep instructions..."></textarea>

        <label class="fl">Payment Method</label>
        <select class="fi" id="fPayMethod">
          <option value="cod">Pay on delivery (Card or Cash)</option>
          <option value="sumup">Pay now by card (SumUp)</option>
        </select>

        <div style="margin:12px 0;padding:10px 12px;border-radius:12px;background:#EEF4FF;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;font-weight:700;">Total (incl. £2.99 service fee)</span>
          <b style="font-size:16px;color:var(--blue);" id="bookTotalTxt">£2.99 + items</b>
        </div>

        <button class="cta-yellow" id="placeOrderBtn" type="button" onclick="submitOrder()">CONFIRM ORDER →</button>
      </div>
    </div>

    <!-- VIEW 6: MORE / ORDERS / WEBSITE CONNECT (Matches MoreScreen + OrdersScreen) -->
    <div class="view" id="view-orders">
      <div class="wcard">
        <b style="font-size:16.5px;">Track &amp; Manage Your Order</b>
        <div style="font-size:12px;color:var(--mut);margin:3px 0 10px;">Live Firestore status, bill approval &amp; booking controls</div>
        <input class="fi" id="trackOrderId" placeholder="Order ID (e.g. DCP-123456)" style="text-transform:uppercase;">
        <div style="height:8px"></div>
        <div class="row-inline">
          <input class="fi" id="trackPhone" type="tel" placeholder="Mobile number on order">
          <button class="cta-blue" style="width:auto;padding:11px 18px;flex-shrink:0;" onclick="lookupOrder()">Track</button>
        </div>
      </div>

      <div id="orderResults"></div>

      <div class="wcard">
        <b style="font-size:15px;">Connected DrycleanPlus+ Website</b>
        <div style="font-size:12px;color:var(--mut);margin:3px 0 10px;">Jump straight to our main website pages anytime:</div>
        <div class="svc-grid">
          <a class="cta-outline" href="${SITE_URL}/book" target="_blank" rel="noopener">Website Book ↗</a>
          <a class="cta-outline" href="${SITE_URL}/prices" target="_blank" rel="noopener">Website Prices ↗</a>
          <a class="cta-outline" href="${SITE_URL}/orders" target="_blank" rel="noopener">My Web Orders ↗</a>
          <a class="cta-outline" href="${SITE_URL}/track" target="_blank" rel="noopener">Website Track ↗</a>
        </div>
      </div>

      <div class="wcard">
        <b style="font-size:14.5px;">UK Collection Hubs &amp; Support</b>
        <div class="hub-pills">
          <span class="pill">West Midlands</span>
          <span class="pill">Nottinghamshire</span>
          <span class="pill">South Yorkshire</span>
          <span class="pill">Teesside &amp; Durham</span>
        </div>
        <div class="row-inline" style="margin-top:12px;">
          <a class="cta-outline" href="tel:${SUPPORT_PHONE}">Call ${SUPPORT_PHONE}</a>
          <a class="cta-outline" href="${SUPPORT_WA}" target="_blank" rel="noopener">WhatsApp</a>
        </div>
      </div>
    </div>
  </div>

  <!-- Floating Bag Bar -->
  <div class="bag-float" id="bagFloat">
    <div>
      <div style="font-size:12px;font-weight:800;" id="bagFloatTitle">0 items selected</div>
      <div style="font-size:11px;color:#BAE6FD;" id="bagFloatSub">Ready to schedule pickup</div>
    </div>
    <button class="cta-yellow" style="width:auto;padding:8px 14px;font-size:12.5px;" onclick="switchTab('book')">Checkout →</button>
  </div>

  <!-- Exact 5-Item _HomeHtmlFooter matching Flutter app -->
  <div class="footer-wrap">
    <button class="f-fab" onclick="switchTab('book')" aria-label="Book now">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
    </button>
    <nav class="footer-bar">
      <button class="f-tab on" id="tab-home" onclick="switchTab('home')">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 4 9v12h5v-7h6v7h5V9z"/></svg>
        Home
      </button>
      <button class="f-tab" id="tab-prices" onclick="switchTab('prices')">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58s1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41s-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/></svg>
        Prices
      </button>
      <div class="f-center" onclick="switchTab('book')"><span>Book now</span></div>
      <button class="f-tab" id="tab-prepaid" onclick="switchTab('prepaid')">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 7.28V5c0-1.1-.9-2-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-2.28A2 2 0 0 0 22 15V9a2 2 0 0 0-1-1.72zM20 9v6h-7V9h7z"/></svg>
        Prepaid
      </button>
      <button class="f-tab" id="tab-orders" onclick="switchTab('orders')">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z"/></svg>
        More
      </button>
    </nav>
  </div>
</div>
<div class="toast" id="toast"></div>

<script>
const PLATFORM = ${JSON.stringify(platform)};
const APP_STORE_URL = ${JSON.stringify(APP_STORE_URL)};
const PLAY_STORE_URL = ${JSON.stringify(PLAY_STORE_URL)};
const SUMUP_PAY_URL = ${JSON.stringify(SUMUP_PAY_URL)};

let catalog = [];
let prepaidPacks = [];
let activeCatIdx = 0;
let bag = {};
let orderMode = 'quick';

function showToast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg; el.style.display = 'block';
  clearTimeout(window.__tt);
  window.__tt = setTimeout(() => el.style.display = 'none', 2800);
}

function initSmartBanner(){
  const acts = document.getElementById('smartActions');
  const t = document.getElementById('smartTitle');
  const s = document.getElementById('smartSub');
  if(PLATFORM === 'ios'){
    t.textContent = 'DrycleanPlus+ for iPhone';
    s.textContent = 'Instant browser preview · Get full iOS app';
    acts.innerHTML = '<a class="store-btn" href="'+APP_STORE_URL+'" target="_blank" rel="noopener"><img src="/assets/apple-badge.png" alt="">App Store</a>';
  } else if(PLATFORM === 'android'){
    t.textContent = 'DrycleanPlus+ for Android';
    s.textContent = 'Instant browser preview · Get Android app';
    acts.innerHTML = '<a class="store-btn" href="'+PLAY_STORE_URL+'" target="_blank" rel="noopener"><img src="/assets/play-icon.png" alt="">Google Play</a>';
  } else {
    acts.innerHTML = '<a class="store-btn" href="'+APP_STORE_URL+'" target="_blank" rel="noopener"><img src="/assets/apple-badge.png" alt="">iOS</a><a class="store-btn" href="'+PLAY_STORE_URL+'" target="_blank" rel="noopener"><img src="/assets/play-icon.png" alt="">Android</a>';
  }
}

function populateDates(){
  const fmt = (d) => d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
  const cSel = document.getElementById('fColDate');
  const dSel = document.getElementById('fDelDate');
  const now = new Date();
  for(let i=0;i<7;i++){
    const d = new Date(now.getTime() + i*86400000);
    const label = i===0 ? 'Today ('+fmt(d)+')' : (i===1 ? 'Tomorrow ('+fmt(d)+')' : fmt(d));
    cSel.add(new Option(label, d.toISOString().slice(0,10)));
  }
  for(let i=1;i<10;i++){
    const d = new Date(now.getTime() + i*86400000);
    dSel.add(new Option(fmt(d), d.toISOString().slice(0,10)));
  }
  dSel.selectedIndex = 1;
}

const TITLES = {home:'Guest',overview:'Service Overview',prices:'Prices',prepaid:'Prepaid Packs',book:'Book Now',orders:'Orders & More'};
function switchTab(name){
  document.querySelectorAll('.view').forEach(v => v.classList.remove('on'));
  document.querySelectorAll('.f-tab').forEach(b => b.classList.remove('on'));
  document.getElementById('view-'+name).classList.add('on');
  const tabBtn = document.getElementById('tab-'+name);
  if(tabBtn) tabBtn.classList.add('on');
  document.getElementById('pageHeading').textContent = TITLES[name] || 'DrycleanPlus+';
  window.scrollTo({top:0,behavior:'smooth'});
  if(name==='book') refreshBookSummary();
  if(name==='orders') loadSavedOrder();
}

function openServiceOverview(svcName){
  const matchIdx = catalog.findIndex(c => c.name.toLowerCase().includes(svcName.toLowerCase().split(' ')[0]));
  const svc = catalog[matchIdx >= 0 ? matchIdx : 0] || {name:svcName, description:'Professional garment care', items:[]};
  document.getElementById('ovTitle').textContent = svc.name;
  document.getElementById('ovDesc').textContent = svc.description || 'Collected, cleaned & delivered back to your door.';
  const sel = document.getElementById('quickServiceSelect');
  for(let i=0;i<sel.options.length;i++){
    if(sel.options[i].text.toLowerCase().includes(svc.name.toLowerCase().split(' ')[0])){ sel.selectedIndex = i; break; }
  }
  renderOverviewItems(svc);
  switchTab('overview');
}

function renderOverviewItems(svc){
  const el = document.getElementById('ovItems');
  const items = Array.isArray(svc.items) ? svc.items : [];
  el.innerHTML = items.map(it => {
    const key = svc.name+'|'+it.name;
    const qty = (bag[key] && bag[key].qty) || 0;
    const priceNum = parseFloat(String(it.price||'0').replace(/[^0-9.]/g,'')) || 0;
    return '<div class="item-row">'+
      '<div style="flex:1;"><b style="font-size:13px;">'+esc(it.name)+'</b><div style="font-size:12px;font-weight:800;color:var(--blue);">£'+priceNum.toFixed(2)+'</div></div>'+
      '<div class="qty-box">'+(qty>0?'<button class="qbtn" onclick="adjBag(\\''+escAttr(key)+'\\',-1,true)">−</button><b>'+qty+'</b>':'')+'<button class="qbtn add" onclick="addBag(\\''+escAttr(svc.name)+'\\',\\''+escAttr(it.name)+'\\','+priceNum+',true)">+</button></div></div>';
  }).join('');
}

function proceedFromOverview(){
  const n = document.getElementById('ovNotes').value.trim();
  if(n && !document.getElementById('fNotes').value.trim()) document.getElementById('fNotes').value = n;
  switchTab('book');
}

function showLoyaltyInfo(){
  showToast('Collect 5 paid orders in the app to unlock free cleaning credit = average spend!');
}

async function loadCatalog(){
  try{
    const r = await fetch('/api/public/catalog');
    const j = await r.json();
    catalog = Array.isArray(j.services) ? j.services : [];
    prepaidPacks = Array.isArray(j.prepaidPacks) ? j.prepaidPacks : [];
  }catch(_){ catalog = []; prepaidPacks = []; }
  renderCatalog();
  renderPrepaid();
}

function renderCatalog(){
  const tabsEl = document.getElementById('catTabs');
  const listEl = document.getElementById('catalogList');
  const q = (document.getElementById('priceSearch')?.value || '').trim().toLowerCase();
  if(!catalog.length){ listEl.textContent = 'No services found.'; return; }
  if(activeCatIdx >= catalog.length) activeCatIdx = 0;
  tabsEl.innerHTML = catalog.map((c,i) =>
    '<button class="cat-btn '+(i===activeCatIdx?'on':'')+'" onclick="activeCatIdx='+i+';renderCatalog()">'+esc(c.name)+'</button>'
  ).join('');

  let rows = [];
  if(q){
    catalog.forEach(c => (c.items||[]).forEach(it => {
      if(it.name.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)) rows.push({cat:c.name, it});
    }));
  } else {
    const cur = catalog[activeCatIdx];
    rows = (cur.items||[]).map(it => ({cat:cur.name, it}));
  }
  listEl.innerHTML = rows.length ? rows.map(({cat, it}) => {
    const key = cat+'|'+it.name;
    const qty = (bag[key] && bag[key].qty) || 0;
    const priceNum = parseFloat(String(it.price||'0').replace(/[^0-9.]/g,'')) || 0;
    return '<div class="item-row">'+
      '<div style="min-width:0;flex:1;">'+
        '<div style="font-size:13.5px;font-weight:700;color:var(--ink);">'+esc(it.name)+'</div>'+
        '<div style="font-size:12px;font-weight:800;color:var(--blue);">£'+priceNum.toFixed(2)+(q?' · <span style="color:var(--mut);font-weight:600;">'+esc(cat)+'</span>':'')+'</div>'+
      '</div>'+
      '<div class="qty-box">'+(qty>0?'<button class="qbtn" onclick="adjBag(\\''+escAttr(key)+'\\',-1)">−</button><b style="min-width:18px;text-align:center;">'+qty+'</b>':'')+'<button class="qbtn add" onclick="addBag(\\''+escAttr(cat)+'\\',\\''+escAttr(it.name)+'\\','+priceNum+')">+</button></div></div>';
  }).join('') : '<div style="padding:14px 0;color:var(--mut);font-size:13px;">No matching items found.</div>';
}

function renderPrepaid(){
  const box = document.getElementById('prepaidList');
  if(!prepaidPacks.length){ box.textContent = 'No prepaid packs found.'; return; }
  box.innerHTML = prepaidPacks.map(p => {
    const opts = (p.discounts||[]).map(d => {
      const priceNum = parseFloat(String(d.new||'0').replace(/[^0-9.]/g,'')) || 0;
      return '<div style="background:#F4F8FF;border:1.5px solid #DCE7FC;border-radius:14px;padding:11px;margin-top:8px;display:flex;align-items:center;justify-content:space-between;gap:10px;">'+
        '<div><b style="font-size:13.5px;">'+esc(d.count+' '+d.label)+'</b> <span class="pill">'+esc(d.off)+' OFF</span><div style="font-size:11.5px;color:var(--mut);"><s style="opacity:.7;">£'+esc(d.old)+'</s> → <b style="color:var(--blue);">£'+priceNum.toFixed(2)+'</b></div></div>'+
        '<button class="qbtn add" style="width:auto;padding:0 12px;font-size:12px;" onclick="bookPack(\\''+escAttr(p.name)+'\\',\\''+escAttr(d.count+' '+d.label)+'\\','+priceNum+')">Book Pack</button></div>';
    }).join('');
    return '<div style="padding:10px 0;border-bottom:1px solid #EEF3FC;"><b style="font-size:14.5px;">'+esc(p.name)+'</b><div style="font-size:11.5px;color:var(--mut);">'+esc(p.description)+'</div>'+opts+'</div>';
  }).join('');
}

function bookPack(packName, label, priceNum){
  bag = {};
  const key = 'Prepaid Pack|'+packName+' - '+label;
  bag[key] = {category:'Prepaid Pack', itemType:packName+' - '+label, unitPrice:priceNum, qty:1};
  orderMode = 'items';
  updateBagIndicators();
  switchTab('book');
}

function addBag(cat, name, unitPrice, fromOv){
  const key = cat+'|'+name;
  if(!bag[key]) bag[key] = {category:cat, itemType:name, unitPrice, qty:0};
  bag[key].qty++;
  orderMode = 'items';
  renderCatalog();
  if(fromOv){ const svc = catalog.find(c => c.name===cat); if(svc) renderOverviewItems(svc); }
  updateBagIndicators();
}
function adjBag(key, delta, fromOv){
  if(!bag[key]) return;
  bag[key].qty += delta;
  if(bag[key].qty <= 0) delete bag[key];
  if(Object.keys(bag).length === 0) orderMode = 'quick';
  renderCatalog();
  if(fromOv){ const cat = key.split('|')[0]; const svc = catalog.find(c => c.name===cat); if(svc) renderOverviewItems(svc); }
  updateBagIndicators();
}
function selectQuickBag(){
  bag = {}; orderMode = 'quick'; renderCatalog(); updateBagIndicators(); switchTab('book');
}
function setOrderMode(m){ orderMode = m; refreshBookSummary(); }

function getBagStats(){
  let count=0, sub=0;
  Object.values(bag).forEach(v => { count += v.qty; sub += v.qty * v.unitPrice; });
  return {count, sub};
}

function updateBagIndicators(){
  const {count, sub} = getBagStats();
  document.getElementById('bagCountTxt').textContent = count;
  const bar = document.getElementById('bagFloat');
  if(count > 0){
    bar.style.display = 'flex';
    document.getElementById('bagFloatTitle').textContent = count + ' item'+(count===1?'':'s')+' · £'+(sub+2.99).toFixed(2);
    document.getElementById('bagFloatSub').textContent = 'Includes £2.99 service fee';
  } else {
    bar.style.display = 'none';
  }
  refreshBookSummary();
}

function refreshBookSummary(){
  const {count, sub} = getBagStats();
  const isItems = orderMode === 'items' && count > 0;
  document.getElementById('bagModePill').textContent = isItems ? (count+' Items') : 'Quick Bag';
  document.getElementById('quickServicesWrap').style.display = isItems ? 'none' : 'block';
  document.getElementById('modeQuickBtn').classList.toggle('on', !isItems);
  document.getElementById('modeItemsBtn').classList.toggle('on', isItems);
  const sumEl = document.getElementById('selectedBagSummary');
  if(isItems){
    sumEl.innerHTML = Object.values(bag).map(v => esc(v.qty+'× '+v.itemType)+' (£'+(v.qty*v.unitPrice).toFixed(2)+')').join(' · ');
    document.getElementById('bookTotalTxt').textContent = '£'+(sub + 2.99).toFixed(2);
  } else {
    sumEl.textContent = 'Our facility counts & prices your bag, and you approve the bill before cleaning starts.';
    document.getElementById('bookTotalTxt').textContent = '£2.99 + counted items';
  }
}

async function lookupPostcode(){
  const pc = document.getElementById('fPostcode').value.trim().toUpperCase();
  if(!pc) return showToast('Enter a UK postcode');
  try{
    const r = await fetch('https://api.postcodes.io/postcodes/'+encodeURIComponent(pc));
    const j = await r.json();
    if(j.status === 200 && j.result){
      const town = j.result.admin_ward || j.result.parish || j.result.admin_district || '';
      const city = j.result.post_town || j.result.admin_district || '';
      if(city && !document.getElementById('fCity').value.trim()) document.getElementById('fCity').value = city;
      if(town && !document.getElementById('fLine1').value.trim()) document.getElementById('fLine1').placeholder = 'House no. & street ('+town+')';
      showToast('Postcode verified: '+(city || pc));
    } else {
      showToast('Postcode not found — enter address manually');
    }
  }catch(_){ showToast('Could not verify postcode'); }
}

async function submitOrder(){
  const btn = document.getElementById('placeOrderBtn');
  const payload = {
    mode: (orderMode==='items' && getBagStats().count>0) ? 'items' : 'quick',
    quickService: document.getElementById('quickServiceSelect').value,
    items: Object.values(bag),
    postalCode: document.getElementById('fPostcode').value.trim().toUpperCase(),
    line1: document.getElementById('fLine1').value.trim(),
    city: document.getElementById('fCity').value.trim(),
    collectionDate: document.getElementById('fColDate').value,
    collectionTime: document.getElementById('fColTime').value,
    deliveryDate: document.getElementById('fDelDate').value,
    deliveryTime: document.getElementById('fDelTime').value,
    firstName: document.getElementById('fFirst').value.trim(),
    lastName: document.getElementById('fLast').value.trim(),
    phone: document.getElementById('fPhone').value.trim(),
    email: document.getElementById('fEmail').value.trim(),
    specialInstructions: document.getElementById('fNotes').value.trim(),
    paymentMethod: document.getElementById('fPayMethod').value,
  };
  if(!payload.postalCode || !payload.line1) return showToast('Please enter postcode and street address');
  if(!payload.firstName || !payload.phone) return showToast('Please enter your name and mobile number');
  btn.disabled = true; btn.textContent = 'PLACING ORDER...';
  try{
    const r = await fetch('/api/public/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const j = await r.json();
    if(!r.ok || !j.ok) throw new Error(j.error || 'Could not create order');
    localStorage.setItem('dc_last_order', JSON.stringify({orderId:j.orderId, phone:payload.phone}));
    bag = {}; orderMode = 'quick'; updateBagIndicators();
    document.getElementById('trackOrderId').value = j.orderId;
    document.getElementById('trackPhone').value = payload.phone;
    showToast('Booking confirmed: ' + j.orderId);
    if(payload.paymentMethod === 'sumup' && j.totalAmount > 0){
      if(confirm('Order '+j.orderId+' booked! Open SumUp to pay £'+Number(j.totalAmount).toFixed(2)+' now?')){
        window.open(SUMUP_PAY_URL, '_blank');
      }
    }
    switchTab('orders');
    lookupOrder();
  }catch(err){
    showToast(err.message || 'Booking failed');
  }finally{
    btn.disabled = false; btn.textContent = 'CONFIRM ORDER →';
  }
}

function loadSavedOrder(){
  try{
    const s = JSON.parse(localStorage.getItem('dc_last_order') || 'null');
    if(s && s.orderId && !document.getElementById('trackOrderId').value){
      document.getElementById('trackOrderId').value = s.orderId;
      document.getElementById('trackPhone').value = s.phone || '';
      lookupOrder();
    }
  }catch(_){}
}

const STEPS = [
  ['pending','Booking Confirmed'],
  ['collected','Collected by Driver'],
  ['processing','Cleaning & Inspection'],
  ['out_for_delivery','Out for Delivery'],
  ['delivered','Delivered Clean']
];

function stepIndexOf(status=''){
  const s = status.toLowerCase();
  if(s.includes('deliver') && !s.includes('out')) return 4;
  if(s.includes('out_for_delivery') || s==='delivery_arrived') return 3;
  if(s.includes('process') || s.includes('clean') || s.includes('approval') || s.includes('ready')) return 2;
  if(s.includes('collect') || s.includes('pickup')) return 1;
  return 0;
}

async function lookupOrder(){
  const q = document.getElementById('trackOrderId').value.trim();
  const phone = document.getElementById('trackPhone').value.trim();
  const box = document.getElementById('orderResults');
  if(!q || !phone){ box.innerHTML = ''; return; }
  box.innerHTML = '<div class="wcard">Searching...</div>';
  try{
    const r = await fetch('/api/public/orders?orderId='+encodeURIComponent(q)+'&phone='+encodeURIComponent(phone));
    const j = await r.json();
    if(!r.ok || !j.order) throw new Error(j.error || 'Order not found');
    const o = j.order;
    const norm = String(o.status||'pending').toLowerCase();
    const cur = stepIndexOf(norm);
    const cancelled = norm.includes('cancel');
    const needsApproval = norm === 'awaiting_approval';
    box.innerHTML = '<div class="wcard">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;">'+
        '<b style="font-size:17px;">'+esc(o.orderId)+'</b>'+
        '<span class="pill" style="'+(cancelled?'background:#FEE2E2;color:#B91C1C;':'')+'">'+esc(o.statusLabel)+'</span>'+
      '</div>'+
      '<div style="font-size:12px;color:var(--mut);margin-top:4px;">Pickup: '+esc(o.collectionDate)+' ('+esc(o.collectionTime)+') · Delivery: '+esc(o.deliveryDate)+'</div>'+
      '<div style="font-size:13px;font-weight:800;color:var(--blue);margin-top:6px;">Total: £'+Number(o.totalAmount||0).toFixed(2)+' · '+esc(o.paymentStatusLabel)+'</div>'+
      (cancelled ? '' : '<div class="step-line">'+STEPS.map((st,i)=>'<div class="step-item '+(i<=cur?'done':'')+' '+(i===cur?'cur':'')+'"><span class="dot">'+(i<=cur?'✓':'')+'</span>'+st[1]+'</div>').join('')+'</div>')+
      (needsApproval ? '<button class="cta-yellow" style="margin-top:8px;" onclick="approveOrder(\\''+escAttr(o.docId)+'\\')">APPROVE BILL (£'+Number(o.totalAmount||0).toFixed(2)+') ✓</button>' : '')+
      (norm==='pending' ? '<button class="cta-outline" style="margin-top:8px;color:#B91C1C;border-color:#FECACA;" onclick="cancelOrder(\\''+escAttr(o.docId)+'\\')">Cancel Booking</button>' : '')+
    '</div>';
  }catch(err){
    box.innerHTML = '<div class="wcard" style="color:#B91C1C;font-size:13px;font-weight:700;">'+esc(err.message)+'</div>';
  }
}

async function approveOrder(docId){
  const phone = document.getElementById('trackPhone').value.trim();
  const r = await fetch('/api/public/orders/'+encodeURIComponent(docId)+'/approve',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone})});
  const j = await r.json();
  if(j.ok){ showToast('Bill approved — cleaning will begin!'); lookupOrder(); }
  else showToast(j.error || 'Could not approve');
}

async function cancelOrder(docId){
  if(!confirm('Cancel this pending booking?')) return;
  const phone = document.getElementById('trackPhone').value.trim();
  const r = await fetch('/api/public/orders/'+encodeURIComponent(docId)+'/cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone})});
  const j = await r.json();
  if(j.ok){ showToast('Booking cancelled'); lookupOrder(); }
  else showToast(j.error || 'Could not cancel');
}

function esc(s){ return String(s||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function escAttr(s){ return String(s||'').replace(/['\\\\]/g, '\\\\$&'); }

initSmartBanner();
populateDates();
loadCatalog();
refreshBookSummary();
</script>
</body>
</html>`;
}

function registerWebPreviewRoutes(app, db, emailHelpers = {}) {
  const handleEntry = (req, res) => {
    const platform = detectPlatform(req.headers['user-agent'] || '');
    if (req.query.direct === '1' || req.query.store === '1') {
      if (platform === 'ios') return res.redirect(302, APP_STORE_URL);
      if (platform === 'android') return res.redirect(302, PLAY_STORE_URL);
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(buildWebPreviewHtml({ platform }));
  };

  app.get('/go', handleEntry);
  app.get('/app', handleEntry);
  app.get('/qr', handleEntry);

  app.get('/api/public/catalog', async (_req, res) => {
    let services = DEFAULT_CATALOG;
    let prepaidPacks = DEFAULT_PREPAID;
    try {
      const snap = await db.collection('services').get();
      if (!snap.empty) {
        const docs = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((d) => d.id !== '--indexes--' && d.isActive !== false && Array.isArray(d.items) && d.items.length > 0)
          .sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
        if (docs.length) services = docs;
      }
    } catch (_) {}
    try {
      const pSnap = await db.collection('prepaid_packs').get();
      if (!pSnap.empty) {
        const pDocs = pSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((d) => d.id !== '--indexes--' && d.isActive !== false && Array.isArray(d.discounts) && d.discounts.length > 0)
          .sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
        if (pDocs.length) prepaidPacks = pDocs;
      }
    } catch (_) {}
    return res.json({ services, prepaidPacks });
  });

  app.post('/api/public/orders', async (req, res) => {
    try {
      const b = req.body || {};
      const firstName = String(b.firstName || '').trim();
      const lastName = String(b.lastName || '').trim();
      const phone = String(b.phone || '').trim();
      const email = String(b.email || '').trim();
      const postalCode = String(b.postalCode || '').trim().toUpperCase();
      const line1 = String(b.line1 || '').trim();
      const city = String(b.city || '').trim();
      const collectionDate = String(b.collectionDate || '').trim();
      const collectionTime = String(b.collectionTime || '17:00 - 22:00').trim();
      const deliveryDate = String(b.deliveryDate || '').trim();
      const deliveryTime = String(b.deliveryTime || '17:00 - 22:00').trim();
      const specialInstructions = String(b.specialInstructions || '').trim();
      const paymentMethod = b.paymentMethod === 'sumup' ? 'sumup' : 'cod';
      const isItems = b.mode === 'items' && Array.isArray(b.items) && b.items.length > 0;

      if (!firstName || normPhone(phone).length < 7) {
        return res.status(400).json({ error: 'Valid name and UK phone number required.' });
      }
      if (!postalCode || !line1) {
        return res.status(400).json({ error: 'Postcode and street address required.' });
      }

      const selectedItems = {};
      let subtotal = 0;
      let isPrepaid = false;
      if (isItems) {
        b.items.forEach((it, idx) => {
          const qty = Math.max(1, Math.min(99, Number(it.qty) || 1));
          const unitPrice = Math.max(0, parsePriceNum(it.unitPrice));
          const itemType = String(it.itemType || 'Garment').trim();
          const category = String(it.category || 'Dry Cleaning').trim();
          if (category === 'Prepaid Pack') isPrepaid = true;
          subtotal += qty * unitPrice;
          selectedItems[`web_${idx}`] = {
            category,
            itemType: qty > 1 ? `${qty}× ${itemType}` : itemType,
            price: `£${(qty * unitPrice).toFixed(2)}`,
            description: qty > 1 ? `${qty} × £${unitPrice.toFixed(2)}` : '',
          };
        });
      }

      subtotal = Math.round(subtotal * 100) / 100;
      const serviceFee = 2.99;
      const totalAmount = Math.round((subtotal + serviceFee) * 100) / 100;
      const orderId = genOrderId();
      const quickService = String(b.quickService || 'Dry Cleaning').trim();
      const paymentStatus = paymentMethod === 'sumup' ? 'paid_unverified' : 'pay_on_delivery';

      const addrObj = {
        id: 'web_addr',
        line1,
        city,
        postalCode,
        isDefault: true,
      };

      const orderDoc = {
        orderId,
        userId: 'web_qr_guest',
        source: 'qr_web_preview',
        type: isPrepaid ? 'prepaid_pack' : (isItems ? 'regular' : 'quick_bag'),
        status: 'pending',
        paymentMethod,
        paymentStatus,
        transactionAmount: totalAmount,
        totalAmount,
        email,
        address: addrObj,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        bookingData: {
          addresses: [addrObj],
          selectedAddress: addrObj,
          deliveryAddress: addrObj,
          collectionDate,
          collectionTime,
          deliveryDate,
          deliveryTime,
          selectedItems,
          selectedServices: isItems ? [] : [quickService],
          firstName,
          lastName,
          email,
          phone,
          specialInstructions,
          acceptedTerms: true,
          paymentMethod,
          paymentStatus,
          totalPrice: subtotal,
          discountAmount: 0,
          discountedSubtotal: subtotal,
          transactionAmount: totalAmount,
          priceMode: isItems ? 'fixed' : 'estimate',
          collectionMethod: 'Collect from me in person',
          deliveryMethod: 'Deliver to me in person',
        },
      };

      const ref = await db.collection('orders').add(orderDoc);
      await ref.update({ id: ref.id });

      if (email && email.includes('@') && process.env.RESEND_API_KEY && emailHelpers.buildConfirmationHtml) {
        try {
          const html = emailHelpers.buildConfirmationHtml({ ...orderDoc, id: ref.id }, orderId);
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: emailHelpers.FROM_EMAIL,
              to: [email],
              reply_to: emailHelpers.REPLY_TO,
              subject: `Booking confirmed, order #${orderId}`,
              html,
            }),
          });
        } catch (_) {}
      }

      return res.json({ ok: true, docId: ref.id, orderId, totalAmount, sumupUrl: SUMUP_PAY_URL });
    } catch (e) {
      console.error('[public-order]', e);
      return res.status(500).json({ error: 'Could not place order right now.' });
    }
  });

  app.get('/api/public/orders', async (req, res) => {
    try {
      const orderId = String(req.query.orderId || '').trim().toUpperCase();
      const phone = normPhone(req.query.phone || '');
      if (!orderId || phone.length < 7) {
        return res.status(400).json({ error: 'Enter both Order ID and phone number.' });
      }
      const snap = await db.collection('orders').where('orderId', '==', orderId).limit(3).get();
      if (snap.empty) {
        return res.status(404).json({ error: `Order ${orderId} not found.` });
      }
      const doc = snap.docs[0];
      const o = doc.data() || {};
      const bd = o.bookingData || {};
      const orderPhone = normPhone(bd.phone || o.phone || '');
      if (orderPhone && orderPhone !== phone) {
        return res.status(403).json({ error: 'Phone number does not match this order.' });
      }
      const status = String(o.status || 'pending');
      const statusLabel = status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      const pStatus = String(o.paymentStatus || bd.paymentStatus || 'pay_on_delivery');
      const paymentStatusLabel = pStatus === 'paid' || pStatus === 'paid_on_delivery' ? 'Paid' : 'Pay on Delivery';

      return res.json({
        order: {
          docId: doc.id,
          orderId: o.orderId || orderId,
          status,
          statusLabel,
          totalAmount: Number(o.transactionAmount ?? o.totalAmount ?? bd.transactionAmount ?? 0),
          paymentStatusLabel,
          collectionDate: bd.collectionDate || '-',
          collectionTime: bd.collectionTime || '',
          deliveryDate: bd.deliveryDate || '-',
        },
      });
    } catch (e) {
      return res.status(500).json({ error: 'Lookup failed.' });
    }
  });

  app.post('/api/public/orders/:docId/approve', async (req, res) => {
    try {
      const docRef = db.collection('orders').doc(req.params.docId);
      const snap = await docRef.get();
      if (!snap.exists) return res.status(404).json({ error: 'Order not found' });
      const o = snap.data() || {};
      const orderPhone = normPhone(o.bookingData?.phone || o.phone || '');
      if (orderPhone && orderPhone !== normPhone(req.body?.phone)) {
        return res.status(403).json({ error: 'Phone verification failed' });
      }
      await docRef.update({
        status: 'processing',
        itemsApproved: true,
        'bookingData.itemsApproved': true,
        'approval.status': 'approved',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      await docRef.collection('history').add({
        status: 'processing',
        byRole: 'customer_web',
        note: 'Customer approved updated bill via QR web preview',
        at: admin.firestore.FieldValue.serverTimestamp(),
      });
      return res.json({ ok: true });
    } catch (e) {
      return res.status(500).json({ error: 'Approval failed' });
    }
  });

  app.post('/api/public/orders/:docId/cancel', async (req, res) => {
    try {
      const docRef = db.collection('orders').doc(req.params.docId);
      const snap = await docRef.get();
      if (!snap.exists) return res.status(404).json({ error: 'Order not found' });
      const o = snap.data() || {};
      const orderPhone = normPhone(o.bookingData?.phone || o.phone || '');
      if (orderPhone && orderPhone !== normPhone(req.body?.phone)) {
        return res.status(403).json({ error: 'Phone verification failed' });
      }
      if (String(o.status || '').toLowerCase() !== 'pending') {
        return res.status(400).json({ error: 'Only pending orders can be cancelled here' });
      }
      await docRef.update({
        status: 'cancelled',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      await docRef.collection('history').add({
        status: 'cancelled',
        byRole: 'customer_web',
        note: 'Cancelled by customer via QR web preview',
        at: admin.firestore.FieldValue.serverTimestamp(),
      });
      return res.json({ ok: true });
    } catch (e) {
      return res.status(500).json({ error: 'Cancel failed' });
    }
  });
}

module.exports = { registerWebPreviewRoutes };
