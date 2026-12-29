'use strict';

const link = document.getElementById('bookmarklet');
const address = document.getElementById('bookmarklet-url');
const offline = document.getElementById('bookmarklet-offline');
const bundledUrl = link.getAttribute('href');

if (location.protocol === 'https:') {
  const scriptUrl = new URL('b.js', location.href).href;
  const hostedUrl = [
    "javascript:window[Symbol.for('ua-shutdowns-bookmarklet')]?.()??",
    `fetch(${JSON.stringify(scriptUrl)},{referrerPolicy:'no-referrer',cache:'no-cache'})`,
    ".then(r=>r.ok?r.text():Promise.reject()).then(s=>Function(s)())",
    ".catch(()=>alert('UA Shutdowns: offline'))"
  ].join('');
  offline.closest('p').hidden = false;
  const updateLink = () => {
    link.href = offline.checked ? bundledUrl : hostedUrl;
    address.value = link.getAttribute('href');
  };
  offline.addEventListener('change', updateLink);
  updateLink();
} else {
  address.value = bundledUrl;
}

address.addEventListener('focus', () => address.select());
