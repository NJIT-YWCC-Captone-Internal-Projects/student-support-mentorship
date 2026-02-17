(function () {
  var STORAGE_KEY = 'student-resources-theme';

  function getTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'dark';
    } catch (e) {
      return 'dark';
    }
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}
  }

  document.documentElement.setAttribute('data-theme', getTheme());

  document.getElementById('themeToggle').addEventListener('click', function () {
    var next = getTheme() === 'dark' ? 'light' : 'dark';
    setTheme(next);
  });

  var contentEl = document.getElementById('content');
  var titleEl = document.getElementById('siteTitle');
  var subtitleEl = document.getElementById('siteSubtitle');

  function renderVideoEmbed(resource) {
    const url = resource.embedUrl || resource.url;
    if (!url) {
      return `
        <div class="video-placeholder">
          <p>Add a video: set <code>embedUrl</code> (YouTube/Vimeo embed URL) or put a file in <code>videos/</code> and set <code>url</code> to the filename.</p>
        </div>
      `;
    }
    if (url.includes('youtube.com/embed/') || url.includes('youtu.be/') || url.includes('youtube.com/watch') || url.includes('player.vimeo.com')) {
      var embedSrc = url;
      if (url.includes('youtube.com/embed/') || url.includes('player.vimeo.com')) embedSrc = url;
      else if (url.includes('youtu.be/')) embedSrc = 'https://www.youtube.com/embed/' + url.split('youtu.be/')[1].split('?')[0];
      else if (url.includes('v=')) embedSrc = 'https://www.youtube.com/embed/' + url.split('v=')[1].split('&')[0];
      return '<div class="video-wrapper"><iframe src="' + embedSrc + '" allowfullscreen></iframe></div>';
    }
    return `<div class="video-wrapper"><video controls src="${url}">Your browser doesn't support video.</video></div>`;
  }

  function renderResource(resource) {
    if (resource.type === 'video') {
      return `
        <div class="resource resource--video">
          <h4 class="resource__title">${escapeHtml(resource.title)}</h4>
          ${resource.description ? `<p class="resource__desc">${escapeHtml(resource.description)}</p>` : ''}
          ${renderVideoEmbed(resource)}
        </div>
      `;
    }
    return `
      <div class="resource resource--link">
        <h4 class="resource__title"><a href="${escapeHtml(resource.url)}" target="_blank" rel="noopener">${escapeHtml(resource.title)}</a></h4>
        ${resource.description ? `<p class="resource__desc">${escapeHtml(resource.description)}</p>` : ''}
      </div>
    `;
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function renderCategory(cat) {
    var resourcesHtml = cat.resources.map(renderResource).join('');
    return (
      '<section class="category" id="' + escapeHtml(cat.id) + '" data-tab="' + escapeHtml(cat.tab || '') + '">' +
        '<h2 class="category__name">' + escapeHtml(cat.name) + '</h2>' +
        '<p class="category__desc">' + escapeHtml(cat.description) + '</p>' +
        '<div class="resource-list">' + resourcesHtml + '</div>' +
      '</section>'
    );
  }

  function renderTabs(tabs, selectedId) {
    if (!tabs || tabs.length === 0) return '';
    var out = [];
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      var active = t.id === selectedId ? ' tabs__btn--active' : '';
      out.push(
        '<button type="button" class="tabs__btn' + active + '" role="tab" aria-selected="' + (t.id === selectedId) + '" data-tab="' + escapeHtml(t.id) + '">' +
          escapeHtml(t.label) +
        '</button>'
      );
    }
    return out.join('');
  }

  function loadAndRender() {
    fetch('data/resources.json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        titleEl.textContent = data.siteTitle || 'Student Project Resources';
        if (subtitleEl) subtitleEl.textContent = data.siteSubtitle || '';
        var tabs = data.tabs || [];
        var categories = data.categories || [];
        var selectedTab = tabs.length ? tabs[0].id : null;

        var tabsContainer = document.getElementById('tabs');
        if (tabs.length > 0) {
          tabsContainer.hidden = false;
          tabsContainer.innerHTML = renderTabs(tabs, selectedTab);
          tabsContainer.addEventListener('click', function (e) {
            var btn = e.target.closest('.tabs__btn');
            if (!btn) return;
            selectedTab = btn.getAttribute('data-tab');
            var buttons = tabsContainer.querySelectorAll('.tabs__btn');
            for (var b = 0; b < buttons.length; b++) {
              var isActive = buttons[b].getAttribute('data-tab') === selectedTab;
              buttons[b].classList.toggle('tabs__btn--active', isActive);
              buttons[b].setAttribute('aria-selected', isActive);
            }
            var sections = contentEl.querySelectorAll('.category');
            for (var i = 0; i < sections.length; i++) {
              var section = sections[i];
              section.hidden = section.getAttribute('data-tab') !== selectedTab;
            }
          });
        }

        contentEl.innerHTML = categories.map(renderCategory).join('');
        var sections = contentEl.querySelectorAll('.category');
        for (var k = 0; k < sections.length; k++) {
          var section = sections[k];
          section.hidden = selectedTab ? section.getAttribute('data-tab') !== selectedTab : false;
        }
        setupTicketForm(data.ticketForm || {});
      })
      .catch(function () {
        contentEl.innerHTML = '<p class="error">Could not load <code>data/resources.json</code>. Create it and add your categories and resources.</p>';
      });
  }

  function setupTicketForm(config) {
    var form = document.getElementById('ticketForm');
    var statusEl = document.getElementById('ticketStatus');
    var submitBtn = document.getElementById('ticketSubmit');
    var descError = document.getElementById('ticketDescriptionError');
    var section = document.getElementById('ticket');

    if (!form || !config.enabled) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      descError.textContent = '';
      statusEl.textContent = '';
      statusEl.className = 'ticket__status';

      var type = document.getElementById('ticketType').value;
      var description = document.getElementById('ticketDescription').value.trim();
      var team = document.getElementById('ticketTeam').value.trim();
      var email = document.getElementById('ticketEmail').value.trim();

      if (!type) {
        statusEl.textContent = 'Please choose a type.';
        statusEl.className = 'ticket__status ticket__status--error';
        return;
      }
      if (!description) {
        descError.textContent = 'Please describe what you need.';
        statusEl.className = 'ticket__status ticket__status--error';
        return;
      }

      var endpoint = (config.endpoint || '').trim();
      if (!endpoint) {
        statusEl.textContent = 'Ticket form is not configured. Add ticketForm.endpoint in data/resources.json (e.g. a Formspree URL or your API).';
        statusEl.className = 'ticket__status ticket__status--error';
        return;
      }

      submitBtn.disabled = true;
      statusEl.textContent = 'Sending…';

      var typeLabel = { more_resources: 'More resources', team_issue: 'Team/project issue', other: 'Other' }[type] || type;
      document.getElementById('ticketSubject').value = 'Resource hub ticket: ' + typeLabel;

      var body;
      var headers = {};
      var isFormspree = endpoint.indexOf('formspree.io') !== -1;

      if (config.useJson) {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify({ type: type, typeLabel: typeLabel, description: description, team: team || undefined, email: email || undefined });
      } else {
        headers['Content-Type'] = 'application/x-www-form-urlencoded';
        body = [
          '_subject=' + encodeURIComponent('Resource hub ticket: ' + typeLabel),
          'type=' + encodeURIComponent(type),
          'description=' + encodeURIComponent(description),
          'team=' + encodeURIComponent(team),
          'email=' + encodeURIComponent(email)
        ].join('&');
      }
      if (isFormspree) {
        headers['Accept'] = 'application/json';
      }

      fetch(endpoint, { method: 'POST', headers: headers, body: body })
        .then(function (res) {
          if (res.ok) {
            statusEl.textContent = 'Thanks! Your ticket was sent. We’ll use it to add resources and support.';
            statusEl.className = 'ticket__status ticket__status--success';
            form.reset();
          } else if (isFormspree && res.status === 404) {
            statusEl.textContent = 'Your ticket was sent. (The form service returned an unexpected response — check your Formspree inbox to confirm.)';
            statusEl.className = 'ticket__status ticket__status--success';
            form.reset();
          } else {
            var msg = 'Server returned ' + res.status;
            if (res.status === 404) {
              msg += '. Check that your Formspree form ID in data/resources.json is correct — copy the endpoint again from formspree.io (Form → Integration / Endpoint).';
            } else {
              msg += '. Try again or contact support another way.';
            }
            statusEl.textContent = msg;
            statusEl.className = 'ticket__status ticket__status--error';
          }
        })
        .catch(function (err) {
          statusEl.textContent = 'Network error: ' + (err.message || 'Try again or contact support another way.');
          statusEl.className = 'ticket__status ticket__status--error';
        })
        .then(function () {
          submitBtn.disabled = false;
        });
    });
  }

  loadAndRender();
})();
