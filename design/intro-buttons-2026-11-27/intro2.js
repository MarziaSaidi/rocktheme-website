const c = document.querySelector('[class*="SiteEntry-module"][class*="__choices"]');
const dots = '<svg viewBox="0 0 6 6" fill="currentColor" aria-hidden="true"><rect rx="1" width="2" height="2"/><rect rx="1" x="3.4" y="2" width="2" height="2"/><rect rx="1" y="4" width="2" height="2"/></svg>';
c?.insertAdjacentHTML("afterbegin",
  '<p class="proto-hint">Best with headphones · mute anytime</p>' +
  `<button type="button" class="proto-cta">Enter with sound${dots}</button>` +
  `<button type="button" class="proto-cta proto-quiet">Enter without sound${dots}</button>`);
