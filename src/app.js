import { NICHES, getNicheById } from './presets.js';
import {
  calculateMetrics,
  decodeStateFromQuery,
  encodeStateToQuery,
  formatRub,
  normalizeState,
} from './calc.js';
import { buildActionPlan, buildPartnerSummary, buildScripts } from './templates.js';

const STORAGE_PLAN_KEY = 'profit-points-plan-v1';

function createInitialState(nicheId = 'beauty') {
  const niche = getNicheById(nicheId);
  return normalizeState({
    nicheId: niche.id,
    businessName: '',
    senderName: '',
    clients: niche.clients,
    avgCheck: niche.avgCheck,
    marginPct: niche.marginPct,
    repeatRatePct: niche.repeatRatePct,
    visitsPerYear: niche.visitsPerYear,
    referralRatePct: niche.referralRatePct,
    leadLossPct: niche.leadLossPct,
    enabled: { repeat: true, check: true, referral: true, leads: true },
    levers: { ...niche.levers },
  });
}

let state = createInitialState('beauty');
const decoded = decodeStateFromQuery(window.location.search, state);
if (decoded) {
  state = decoded;
}

const el = {
  nicheGroup: document.getElementById('niche-group'),
  businessName: document.getElementById('business-name'),
  senderName: document.getElementById('sender-name'),
  clients: document.getElementById('clients'),
  clientsNum: document.getElementById('clients-num'),
  avgCheck: document.getElementById('avg-check'),
  avgCheckNum: document.getElementById('avg-check-num'),
  marginPct: document.getElementById('margin-pct'),
  marginPctOut: document.getElementById('margin-pct-out'),
  repeatRate: document.getElementById('repeat-rate'),
  repeatRateOut: document.getElementById('repeat-rate-out'),
  visitsYear: document.getElementById('visits-year'),
  visitsYearOut: document.getElementById('visits-year-out'),
  referralRate: document.getElementById('referral-rate'),
  referralRateOut: document.getElementById('referral-rate-out'),
  leadLoss: document.getElementById('lead-loss'),
  leadLossOut: document.getElementById('lead-loss-out'),
  enRepeat: document.getElementById('en-repeat'),
  enCheck: document.getElementById('en-check'),
  enReferral: document.getElementById('en-referral'),
  enLeads: document.getElementById('en-leads'),
  liftRepeat: document.getElementById('lift-repeat'),
  liftRepeatOut: document.getElementById('lift-repeat-out'),
  liftCheck: document.getElementById('lift-check'),
  liftCheckOut: document.getElementById('lift-check-out'),
  liftReferral: document.getElementById('lift-referral'),
  liftReferralOut: document.getElementById('lift-referral-out'),
  liftLeads: document.getElementById('lift-leads'),
  liftLeadsOut: document.getElementById('lift-leads-out'),
  resetBtn: document.getElementById('reset-btn'),
  gainMonthly: document.getElementById('gain-monthly'),
  summaryMeta: document.getElementById('summary-meta'),
  currentProfit: document.getElementById('current-profit'),
  projectedProfit: document.getElementById('projected-profit'),
  gainAnnual: document.getElementById('gain-annual'),
  priorityCallout: document.getElementById('priority-callout'),
  waterfallSvg: document.getElementById('waterfall-svg'),
  chartCaption: document.getElementById('chart-caption'),
  leversTbody: document.getElementById('levers-tbody'),
  partnerSummaryBuffer: document.getElementById('partner-summary-buffer'),
  shareUrlBuffer: document.getElementById('share-url-buffer'),
  scriptsList: document.getElementById('scripts-list'),
  planLead: document.getElementById('plan-lead'),
  planList: document.getElementById('plan-list'),
  planProgressLabel: document.getElementById('plan-progress-label'),
  planProgressBar: document.getElementById('plan-progress-bar'),
  printBtn: document.getElementById('print-btn'),
};

function loadPlanState() {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_PLAN_KEY) || '{}');
  } catch {
    return {};
  }
}

function savePlanState(planMap) {
  try {
    window.localStorage.setItem(STORAGE_PLAN_KEY, JSON.stringify(planMap));
  } catch {
  }
}

function buildNicheRadios() {
  const frag = document.createDocumentFragment();
  for (const niche of NICHES) {
    const wrap = document.createElement('div');
    wrap.className = 'niche-option';

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'nicheId';
    input.id = `niche-${niche.id}`;
    input.value = niche.id;
    input.checked = niche.id === state.nicheId;

    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.textContent = niche.name;

    input.addEventListener('change', () => {
      if (!input.checked) return;
      const keepBiz = state.businessName;
      const keepSender = state.senderName;
      state = createInitialState(niche.id);
      state.businessName = keepBiz;
      state.senderName = keepSender;
      syncInputsFromState();
      render();
    });

    wrap.append(input, label);
    frag.append(wrap);
  }
  el.nicheGroup.append(frag);
}

