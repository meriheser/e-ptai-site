// Copy protection (owner 25.12.2026): page text and pictures cannot be selected, copied, dragged or saved from the menu.
// Form fields and e-mail links stay usable. Not loaded on the legal pages: visitors may keep those texts.
// ponytail: this stops ordinary copying only; whoever reads the page source still can, no website can prevent that.
(function(){var d=document,serbest=function(e){return e.target.closest&&e.target.closest('input,textarea,select,a[href^="mailto:"]')};
d.documentElement.classList.add('koru');
['copy','cut','contextmenu','dragstart','selectstart'].forEach(function(n){d.addEventListener(n,function(e){if(!serbest(e))e.preventDefault()},true)});
// a copy of the site on someone else's address, or our page inside someone else's frame, leads back to the real site
var h=location.hostname;if(!/(^|\.)e-ptai\.com$|^localhost$|^[\d.]+$|\.translate\.goog$/.test(h))location.replace('https://www.e-ptai.com/');
else if(top!==self&&/e-ptai\.com$/.test(h))d.documentElement.style.display='none'})();
