const svg = '<svg class="proto-dots" viewBox="0 0 6 6" fill="currentColor" aria-hidden="true"><rect rx="1" width="2" height="2"/><rect rx="1" x="3.4" y="2" width="2" height="2"/><rect rx="1" y="4" width="2" height="2"/></svg>';
document.querySelectorAll('[class*="WorkIndex-module"][class*="__item"]').forEach((b) => b.insertAdjacentHTML("afterbegin", svg));
const a = document.querySelector('[class*="SiteHeader-module"][class*="__availability"]');
if (a) a.textContent = "Open to roles · 2026";
