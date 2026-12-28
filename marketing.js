(() => {
  'use strict';
  const pageNames = {
    '': 'home', 'index.html': 'home', 'auto-insurance.html': 'auto', 'car-buyer-insurance.html': 'auto',
    'commercial-auto-insurance.html': 'commercial-auto',
    'business-insurance.html': 'business', 'cotizacion-en-espanol.html': 'spanish',
    'referral-resources.html': 'referrals'
  };
  const filename = location.pathname.split('/').pop();
  const page = pageNames[filename] || 'other';
  const params = new URLSearchParams(location.search);
  const safeLabel = value => /^[a-z][a-z0-9_-]{0,59}$/i.test(value || '') && !/\d{6}/.test(value) ? value : '';
  const source = safeLabel(params.get('utm_source'));
  const campaign = safeLabel(params.get('utm_campaign'));
  const medium = safeLabel(params.get('utm_medium'))?.toLowerCase();
  const directories = new Set(['doineedaninsurancebroker','fairlyinsured','pageonepartner','nearspotusa','cylex','insurancequotetoday','yp','yellowpages','trusoro']);
  const hasCampaign = !!source && source.toLowerCase() !== 'website';
  let host = '';
  try { host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ''; } catch {}
  const internal = host === location.hostname;
  const fromSearch = /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com|yandex\.[a-z.]+)$/.test(host);
  const freshChannel = medium === 'directory' || directories.has(source.toLowerCase()) ? 'directory'
    : medium === 'referral' ? 'referral' : medium === 'organic' || fromSearch ? 'search'
    : hasCampaign ? 'campaign' : host && !internal ? 'other' : 'direct';
  let attributedSource = source || (fromSearch ? 'search' : host && !internal ? 'referral' : 'Website');
  let attributedCampaign = campaign;
  let channel = freshChannel;
  const key = 'action-insurance-referral';
  try {
    const prior = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (hasCampaign || fromSearch || (host && !internal)) {
      sessionStorage.setItem(key, JSON.stringify({source:attributedSource,campaign:attributedCampaign,channel}));
    } else if (internal && prior && safeLabel(prior.source) && ['search','directory','referral','campaign','other'].includes(prior.channel)) {
      attributedSource = prior.source;
      attributedCampaign = safeLabel(prior.campaign);
      channel = prior.channel;
    }
  } catch {}
  const pageLabel = filename === 'car-buyer-insurance.html' ? 'car-buyer' : page === 'home' ? 'quote' : page;
  const detail = safeLabel((attributedCampaign ? pageLabel+'-'+attributedCampaign : pageLabel).slice(0,60)) || pageLabel;
  const attribution = attributedSource + ' / ' + detail;
  document.querySelectorAll('input[name="Campaign Source"]').forEach(input => { input.value = attribution; });
  const report = event => {
    try {
      fetch('https://action-insurance-cloud.oakenbug2.chatgpt.site/marketing-event', {
        method:'POST', mode:'no-cors', credentials:'omit', keepalive:true,
        headers:{'Content-Type':'text/plain'},
        body:JSON.stringify({page,channel,event})
      }).catch(() => {});
    } catch {}
  };
  report('page_view');
  let started = false;
  const start = () => { if (!started) { started=true; report('quote_start'); } };
  document.querySelectorAll('form[action="https://action-insurance-cloud.oakenbug2.chatgpt.site/quote-request"]').forEach(form => {
    form.addEventListener('focusin', start, {once:true});
    form.addEventListener('submit', start, {once:true});
  });
})();
