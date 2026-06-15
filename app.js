'use strict';
// Static build for GitHub Pages: invite URLs baked in (no server). Invites are gated behind
// Terms + Privacy acceptance; the free-key feature needs the live server so it's disabled here.
(function () {
  var cfg = {
    inviteZelper:
      'https://discord.com/oauth2/authorize?client_id=1515790951816237157&scope=bot+applications.commands&permissions=268519440',
    inviteClawy:
      'https://discord.com/oauth2/authorize?client_id=1515790577189261394&scope=bot+applications.commands&permissions=268519440',
  };

  var ACCEPT_KEY = 'oc_policies_accepted_v1';
  function accepted() {
    try {
      return localStorage.getItem(ACCEPT_KEY) === '1';
    } catch (_) {
      return false;
    }
  }
  function remember() {
    try {
      localStorage.setItem(ACCEPT_KEY, '1');
    } catch (_) {}
  }

  function openGate(url) {
    var back = document.createElement('div');
    back.className = 'oc-backdrop';
    back.innerHTML =
      '<div class="oc-modal" role="dialog" aria-modal="true">' +
      '<h3>⚡ One quick step</h3>' +
      '<p class="muted">Please accept our policies before adding the bot to your server.</p>' +
      '<label class="check"><input type="checkbox" id="oc-t"> I accept the <a href="terms.html" target="_blank" rel="noopener">Terms &amp; Conditions</a></label>' +
      '<label class="check"><input type="checkbox" id="oc-p"> I accept the <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a></label>' +
      '<div class="row"><button class="btn" id="oc-go" disabled>Accept &amp; Continue</button>' +
      '<button class="btn alt" id="oc-x">Cancel</button></div>' +
      '</div>';
    document.body.appendChild(back);
    var t = back.querySelector('#oc-t');
    var p = back.querySelector('#oc-p');
    var go = back.querySelector('#oc-go');
    var close = function () {
      back.remove();
    };
    var sync = function () {
      go.disabled = !(t.checked && p.checked);
    };
    t.addEventListener('change', sync);
    p.addEventListener('change', sync);
    go.addEventListener('click', function () {
      remember();
      close();
      window.open(url, '_blank', 'noopener');
    });
    back.querySelector('#oc-x').addEventListener('click', close);
    back.addEventListener('click', function (e) {
      if (e.target === back) close();
    });
  }

  var wireInvite = function (id, url) {
    var el = document.getElementById(id);
    if (!el) return;
    if (url) el.href = url;
    el.addEventListener('click', function (e) {
      e.preventDefault();
      if (accepted()) window.open(url, '_blank', 'noopener');
      else openGate(url);
    });
  };
  wireInvite('nav-invite', cfg.inviteZelper);
  wireInvite('hero-invite', cfg.inviteZelper);
  wireInvite('invite-link', cfg.inviteZelper);
  wireInvite('invite-zelper', cfg.inviteZelper);
  wireInvite('invite-clawy', cfg.inviteClawy);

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
