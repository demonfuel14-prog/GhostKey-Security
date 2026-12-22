const nav = document.getElementById('nav');
const menu = document.getElementById('menu');

if (nav && menu) {
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.innerHTML = open ? 'CLOSE <span>−</span>' : 'MENU <span>+</span>';
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.innerHTML = 'MENU <span>+</span>';
  }));
}

const views = {
  token: {
    title: 'Token investigation', subtitle: 'Inspect controls and ownership signals', address: 'TOKEN MINT ADDRESS',
    chart: 'OWNERSHIP DISTRIBUTION', left: 'LARGEST TOKEN ACCOUNTS', right: 'CONCENTRATION',
    metrics: [['01 / TOKEN SETTINGS','Revoked','Mint + freeze status'],['02 / OWNERSHIP','38.4%','Illustrative top 10'],['03 / MARKET','$184.2K','Sample pair liquidity']],
    signals: [['Mint authority','INSPECT'],['Freeze authority','VERIFY'],['Holder accounts','REVIEW']],
    line: 'M0 74 C22 69 32 47 54 53 S88 64 108 39 S143 28 164 43 S195 30 215 34 S252 16 272 25 S302 13 320 9'
  },
  wallet: {
    title: 'Wallet investigation', subtitle: 'Review public balance and signature activity', address: 'PUBLIC WALLET ADDRESS',
    chart: 'PUBLIC ACTIVITY', left: 'RECENT SIGNATURES', right: 'WALLET HISTORY',
    metrics: [['01 / ACCOUNT','12.84 SOL','Illustrative balance'],['02 / ACTIVITY','246','Sample signatures'],['03 / CONTEXT','Active','Example account state']],
    signals: [['Public balance','LOOK UP'],['Recent signatures','REVIEW'],['Account history','EXPLORE']],
    line: 'M0 76 C18 76 25 62 42 62 S63 28 82 42 S106 42 123 55 S149 21 169 30 S193 66 212 47 S240 49 258 24 S293 42 320 14'
  },
  market: {
    title: 'Market investigation', subtitle: 'Review available pair and liquidity data', address: 'TOKEN MINT OR PAIR ADDRESS',
    chart: 'MARKET ACTIVITY', left: 'AVAILABLE PAIR DATA', right: 'MARKET CONTEXT',
    metrics: [['01 / PAIRS','03','Sample markets'],['02 / LIQUIDITY','$184.2K','Illustrative pool depth'],['03 / VOLUME','$62.7K','Sample 24-hour volume']],
    signals: [['Pair liquidity','REVIEW'],['24-hour volume','COMPARE'],['Market source','VERIFY']],
    line: 'M0 53 C20 45 30 67 50 61 S73 30 93 40 S113 65 132 57 S154 36 173 42 S194 17 215 30 S242 58 260 45 S294 27 320 21'
  },
  holders: {
    title: 'Holder investigation', subtitle: 'Explore largest token-account balances', address: 'TOKEN MINT ADDRESS',
    chart: 'LARGEST TOKEN ACCOUNTS', left: 'ACCOUNT RANKING', right: 'SUPPLY SNAPSHOT',
    metrics: [['01 / HOLDERS','1,284','Illustrative accounts'],['02 / DISTRIBUTION','38.4%','Sample top 10 share'],['03 / CONTEXT','1.0B','Example token supply']],
    signals: [['Largest accounts','INSPECT'],['Concentration','REVIEW'],['Ownership context','VERIFY']],
    line: 'M0 19 C24 23 30 27 52 35 S78 38 98 44 S128 49 147 54 S178 60 199 67 S235 70 256 77 S293 83 320 89'
  }
};

const tabs = [...document.querySelectorAll('.desk-tab')];
const chartLine = document.getElementById('chartLine');
const chartArea = document.getElementById('chartArea');
const chartDot = document.getElementById('chartDot');

function selectView(key) {
  const view = views[key];
  if (!view) return;
  tabs.forEach(tab => {
    const active = tab.dataset.view === key;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  const panel = document.getElementById('desk-panel');
  if (panel) {
    panel.setAttribute('aria-labelledby', 'tab-' + key);
    panel.classList.remove('view-changing');
    void panel.offsetWidth;
    panel.classList.add('view-changing');
  }
  const setText = (id, value) => {
    const node = document.getElementById(id);
    if (node) node.textContent = value;
  };
  setText('viewTitle', view.title);
  setText('viewSubtitle', view.subtitle);
  setText('addressLabel', view.address);
  setText('chartTitle', view.chart);
  setText('chartLeft', view.left);
  setText('chartRight', view.right);
  const metrics = document.getElementById('metrics');
  const signals = document.getElementById('signals');
  if (metrics) metrics.innerHTML = view.metrics.map(item =>
    '<div class="metric"><small>' + item[0] + '</small><strong>' + item[1] + '</strong><em>' + item[2] + '</em></div>'
  ).join('');
  if (signals) signals.innerHTML = view.signals.map(item =>
    '<div class="signal"><span>' + item[0] + '</span><b>' + item[1] + '</b></div>'
  ).join('');
  if (chartLine) chartLine.setAttribute('d', view.line);
  if (chartArea) chartArea.setAttribute('d', view.line + ' L320 104 L0 104Z');
  const endpoint = view.line.match(/320 ([0-9.]+)/);
  if (chartDot) chartDot.setAttribute('cy', endpoint ? endpoint[1] : '20');
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectView(tab.dataset.view));
  tab.addEventListener('keydown', event => {
    if (!['ArrowDown','ArrowUp','ArrowRight','ArrowLeft','Home','End'].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else next = (index - 1 + tabs.length) % tabs.length;
    tabs[next].focus();
    selectView(tabs[next].dataset.view);
  });
});

document.querySelectorAll('.faq-q').forEach(button => {
  button.addEventListener('click', () => {
    const item = button.closest('.faq-item');
    if (!item) return;
    const open = item.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
  });
});

const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !reduceMotion) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach(element => element.classList.add('visible'));
}


// Subtle pointer-depth response inspired by interactive card libraries.
// It is deliberately restrained and disabled for touch and reduced-motion users.
const previewDesk = document.querySelector('.desk');
const canTiltPreview = window.matchMedia &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !reduceMotion;
if (previewDesk && canTiltPreview) {
  previewDesk.classList.add('tilt-enabled');
  previewDesk.addEventListener('pointermove', event => {
    const rect = previewDesk.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    previewDesk.style.setProperty('--tilt-x', ((x - .5) * 2.1).toFixed(2) + 'deg');
    previewDesk.style.setProperty('--tilt-y', ((.5 - y) * 1.6).toFixed(2) + 'deg');
    previewDesk.style.setProperty('--spot-x', (x * 100).toFixed(1) + '%');
    previewDesk.style.setProperty('--spot-y', (y * 100).toFixed(1) + '%');
  });
  previewDesk.addEventListener('pointerleave', () => {
    previewDesk.style.setProperty('--tilt-x', '0deg');
    previewDesk.style.setProperty('--tilt-y', '0deg');
    previewDesk.style.setProperty('--spot-x', '50%');
    previewDesk.style.setProperty('--spot-y', '50%');
  });
}
