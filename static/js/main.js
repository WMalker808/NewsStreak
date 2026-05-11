/* NewStreaks — main.js */

const G = {
  navy:   '#052962',
  blue:   '#005689',
  blueMid:'#1d6fa4',
  red:    '#c70000',
  green:  '#4a7c59',
  yellow: '#ffd800',
  purple: '#6b4c9a',
  dim:    '#767676',
};

let clockChart = null;
let topicsChart = null;
let sectionsChart = null;

// ─── Utility ────────────────────────────────────────────────────────────────

function animateCounter(el, target, duration = 900, isDecimal = false) {
  const start = performance.now();
  const from = parseFloat(el.textContent) || 0;

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const value = from + (target - from) * ease;
    el.textContent = isDecimal ? value.toFixed(1) : Math.round(value).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function animateAllCounters(data) {
  document.querySelectorAll('.kpi-value[data-target]').forEach(el => {
    const target = parseFloat(el.dataset.target);
    const isDecimal = el.dataset.decimal === '1';
    animateCounter(el, target, 900, isDecimal);
  });

  // hero streak number
  const heroNum = document.querySelector('.streak-hero-number');
  if (heroNum) {
    animateCounter(heroNum, parseInt(heroNum.dataset.target), 1200);
  }
}

// ─── Calendar heatmap ────────────────────────────────────────────────────────

function renderCalendar(calendarData, currentStreak) {
  const grid = document.getElementById('streak-calendar');
  if (!grid) return;
  grid.innerHTML = '';

  const today = new Date();
  const tooltip = document.createElement('div');
  tooltip.className = 'cal-tooltip';
  document.body.appendChild(tooltip);

  calendarData.forEach((day, i) => {
    const cell = document.createElement('div');
    cell.className = 'cal-day';

    if (day.read) {
      const level = Math.min(Math.ceil(day.articles / 2), 5);
      cell.classList.add(`read-${level}`);
    }

    // highlight current streak (last N days)
    if (i >= calendarData.length - currentStreak) {
      cell.classList.add('streak-day');
    }

    // today
    if (i === calendarData.length - 1) {
      cell.classList.add('today');
    }

    // tooltip
    cell.addEventListener('mouseenter', e => {
      const d = new Date(day.date);
      const label = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
      tooltip.textContent = day.read
        ? `${label} — ${day.articles} article${day.articles !== 1 ? 's' : ''}`
        : `${label} — no reading`;
      tooltip.style.opacity = '1';
    });

    cell.addEventListener('mousemove', e => {
      tooltip.style.left = (e.clientX + 12) + 'px';
      tooltip.style.top  = (e.clientY - 28) + 'px';
    });

    cell.addEventListener('mouseleave', () => {
      tooltip.style.opacity = '0';
    });

    grid.appendChild(cell);
  });
}

// ─── Charts ──────────────────────────────────────────────────────────────────

Chart.defaults.font.family = "'Libre Franklin', 'Helvetica Neue', Arial, sans-serif";
Chart.defaults.color = G.dim;

function buildClockChart(hourData) {
  const ctx = document.getElementById('clock-chart');
  if (!ctx) return;

  const labels = hourData.map((_, i) => {
    if (i === 0) return '12am';
    if (i === 12) return '12pm';
    if (i < 12) return `${i}am`;
    return `${i - 12}pm`;
  });

  const maxVal = Math.max(...hourData);

  if (clockChart) clockChart.destroy();

  clockChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data: hourData,
        backgroundColor: hourData.map(v => {
          const intensity = v / maxVal;
          return `rgba(5, 41, 98, ${0.15 + intensity * 0.85})`;
        }),
        borderWidth: 0,
        borderRadius: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.parsed.y} articles`,
          },
          backgroundColor: G.navy,
          padding: 8,
          cornerRadius: 3,
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            maxRotation: 0,
            autoSkip: true,
            maxTicksLimit: 8,
            font: { size: 10 },
          },
        },
        y: {
          grid: { color: '#f0f0f0' },
          ticks: { font: { size: 10 }, maxTicksLimit: 5 },
          border: { display: false },
        },
      },
    },
  });
}

function buildTopicsChart(tagsData) {
  const ctx = document.getElementById('topics-chart');
  if (!ctx) return;

  const labels = tagsData.map(t => t.tag);
  const values = tagsData.map(t => t.count);
  const maxVal = Math.max(...values);

  const colors = [G.navy, G.blue, G.green, G.purple, G.blueMid, G.red, '#b07030'];

  if (topicsChart) topicsChart.destroy();

  topicsChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: colors.slice(0, labels.length),
        borderWidth: 0,
        borderRadius: 3,
      }],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: { label: ctx => ` ${ctx.parsed.x.toLocaleString()} articles` },
          backgroundColor: G.navy,
          padding: 8,
          cornerRadius: 3,
        },
      },
      scales: {
        x: {
          grid: { color: '#f0f0f0' },
          ticks: { font: { size: 10 }, maxTicksLimit: 5 },
          border: { display: false },
        },
        y: {
          grid: { display: false },
          ticks: { font: { size: 12, weight: '500' }, color: G.navy },
        },
      },
    },
  });
}

function buildSectionsChart(sectionsData) {
  const ctx = document.getElementById('sections-chart');
  if (!ctx) return;

  const labels = sectionsData.map(s => s.section);
  const values = sectionsData.map(s => s.count);
  const colors = sectionsData.map(s => s.color);

  if (sectionsChart) sectionsChart.destroy();

  sectionsChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: colors,
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverBorderWidth: 3,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '62%',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const pct = Math.round(ctx.parsed / total * 100);
              return ` ${ctx.label}: ${pct}%`;
            },
          },
          backgroundColor: G.navy,
          padding: 8,
          cornerRadius: 3,
        },
      },
    },
  });

  // custom legend
  const legend = document.getElementById('sections-legend');
  if (legend) {
    legend.innerHTML = sectionsData.map((s, i) => {
      const total = values.reduce((a, b) => a + b, 0);
      const pct = Math.round(s.count / total * 100);
      return `
        <div class="legend-item">
          <span class="legend-dot" style="background:${s.color}"></span>
          <span>${s.section} <strong>${pct}%</strong></span>
        </div>`;
    }).join('');
  }
}

// ─── Period toggle ────────────────────────────────────────────────────────────

function updateKPIs(data) {
  const map = {
    'kpi-articles': { val: data.total_articles },
    'kpi-streak':   { val: data.current_streak },
    'kpi-hours':    { val: data.reading_hours },
    'kpi-avg':      { val: data.avg_per_day, decimal: true },
  };

  Object.entries(map).forEach(([id, cfg]) => {
    const el = document.getElementById(id);
    if (el) animateCounter(el, cfg.val, 600, !!cfg.decimal);
  });
}

function setupPeriodTabs() {
  document.querySelectorAll('.period-tab').forEach(tab => {
    tab.addEventListener('click', async () => {
      document.querySelectorAll('.period-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const period = tab.dataset.period;
      try {
        const res = await fetch(`/api/stats?period=${period}`);
        const data = await res.json();

        updateKPIs(data);
        buildClockChart(data.reading_by_hour);
        buildTopicsChart(data.top_tags);
        buildSectionsChart(data.top_sections);
      } catch (e) {
        console.error('Failed to fetch stats', e);
      }
    });
  });
}

// ─── Share button ─────────────────────────────────────────────────────────────

function setupShareButton() {
  const btn = document.getElementById('share-btn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const streak = window.READER_DATA.current_streak;
    const text = `I'm on a ${streak}-day Guardian reading streak! #NewStreaks #TheGuardian`;

    if (navigator.share) {
      navigator.share({ text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => {
        btn.textContent = 'Copied to clipboard!';
        setTimeout(() => { btn.textContent = 'Share your streak'; }, 2000);
      });
    }
  });
}

// ─── Init ─────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  const reader = window.READER_DATA;
  const data   = window.INITIAL_DATA;

  animateAllCounters(data);
  renderCalendar(reader.streak_calendar, reader.current_streak);
  buildClockChart(data.reading_by_hour);
  buildTopicsChart(data.top_tags);
  buildSectionsChart(data.top_sections);
  setupPeriodTabs();
  setupShareButton();
});
