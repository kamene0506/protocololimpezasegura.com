(function () {
  const data = window.memberAreaData;
  if (!data) return;

  const state = {
    activeScreen: 'home',
    loggedIn: localStorage.getItem('member-area-auth') === 'true'
  };

  const loginScreen = document.getElementById('loginScreen');
  const appShell = document.getElementById('appShell');
  const loginForm = document.getElementById('loginForm');
  const accountName = document.getElementById('accountName');
  const accountEmail = document.getElementById('accountEmail');
  const courseVideo = document.getElementById('courseVideo');
  const giftPopup = document.getElementById('giftPopup');
  const logoutModal = document.getElementById('logoutModal');

  function createCard(item) {
    const button = document.createElement(item.locked ? 'a' : 'button');
    button.className = 'content-card';
    button.innerHTML = `
      <div class="content-card__media" style="background-image:url('${item.image}')"></div>
      <div class="content-card__footer"><strong>${item.title}</strong></div>
      ${item.locked ? '<div class="content-card__overlay"><div class="content-card__lock">🔒</div></div>' : ''}
    `;

    if (item.locked) {
      button.href = item.checkoutUrl;
      button.target = '_blank';
      button.rel = 'noreferrer';
      button.setAttribute('aria-label', `${item.title} bloqueado`);
    } else {
      button.type = 'button';
      button.setAttribute('aria-label', item.title);
      button.addEventListener('click', () => setActiveScreen('course'));
    }

    return button;
  }

  function populateCarousel(id, items) {
    const root = document.getElementById(id);
    items.forEach((item) => root.appendChild(createCard(item)));
  }

  function createResource(item) {
    const link = document.createElement('a');
    link.className = 'resource-item';
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.innerHTML = `
      <div>
        <strong>${item.title}</strong>
        <span>${item.description}</span>
      </div>
      <span aria-hidden="true">📄</span>
    `;
    return link;
  }

  function createLesson(item) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lesson-item';
    button.innerHTML = `
      <div>
        <strong>${item.title}</strong>
        <span>${item.description}</span>
      </div>
      <span aria-hidden="true">▶</span>
    `;
    button.addEventListener('click', () => {
      courseVideo.src = item.video;
    });
    return button;
  }

  function createFaq(item, index) {
    const wrapper = document.createElement('div');
    wrapper.className = 'accordion__item';
    wrapper.innerHTML = `
      <button class="accordion__trigger" type="button" aria-expanded="false" aria-controls="faq-panel-${index}">
        <span>${item.question}</span>
        <span aria-hidden="true">+</span>
      </button>
      <div class="accordion__content" id="faq-panel-${index}">${item.answer}</div>
    `;

    const trigger = wrapper.querySelector('.accordion__trigger');
    trigger.addEventListener('click', () => {
      const open = wrapper.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(open));
      trigger.lastElementChild.textContent = open ? '−' : '+';
    });

    return wrapper;
  }

  function setActiveScreen(screen) {
    state.activeScreen = screen;
    document.querySelectorAll('.screen').forEach((section) => {
      section.classList.toggle('active', section.id === `screen-${screen}`);
    });
    document.querySelectorAll('.bottom-nav__item').forEach((item) => {
      item.classList.toggle('active', item.dataset.target === screen);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function applyAuthState() {
    loginScreen.classList.toggle('hidden', state.loggedIn);
    appShell.classList.toggle('hidden', !state.loggedIn);
    if (state.loggedIn) {
      setTimeout(() => giftPopup.classList.remove('hidden'), 900);
    }
  }

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(loginForm);
    const email = String(formData.get('email') || data.user.email);
    accountName.textContent = data.user.name;
    accountEmail.textContent = email;
    localStorage.setItem('member-area-email', email);
    localStorage.setItem('member-area-auth', 'true');
    state.loggedIn = true;
    applyAuthState();
  });

  document.querySelectorAll('.bottom-nav__item').forEach((item) => {
    item.addEventListener('click', () => setActiveScreen(item.dataset.target));
  });

  document.getElementById('notificationButton').addEventListener('click', () => {
    giftPopup.classList.remove('hidden');
  });

  document.querySelectorAll('[data-close-modal]').forEach((element) => {
    element.addEventListener('click', () => giftPopup.classList.add('hidden'));
  });

  document.getElementById('logoutButton').addEventListener('click', () => {
    logoutModal.classList.remove('hidden');
  });

  document.querySelectorAll('[data-close-logout]').forEach((element) => {
    element.addEventListener('click', () => logoutModal.classList.add('hidden'));
  });

  document.getElementById('confirmLogout').addEventListener('click', () => {
    localStorage.removeItem('member-area-auth');
    logoutModal.classList.add('hidden');
    giftPopup.classList.add('hidden');
    state.loggedIn = false;
    applyAuthState();
  });

  populateCarousel('featuredCarousel', data.featured);
  populateCarousel('releasedCarousel', data.released);
  populateCarousel('lockedCarousel', data.locked);
  data.resources.forEach((item) => document.getElementById('resourceList').appendChild(createResource(item)));
  data.lessons.forEach((item) => document.getElementById('lessonList').appendChild(createLesson(item)));
  data.attachments.forEach((item) => document.getElementById('attachmentList').appendChild(createResource(item)));
  data.faqs.forEach((item, index) => document.getElementById('faqAccordion').appendChild(createFaq(item, index)));

  const savedEmail = localStorage.getItem('member-area-email');
  if (savedEmail) {
    accountEmail.textContent = savedEmail;
    loginForm.elements.email.value = savedEmail;
  }

  applyAuthState();
})();
