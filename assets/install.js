'use strict';

const link = document.getElementById('bookmarklet');
const address = document.getElementById('bookmarklet-url');
address.value = link.getAttribute('href');
address.addEventListener('focus', () => address.select());
