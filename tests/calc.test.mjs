import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMetrics,
  decodeStateFromQuery,
  encodeStateToQuery,
  normalizeState,
} from '../src/calc.js';
import { getNicheById } from '../src/presets.js';
import { buildActionPlan, buildPartnerSummary, buildScripts } from '../src/templates.js';

function baseState(nicheId = 'beauty') {
  const niche = getNicheById(nicheId);
  return normalizeState({
    nicheId: niche.id,
    businessName: 'Линия',
    senderName: 'Анна',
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

test('calculates positive profit gain and picks strongest lever', () => {
  const metrics = calculateMetrics(baseState('beauty'));
  assert.equal(metrics.currentMonthlyRevenue, 260 * 3400);
  assert.equal(metrics.currentMonthlyProfit, Math.round(260 * 3400 * 0.42));
  assert.ok(metrics.totalGainMonthly > 0);
  assert.equal(metrics.projectedMonthlyProfit, metrics.currentMonthlyProfit + metrics.totalGainMonthly);
  assert.equal(
    metrics.topLever.monthlyProfit,
    Math.max(...metrics.leverItems.map((x) => x.monthlyProfit)),
  );
});

test('disabling all levers yields zero extra profit', () => {
  const st = baseState('clinic');
  st.enabled = { repeat: false, check: false, referral: false, leads: false };
  const metrics = calculateMetrics(st);
  assert.equal(metrics.totalGainMonthly, 0);
  assert.equal(metrics.growthPct, 0);
  assert.equal(metrics.projectedMonthlyProfit, metrics.currentMonthlyProfit);
});

test('round-trips calculation state through URL query string', () => {
  const orig = baseState('auto');
  orig.clients = 310;
  orig.avgCheck = 12400;
  orig.enabled.referral = false;

  const query = encodeStateToQuery(orig);
  const restored = decodeStateFromQuery(`?${query}`, baseState('beauty'));

  assert.equal(restored.nicheId, 'auto');
  assert.equal(restored.businessName, 'Линия');
  assert.equal(restored.clients, 310);
  assert.equal(restored.avgCheck, 12400);
  assert.equal(restored.enabled.referral, false);
  assert.equal(restored.enabled.repeat, true);
});

test('clamps out-of-range query parameters safely', () => {
  const restored = decodeStateFromQuery('?n=beauty&c=999999&m=-50&a=abc', baseState('beauty'));
  assert.equal(restored.clients, 5000);
  assert.equal(restored.marginPct, 5);
  assert.equal(restored.avgCheck, 500);
});

test('builds personalized scripts, 14-day plan and partner summary', () => {
  const niche = getNicheById('fitness');
  const metrics = calculateMetrics(baseState('fitness'));
  const scripts = buildScripts(metrics, niche);
  const plan = buildActionPlan(metrics, niche);
  const summary = buildPartnerSummary(metrics, niche, 'https://example.test/?n=fitness');

  assert.equal(scripts.length, 4);
  assert.ok(scripts[0].text.includes('Линия'));
  assert.ok(scripts[0].text.includes('Анна'));
  assert.equal(plan.length, 4);
  assert.ok(summary.includes('https://example.test/?n=fitness'));
});