function syncInputsFromState() {
  const activeRadio = document.getElementById(`niche-${state.nicheId}`);
  if (activeRadio) activeRadio.checked = true;

  el.businessName.value = state.businessName;
  el.senderName.value = state.senderName;
  el.clients.value = String(Math.min(1500, state.clients));
  el.clientsNum.value = String(state.clients);
  el.avgCheck.value = String(Math.min(30000, state.avgCheck));
  el.avgCheckNum.value = String(state.avgCheck);
  el.marginPct.value = String(state.marginPct);
  el.repeatRate.value = String(state.repeatRatePct);
  el.visitsYear.value = String(Math.min(16, state.visitsPerYear));
  el.referralRate.value = String(state.referralRatePct);
  el.leadLoss.value = String(state.leadLossPct);

  el.enRepeat.checked = state.enabled.repeat;
  el.enCheck.checked = state.enabled.check;
  el.enReferral.checked = state.enabled.referral;
  el.enLeads.checked = state.enabled.leads;

  el.liftRepeat.value = String(state.levers.repeatLiftPct);
  el.liftCheck.value = String(state.levers.checkLiftPct);
  el.liftReferral.value = String(state.levers.referralLiftPct);
  el.liftLeads.value = String(state.levers.leadRecoveryPct);
}

function updateRangeOutputs() {
  el.marginPctOut.textContent = `${state.marginPct}%`;
  el.repeatRateOut.textContent = `${state.repeatRatePct}%`;
  el.visitsYearOut.textContent = `${state.visitsPerYear.toFixed(1)} в год`;
  el.referralRateOut.textContent = `${state.referralRatePct}%`;
  el.leadLossOut.textContent = `${state.leadLossPct}%`;

  el.liftRepeatOut.textContent = `+${state.levers.repeatLiftPct} п.п.`;
  el.liftCheckOut.textContent = `+${state.levers.checkLiftPct}%`;
  el.liftReferralOut.textContent = `+${state.levers.referralLiftPct} п.п.`;
  el.liftLeadsOut.textContent = `${state.levers.leadRecoveryPct}% потерь`;

  el.liftRepeat.closest('.lever-control').classList.toggle('is-muted', !state.enabled.repeat);
  el.liftCheck.closest('.lever-control').classList.toggle('is-muted', !state.enabled.check);
  el.liftReferral.closest('.lever-control').classList.toggle('is-muted', !state.enabled.referral);
  el.liftLeads.closest('.lever-control').classList.toggle('is-muted', !state.enabled.leads);
}

