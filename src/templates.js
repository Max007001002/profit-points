import { formatRub } from './calc.js';

export function buildScripts(metrics, niche) {
  const biz = metrics.state.businessName.trim() || niche.businessDefault;
  const sender = metrics.state.senderName.trim();
  const intro = sender ? `Здравствуйте! Это ${sender} из «${biz}».` : `Здравствуйте! Пишу вам из «${biz}».`;
  const addonPrice = Math.max(300, Math.round((metrics.state.avgCheck * 0.2) / 100) * 100);

  return [
    {
      id: 'script-comeback',
      leverId: 'repeat',
      title: 'Возврат клиента, который давно не приходил',
      when: `Отправлять через ${niche.returnWindow} после последнего визита`,
      text: `${intro} Вы были у нас на «${niche.serviceExample}», хотел(а) спросить, всё ли понравилось. На этой неделе освободилось пару удобных окон, могу придержать для вас время и добавить небольшой комплимент от нас. Подсказать, какие слоты свободны?`,
    },
    {
      id: 'script-upsell',
      leverId: 'check',
      title: 'Мягкое увеличение среднего чека до визита',
      when: 'Отправлять в подтверждении записи за день до визита',
      text: `${intro} Напоминаю, что ждём вас завтра. Кстати, к вашему визиту можно добавить ${niche.addonExample} всего за ${formatRub(addonPrice)}, по времени займёт плюс 15 минут, но результат держится заметно дольше. Забронировать заодно, чтобы специалист подготовился?`,
    },
    {
      id: 'script-referral',
      leverId: 'referral',
      title: 'Запуск управляемого сарафана после удачного визита',
      when: 'Отправлять через 24 часа тем, кто оставил хорошую оценку',
      text: `${intro} Спасибо за тёплый отзыв, нам правда очень приятно. Если кто-то из друзей или коллег будет искать проверенное место для «${niche.serviceExample}», можете просто переслать им это сообщение. Для них и для вас сразу закрепим ${niche.referralGift}.`,
    },
    {
      id: 'script-lead',
      leverId: 'leads',
      title: 'Возврат заявки, которая не дошла до записи',
      when: 'Отправлять через 3–4 часа, если клиент узнал цену и замолчал',
      text: `${intro} Вы сегодня интересовались услугой «${niche.serviceExample}». Возможно, я не до конца понятно объяснил(а) по вариантам или не подошло время. Могу прислать 2 ближайших окна и коротко подсказать, с чего лучше начать без лишних переплат. Актуально?`,
    },
  ];
}

