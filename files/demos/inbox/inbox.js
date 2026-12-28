/* Enquiry inbox demo — fictional data only.
   On a real Package 3 build this list lives in a database in the
   client's name; here it is seeded sample data kept in localStorage
   so the flow can be tried without a server. Nothing is sent anywhere. */
(function () {
  'use strict';

  var STORAGE_KEY = 'salian-inbox-demo-v1';

  var SEED = [
    { id: 1, name: 'Priya Nair', business: 'Salon enquiry', phone: '98XXX XX210', message: 'Do you have a haircut slot this Saturday morning?', status: 'new', when: 'Today, 9:12 am' },
    { id: 2, name: 'Rahul Verma', business: 'Coaching enquiry', phone: '98XXX XX455', message: 'Fees for Class 10 maths batch starting January?', status: 'new', when: 'Today, 8:40 am' },
    { id: 3, name: 'Sneha Patil', business: 'Gym enquiry', phone: '97XXX XX901', message: 'Is the quarterly plan still ₹4,500? Want to join with my sister.', status: 'contacted', when: 'Yesterday, 7:05 pm' },
    { id: 4, name: 'Amit Jadhav', business: 'Clinic enquiry', phone: '96XXX XX337', message: 'Need an appointment for a dental cleaning this week.', status: 'new', when: 'Yesterday, 4:18 pm' },
    { id: 5, name: 'Kavita Rao', business: 'Salon enquiry', phone: '98XXX XX778', message: 'Bridal package price for February, please share details.', status: 'contacted', when: 'Yesterday, 11:02 am' },
    { id: 6, name: 'Vikram Singh', business: 'Coaching enquiry', phone: '99XXX XX120', message: 'Booked the free trial for Sunday. Please confirm.', status: 'done', when: 'Mon, 6:44 pm' },
    { id: 7, name: 'Ananya Iyer', business: 'Shop enquiry', phone: '97XXX XX654', message: 'Do you deliver to Nerul? Order of two gift hampers.', status: 'done', when: 'Mon, 1:30 pm' },
    { id: 8, name: 'Rohit Desai', business: 'Gym enquiry', phone: '98XXX XX009', message: 'Personal training timings in the evening?', status: 'new', when: 'Sun, 9:57 am' }
  ];

  /* Pure logic, also exercised from Node in verification. */
  function filterEnquiries(list, status, query) {
    var q = (query || '').trim().toLowerCase();
    return list.filter(function (item) {
      if (status && status !== 'all' && item.status !== status) return false;
      if (!q) return true;
      return (item.name + ' ' + item.business + ' ' + item.message).toLowerCase().indexOf(q) !== -1;
    });
  }

  function setStatus(list, id, status) {
    return list.map(function (item) {
      if (item.id !== id) return item;
      var copy = {};
      for (var k in item) copy[k] = item[k];
      copy.status = status;
      return copy;
    });
  }

  function counts(list) {
    var c = { all: list.length, new: 0, contacted: 0, done: 0 };
    list.forEach(function (item) { if (c[item.status] !== undefined) c[item.status] += 1; });
    return c;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SEED: SEED, filterEnquiries: filterEnquiries, setStatus: setStatus, counts: counts };
    return;
  }

  var listEl = document.getElementById('inbox-list');
  if (!listEl) return;
  var detailEl = document.getElementById('inbox-detail');
  var searchEl = document.getElementById('inbox-search');
  var statusEl = document.getElementById('inbox-status');

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (err) { /* fall through to seed */ }
    return SEED.slice();
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (err) { /* demo still works in memory */ }
  }

  var items = load();
  var activeStatus = 'all';
  var query = '';
  var selectedId = items.length ? items[0].id : null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function render() {
    var c = counts(items);
    document.querySelectorAll('[data-filter]').forEach(function (btn) {
      var key = btn.getAttribute('data-filter');
      btn.setAttribute('aria-pressed', key === activeStatus ? 'true' : 'false');
      var badge = btn.querySelector('[data-count]');
      if (badge) badge.textContent = c[key];
    });

    var visible = filterEnquiries(items, activeStatus, query);
    if (!visible.length) {
      listEl.innerHTML = '<li class="inbox__empty">No enquiries match. Try another filter or search.</li>';
    } else {
      listEl.innerHTML = visible.map(function (item) {
        return '<li><button type="button" class="inbox__item' + (item.id === selectedId ? ' is-on' : '') +
          '" data-open="' + item.id + '" aria-current="' + (item.id === selectedId ? 'true' : 'false') + '">' +
          '<span class="inbox__item-top"><strong>' + esc(item.name) + '</strong>' +
          '<span class="inbox__pill inbox__pill--' + item.status + '">' + item.status + '</span></span>' +
          '<span class="inbox__item-msg">' + esc(item.message) + '</span>' +
          '<span class="inbox__item-meta">' + esc(item.business) + ' · ' + esc(item.when) + '</span>' +
          '</button></li>';
      }).join('');
    }

    var current = items.filter(function (i) { return i.id === selectedId; })[0];
    if (!current) {
      detailEl.innerHTML = '<p class="inbox__empty">Pick an enquiry to read it here.</p>';
      return;
    }
    detailEl.innerHTML =
      '<p class="inbox__detail-meta">' + esc(current.business) + ' · ' + esc(current.when) + '</p>' +
      '<h2>' + esc(current.name) + '</h2>' +
      '<p class="inbox__detail-phone">' + esc(current.phone) + ' (sample number)</p>' +
      '<p class="inbox__detail-msg">' + esc(current.message) + '</p>' +
      '<div class="inbox__actions" role="group" aria-label="Mark enquiry status">' +
      ['new', 'contacted', 'done'].map(function (s) {
        return '<button type="button" data-mark="' + s + '" aria-pressed="' + (current.status === s ? 'true' : 'false') + '">Mark ' + s + '</button>';
      }).join('') +
      '</div>';
  }

  document.querySelectorAll('[data-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeStatus = btn.getAttribute('data-filter');
      render();
    });
  });

  searchEl.addEventListener('input', function () {
    query = searchEl.value;
    render();
  });

  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-open]');
    if (!btn) return;
    selectedId = Number(btn.getAttribute('data-open'));
    render();
  });

  detailEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-mark]');
    if (!btn) return;
    items = setStatus(items, selectedId, btn.getAttribute('data-mark'));
    save();
    render();
    statusEl.textContent = 'Marked as ' + btn.getAttribute('data-mark') + '. Saved in this browser only.';
  });

  document.getElementById('inbox-reset').addEventListener('click', function () {
    items = SEED.slice();
    selectedId = items[0].id;
    activeStatus = 'all';
    query = '';
    searchEl.value = '';
    try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* ignore */ }
    save();
    render();
    statusEl.textContent = 'Demo reset to the original sample enquiries.';
  });

  render();
})();
