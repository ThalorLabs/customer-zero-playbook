const contextForm = document.getElementById('context-form');
const summaryEl = document.getElementById('summary');
const planEl = document.getElementById('plan');
const scriptsEl = document.getElementById('scripts');
const trackerForm = document.getElementById('tracker-form');
const trackerTableBody = document.querySelector('#tracker-table tbody');
const subscribeForm = document.getElementById('subscribe-form');
const subscribeStatus = document.getElementById('subscribe-status');
const resetBtn = document.getElementById('reset-btn');

const TRACKER_KEY = 'czp-tracker-v1';
let trackerData = loadTracker();
renderTracker();

contextForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(contextForm);
  const context = Object.fromEntries(formData);
  context.convos = Number(context.convos || 0);
  context.acv = Number(context.acv || 0);

  renderSummary(context);
  renderPlan(context);
  renderScripts(context);
});

contextForm.addEventListener('reset', () => {
  setTimeout(() => {
    summaryEl.innerHTML = '';
    planEl.innerHTML = '';
    scriptsEl.innerHTML = '';
  }, 0);
});

trackerForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(trackerForm);
  const entry = {
    id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
    contact: formData.get('contact'),
    stage: formData.get('stage'),
    notes: formData.get('notes') || ''
  };
  trackerData.unshift(entry);
  persistTracker();
  renderTracker();
  trackerForm.reset();
});

subscribeForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  subscribeStatus.textContent = 'Saving...';
  const payload = Object.fromEntries(new FormData(subscribeForm));
  try {
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Subscription failed');
    subscribeStatus.textContent = 'Got it. We will send the next drop.';
    subscribeForm.reset();
  } catch (error) {
    subscribeStatus.textContent = 'Something went wrong. Try again?';
  }
});

function renderSummary(context) {
  summaryEl.innerHTML = '';
  const conversionRate = 0.2;
  const trialsTarget = Math.max(2, Math.ceil(1 / conversionRate));
  const discoveryCalls = trialsTarget * 3;
  const outreachPerDay = Math.max(5, Math.round((discoveryCalls * 2) / 4));

  const summary = [
    {
      label: 'North star',
      value: `${context.product || 'Your product'} proves ${context.promise || 'your promise'} for ${context.persona || 'target buyers'}`,
      note: context.pain ? `Anchor every touchpoint on "${context.pain}".` : ''
    },
    {
      label: 'Math to win',
      value: `${discoveryCalls} convos → ${trialsTarget} concierge trials → 1 paid (${formatCurrency(context.acv)})`,
      note: `${outreachPerDay} targeted outreaches / day keeps the loop alive.`
    },
    {
      label: 'Blocker to break',
      value: blockerNarrative(context.blocker),
      note: channelTip(context.channel)
    },
    {
      label: 'Cadence',
      value: 'Daily ship log + Friday evidence drop',
      note: 'Mon-Tue outreach, Wed research, Thu builds, Fri share proof.'
    }
  ];

  summary.forEach((card) => {
    const div = document.createElement('div');
    div.className = 'summary-card';
    div.innerHTML = `
      <p class="label">${card.label}</p>
      <h3>${card.value}</h3>
      <p>${card.note}</p>
    `;
    summaryEl.appendChild(div);
  });
}

function renderPlan(context) {
  planEl.innerHTML = '';
  const weeks = [
    {
      title: 'Week 1 · Signal sprint',
      bullets: [
        `Ship one "reason to believe" artifact (loom, dashboard, teardown) tied to ${context.pain || 'the core pain'}.`,
        'Run 5 intercept calls to pressure-test language (aim for emotional words).',
        `Block 90 minutes daily for ${context.channel === 'community' ? 'community replies + DM pivots' : 'targeted outreach and follow-ups'}.`
      ]
    },
    {
      title: 'Week 2 · Offer lab',
      bullets: [
        'Convert the best conversations into concierge-style pilots with a paid success milestone.',
        `Co-design acceptance criteria with the buyer (${context.promise || 'your promise'}).`,
        'Publish a living FAQ that answers every objection verbatim.'
      ]
    },
    {
      title: 'Week 3 · Proof stacking',
      bullets: [
        'Document 2 quantified outcomes (screenshots, before/after metrics, quotes).',
        'Host a 20-min office hour to narrate what changed for early users.',
        'Record a 90-second win story and push it to your outreach list within 24 hours.'
      ]
    },
    {
      title: 'Week 4 · Close + amplify',
      bullets: [
        'Tighten pricing (anchor on delivered outcome, add fast-start incentive).',
        'Ask every happy pilot for a forwardable blurb + warm intro.',
        'Package the first case study and re-loop prospects that said "not yet".'
      ]
    }
  ];

  weeks.forEach((week) => {
    const card = document.createElement('div');
    card.className = 'week-card';
    card.innerHTML = `<h3>${week.title}</h3>`;
    const list = document.createElement('ul');
    week.bullets.forEach((bullet) => {
      const li = document.createElement('li');
      li.textContent = bullet;
      list.appendChild(li);
    });
    card.appendChild(list);
    planEl.appendChild(card);
  });
}

