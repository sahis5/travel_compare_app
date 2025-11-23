document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById('search-form');
  const resultsContainer = document.getElementById('results');
  const loader = document.getElementById('loader');
  const clearBtnContainer = document.querySelector('.center-btn');
  const dropdown = document.getElementById('support-dropdown');
  const supportLink = document.getElementById('support-link');
  // script.js (append / merge)
  const BACKEND_BASE = window.BACKEND_BASE || "https://your-travel-backend-url"; // replace or set dynamically
  const TOGGLE_BTN = document.getElementById("honeypot-toggle-btn");
  const STATE_SPAN = document.getElementById("honeypot-state");

  async function refreshHoneypotState() {
    try {
      const r = await fetch(`${BACKEND_BASE}/honeypot/status`);
      const j = await r.json();
      const enabled = !!j.enabled;
      TOGGLE_BTN.textContent = enabled ? "Turn OFF" : "Turn ON";
      STATE_SPAN.textContent = enabled ? "Enabled" : "Disabled";
      TOGGLE_BTN.dataset.enabled = enabled ? "1" : "0";
    } catch (err) {
      TOGGLE_BTN.textContent = "Error";
      STATE_SPAN.textContent = "Cannot reach backend";
      console.error(err);
    }
  }

  async function toggleHoneypot() {
    const currentlyEnabled = TOGGLE_BTN.dataset.enabled === "1";
    const body = { enabled: !currentlyEnabled };
    try {
      // If you set a TOGGLE_ADMIN_KEY, send as header:
      const opts = {
        method: "POST",
        headers: { "Content-Type": "application/json" /*, "x-admin-key": "YOUR_KEY" */ },
        body: JSON.stringify(body),
      };
      const r = await fetch(`${BACKEND_BASE}/honeypot/toggle`, opts);
      const j = await r.json();
      await refreshHoneypotState();
      alert("Honeypot forwarding: " + (j.enabled ? "ON" : "OFF"));
    } catch (err) {
      console.error(err);
      alert("Toggle failed: " + (err?.message || err));
    }
  }

TOGGLE_BTN?.addEventListener("click", toggleHoneypot);
refreshHoneypotState();
// optionally poll every 10s:
// setInterval(refreshHoneypotState, 10000);

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const from = document.getElementById('from').value.trim();
    const to = document.getElementById('to').value.trim();

    loader.style.display = 'block';
    resultsContainer.innerHTML = '';
    clearBtnContainer.classList.add('hidden');

    fetch(`https://travel-compare-backend.onrender.com/compare?from=${from}&to=${to}`)
      .then(res => res.json())
      .then(data => {
        loader.style.display = 'none';
        resultsContainer.innerHTML = '';
        clearBtnContainer.classList.remove('hidden');

        const results = data.results;
        if (!results || results.length === 0) {
          resultsContainer.innerHTML = '<p>No results found.</p>';
          return;
        }

        results.forEach((entry, index) => {
          const card = document.createElement('div');
          card.className = 'card';
          card.innerHTML = `
            <h3>${entry.provider}</h3>
            <div class="details">
              <span><strong>Mode:</strong> ${entry.mode}</span>
              <span><strong>Price:</strong> ₹${entry.price}</span>
              <span><strong>Duration:</strong> ${entry.time}</span>
            </div>
          `;
          // Add staggered animation delay
          card.style.animationDelay = `${index * 0.15}s`;
          resultsContainer.appendChild(card);
        });
      })
      .catch(() => {
        loader.style.display = 'none';
        resultsContainer.innerHTML = '<p>Error fetching results.</p>';
      });
  });

  document.getElementById('clear-btn').addEventListener('click', () => {
    resultsContainer.innerHTML = '';
    clearBtnContainer.classList.add('hidden');
  });

  supportLink.addEventListener('click', function (e) {
    e.stopPropagation();
    dropdown.classList.toggle('open');
  });

  window.addEventListener('click', () => {
    dropdown.classList.remove('open');
  });

  document.getElementById('email-us').addEventListener('click', function (e) {
    e.stopPropagation();
    window.location.href = 'mailto:sahisnp@gmail.com';
  });

  document.getElementById('linkedin-us').addEventListener('click', function (e) {
    e.stopPropagation();
    window.open('https://www.linkedin.com/in/mohammed-sahis-n-p-b08141227', '_blank');
  });
});