function formatCompactRub(value) {
  if (Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace('.', ',')} млн`;
  }
  if (Math.abs(value) >= 10_000) {
    return `${Math.round(value / 1_000)} тыс.`;
  }
  return formatRub(value);
}

function renderWaterfall(metrics) {
  const svg = el.waterfallSvg;
  svg.replaceChildren();
  const ns = 'http://www.w3.org/2000/svg';

  const bars = [
    { label: 'Сейчас', start: 0, end: metrics.currentMonthlyProfit, value: metrics.currentMonthlyProfit, kind: 'base' },
  ];
  let running = metrics.currentMonthlyProfit;
  for (const item of metrics.leverItems) {
    const next = running + item.monthlyProfit;
    bars.push({
      label: item.shortTitle,
      start: running,
      end: next,
      value: item.monthlyProfit,
      kind: item.id === metrics.topLever.id && item.monthlyProfit > 0 ? 'top' : 'gain',
      enabled: item.enabled,
    });
    running = next;
  }
  bars.push({ label: 'Итог', start: 0, end: running, value: running, kind: 'total' });

  const width = 640;
  const height = 248;
  const padTop = 36;
  const padBottom = 38;
  const padX = 24;
  const plotHeight = height - padTop - padBottom;
  const maxVal = Math.max(1, running * 1.12);
  const slotWidth = (width - padX * 2) / bars.length;
  const barWidth = Math.min(72, slotWidth * 0.64);

  const yFor = (val) => padTop + plotHeight - (val / maxVal) * plotHeight;

  const baseline = document.createElementNS(ns, 'line');
  baseline.setAttribute('x1', String(padX));
  baseline.setAttribute('x2', String(width - padX));
  baseline.setAttribute('y1', String(padTop + plotHeight));
  baseline.setAttribute('y2', String(padTop + plotHeight));
  baseline.setAttribute('stroke', '#37302a');
  baseline.setAttribute('stroke-width', '1');
  svg.append(baseline);

  bars.forEach((bar, index) => {
    const x = padX + index * slotWidth + (slotWidth - barWidth) / 2;
    const yTop = yFor(bar.end);
    const yBottom = yFor(bar.start);
    const rectHeight = Math.max(bar.value > 0 ? 4 : 1, yBottom - yTop);

    let fill = '#63584f';
    if (bar.kind === 'top') fill = '#df7e34';
    else if (bar.kind === 'gain') fill = '#57b585';
    else if (bar.kind === 'total') fill = '#f3ede4';

    if (index > 0 && index < bars.length - 1 && bar.value > 0) {
      const prevX = padX + (index - 1) * slotWidth + (slotWidth + barWidth) / 2;
      const connector = document.createElementNS(ns, 'line');
      connector.setAttribute('x1', String(prevX));
      connector.setAttribute('x2', String(x));
      connector.setAttribute('y1', String(yBottom));
      connector.setAttribute('y2', String(yBottom));
      connector.setAttribute('stroke', '#4b423a');
      connector.setAttribute('stroke-dasharray', '3 3');
      svg.append(connector);
    }

    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', String(x));
    rect.setAttribute('y', String(yTop));
    rect.setAttribute('width', String(barWidth));
    rect.setAttribute('height', String(rectHeight));
    rect.setAttribute('rx', '4');
    rect.setAttribute('fill', fill);
    if (bar.enabled === false) rect.setAttribute('opacity', '0.28');
    svg.append(rect);

    const valText = document.createElementNS(ns, 'text');
    valText.setAttribute('x', String(x + barWidth / 2));
    valText.setAttribute('y', String(Math.max(16, yTop - 8)));
    valText.setAttribute('text-anchor', 'middle');
    valText.setAttribute('fill', bar.kind === 'top' ? '#f3a45f' : '#f3ede4');
    valText.setAttribute('font-size', '12');
    valText.setAttribute('font-weight', '600');
    const prefix = bar.kind === 'gain' || bar.kind === 'top' ? '+' : '';
    valText.textContent = bar.value > 0 ? `${prefix}${formatCompactRub(bar.value)}` : '0';
    svg.append(valText);

    const labelText = document.createElementNS(ns, 'text');
    labelText.setAttribute('x', String(x + barWidth / 2));
    labelText.setAttribute('y', String(height - 14));
    labelText.setAttribute('text-anchor', 'middle');
    labelText.setAttribute('fill', '#b6aba0');
    labelText.setAttribute('font-size', '12');
    labelText.textContent = bar.label;
    svg.append(labelText);
  });

  el.chartCaption.textContent = `Мост ежемесячной прибыли: от ${formatRub(metrics.currentMonthlyProfit)} до ${formatRub(metrics.projectedMonthlyProfit)}. Янтарным выделен самый сильный рычаг.`;
}

function renderLeversTable(metrics) {
  const frag = document.createDocumentFragment();
  for (const item of metrics.leverItems) {
    const tr = document.createElement('tr');
    if (item.id === metrics.topLever.id && item.monthlyProfit > 0) tr.classList.add('is-top');
    if (!item.enabled) tr.classList.add('is-off');

    const tdName = document.createElement('td');
    tdName.textContent = item.title;
    const sub = document.createElement('span');
    sub.className = 'row-sub';
    sub.textContent = item.summary;
    tdName.append(sub);

    const tdMonth = document.createElement('td');
    tdMonth.textContent = item.monthlyProfit > 0 ? `+${formatRub(item.monthlyProfit)}` : '0 ₽';

    const tdYear = document.createElement('td');
    tdYear.textContent = item.annualProfit > 0 ? `+${formatRub(item.annualProfit)}` : '0 ₽';

    const tdPoint = document.createElement('td');
    tdPoint.textContent = `+${formatRub(item.perOnePoint)}`;

    tr.append(tdName, tdMonth, tdYear, tdPoint);
    frag.append(tr);
  }
  el.leversTbody.replaceChildren(frag);
}

function renderScripts(metrics, niche) {
  const scripts = buildScripts(metrics, niche);
  const frag = document.createDocumentFragment();

  for (const item of scripts) {
    const article = document.createElement('article');
    article.className = 'script-item';

    const head = document.createElement('div');
    head.className = 'script-head';
    const h3 = document.createElement('h3');
    h3.textContent = item.title;
    const when = document.createElement('span');
    when.className = 'script-when';
    when.textContent = item.when;
    head.append(h3, when);

    const ta = document.createElement('textarea');
    ta.className = 'script-textarea';
    ta.id = item.id;
    ta.setAttribute('aria-label', item.title);
    ta.value = item.text;

    const copyWrap = document.createElement('span');
    copyWrap.className = 'copy-wrap';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.setAttribute('command', '--copy');
    btn.setAttribute('commandfor', item.id);
    btn.textContent = 'Скопировать текст';
    const tip = document.createElement('span');
    tip.className = 'copy-status';
    tip.setAttribute('role', 'status');
    tip.setAttribute('aria-live', 'polite');
    copyWrap.append(btn, tip);

    article.append(head, ta, copyWrap);
    frag.append(article);
  }

  el.scriptsList.replaceChildren(frag);
}

function renderPlan(metrics, niche) {
  const plan = buildActionPlan(metrics, niche);
  const planKey = `${state.nicheId}:${metrics.topLever.id}`;
  const saved = loadPlanState();
  const checkedMap = saved[planKey] || {};

  el.planLead.textContent = `Фокус на главный рычаг: ${metrics.topLever.title.toLowerCase()} (+${formatRub(metrics.topLever.monthlyProfit)} в месяц). Отмечайте выполненные шаги, прогресс сохраняется в браузере.`;

  const frag = document.createDocumentFragment();
  let doneCount = 0;

  for (const step of plan) {
    const isDone = Boolean(checkedMap[step.id]);
    if (isDone) doneCount += 1;

    const li = document.createElement('li');
    li.className = isDone ? 'plan-step is-done' : 'plan-step';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `plan-${step.id}`;
    checkbox.checked = isDone;

    const body = document.createElement('div');
    body.className = 'plan-step-body';

    const day = document.createElement('span');
    day.className = 'plan-day';
    day.textContent = step.day;

    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.textContent = step.title;

    const detail = document.createElement('p');
    detail.className = 'plan-detail';
    detail.textContent = step.detail;

    checkbox.addEventListener('change', () => {
      const nextSaved = loadPlanState();
      nextSaved[planKey] = nextSaved[planKey] || {};
      nextSaved[planKey][step.id] = checkbox.checked;
      savePlanState(nextSaved);
      li.classList.toggle('is-done', checkbox.checked);
      updatePlanProgress(plan.length, nextSaved[planKey]);
    });

    body.append(day, label, detail);
    li.append(checkbox, body);
    frag.append(li);
  }

  el.planList.replaceChildren(frag);
  updatePlanProgress(plan.length, checkedMap);
}

function updatePlanProgress(total, checkedMap) {
  const count = Object.values(checkedMap).filter(Boolean).length;
  el.planProgressBar.max = total;
  el.planProgressBar.value = count;
  el.planProgressLabel.textContent = `${count} из ${total}`;
}

function render() {
  const niche = getNicheById(state.nicheId);
  const metrics = calculateMetrics(state);
  updateRangeOutputs();

  const query = encodeStateToQuery(state);
  const shareUrl = `${window.location.origin}${window.location.pathname}?${query}`;
  window.history.replaceState(null, '', `?${query}`);

  el.gainMonthly.textContent = metrics.totalGainMonthly > 0
    ? `+${formatRub(metrics.totalGainMonthly)} / мес`
    : '0 ₽ / мес';
  el.summaryMeta.textContent = `Прирост чистой прибыли на +${metrics.growthPct}% при выручке ${formatRub(metrics.currentMonthlyRevenue)} в месяц и без роста рекламных расходов.`;
  el.currentProfit.textContent = formatRub(metrics.currentMonthlyProfit);
  el.projectedProfit.textContent = formatRub(metrics.projectedMonthlyProfit);
  el.gainAnnual.textContent = `+${formatRub(metrics.totalGainAnnual)}`;

  el.priorityCallout.replaceChildren();
  const strong = document.createElement('strong');
  const note = document.createElement('p');
  if (metrics.topLever.monthlyProfit > 0) {
    strong.textContent = `Точка роста №1: ${metrics.topLever.title} (+${formatRub(metrics.topLever.monthlyProfit)} в месяц)`;
    note.textContent = `${metrics.topLever.effort}. Каждый +1% в этом показателе добавляет ${formatRub(metrics.topLever.perOnePoint)} чистой прибыли ежемесячно.`;
  } else {
    strong.textContent = 'Включите хотя бы один рычаг слева, чтобы оценить потенциал роста';
    note.textContent = 'Попробуйте сдвинуть ползунок возврата базы или среднего чека на 10–15%.';
  }
  el.priorityCallout.append(strong, note);

  el.shareUrlBuffer.textContent = shareUrl;
  el.partnerSummaryBuffer.textContent = buildPartnerSummary(metrics, niche, shareUrl);

  renderWaterfall(metrics);
  renderLeversTable(metrics);
  renderScripts(metrics, niche);
  renderPlan(metrics, niche);
}

function bindInputs() {
  const bindNumericPair = (rangeEl, numEl, key) => {
    rangeEl.addEventListener('input', () => {
      state = normalizeState({ ...state, [key]: Number(rangeEl.value) });
      numEl.value = String(state[key]);
      render();
    });
    numEl.addEventListener('input', () => {
      const val = Number(numEl.value);
      if (!Number.isFinite(val) || val <= 0) return;
      state = normalizeState({ ...state, [key]: val });
      rangeEl.value = String(Math.min(Number(rangeEl.max), state[key]));
      render();
    });
    numEl.addEventListener('blur', () => {
      numEl.value = String(state[key]);
    });
  };

  bindNumericPair(el.clients, el.clientsNum, 'clients');
  bindNumericPair(el.avgCheck, el.avgCheckNum, 'avgCheck');

  const bindRange = (rangeEl, key) => {
    rangeEl.addEventListener('input', () => {
      state = normalizeState({ ...state, [key]: Number(rangeEl.value) });
      render();
    });
  };

  bindRange(el.marginPct, 'marginPct');
  bindRange(el.repeatRate, 'repeatRatePct');
  bindRange(el.visitsYear, 'visitsPerYear');
  bindRange(el.referralRate, 'referralRatePct');
  bindRange(el.leadLoss, 'leadLossPct');

  const bindLever = (checkboxEl, rangeEl, enableKey, liftKey) => {
    checkboxEl.addEventListener('change', () => {
      state = normalizeState({
        ...state,
        enabled: { ...state.enabled, [enableKey]: checkboxEl.checked },
      });
      render();
    });
    rangeEl.addEventListener('input', () => {
      state = normalizeState({
        ...state,
        levers: { ...state.levers, [liftKey]: Number(rangeEl.value) },
      });
      render();
    });
  };

  bindLever(el.enRepeat, el.liftRepeat, 'repeat', 'repeatLiftPct');
  bindLever(el.enCheck, el.liftCheck, 'check', 'checkLiftPct');
  bindLever(el.enReferral, el.liftReferral, 'referral', 'referralLiftPct');
  bindLever(el.enLeads, el.liftLeads, 'leads', 'leadRecoveryPct');

  el.businessName.addEventListener('input', () => {
    state = normalizeState({ ...state, businessName: el.businessName.value });
    render();
  });
  el.senderName.addEventListener('input', () => {
    state = normalizeState({ ...state, senderName: el.senderName.value });
    render();
  });

  el.resetBtn.addEventListener('click', () => {
    state = createInitialState(state.nicheId);
    syncInputsFromState();
    render();
  });

  el.printBtn.addEventListener('click', () => {
    window.print();
  });
}

function bindTabs() {
  const tablist = document.querySelector('[role="tablist"]');
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.id.replace('tab-', 'panel-')));

  function activate(index, moveFocus = false) {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    if (moveFocus) tabs[index].focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index, false));
    tab.addEventListener('keydown', (event) => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      activate(next, true);
    });
  });
}

const copyTimers = new WeakMap();
let lastAnnouncement = '';

function reportCopy(button, ok) {
  const tip = button.nextElementSibling;
  clearTimeout(copyTimers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');
  let message = ok ? 'Скопировано' : 'Не удалось скопировать';
  if (message === lastAnnouncement) message += '\u00A0';
  lastAnnouncement = message;
  tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  window.requestAnimationFrame(() => {
    tip.textContent = message;
  });
  copyTimers.set(button, window.setTimeout(() => {
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    tip.textContent = '';
  }, 2200));
}

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

async function handleCopy(button, target) {
  const text = target.matches('input, textarea') ? target.value : target.textContent.trim();
  if (!text) return;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else if (!legacyCopy(text)) {
      throw new Error('Copy failed');
    }
    reportCopy(button, true);
  } catch {
    const ok = legacyCopy(text);
    reportCopy(button, ok);
  }
}

function bindCopyCommands() {
  if ('CommandEvent' in window) {
    document.addEventListener('command', (event) => {
      if (event.command.startsWith('--copy')) {
        handleCopy(event.source, event.target);
      }
    }, true);
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command^="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      if (target) handleCopy(button, target);
    });
  }
}

buildNicheRadios();
syncInputsFromState();
bindInputs();
bindTabs();
bindCopyCommands();
render();