function renderScripts(context) {
  scriptsEl.innerHTML = '';
  const scripts = [
    {
      title: 'Outreach DM / email',
      content: `Hey ${context.persona || 'operator'},
I keep hearing ${context.pain || 'people describe a painful workflow'}. Built ${context.product || 'our product'} to ${context.promise || 'remove that'}. Running 2-week concierge pilots where we personally deliver the outcome + share the learnings with you even if you don’t buy. Want to see if your team is a fit?`
    },
    {
      title: 'Discovery spine',
      content: `1. Walk me through the last time ${context.pain || 'this problem'} flared up.
2. Who felt it the most? How did they try to solve it?
3. What would make you pull budget in February to kill it?
4. If we hand you ${context.promise || 'the promised value'} in 14 days, what has to be true?
5. What would make this a no-brainer renewal?`
    },
    {
      title: 'Experiment stack',
      content: `• Concierge trial with clear success metric + $${Math.max(context.acv / 10, 200).toFixed(0)} fast-start credit.
• Loom "narrated tear-down" of their workflow with redlines + fix offer.
• Shared dashboard that auto-updates progress so stakeholders feel movement.
• Friday evidence email: "Here’s what we shipped / learned / blocked".`
    }
  ];

  scripts.forEach((script) => {
    const card = document.createElement('div');
    card.className = 'script-card';
    card.innerHTML = `<h3>${script.title}</h3><pre>${script.content}</pre>`;
    scriptsEl.appendChild(card);
  });
}

function blockerNarrative(blocker) {
  switch (blocker) {
    case 'budget':
      return 'Frame it as a revenue or cost insurance play; lead with fast ROI.';
    case 'noise':
      return 'Make it a "replace 3 tabs" narrative with hard before/after.';
    case 'timing':
      return 'Create urgency via calendar moments (board, renewals, launches).';
    case 'other':
      return 'Document every objection verbatim, then reply publicly with evidence.';
    default:
      return 'Stack trust via social proof + put a guarantee behind the pilot.';
  }
}

function channelTip(channel) {
  const tips = {
    email: 'Use 3-line emails with a PS linking to your latest proof piece.',
    dm: 'Drop value first (mini audit, teardown clip) before asking for time.',
    community: 'Summarise learnings in public, invite DMs for backstage detail.',
    events: 'Book 15-min coffee chats and show real artifacts from pilots.'
  };
  return tips[channel] || 'Keep receipts, share them fast.';
}

function formatCurrency(value) {
  if (!value || Number.isNaN(value)) return '$1k+';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

function loadTracker() {
  try {
    return JSON.parse(localStorage.getItem(TRACKER_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function persistTracker() {
  localStorage.setItem(TRACKER_KEY, JSON.stringify(trackerData));
}

function renderTracker() {
  trackerTableBody.innerHTML = '';
  if (!trackerData.length) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 4;
    cell.textContent = 'No leads yet. Add one above.';
    row.appendChild(cell);
    trackerTableBody.appendChild(row);
    return;
  }

  trackerData.forEach((entry) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${entry.contact}</td>
      <td><span class="stage-pill">${entry.stage}</span></td>
      <td>${entry.notes || ''}</td>
      <td><button class="delete-btn" data-id="${entry.id}">Remove</button></td>
    `;
    trackerTableBody.appendChild(row);
  });
}

trackerTableBody.addEventListener('click', (event) => {
  if (event.target.matches('.delete-btn')) {
    const id = event.target.dataset.id;
    trackerData = trackerData.filter((entry) => entry.id !== id);
    persistTracker();
    renderTracker();
  }
});
