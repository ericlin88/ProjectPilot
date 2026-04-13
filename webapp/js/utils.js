/* ============================================================
   ProjectPilot - Utility Functions
   ============================================================ */

'use strict';

const Utils = (() => {

  /* ---------- Date Helpers ---------- */
  const formatDate = (dateStr, opts = {}) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d)) return '—';
    const defaults = { year: 'numeric', month: 'short', day: 'numeric' };
    return d.toLocaleDateString('zh-TW', { ...defaults, ...opts });
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d)) return '—';
    return d.toLocaleString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  const timeAgo = (dateStr) => {
    if (!dateStr) return '—';
    const now = Date.now();
    const diff = now - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return '剛剛';
    if (mins < 60) return `${mins} 分鐘前`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} 小時前`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days} 天前`;
    const months = Math.floor(days / 30);
    if (months < 12) return `${months} 個月前`;
    return `${Math.floor(months / 12)} 年前`;
  };

  const daysUntil = (dateStr) => {
    if (!dateStr) return null;
    const diff = new Date(dateStr) - new Date();
    return Math.ceil(diff / 86400000);
  };

  const isOverdue = (dateStr) => daysUntil(dateStr) < 0;

  const today = () => new Date().toISOString().split('T')[0];

  /* ---------- Number Helpers ---------- */
  const formatNumber = (n, locale = 'zh-TW') => {
    if (n === null || n === undefined) return '—';
    return Number(n).toLocaleString(locale);
  };

  const formatCurrency = (n, currency = 'TWD') => {
    if (n === null || n === undefined) return '—';
    return new Intl.NumberFormat('zh-TW', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n);
  };

  const formatPercent = (n, digits = 1) => {
    if (n === null || n === undefined) return '—';
    return `${Number(n).toFixed(digits)}%`;
  };

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

  /* ---------- String Helpers ---------- */
  const truncate = (str, len = 60) => {
    if (!str) return '';
    return str.length > len ? str.slice(0, len) + '…' : str;
  };

  const initials = (name = '') => {
    return name.split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';
  };

  const slugify = (str) => str.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');

  const escapeHtml = (str) => {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  };

  const highlight = (str, query) => {
    if (!query) return escapeHtml(str);
    const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return escapeHtml(str).replace(re, '<mark>$1</mark>');
  };

  /* ---------- DOM Helpers ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const el = (tag, attrs = {}, ...children) => {
    const e = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    children.forEach(c => {
      if (typeof c === 'string') e.insertAdjacentHTML('beforeend', c);
      else if (c) e.appendChild(c);
    });
    return e;
  };

  const show = (sel) => { const e = $(sel); if (e) e.classList.remove('hidden'); };
  const hide = (sel) => { const e = $(sel); if (e) e.classList.add('hidden'); };
  const toggle = (sel) => { const e = $(sel); if (e) e.classList.toggle('hidden'); };

  /* ---------- Toast Notifications ---------- */
  let toastContainer = null;
  const getToastContainer = () => {
    if (!toastContainer) {
      toastContainer = el('div', {
        id: 'toast-container',
        style: 'position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:8px;pointer-events:none;'
      });
      document.body.appendChild(toastContainer);
    }
    return toastContainer;
  };

  const toast = (message, type = 'info', duration = 3500) => {
    const icons = { success: 'fa-check-circle', danger: 'fa-exclamation-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
    const colors = { success: '#16a34a', danger: '#dc2626', warning: '#d97706', info: '#2563eb' };
    const t = el('div', {
      style: `background:#fff;border:1px solid #e2e8f0;border-left:4px solid ${colors[type]};border-radius:8px;padding:12px 16px;display:flex;align-items:center;gap:10px;box-shadow:0 4px 12px rgba(0,0,0,.1);min-width:260px;max-width:360px;pointer-events:all;transition:all .3s;opacity:0;transform:translateX(20px);font-size:13px;`
    });
    t.innerHTML = `<i class="fas ${icons[type]}" style="color:${colors[type]};font-size:16px;flex-shrink:0;"></i><span style="flex:1;">${escapeHtml(message)}</span><i class="fas fa-times" style="color:#94a3b8;cursor:pointer;font-size:12px;" onclick="this.parentElement.remove()"></i>`;
    getToastContainer().appendChild(t);
    requestAnimationFrame(() => { t.style.opacity = '1'; t.style.transform = 'translateX(0)'; });
    setTimeout(() => {
      t.style.opacity = '0'; t.style.transform = 'translateX(20px)';
      setTimeout(() => t.remove(), 300);
    }, duration);
    return t;
  };

  /* ---------- Modal Helpers ---------- */
  const openModal = (id) => {
    const overlay = $(id) || document.getElementById(id.replace('#', ''));
    if (overlay) overlay.classList.add('open');
  };
  const closeModal = (id) => {
    const overlay = $(id) || document.getElementById(id.replace('#', ''));
    if (overlay) overlay.classList.remove('open');
  };
  const closeAllModals = () => $$('.modal-overlay').forEach(m => m.classList.remove('open'));

  // Close on overlay click
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) e.target.classList.remove('open');
    if (e.target.classList.contains('modal-close')) closeAllModals();
  });

  /* ---------- Dropdown Helpers ---------- */
  const initDropdowns = () => {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-dropdown]');
      if (trigger) {
        e.stopPropagation();
        const menuId = trigger.dataset.dropdown;
        const menu = document.getElementById(menuId);
        $$('.dropdown-menu.open').forEach(m => { if (m !== menu) m.classList.remove('open'); });
        if (menu) menu.classList.toggle('open');
        return;
      }
      $$('.dropdown-menu.open').forEach(m => m.classList.remove('open'));
    });
  };

  /* ---------- Tab Helpers ---------- */
  const initTabs = (containerSel) => {
    const container = (containerSel instanceof Document || containerSel instanceof Element) ? containerSel : ($(containerSel) || document);
    container.addEventListener('click', (e) => {
      const tab = e.target.closest('.tab-item');
      if (!tab) return;
      const bar = tab.closest('.tab-bar');
      if (!bar) return;
      $$('.tab-item', bar).forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      if (target) {
        const panel = container.querySelector(`[data-tab-content="${target}"]`) || $(`#${target}`);
        if (panel) {
          $$('[data-tab-content], .tab-content', container).forEach(p => p.classList.add('hidden'));
          panel.classList.remove('hidden');
        }
      }
    });
  };

  /* ---------- Sidebar Toggle (Mobile) ---------- */
  const initSidebar = () => {
    const sidebar = $('.sidebar');
    const toggle = $('.sidebar-toggle');
    if (toggle && sidebar) {
      toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
      document.addEventListener('click', (e) => {
        if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
          sidebar.classList.remove('open');
        }
      });
    }
    // Highlight active nav item
    const path = location.pathname.split('/').pop() || 'index.html';
    $$('.nav-item').forEach(item => {
      const href = item.getAttribute('href') || item.dataset.href || '';
      if (href && href.includes(path)) item.classList.add('active');
    });
  };

  /* ---------- Table Sort ---------- */
  const initTableSort = (tableId) => {
    const table = document.getElementById(tableId);
    if (!table) return;
    $$('th[data-sort]', table).forEach(th => {
      th.style.cursor = 'pointer';
      th.addEventListener('click', () => {
        const col = th.dataset.sort;
        const asc = th.dataset.dir !== 'asc';
        th.dataset.dir = asc ? 'asc' : 'desc';
        $$('th[data-sort]', table).forEach(t => t.querySelector('.sort-icon') && t.querySelector('.sort-icon').remove());
        const icon = el('i', { class: `fas fa-sort-${asc ? 'up' : 'down'} sort-icon`, style: 'margin-left:4px;font-size:10px;color:#2563eb;' });
        th.appendChild(icon);
        const tbody = table.querySelector('tbody');
        const rows = [...tbody.querySelectorAll('tr')];
        const colIdx = [...th.parentElement.children].indexOf(th);
        rows.sort((a, b) => {
          const av = a.cells[colIdx]?.textContent.trim() || '';
          const bv = b.cells[colIdx]?.textContent.trim() || '';
          const n = (v) => parseFloat(v.replace(/[^0-9.-]/g, ''));
          if (!isNaN(n(av)) && !isNaN(n(bv))) return asc ? n(av) - n(bv) : n(bv) - n(av);
          return asc ? av.localeCompare(bv, 'zh') : bv.localeCompare(av, 'zh');
        });
        rows.forEach(r => tbody.appendChild(r));
      });
    });
  };

  /* ---------- Search Filter ---------- */
  const initSearch = (inputSel, rowSel) => {
    const input = $(inputSel);
    if (!input) return;
    input.addEventListener('input', () => {
      const q = input.value.toLowerCase();
      $$(rowSel).forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });
  };

  /* ---------- Confirm Dialog ---------- */
  const confirm = (message, onConfirm, options = {}) => {
    const { title = '確認操作', confirmText = '確認', cancelText = '取消', type = 'danger' } = options;
    let overlay = document.getElementById('pp-confirm-overlay');
    if (!overlay) {
      overlay = el('div', { id: 'pp-confirm-overlay', class: 'modal-overlay' });
      overlay.innerHTML = `
        <div class="modal" style="max-width:400px;">
          <div class="modal-header"><div class="modal-title" id="pp-confirm-title"></div></div>
          <div class="modal-body"><p id="pp-confirm-message" style="font-size:14px;color:#475569;"></p></div>
          <div class="modal-footer">
            <button class="btn btn-secondary" id="pp-confirm-cancel"></button>
            <button class="btn" id="pp-confirm-ok"></button>
          </div>
        </div>`;
      document.body.appendChild(overlay);
      $('#pp-confirm-cancel').addEventListener('click', () => overlay.classList.remove('open'));
      overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.classList.remove('open'); });
    }
    document.getElementById('pp-confirm-title').textContent = title;
    document.getElementById('pp-confirm-message').textContent = message;
    document.getElementById('pp-confirm-cancel').textContent = cancelText;
    const okBtn = document.getElementById('pp-confirm-ok');
    okBtn.textContent = confirmText;
    okBtn.className = `btn btn-${type}`;
    okBtn.onclick = () => { overlay.classList.remove('open'); onConfirm(); };
    overlay.classList.add('open');
  };

  /* ---------- Chart Helper (ChartJS wrapper) ---------- */
  const createLineChart = (ctx, labels, datasets, opts = {}) => {
    if (!window.Chart) return null;
    return new Chart(ctx, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 12 } } }, ...opts.plugins },
        scales: {
          x: { grid: { color: '#f1f5f9' }, ticks: { font: { size: 11 } } },
          y: { grid: { color: '#f1f5f9' }, ticks: { font: { size: 11 } }, beginAtZero: true, ...opts.yScale }
        },
        ...opts
      }
    });
  };

  const createBarChart = (ctx, labels, datasets, opts = {}) => {
    if (!window.Chart) return null;
    return new Chart(ctx, {
      type: 'bar',
      data: { labels, datasets },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 12 } } }, ...opts.plugins },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 } } },
          y: { grid: { color: '#f1f5f9' }, ticks: { font: { size: 11 } }, beginAtZero: true, ...opts.yScale }
        },
        ...opts
      }
    });
  };

  const createDoughnutChart = (ctx, labels, data, colors, opts = {}) => {
    if (!window.Chart) return null;
    return new Chart(ctx, {
      type: 'doughnut',
      data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 2, borderColor: '#fff', hoverOffset: 4 }] },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '68%',
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 12 } } }, ...opts.plugins },
        ...opts
      }
    });
  };

  /* ---------- Progress Bar ---------- */
  const progressBar = (percent, colorClass = 'blue') => {
    const p = clamp(percent, 0, 100);
    return `<div class="progress"><div class="progress-bar ${colorClass}" style="width:${p}%"></div></div>`;
  };

  /* ---------- Avatar HTML ---------- */
  const avatarHtml = (name, size = 32, bg = null) => {
    const colors = ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#be185d'];
    const color = bg || colors[name.charCodeAt(0) % colors.length];
    return `<div class="user-avatar" style="width:${size}px;height:${size}px;background:${color};font-size:${Math.floor(size * 0.35)}px;">${initials(name)}</div>`;
  };

  /* ---------- Status Badge ---------- */
  const statusBadge = (status) => {
    const map = {
      'active': ['success', '進行中'], 'in-progress': ['success', '進行中'],
      'planning': ['info', '規劃中'], 'pending': ['warning', '待處理'],
      'completed': ['secondary', '已完成'], 'done': ['secondary', '已完成'],
      'on-hold': ['warning', '暫停'], 'cancelled': ['danger', '已取消'],
      'delayed': ['danger', '延遲'], 'open': ['primary', '開啟'],
      'resolved': ['secondary', '已解決'], 'closed': ['secondary', '已關閉'],
      'critical': ['danger', '緊急'], 'high': ['danger', '高'],
      'medium': ['warning', '中'], 'low': ['success', '低'],
    };
    const [cls, label] = map[status?.toLowerCase()] || ['secondary', status || '—'];
    return `<span class="badge badge-${cls}">${label}</span>`;
  };

  /* ---------- Pagination ---------- */
  const pagination = (current, total, onPage) => {
    if (total <= 1) return '';
    const pages = [];
    const delta = 2;
    const range = [];
    for (let i = Math.max(1, current - delta); i <= Math.min(total, current + delta); i++) range.push(i);
    if (range[0] > 1) { pages.push(1); if (range[0] > 2) pages.push('…'); }
    pages.push(...range);
    if (range[range.length - 1] < total) { if (range[range.length - 1] < total - 1) pages.push('…'); pages.push(total); }

    const container = el('div', { style: 'display:flex;gap:4px;align-items:center;justify-content:center;margin-top:16px;' });
    const mkBtn = (label, page, active, disabled) => {
      const b = el('button', {
        style: `padding:6px 10px;border-radius:6px;font-size:12px;font-weight:600;border:1px solid ${active ? '#2563eb' : '#e2e8f0'};background:${active ? '#2563eb' : '#fff'};color:${active ? '#fff' : '#475569'};cursor:${disabled ? 'default' : 'pointer'};`,
      });
      b.textContent = label;
      if (!disabled && typeof page === 'number') b.onclick = () => onPage(page);
      return b;
    };
    container.appendChild(mkBtn('‹', current - 1, false, current === 1));
    pages.forEach(p => container.appendChild(mkBtn(p, p, p === current, p === '…')));
    container.appendChild(mkBtn('›', current + 1, false, current === total));
    return container;
  };

  /* ---------- Local Storage ---------- */
  const storage = {
    get: (key, fallback = null) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
    set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} },
    remove: (key) => { try { localStorage.removeItem(key); } catch {} },
  };

  /* ---------- Init ---------- */
  const init = () => {
    initDropdowns();
    initTabs(document);
    initSidebar();
  };

  document.addEventListener('DOMContentLoaded', init);

  /* ---------- Public API ---------- */
  return {
    // Date
    formatDate, formatDateTime, timeAgo, daysUntil, isOverdue, today,
    // Number
    formatNumber, formatCurrency, formatPercent, clamp,
    // String
    truncate, initials, slugify, escapeHtml, highlight,
    // DOM
    $, $$, el, show, hide, toggle,
    // UI
    toast, openModal, closeModal, closeAllModals,
    initDropdowns, initTabs, initSidebar,
    initTableSort, initSearch,
    confirm,
    // Charts
    createLineChart, createBarChart, createDoughnutChart,
    // Helpers
    progressBar, avatarHtml, statusBadge, pagination,
    // Storage
    storage,
  };
})();

window.Utils = Utils;
