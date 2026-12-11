export const LIMITS = {
  clients: { min: 20, max: 5000, step: 10 },
  avgCheck: { min: 500, max: 150000, step: 100 },
  marginPct: { min: 5, max: 90, step: 1 },
  repeatRatePct: { min: 5, max: 90, step: 1 },
  visitsPerYear: { min: 1, max: 24, step: 0.2 },
  referralRatePct: { min: 0, max: 60, step: 1 },
  leadLossPct: { min: 0, max: 60, step: 1 },
  repeatLiftPct: { min: 0, max: 35, step: 1 },
  checkLiftPct: { min: 0, max: 40, step: 1 },
  referralLiftPct: { min: 0, max: 25, step: 1 },
  leadRecoveryPct: { min: 0, max: 80, step: 5 },
};

export function clamp(value, key) {
  const rule = LIMITS[key];
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return rule.min;
  return Math.min(rule.max, Math.max(rule.min, numeric));
}

export function normalizeState(raw) {
  return {
    nicheId: typeof raw.nicheId === 'string' ? raw.nicheId : 'beauty',
    businessName: typeof raw.businessName === 'string' ? raw.businessName.slice(0, 48) : '',
    senderName: typeof raw.senderName === 'string' ? raw.senderName.slice(0, 32) : '',
    clients: clamp(raw.clients, 'clients'),
    avgCheck: clamp(raw.avgCheck, 'avgCheck'),
    marginPct: clamp(raw.marginPct, 'marginPct'),
    repeatRatePct: clamp(raw.repeatRatePct, 'repeatRatePct'),
    visitsPerYear: clamp(raw.visitsPerYear, 'visitsPerYear'),
    referralRatePct: clamp(raw.referralRatePct, 'referralRatePct'),
    leadLossPct: clamp(raw.leadLossPct, 'leadLossPct'),
    enabled: {
      repeat: raw.enabled?.repeat !== false,
      check: raw.enabled?.check !== false,
      referral: raw.enabled?.referral !== false,
      leads: raw.enabled?.leads !== false,
    },
    levers: {
      repeatLiftPct: clamp(raw.levers?.repeatLiftPct ?? 14, 'repeatLiftPct'),
      checkLiftPct: clamp(raw.levers?.checkLiftPct ?? 15, 'checkLiftPct'),
      referralLiftPct: clamp(raw.levers?.referralLiftPct ?? 8, 'referralLiftPct'),
      leadRecoveryPct: clamp(raw.levers?.leadRecoveryPct ?? 45, 'leadRecoveryPct'),
    },
  };
}

export function calculateMetrics(rawState) {
  const s = normalizeState(rawState);
  const margin = s.marginPct / 100;
  const currentMonthlyRevenue = s.clients * s.avgCheck;
  const currentMonthlyProfit = currentMonthlyRevenue * margin;
  const currentAnnualProfit = currentMonthlyProfit * 12;

  const repeatShare = s.repeatRatePct / 100;
  const newClientsPerMonth = s.clients * (1 - repeatShare);
  const effectiveReturnRate = Math.min(0.95, repeatShare + s.levers.repeatLiftPct / 100);
  const extraReturningClients = newClientsPerMonth * (effectiveReturnRate - repeatShare);
  const extraVisitsPerMonth = extraReturningClients * Math.max(0.5, s.visitsPerYear - 1);
  const repeatGainMonthly = s.enabled.repeat ? extraVisitsPerMonth * s.avgCheck * margin : 0;

  const checkGainMonthly = s.enabled.check
    ? currentMonthlyRevenue * (s.levers.checkLiftPct / 100) * margin
    : 0;

  const referralShareTarget = Math.min(0.75, s.referralRatePct / 100 + s.levers.referralLiftPct / 100);
  const referralDeltaShare = Math.max(0, referralShareTarget - s.referralRatePct / 100);
  const extraReferralClients = s.clients * referralDeltaShare;
  const referralGainMonthly = s.enabled.referral ? extraReferralClients * s.avgCheck * margin : 0;

  const lossRate = s.leadLossPct / 100;
  const totalIncomingLeads = lossRate < 0.95 ? newClientsPerMonth / (1 - lossRate) : newClientsPerMonth;
  const lostLeads = Math.max(0, totalIncomingLeads - newClientsPerMonth);
  const recoveredLeads = lostLeads * (s.levers.leadRecoveryPct / 100);
  const leadsGainMonthly = s.enabled.leads ? recoveredLeads * s.avgCheck * margin : 0;

  const leverItems = [
    {
      id: 'repeat',
      title: 'Возврат текущей базы',
      shortTitle: 'Возврат',
      monthlyProfit: Math.round(repeatGainMonthly),
      annualProfit: Math.round(repeatGainMonthly * 12),
      enabled: s.enabled.repeat,
      summary: `+${Math.round(extraVisitsPerMonth)} повторных визитов в месяц`,
      perOnePoint: Math.round(newClientsPerMonth * 0.01 * Math.max(0.5, s.visitsPerYear - 1) * s.avgCheck * margin),
      effort: 'Низкие затраты, быстрый тест на текущей базе',
    },
    {
      id: 'check',
      title: 'Рост среднего чека',
      shortTitle: 'Средний чек',
      monthlyProfit: Math.round(checkGainMonthly),
      annualProfit: Math.round(checkGainMonthly * 12),
      enabled: s.enabled.check,
      summary: `+${s.levers.checkLiftPct}% к чеку без доп. трафика`,
      perOnePoint: Math.round(currentMonthlyRevenue * 0.01 * margin),
      effort: 'Допродажа и комбо-пакеты прямо на кассе',
    },
    {
      id: 'referral',
      title: 'Управляемый сарафан',
      shortTitle: 'Сарафан',
      monthlyProfit: Math.round(referralGainMonthly),
      annualProfit: Math.round(referralGainMonthly * 12),
      enabled: s.enabled.referral,
      summary: `+${Math.round(extraReferralClients)} клиентов по рекомендациям в месяц`,
      perOnePoint: Math.round(s.clients * 0.01 * s.avgCheck * margin),
      effort: 'Механика рекомендации после удачного визита',
    },
    {
      id: 'leads',
      title: 'Спасение потерянных заявок',
      shortTitle: 'Заявки',
      monthlyProfit: Math.round(leadsGainMonthly),
      annualProfit: Math.round(leadsGainMonthly * 12),
      enabled: s.enabled.leads,
      summary: `+${Math.round(recoveredLeads)} спасённых записей из уже оплаченного трафика`,
      perOnePoint: Math.round(lostLeads * 0.01 * s.avgCheck * margin),
      effort: 'Быстрый ответ и напоминание тем, кто не записался',
    },
  ];

  const totalGainMonthly = leverItems.reduce((sum, item) => sum + item.monthlyProfit, 0);
  const projectedMonthlyProfit = Math.round(currentMonthlyProfit) + totalGainMonthly;
  const growthPct = currentMonthlyProfit > 0 ? Math.round((totalGainMonthly / currentMonthlyProfit) * 100) : 0;

  const sortedByImpact = [...leverItems].sort((a, b) => b.monthlyProfit - a.monthlyProfit);
  const topLever = sortedByImpact[0];

  return {
    state: s,
    currentMonthlyRevenue: Math.round(currentMonthlyRevenue),
    currentMonthlyProfit: Math.round(currentMonthlyProfit),
    currentAnnualProfit: Math.round(currentAnnualProfit),
    totalGainMonthly,
    totalGainAnnual: totalGainMonthly * 12,
    projectedMonthlyProfit,
    projectedAnnualProfit: projectedMonthlyProfit * 12,
    growthPct,
    lostLeadsCount: Math.round(lostLeads),
    leverItems,
    topLever,
  };
}

