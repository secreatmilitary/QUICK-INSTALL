(() => {
  let deferredPrompt = null;
  const button = document.getElementById('qiInstallApp');
  if (!button) return;

  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const showHelp = (message) => {
    let panel = document.getElementById('qiInstallHelp');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'qiInstallHelp';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-live', 'polite');
      panel.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#0009;display:flex;align-items:center;justify-content:center;padding:20px;';
      panel.innerHTML = '<div style="max-width:380px;width:100%;background:#101d2c;color:#fff;border:1px solid #d6ad55;border-radius:18px;padding:22px;font:16px/1.5 Arial,sans-serif;box-shadow:0 15px 50px #0008"><h2 style="margin:0 0 10px;color:#d6ad55">Install QUICK INSTALL</h2><p id="qiInstallHelpText" style="margin:0 0 18px"></p><button id="qiInstallHelpClose" type="button" style="background:#d6ad55;color:#07111f;border:0;border-radius:10px;padding:11px 18px;font-weight:bold;cursor:pointer">OK</button></div>';
      document.body.appendChild(panel);
      panel.querySelector('#qiInstallHelpClose').addEventListener('click', () => panel.remove());
      panel.addEventListener('click', e => { if (e.target === panel) panel.remove(); });
    }
    panel.querySelector('#qiInstallHelpText').textContent = message;
  };

  if (isStandalone) {
    button.hidden = true;
    return;
  }
  button.hidden = false;

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    button.hidden = false;
  });

  button.addEventListener('click', async () => {
    if (deferredPrompt) {
      const promptEvent = deferredPrompt;
      deferredPrompt = null;
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice && choice.outcome === 'accepted') button.hidden = true;
      return;
    }
    if (isIOS) {
      showHelp('Kuri iPhone cyangwa iPad: fungura uru rubuga muri Safari, kanda Share, uhitemo Add to Home Screen, hanyuma ukande Add.');
    } else {
      showHelp('Chrome ntiratanga Install prompt kuri uru rubuga ubu. Reba ko uri kuri HTTPS, ko manifest.webmanifest na service-worker.js biriho, hanyuma wongere ufungure urubuga. Niba Chrome itanga Install app muri menu yayo, ushobora kuyikoresha.');
    }
  });

  window.addEventListener('appinstalled', () => {
    button.hidden = true;
    deferredPrompt = null;
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js').catch(error => console.warn('PWA service worker:', error));
    });
  }
})();
