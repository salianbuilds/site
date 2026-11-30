(function () {
  var bar = document.querySelector('.samplebar');
  if (!bar) return;

  var link = bar.querySelector('.sample-return');
  if (!link) {
    link = document.createElement('a');
    link.className = 'sample-return';
    bar.prepend(link);
  }

  var sampleRoot = location.pathname.replace(/[^/]+$/, '');
  var storageKey = 'salian-sample-return:' + sampleRoot;
  var fallback = new URL('../index.html', location.href).href;
  var destination = fallback;

  try {
    var referrer = document.referrer ? new URL(document.referrer) : null;
    var sameOrigin = referrer && referrer.origin === location.origin;
    var fromThisSample = sameOrigin && referrer.pathname.indexOf(sampleRoot) === 0;
    var stored = sessionStorage.getItem(storageKey);

    if (sameOrigin && !fromThisSample) {
      destination = referrer.href;
      sessionStorage.setItem(storageKey, destination);
    } else if (fromThisSample && stored) {
      destination = stored;
    } else if (fromThisSample) {
      destination = referrer.href;
      sessionStorage.setItem(storageKey, destination);
    } else {
      destination = fallback;
      sessionStorage.setItem(storageKey, destination);
    }
  } catch (error) {
    destination = fallback;
  }

  var returnPath = new URL(destination, location.href).pathname;
  var label = returnPath.endsWith('/demos/index.html')
    ? 'Back to all samples'
    : returnPath.indexOf('/demos/') !== -1
      ? 'Back to previous sample'
      : 'Back to main site';

  link.href = destination;
  link.textContent = label;
  link.setAttribute('aria-label', label);
  document.body.classList.add('sample-has-return');
})();