export function encodeStateToQuery(rawState) {
  const s = normalizeState(rawState);
  const params = new URLSearchParams();
  params.set('n', s.nicheId);
  if (s.businessName.trim()) params.set('b', s.businessName.trim());
  if (s.senderName.trim()) params.set('u', s.senderName.trim());
  params.set('c', String(s.clients));
  params.set('a', String(s.avgCheck));
  params.set('m', String(s.marginPct));
  params.set('r', String(s.repeatRatePct));
  params.set('v', String(s.visitsPerYear));
  params.set('f', String(s.referralRatePct));
  params.set('l', String(s.leadLossPct));
  params.set('lr', String(s.levers.repeatLiftPct));
  params.set('lc', String(s.levers.checkLiftPct));
  params.set('lf', String(s.levers.referralLiftPct));
  params.set('ll', String(s.levers.leadRecoveryPct));
  const mask = [s.enabled.repeat, s.enabled.check, s.enabled.referral, s.enabled.leads]
    .map((flag) => (flag ? '1' : '0'))
    .join('');
  params.set('e', mask);
  return params.toString();
}

export function decodeStateFromQuery(search, fallbackState) {
  const params = new URLSearchParams(search);
  if (!params.has('c') && !params.has('n')) return null;
  const mask = params.get('e') || '1111';
  return normalizeState({
    ...fallbackState,
    nicheId: params.get('n') || fallbackState.nicheId,
    businessName: params.get('b') ?? fallbackState.businessName,
    senderName: params.get('u') ?? fallbackState.senderName,
    clients: params.get('c') ?? fallbackState.clients,
    avgCheck: params.get('a') ?? fallbackState.avgCheck,
    marginPct: params.get('m') ?? fallbackState.marginPct,
    repeatRatePct: params.get('r') ?? fallbackState.repeatRatePct,
    visitsPerYear: params.get('v') ?? fallbackState.visitsPerYear,
    referralRatePct: params.get('f') ?? fallbackState.referralRatePct,
    leadLossPct: params.get('l') ?? fallbackState.leadLossPct,
    enabled: {
      repeat: mask[0] !== '0',
      check: mask[1] !== '0',
      referral: mask[2] !== '0',
      leads: mask[3] !== '0',
    },
    levers: {
      repeatLiftPct: params.get('lr') ?? fallbackState.levers.repeatLiftPct,
      checkLiftPct: params.get('lc') ?? fallbackState.levers.checkLiftPct,
      referralLiftPct: params.get('lf') ?? fallbackState.levers.referralLiftPct,
      leadRecoveryPct: params.get('ll') ?? fallbackState.levers.leadRecoveryPct,
    },
  });
}

const RUB_FORMATTER = new Intl.NumberFormat('ru-RU');

export function formatRub(value) {
  return `${RUB_FORMATTER.format(Math.round(value))} ₽`;
}