export function buildActionPlan(metrics, niche) {
  const top = metrics.topLever;
  const biz = metrics.state.businessName.trim() || niche.businessDefault;

  const focusTasks = {
    repeat: [
      {
        id: 'day1',
        day: 'День 1–2',
        title: `Выгрузить 40 клиентов «${biz}», которые не приходили больше ${niche.returnWindow}`,
        detail: 'Отсеять тех, у кого был конфликт, оставить лояльных и нейтральных клиентов.',
      },
      {
        id: 'day3',
        day: 'День 3–5',
        title: 'Отправить 20 личных сообщений без массовой рассылки',
        detail: 'Использовать шаблон возврата из соседней вкладки, зафиксировать ответы и записи в таблице.',
      },
      {
        id: 'day6',
        day: 'День 6–10',
        title: 'Встроить запись на следующий визит прямо при расчёте на кассе',
        detail: 'Перед уходом клиента предлагать конкретную дату через нужный интервал.',
      },
      {
        id: 'day11',
        day: 'День 11–14',
        title: 'Свести конверсию и подключить автоматическое напоминание',
        detail: `Ориентир по модели: +${formatRub(top.monthlyProfit)} в месяц при удержании темпа.`,
      },
    ],
    check: [
      {
        id: 'day1',
        day: 'День 1–2',
        title: 'Выбрать 2 высокомаржинальных дополнения к основной услуге',
        detail: `Например: ${niche.addonExample}. Упаковать в понятную фразу с выгодой для клиента.`,
      },
      {
        id: 'day3',
        day: 'День 3–5',
        title: 'Добавить предложение в сообщение-подтверждение за день до визита',
        detail: 'Клиенту проще сказать «да» в переписке заранее, чем принимать решение в спешке на кассе.',
      },
      {
        id: 'day6',
        day: 'День 6–10',
        title: 'Замерить долю чеков с дополнением по каждому сотруднику',
        detail: 'Разобрать 5 реальных диалогов, где клиент отказался, и упростить формулировку.',
      },
      {
        id: 'day11',
        day: 'День 11–14',
        title: 'Закрепить комбо-пакет в прайсе и карточке записи',
        detail: `Цель по расчёту: +${formatRub(top.monthlyProfit)} чистой прибыли в месяц без затрат на рекламу.`,
      },
    ],
    referral: [
      {
        id: 'day1',
        day: 'День 1–2',
        title: 'Ввести короткий опрос оценки качества на следующий день после визита',
        detail: 'Отделять довольных клиентов (9–10 баллов) от тех, кому нужно быстро исправить недочёт.',
      },
      {
        id: 'day3',
        day: 'День 3–5',
        title: 'Собрать понятную карточку-приглашение для пересылки другу',
        detail: `Закрепить двойную выгоду: ${niche.referralGift}.`,
      },
      {
        id: 'day6',
        day: 'День 6–10',
        title: 'Отправить запрос рекомендации первым 25 довольным клиентам',
        detail: 'Замерять, сколько человек переслали сообщение и сколько друзей реально записались.',
      },
      {
        id: 'day11',
        day: 'День 11–14',
        title: 'Добавить партнёрский обмен с 2 соседними неконкурирующими бизнесами',
        detail: `Ожидаемый вклад рычага: +${formatRub(top.monthlyProfit)} в месяц.`,
      },
    ],
    leads: [
      {
        id: 'day1',
        day: 'День 1–2',
        title: 'Посчитать время первого ответа на 20 последних входящих заявок',
        detail: `Сейчас теряется примерно ${metrics.lostLeadsCount} обращений в месяц из уже оплаченного трафика.`,
      },
      {
        id: 'day3',
        day: 'День 3–5',
        title: 'Внедрить правило ответа за 5 минут и повторное касание через 4 часа',
        detail: 'Использовать мягкий дожим с двумя конкретными слотами времени вместо вопроса «ну что, вы решили?».',
      },
      {
        id: 'day6',
        day: 'День 6–10',
        title: 'Разобрать причины отказов на входе (цена, нет слота, не дозвонились)',
        detail: 'Закрыть самую частую причину готовым скриптом и предложением альтернативного времени.',
      },
      {
        id: 'day11',
        day: 'День 11–14',
        title: 'Сравнить долю дошедших до визита с прошлой неделей',
        detail: `Расчётный резерв: +${formatRub(top.monthlyProfit)} чистой прибыли в месяц.`,
      },
    ],
  };

  return focusTasks[top.id] || focusTasks.repeat;
}

export function buildPartnerSummary(metrics, niche, shareUrl) {
  const biz = metrics.state.businessName.trim() || niche.businessDefault;
  const lines = [
    `Диагностика точек роста: ${biz} (${niche.name})`,
    `Текущая прибыль: ${formatRub(metrics.currentMonthlyProfit)}/мес (${formatRub(metrics.currentAnnualProfit)}/год)`,
    `Потенциал роста без доп. рекламы: +${formatRub(metrics.totalGainMonthly)}/мес (+${metrics.growthPct}%, или +${formatRub(metrics.totalGainAnnual)}/год)`,
    `Главный рычаг №1: ${metrics.topLever.title} (+${formatRub(metrics.topLever.monthlyProfit)}/мес)`,
    '',
    'Разбивка по рычагам:',
    ...metrics.leverItems
      .filter((item) => item.enabled && item.monthlyProfit > 0)
      .map((item) => `• ${item.title}: +${formatRub(item.monthlyProfit)}/мес (${item.summary})`),
    '',
    `Открыть этот расчёт: ${shareUrl}`,
  ];
  return lines.join('\n');
}
