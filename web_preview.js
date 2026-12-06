const admin = require('firebase-admin');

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
    description: 'Suits, coats, dresses & delicate garments',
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
    description: 'Washed, dried, crisp-pressed & returned on hangers',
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

function buildWebPreviewHtml({ platform }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0B2E8A">
<title>DrycleanPlus+ · Instant App Preview & Booking</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Satisfy&display=swap" rel="stylesheet">
<style>
  :root{
    --blue:#1553D6;--navy:#081D58;--sky:#358BFF;--gold:#FFD25E;--lime:#A3E635;
    --bg:#F2F6FF;--card:#FFFFFF;--ink:#0B1F5B;--mut:#5C6C99;--line:#E2EAFA;
    --green:#1B5E20;--red:#E5262D;
  }
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
  html,body{margin:0;padding:0;background:#07174A;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,sans-serif;color:var(--ink);min-height:100%;}
  .shell{max-width:440px;margin:0 auto;min-height:100dvh;background:var(--bg);display:flex;flex-direction:column;position:relative;box-shadow:0 24px 64px rgba(0,0,0,.45);}

  /* Smart OS Download Bar */
  .smart-bar{position:sticky;top:0;z-index:60;background:linear-gradient(90deg,#061542,#0E2F82);color:#fff;padding:10px 12px;display:flex;align-items:center;gap:10px;border-bottom:1px solid rgba(255,255,255,.14);}
  .smart-ico{width:38px;height:38px;border-radius:10px;object-fit:cover;flex-shrink:0;border:1px solid rgba(255,255,255,.25);}
  .smart-meta{flex:1;min-width:0;}
  .smart-t{font-size:12.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .smart-s{font-size:11px;color:#BAE6FD;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
  .store-btn{display:inline-flex;align-items:center;gap:6px;background:var(--gold);color:#091945;text-decoration:none;font-size:11.5px;font-weight:800;padding:8px 12px;border-radius:999px;flex-shrink:0;box-shadow:0 4px 12px rgba(255,210,94,.32);}
  .store-btn img{width:14px;height:14px;object-fit:contain;}
  .store-dual{display:flex;gap:6px;flex-shrink:0;}

  /* Hero Header */
  .hdr{background:linear-gradient(155deg,#1245B5 0%,#1E6AF5 62%,#38A3FF 100%);padding:16px 16px 24px;border-radius:0 0 28px 28px;color:#fff;position:relative;overflow:hidden;}
  .hdr-top{display:flex;align-items:center;justify-content:space-between;gap:10px;}
  .brand{display:flex;align-items:center;gap:8px;background:#fff;padding:6px 12px 6px 8px;border-radius:999px;box-shadow:0 8px 20px rgba(4,16,58,.22);}
  .dc-badge{width:28px;height:28px;border-radius:10px 16px 16px 10px;background:#071F14;color:#fff;font-size:10.5px;font-weight:900;display:flex;align-items:center;justify-content:center;letter-spacing:-.5px;}
  .dc-badge span{color:var(--red);margin-left:1px;}
  .wordmark{font-family:'Satisfy',cursive;font-size:19px;font-weight:700;line-height:1;}
  .wordmark .g{color:var(--green);} .wordmark .r{color:var(--red);}
  .live-pill{font-size:11px;font-weight:800;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.28);padding:6px 10px;border-radius:999px;color:#fff;backdrop-filter:blur(6px);}
  .hero-shop{margin-top:14px;border-radius:18px;overflow:hidden;position:relative;height:132px;box-shadow:0 12px 26px rgba(5,18,64,.28);border:1.5px solid rgba(255,255,255,.28);}
  .hero-shop img{width:100%;height:100%;object-fit:cover;display:block;}
  .hero-shop-ov{position:absolute;inset:0;background:linear-gradient(0deg,rgba(6,22,74,.86) 0%,rgba(6,22,74,.18) 65%);display:flex;flex-direction:column;justify-content:flex-end;padding:12px 14px;}
  .hero-shop-ov h1{margin:0;font-size:17px;font-weight:800;color:#fff;letter-spacing:-.2px;}
  .hero-shop-ov p{margin:3px 0 0;font-size:11.5px;color:#E0EEFF;font-weight:600;}

  /* Content */
  .main{flex:1;padding:14px 14px 96px;}
  .card{background:#fff;border-radius:20px;padding:15px;box-shadow:0 8px 24px rgba(11,31,91,.06);border:1px solid var(--line);margin-bottom:12px;}
  .loyalty-card{background:linear-gradient(135deg,#081B54 0%,#123C9D 58%,#1F5BE0 100%);color:#fff;border-radius:22px;padding:16px;position:relative;overflow:hidden;box-shadow:0 14px 30px rgba(8,27,84,.28);border:1px solid rgba(255,210,94,.42);margin-bottom:12px;}
  .l-badge{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:800;letter-spacing:.7px;color:var(--gold);background:rgba(255,210,94,.14);border:1px solid rgba(255,210,94,.35);padding:4px 9px;border-radius:999px;}
  .l-title{font-size:17px;font-weight:800;margin:8px 0 3px;}
  .l-sub{font-size:12px;color:#D6E6FF;margin:0 0 12px;line-height:1.4;}
  .stamps{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:10px;}
  .st{height:38px;border-radius:12px;background:rgba(255,255,255,.11);border:1px dashed rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#CFE2FF;}
  .st.on{background:linear-gradient(135deg,#FFE07D,#F59E0B);border:none;color:#081B54;box-shadow:0 4px 12px rgba(245,158,11,.35);}
  .cta-yellow{width:100%;border:0;border-radius:999px;background:linear-gradient(135deg,#FFE07D,#F59E0B);color:#091B52;font-family:inherit;font-size:14.5px;font-weight:800;padding:13px 16px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 10px 22px rgba(245,158,11,.28);}
  .cta-blue{width:100%;border:0;border-radius:14px;background:linear-gradient(135deg,#1553D6,#2674F9);color:#fff;font-family:inherit;font-size:14px;font-weight:800;padding:13px 16px;cursor:pointer;}
  .cta-outline{width:100%;border:1.5px solid #CBD8F5;border-radius:14px;background:#fff;color:var(--ink);font-family:inherit;font-size:13.5px;font-weight:800;padding:11px 14px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;}

  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;}
  .mini-feat{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px;}
  .mini-feat b{display:block;font-size:12.5px;color:var(--ink);margin-bottom:2px;}
  .mini-feat span{font-size:11px;color:var(--mut);line-height:1.35;display:block;}

  .hub-pills{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}
  .pill{font-size:11px;font-weight:700;padding:5px 10px;border-radius:999px;background:#EEF4FF;color:#1553D6;}

  /* Catalog */
  .cats{display:flex;gap:7px;overflow-x:auto;padding-bottom:8px;scrollbar-width:none;}
  .cat-btn{border:1px solid var(--line);background:#fff;color:var(--mut);font-family:inherit;font-size:12px;font-weight:700;padding:8px 13px;border-radius:999px;white-space:nowrap;cursor:pointer;}
  .cat-btn.on{background:var(--blue);color:#fff;border-color:var(--blue);}
  .item-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid #EEF3FC;}
  .item-row:last-child{border-bottom:none;}
  .qty-box{display:flex;align-items:center;gap:8px;}
  .qbtn{width:30px;height:30px;border-radius:10px;border:1.5px solid #D3E0FA;background:#F7FAFF;color:var(--ink);font-size:16px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;}
  .qbtn.add{background:var(--blue);border-color:var(--blue);color:#fff;}

  /* Forms */
  label.fl{display:block;font-size:11.5px;font-weight:800;color:var(--mut);margin:10px 0 5px;text-transform:uppercase;letter-spacing:.4px;}
  input.fi,select.fi,textarea.fi{width:100%;padding:11px 12px;border-radius:12px;border:1.5px solid #D9E4FA;background:#F8FAFF;font-family:inherit;font-size:14px;color:var(--ink);outline:none;}
  input.fi:focus,select.fi:focus,textarea.fi:focus{border-color:var(--blue);background:#fff;}
  .row-inline{display:flex;gap:8px;align-items:center;}

  /* Status stepper */
  .step-line{display:flex;flex-direction:column;gap:8px;margin:12px 0;}
  .step-item{display:flex;align-items:center;gap:10px;font-size:12.5px;font-weight:700;color:#8A97B8;}
  .step-item.done{color:var(--ink);}
  .dot{width:18px;height:18px;border-radius:999px;background:#E2EAFA;display:flex;align-items:center;justify-content:center;font-size:10px;color:#fff;flex-shrink:0;}
  .step-item.done .dot{background:#16A34A;}
  .step-item.cur .dot{background:var(--blue);box-shadow:0 0 0 4px rgba(21,83,214,.18);}

  /* Floating Bag Bar */
  .bag-float{position:fixed;bottom:76px;left:50%;transform:translateX(-50%);width:calc(100% - 28px);max-width:412px;background:#081B54;color:#fff;border-radius:16px;padding:11px 14px;display:none;align-items:center;justify-content:space-between;box-shadow:0 12px 30px rgba(6,20,70,.38);z-index:45;}

  /* Bottom App Tab Bar */
  .tabs{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:440px;background:#fff;border-top:1px solid var(--line);display:grid;grid-template-columns:repeat(4,1fr);padding:6px 4px calc(8px + env(safe-area-inset-bottom));z-index:50;}
  .tab{border:0;background:transparent;font-family:inherit;display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 2px;color:#7282A8;font-size:10.5px;font-weight:700;cursor:pointer;}
  .tab.on{color:var(--blue);}
  .tab svg{width:21px;height:21px;}
  .tab-book{background:linear-gradient(135deg,#FFE07D,#F59E0B);color:#091B52!important;border-radius:14px;margin:0 4px;}

  .view{display:none;} .view.on{display:block;}
  .toast{position:fixed;top:68px;left:50%;transform:translateX(-50%);background:#091C54;color:#fff;padding:10px 16px;border-radius:999px;font-size:12.5px;font-weight:700;z-index:90;display:none;box-shadow:0 10px 25px rgba(0,0,0,.3);}
</style>
</head>
<body>
<div class="shell">
  <!-- Smart OS Store Banner -->
  <div class="smart-bar" id="smartBar">
    <img class="smart-ico" src="/assets/app-icon.png" alt="DC+">
    <div class="smart-meta">
      <div class="smart-t" id="smartTitle">DrycleanPlus+ App Preview</div>
      <div class="smart-s" id="smartSub">Order in browser or get full Loyalty Card in app</div>
    </div>
    <div id="smartActions"></div>
  </div>

  <!-- Header -->
  <div class="hdr">
    <div class="hdr-top">
      <div class="brand">
        <div class="dc-badge">DC<span>+</span></div>
        <div class="wordmark"><span class="g">Dryclean</span><span class="r">Plus+</span></div>
      </div>
      <div class="live-pill">Instant Preview</div>
    </div>
    <div class="hero-shop">
      <img src="/assets/shopfront.jpg" alt="DrycleanPlus">
      <div class="hero-shop-ov">
        <h1>Doorstep Laundry &amp; Dry Cleaning</h1>
        <p>Free collection &amp; delivery on £20+ · 24–48h turnaround</p>
      </div>
    </div>
  </div>

  <div class="main">
    <!-- TAB 1: HOME -->
    <div class="view on" id="view-home">
      <div class="loyalty-card">
        <div class="l-badge">★ VIP LOYALTY PASS</div>
        <div class="l-title">Every 5th Order Unlocks Free Credit</div>
        <p class="l-sub">Collect stamps on every paid order &amp; redeem free cleaning credit in checkout. Install the app to sync your personal card!</p>
        <div class="stamps">
          <div class="st on">✓ 1</div>
          <div class="st on">✓ 2</div>
          <div class="st on">✓ 3</div>
          <div class="st">4</div>
          <div class="st">🎁</div>
        </div>
        <button class="cta-yellow" onclick="switchTab('book')">
          <span>Start Instant Booking</span><span>→</span>
        </button>
      </div>

      <div class="grid2">
        <div class="mini-feat"><b>⚡ Quick Bag Estimate</b><span>No counting needed — our facility prices items for your approval.</span></div>
        <div class="mini-feat"><b>💳 Pay Later or Card</b><span>Pay on delivery (card/cash) or online securely via SumUp.</span></div>
        <div class="mini-feat"><b>🚐 Live Van Tracking</b><span>Watch your driver arrive in real time on the map.</span></div>
        <div class="mini-feat"><b>📦 Save up to 15%</b><span>Discounted prepaid bundles &amp; WELCOME20 first-order code.</span></div>
      </div>

      <div class="card">
        <div style="font-size:14px;font-weight:800;margin-bottom:4px;">UK Regional Collection Hubs</div>
        <div style="font-size:12px;color:var(--mut);">Free pickup &amp; return within 0–20 miles of our 4 regional hubs:</div>
        <div class="hub-pills">
          <span class="pill">West Midlands (Walsall &amp; Birmingham)</span>
          <span class="pill">Nottinghamshire (Newark &amp; Nottingham)</span>
          <span class="pill">South Yorkshire (Barnsley &amp; Sheffield)</span>
          <span class="pill">Teesside &amp; Durham (Stockton)</span>
        </div>
      </div>

      <div class="card" style="text-align:center;">
        <div style="font-size:14px;font-weight:800;margin-bottom:6px;">Want Live Push Alerts &amp; Loyalty Stamps?</div>
        <div style="font-size:12px;color:var(--mut);margin-bottom:12px;">Download DrycleanPlus+ free for iPhone or Android:</div>
        <div class="row-inline">
          <a class="cta-outline" href="${APP_STORE_URL}" target="_blank" rel="noopener">
            <img src="/assets/apple-badge.png" width="16" height="16" alt=""> App Store
          </a>
          <a class="cta-outline" href="${PLAY_STORE_URL}" target="_blank" rel="noopener">
            <img src="/assets/play-icon.png" width="16" height="16" alt=""> Google Play
          </a>
        </div>
      </div>
    </div>

    <!-- TAB 2: PRICES -->
    <div class="view" id="view-prices">
      <div class="card" style="padding:12px 14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
          <div>
            <div style="font-size:15px;font-weight:800;">Live Service Menu</div>
            <div style="font-size:11.5px;color:var(--mut);">Tap + to add garments, or book a Quick Bag</div>
          </div>
          <button class="qbtn add" style="width:auto;padding:0 12px;font-size:11.5px;" onclick="selectQuickBag()">Quick Bag</button>
        </div>
        <div class="cats" id="catTabs"></div>
        <div id="catalogList">Loading live prices...</div>
      </div>
    </div>

    <!-- TAB 3: BOOK ORDER -->
    <div class="view" id="view-book">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="font-size:16px;font-weight:800;">Book Collection &amp; Delivery</div>
          <span class="pill" id="bagModePill">Quick Bag Estimate</span>
        </div>

        <label class="fl">Service Mode</label>
        <div class="row-inline">
          <button class="cat-btn on" id="modeQuickBtn" type="button" onclick="setOrderMode('quick')">Quick Bag (Facility Counts)</button>
          <button class="cat-btn" id="modeItemsBtn" type="button" onclick="switchTab('prices')">Pick Items (<span id="bagCountTxt">0</span>)</button>
        </div>

        <div id="selectedBagSummary" style="margin-top:8px;font-size:12px;color:var(--mut);"></div>

        <div id="quickServicesWrap">
          <label class="fl">What are we cleaning?</label>
          <select class="fi" id="quickServiceSelect">
            <option>Dry Cleaning</option>
            <option>Wash &amp; Iron</option>
            <option>Wash &amp; Fold Laundry</option>
            <option>Duvets &amp; Bedding</option>
            <option>Alterations &amp; Repairs</option>
          </select>
        </div>

        <label class="fl">Postcode &amp; Pickup Address</label>
        <div class="row-inline">
          <input class="fi" id="fPostcode" placeholder="e.g. NG24 1ES" style="text-transform:uppercase;">
          <button type="button" class="qbtn add" style="width:auto;padding:0 14px;height:42px;font-size:12px;flex-shrink:0;" onclick="lookupPostcode()">Find</button>
        </div>
        <div style="height:8px"></div>
        <input class="fi" id="fLine1" placeholder="House no. & street address">
        <div style="height:8px"></div>
        <input class="fi" id="fCity" placeholder="Town / City (e.g. Newark, Birmingham, Sheffield)">

        <label class="fl">Collection Date &amp; Time</label>
        <div class="row-inline">
          <select class="fi" id="fColDate"></select>
          <select class="fi" id="fColTime">
            <option>08:00 - 11:00</option>
            <option>11:00 - 14:00</option>
            <option>14:00 - 17:00</option>
            <option selected>17:00 - 22:00</option>
          </select>
        </div>

        <label class="fl">Delivery Date &amp; Time</label>
        <div class="row-inline">
          <select class="fi" id="fDelDate"></select>
          <select class="fi" id="fDelTime">
            <option>08:00 - 11:00</option>
            <option>11:00 - 14:00</option>
            <option>14:00 - 17:00</option>
            <option selected>17:00 - 22:00</option>
          </select>
        </div>

        <label class="fl">Contact Info</label>
        <div class="row-inline">
          <input class="fi" id="fFirst" placeholder="First name">
          <input class="fi" id="fLast" placeholder="Last name">
        </div>
        <div style="height:8px"></div>
        <input class="fi" id="fPhone" type="tel" placeholder="UK Mobile (e.g. 07424 866802)">
        <div style="height:8px"></div>
        <input class="fi" id="fEmail" type="email" placeholder="Email (for receipt & invoice)">

        <label class="fl">Garment / Driver Notes (Optional)</label>
        <textarea class="fi" id="fNotes" rows="2" placeholder="Stain notes, gate code, or leave on porch..."></textarea>

        <label class="fl">Payment Option</label>
        <select class="fi" id="fPayMethod">
          <option value="cod">Pay on delivery (Card or Cash)</option>
          <option value="sumup">Pay now by card (SumUp)</option>
        </select>

        <div style="margin:12px 0;padding:10px 12px;border-radius:12px;background:#EEF4FF;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12.5px;font-weight:700;color:var(--ink);">Estimated Total (incl. £2.99 service fee)</span>
          <b style="font-size:16px;color:var(--blue);" id="bookTotalTxt">£2.99 + items</b>
        </div>

        <button class="cta-yellow" id="placeOrderBtn" type="button" onclick="submitOrder()">
          CONFIRM BOOKING →
        </button>
      </div>
    </div>

    <!-- TAB 4: ORDERS / MANAGE -->
    <div class="view" id="view-orders">
      <div class="card">
        <div style="font-size:16px;font-weight:800;margin-bottom:4px;">Track &amp; Manage Your Order</div>
        <div style="font-size:12px;color:var(--mut);margin-bottom:10px;">Enter your Order ID (e.g. DCP-123456) and mobile number</div>
        <input class="fi" id="trackOrderId" placeholder="Order ID (e.g. DCP-123456)" style="text-transform:uppercase;">
        <div style="height:8px"></div>
        <div class="row-inline">
          <input class="fi" id="trackPhone" type="tel" placeholder="Mobile number used on order">
          <button class="cta-blue" style="width:auto;padding:11px 18px;flex-shrink:0;" onclick="lookupOrder()">Track</button>
        </div>
      </div>

      <div id="orderResults"></div>

      <div class="card" style="text-align:center;">
        <div style="font-size:13px;font-weight:800;margin-bottom:8px;">Need Instant Support?</div>
        <div class="row-inline">
          <a class="cta-outline" href="tel:${SUPPORT_PHONE}">Call Support</a>
          <a class="cta-outline" href="${SUPPORT_WA}" target="_blank" rel="noopener">WhatsApp Us</a>
        </div>
      </div>
    </div>
  </div>

  <!-- Floating Bag Bar -->
  <div class="bag-float" id="bagFloat">
    <div>
      <div style="font-size:12px;font-weight:800;" id="bagFloatTitle">0 items selected</div>
      <div style="font-size:11px;color:#BAE6FD;" id="bagFloatSub">Tap to complete booking</div>
    </div>
    <button class="cta-yellow" style="width:auto;padding:8px 14px;font-size:12.5px;" onclick="switchTab('book')">Checkout →</button>
  </div>

  <!-- Bottom Tab Navigation -->
  <nav class="tabs">
    <button class="tab on" id="tab-home" onclick="switchTab('home')">
      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 4 9v12h5v-7h6v7h5V9z"/></svg>
      Home
    </button>
    <button class="tab" id="tab-prices" onclick="switchTab('prices')">
      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 7.28V5c0-1.1-.9-2-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-2.28A2 2 0 0 0 22 15V9a2 2 0 0 0-1-1.72zM20 9v6h-7V9h7zM5 19V5h14v2h-6c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h6v2H5z"/></svg>
      Prices
    </button>
    <button class="tab tab-book" id="tab-book" onclick="switchTab('book')">
      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
      Book
    </button>
    <button class="tab" id="tab-orders" onclick="switchTab('orders')">
      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
      Orders
    </button>
  </nav>
</div>
<div class="toast" id="toast"></div>

<script>
const PLATFORM = ${JSON.stringify(platform)};
const APP_STORE_URL = ${JSON.stringify(APP_STORE_URL)};
const PLAY_STORE_URL = ${JSON.stringify(PLAY_STORE_URL)};
const SUMUP_PAY_URL = ${JSON.stringify(SUMUP_PAY_URL)};

let catalog = [];
let activeCatIdx = 0;
let bag = {}; // key: "cat|name" -> {category, itemType, unitPrice, priceLabel, qty}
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
    s.textContent = 'Use instant preview below or download iOS app';
    acts.innerHTML = '<a class="store-btn" href="'+APP_STORE_URL+'" target="_blank" rel="noopener"><img src="/assets/apple-badge.png" alt="">App Store</a>';
  } else if(PLATFORM === 'android'){
    t.textContent = 'DrycleanPlus+ for Android';
    s.textContent = 'Order in browser or get the Android app';
    acts.innerHTML = '<a class="store-btn" href="'+PLAY_STORE_URL+'" target="_blank" rel="noopener"><img src="/assets/play-icon.png" alt="">Google Play</a>';
  } else {
    acts.innerHTML = '<div class="store-dual"><a class="store-btn" href="'+APP_STORE_URL+'" target="_blank" rel="noopener"><img src="/assets/apple-badge.png" alt="">iOS</a><a class="store-btn" href="'+PLAY_STORE_URL+'" target="_blank" rel="noopener"><img src="/assets/play-icon.png" alt="">Android</a></div>';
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

function switchTab(name){
  document.querySelectorAll('.view').forEach(v => v.classList.remove('on'));
  document.querySelectorAll('.tab').forEach(b => b.classList.remove('on'));
  document.getElementById('view-'+name).classList.add('on');
  document.getElementById('tab-'+name).classList.add('on');
  window.scrollTo({top:0,behavior:'smooth'});
  if(name==='book') refreshBookSummary();
  if(name==='orders') loadSavedOrder();
}

async function loadCatalog(){
  try{
    const r = await fetch('/api/public/catalog');
    const j = await r.json();
    catalog = Array.isArray(j.services) ? j.services : [];
  }catch(_){ catalog = []; }
  renderCatalog();
}

function renderCatalog(){
  const tabsEl = document.getElementById('catTabs');
  const listEl = document.getElementById('catalogList');
  if(!catalog.length){ listEl.textContent = 'No services found.'; return; }
  if(activeCatIdx >= catalog.length) activeCatIdx = 0;
  tabsEl.innerHTML = catalog.map((c,i) =>
    '<button class="cat-btn '+(i===activeCatIdx?'on':'')+'" onclick="activeCatIdx='+i+';renderCatalog()">'+esc(c.name)+'</button>'
  ).join('');
  const cur = catalog[activeCatIdx];
  const items = Array.isArray(cur.items) ? cur.items : [];
  listEl.innerHTML = items.map(it => {
    const key = cur.name+'|'+it.name;
    const qty = (bag[key] && bag[key].qty) || 0;
    const priceNum = parseFloat(String(it.price||'0').replace(/[^0-9.]/g,'')) || 0;
    return '<div class="item-row">'+
      '<div style="min-width:0;flex:1;">'+
        '<div style="font-size:13.5px;font-weight:700;color:var(--ink);">'+esc(it.name)+'</div>'+
        '<div style="font-size:12px;font-weight:800;color:var(--blue);">£'+priceNum.toFixed(2)+'</div>'+
      '</div>'+
      '<div class="qty-box">'+
        (qty>0 ? '<button class="qbtn" onclick="adjBag(\\''+escAttr(key)+'\\',-1)">−</button><b style="min-width:18px;text-align:center;">'+qty+'</b>' : '')+
        '<button class="qbtn add" onclick="addBag(\\''+escAttr(cur.name)+'\\',\\''+escAttr(it.name)+'\\','+priceNum+')">+</button>'+
      '</div></div>';
  }).join('');
}

function addBag(cat, name, unitPrice){
  const key = cat+'|'+name;
  if(!bag[key]) bag[key] = {category:cat, itemType:name, unitPrice, qty:0};
  bag[key].qty++;
  orderMode = 'items';
  renderCatalog();
  updateBagIndicators();
}
function adjBag(key, delta){
  if(!bag[key]) return;
  bag[key].qty += delta;
  if(bag[key].qty <= 0) delete bag[key];
  if(Object.keys(bag).length === 0) orderMode = 'quick';
  renderCatalog();
  updateBagIndicators();
}
function selectQuickBag(){
  bag = {};
  orderMode = 'quick';
  renderCatalog();
  updateBagIndicators();
  switchTab('book');
}
function setOrderMode(m){
  orderMode = m;
  refreshBookSummary();
}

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
  document.getElementById('bagModePill').textContent = isItems ? (count+' Items Selected') : 'Quick Bag Estimate';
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
    btn.disabled = false; btn.textContent = 'CONFIRM BOOKING →';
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
  if(!q || !phone){ box.innerHTML = '<div class="card" style="font-size:12.5px;color:var(--mut);">Enter both your Order ID and mobile number to view &amp; manage your order.</div>'; return; }
  box.innerHTML = '<div class="card">Searching...</div>';
  try{
    const r = await fetch('/api/public/orders?orderId='+encodeURIComponent(q)+'&phone='+encodeURIComponent(phone));
    const j = await r.json();
    if(!r.ok || !j.order) throw new Error(j.error || 'Order not found');
    const o = j.order;
    const norm = String(o.status||'pending').toLowerCase();
    const cur = stepIndexOf(norm);
    const cancelled = norm.includes('cancel');
    const needsApproval = norm === 'awaiting_approval';
    box.innerHTML = '<div class="card">'+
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
    box.innerHTML = '<div class="card" style="color:#B91C1C;font-size:13px;font-weight:700;">'+esc(err.message)+'</div>';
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
    try {
      const snap = await db.collection('services').get();
      if (snap.empty) {
        return res.json({ services: DEFAULT_CATALOG });
      }
      const docs = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((d) => d.id !== '--indexes--' && d.isActive !== false && Array.isArray(d.items) && d.items.length > 0)
        .sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));
      return res.json({ services: docs.length ? docs : DEFAULT_CATALOG });
    } catch (e) {
      return res.json({ services: DEFAULT_CATALOG });
    }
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
      if (isItems) {
        b.items.forEach((it, idx) => {
          const qty = Math.max(1, Math.min(99, Number(it.qty) || 1));
          const unitPrice = Math.max(0, parsePriceNum(it.unitPrice));
          const itemType = String(it.itemType || 'Garment').trim();
          const category = String(it.category || 'Dry Cleaning').trim();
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
        type: isItems ? 'regular' : 'quick_bag',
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
