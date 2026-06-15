'use strict';
// Static build for GitHub Pages. There's no server here, so the invite URLs are baked in
// (computed from the bots' client IDs) and the free-key feature — which needs the live
// server to sign keys — is shown as unavailable.
(function () {
  var cfg = {
    inviteZelper:
      'https://discord.com/oauth2/authorize?client_id=1515790951816237157&scope=bot+applications.commands&permissions=268519440',
    inviteClawy:
      'https://discord.com/oauth2/authorize?client_id=1515790577189261394&scope=bot+applications.commands&permissions=268519440',
  };

  var setHref = function (id, url) {
    var el = document.getElementById(id);
    if (el && url) {
      el.href = url;
      el.target = '_blank';
      el.rel = 'noopener';
    }
  };
  setHref('nav-invite', cfg.inviteZelper);
  setHref('hero-invite', cfg.inviteZelper);
  setHref('invite-link', cfg.inviteZelper);
  setHref('invite-zelper', cfg.inviteZelper);
  setHref('invite-clawy', cfg.inviteClawy);

  var copyBtn = document.getElementById('copy-wallet');
  if (copyBtn) {
    copyBtn.addEventListener('click', async function () {
      var el = document.getElementById('wallet-addr');
      var addr = el ? el.textContent.trim() : '';
      try {
        await navigator.clipboard.writeText(addr);
        var prev = copyBtn.textContent;
        copyBtn.textContent = 'Copied ✓';
        setTimeout(function () {
          copyBtn.textContent = prev;
        }, 1500);
      } catch (_) {
        alert('Copy failed — select the address and copy manually.');
      }
    });
  }

  var btn = document.getElementById('get-key-btn');
  if (btn) {
    btn.addEventListener('click', function () {
      var msg = document.getElementById('key-msg');
      if (msg)
        msg.textContent =
          'ℹ️ Free keys are issued by the live app, not this static page. Run the bot/website to issue keys.';
    });
  }
})();
