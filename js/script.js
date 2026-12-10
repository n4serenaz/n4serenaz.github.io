// ===== Smooth scrolling for navigation links =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ===== Rule demo: shows which rule fires for one night =====
// This mirrors the rules in Report 3 (R1-R3). It is an illustration only.
const el = id => document.getElementById(id);
const inputs = ['flow', 'normal', 'nights', 'complete', 'daytime'].map(el);

function runRules() {
  const flow = Number(el('flow').value);
  const normal = Number(el('normal').value);
  const nights = Number(el('nights').value);
  const complete = el('complete').checked;
  const daytime = el('daytime').checked;

  el('flowOut').textContent = flow;
  el('normalOut').textContent = normal;
  el('nightsOut').textContent = nights;

  const E1 = flow > normal;   // overnight minimum flow above normal
  const E4 = nights >= 3;     // repeated on several recent nights
  let label, rule, action, cls;

  if (!complete) {            // R1
    label = 'Need more data'; cls = 'data';
    rule = 'Rule R1 fired: some readings are missing, so the agent does not decide.';
    action = 'Suggested action: check the meter connection and wait for complete readings.';
  } else if (E1 && E4) {      // R2
    label = 'Possible leak'; cls = 'leak';
    rule = `Rule R2 fired: overnight flow (${flow} L/h) is above normal (${normal} L/h) for ${nights} nights in a row.`;
    action = 'Suggested action: check toilets, taps, and visible pipes. (The full agent also shows a confidence level from the Bayesian network.)';
  } else if (daytime && !E1) { // R3
    label = 'No leak found'; cls = '';
    rule = 'Rule R3 fired: the spike happened during the day only and did not continue overnight, so it is likely normal use.';
    action = 'Suggested action: none. The agent keeps watching.';
  } else {
    label = 'No leak found'; cls = '';
    rule = E1
      ? `Overnight flow is above normal, but only for ${nights} night(s), which is not enough to warn yet.`
      : 'Overnight flow is at or below the normal level.';
    action = 'Suggested action: none. The agent keeps watching.';
  }

  el('resultLabel').textContent = label;
  el('resultRule').textContent = rule;
  el('resultAction').textContent = action;
  el('result').className = 'result ' + cls;
}
inputs.forEach(i => i.addEventListener('input', runRules));
runRules();

// ===== Example chart: one week of overnight flow (illustrative numbers) =====
const scenarios = {
  normal:     [3, 2, 4, 3, 2, 3, 4],
  leak:       [3, 9, 10, 9, 11, 10, 10],
  irrigation: [3, 2, 12, 3, 2, 11, 3],
};
const NORMAL_LEVEL = 5;
const canvas = el('chart');
const ctx = canvas.getContext('2d');

function drawChart(name) {
  const data = scenarios[name];
  const W = canvas.width, H = canvas.height;
  const left = 50, right = 20, top = 20, bottom = 40;
  const maxY = 14;
  const plotW = W - left - right, plotH = H - top - bottom;
  const y = v => top + plotH - (v / maxY) * plotH;

  ctx.clearRect(0, 0, W, H);
  ctx.font = '12px Poppins, sans-serif';

  // grid and y-axis labels
  for (let v = 0; v <= maxY; v += 2) {
    ctx.strokeStyle = '#e5e7eb';
    ctx.beginPath(); ctx.moveTo(left, y(v)); ctx.lineTo(W - right, y(v)); ctx.stroke();
    ctx.fillStyle = '#6b7280'; ctx.textAlign = 'right';
    ctx.fillText(v, left - 8, y(v) + 4);
  }
  ctx.save(); ctx.translate(14, top + plotH / 2); ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center'; ctx.fillText('L/h', 0, 0); ctx.restore();

  // bars
  const slot = plotW / data.length, barW = slot * 0.55;
  data.forEach((v, i) => {
    const x = left + i * slot + (slot - barW) / 2;
    ctx.fillStyle = v > NORMAL_LEVEL ? '#d97706' : '#0e7490';
    ctx.fillRect(x, y(v), barW, y(0) - y(v));
    ctx.fillStyle = '#1f2937'; ctx.textAlign = 'center';
    ctx.fillText('Night ' + (i + 1), x + barW / 2, H - bottom + 20);
  });

  // normal level line
  ctx.strokeStyle = '#1f2937'; ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.moveTo(left, y(NORMAL_LEVEL)); ctx.lineTo(W - right, y(NORMAL_LEVEL)); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#1f2937'; ctx.textAlign = 'left';
  ctx.fillText('normal level', left + 4, y(NORMAL_LEVEL) - 6);
}

document.querySelectorAll('.chip').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    drawChart(btn.dataset.scenario);
  });
});
drawChart('normal');
