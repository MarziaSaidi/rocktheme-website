const c = document.querySelector('[class*="SiteEntry-module"][class*="__choices"]');
const dots = '<svg viewBox="0 0 6 6" fill="currentColor" aria-hidden="true"><rect rx="1" width="2" height="2"/><rect rx="1" x="3.4" y="2" width="2" height="2"/><rect rx="1" y="4" width="2" height="2"/></svg>';
c?.insertAdjacentHTML("afterbegin",
  '<div class="proto-sound" role="group" aria-label="Sound"><span>Sound</span><button type="button" aria-pressed="true">On</button><button type="button" aria-pressed="false">Off</button></div>' +
  `<button type="button" class="proto-cta">Enter${dots}</button>`);
