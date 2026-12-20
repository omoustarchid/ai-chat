// agent.js
(function () {
  'use strict';

  const GUARD = Symbol.for('sawalif.agent.loaded');
  if (window[GUARD]) return;
  window[GUARD] = true;

  const TIMEOUT_MS = 150000;
  const TIMEOUT = Symbol('agent-timeout');

  let cachedAgent = null;
  let cachedConfig = null;
  let running = false;
  let lastCommand = '';
  let lastStatus = '';
  let lastState = 'idle';
  let floatingButton = null;
  let floatingStatus = null;
  let layoutFrame = 0;
  let statusTimer = 0;

  function libraryAvailable() {
    return typeof window.PageAgentNS?.PageAgent === 'function';
  }

  function getProvider() {
    const googleKey =
      typeof keys.google === 'string' ? keys.google.trim() : '';

    const routerKey =
      typeof keys.router === 'string' ? keys.router.trim() : '';

    const groqKey =
      typeof keys.groq === 'string' ? keys.groq.trim() : '';

    if (googleKey) {
      return {
        baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai',
        model: 'gemini-3.5-flash-lite',
        apiKey: googleKey
      };
    }

    if (routerKey) {
      return {
        baseURL: 'https://openrouter.ai/api/v1',
        model: 'qwen/qwen3-coder:free',
        apiKey: routerKey
      };
    }

    if (groqKey) {
      return {
        baseURL: 'https://api.groq.com/openai/v1',
        model: 'openai/gpt-oss-120b',
        apiKey: groqKey
      };
    }

    return null;
  }

  function getAgent(config) {
    if (
      cachedAgent &&
      cachedConfig &&
      cachedConfig.baseURL === config.baseURL &&
      cachedConfig.model === config.model &&
      cachedConfig.apiKey === config.apiKey
    ) {
      return cachedAgent;
    }

    const nextAgent = new window.PageAgentNS.PageAgent({
      model: config.model,
      baseURL: config.baseURL,
      apiKey: config.apiKey,
      language: 'en'
    });

    cachedAgent = nextAgent;
    cachedConfig = { ...config };

    return cachedAgent;
  }

  function injectStyles() {
    const style = document.createElement('style');
    style.id = 'sawalif-agent-styles';

    style.textContent = `
      #sawalif-agent-launcher {
        position: fixed;
        left: max(14px, env(safe-area-inset-left, 0px));
        bottom: calc(96px + env(safe-area-inset-bottom, 0px));
        z-index: 2147483000;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 56px;
        height: 56px;
        min-width: 56px;
        min-height: 56px;
        margin: 0;
        padding: 0;
        border: 2px solid var(--bg);
        border-radius: 50%;
        background: var(--accent);
        color: #fff;
        box-shadow: 0 5px 18px rgba(0, 0, 0, .22);
        font: inherit;
        font-size: 15px;
        font-weight: 700;
        line-height: 1;
        direction: rtl;
        text-align: center;
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
        transition:
          transform .16s ease,
          box-shadow .16s ease,
          opacity .16s ease;
      }

      #sawalif-agent-launcher[hidden],
      #sawalif-agent-indicator[hidden] {
        display: none !important;
      }

      #sawalif-agent-launcher:active {
        transform: scale(.94);
      }

      #sawalif-agent-launcher:focus-visible,
      #sawalif-agent-panel button:focus-visible,
      #sawalif-agent-panel textarea:focus-visible {
        outline: 3px solid var(--accent);
        outline-offset: 3px;
      }

      #sawalif-agent-launcher[data-running="true"]::after {
        content: "";
        position: absolute;
        inset: -5px;
        box-sizing: border-box;
        border: 3px solid var(--line);
        border-top-color: var(--accent);
        border-radius: 50%;
        pointer-events: none;
        animation: sawalif-agent-spin .85s linear infinite;
      }

      @keyframes sawalif-agent-spin {
        to { transform: rotate(360deg); }
      }

      #sawalif-agent-indicator {
        position: fixed;
        z-index: 2147482999;
        display: block;
        box-sizing: border-box;
        max-width: min(230px, calc(100vw - 32px));
        padding: 7px 12px;
        border: 1px solid var(--line);
        border-radius: 14px;
        background: var(--bg);
        color: var(--ink);
        box-shadow: 0 3px 12px rgba(0, 0, 0, .12);
        font: inherit;
        font-size: 13px;
        line-height: 1.6;
        direction: rtl;
        text-align: right;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        pointer-events: none;
      }

      #sawalif-agent-panel {
        display: flex;
        flex-direction: column;
        gap: 14px;
        width: 100%;
        min-width: 0;
        box-sizing: border-box;
        color: var(--ink);
        direction: rtl;
        text-align: right;
      }

      #sawalif-agent-panel .sawalif-agent-description {
        margin: 0;
        color: var(--muted);
        font: inherit;
        font-size: 14px;
        line-height: 1.8;
      }

      #sawalif-agent-panel #agentCmd {
        display: block;
        width: 100%;
        min-width: 0;
        min-height: 126px;
        max-height: 40vh;
        box-sizing: border-box;
        margin: 0;
        padding: 12px 14px;
        border: 1px solid var(--line);
        border-radius: 14px;
        background: var(--soft);
        color: var(--ink);
        caret-color: var(--accent);
        font: inherit;
        font-size: 16px;
        line-height: 1.8;
        direction: rtl;
        text-align: right;
        resize: vertical;
        outline: none;
        transition: border-color .16s ease;
      }

      #sawalif-agent-panel #agentCmd::placeholder {
        color: var(--muted);
        opacity: 1;
      }

      #sawalif-agent-panel #agentCmd:focus {
        border-color: var(--accent);
      }

      #sawalif-agent-panel #agentCmd:disabled {
        opacity: .7;
        cursor: not-allowed;
      }

      #sawalif-agent-panel #sawalif-agent-run {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        width: 100%;
        min-height: 48px;
        box-sizing: border-box;
        margin: 0;
        padding: 12px 18px;
        border: 1px solid var(--accent);
        border-radius: 14px;
        background: var(--accent);
        color: #fff;
        font: inherit;
        font-size: 16px;
        font-weight: 700;
        line-height: 1.5;
        cursor: pointer;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        transition: opacity .16s ease, transform .16s ease;
      }

      #sawalif-agent-panel #sawalif-agent-run:active:not(:disabled) {
        transform: scale(.98);
      }

      #sawalif-agent-panel #sawalif-agent-run:disabled {
        opacity: .58;
        cursor: not-allowed;
      }

      #sawalif-agent-panel #sawalif-agent-run svg {
        width: 19px;
        height: 19px;
        flex-shrink: 0;
      }

      #sawalif-agent-panel #agentStatus {
        min-height: 24px;
        margin: 0;
        color: var(--muted);
        font: inherit;
        font-size: 14px;
        line-height: 1.7;
        text-align: center;
        overflow-wrap: anywhere;
        white-space: pre-wrap;
        unicode-bidi: plaintext;
      }

      #sawalif-agent-panel #agentStatus[data-state="running"],
      #sawalif-agent-panel #agentStatus[data-state="success"] {
        color: var(--accent);
        font-weight: 600;
      }

      #sawalif-agent-panel #agentStatus[data-state="error"],
      #sawalif-agent-panel #agentStatus[data-state="timeout"] {
        color: #b42318;
        font-weight: 600;
      }

      body.dark #sawalif-agent-panel #agentStatus[data-state="error"],
      body.dark #sawalif-agent-panel #agentStatus[data-state="timeout"] {
        color: #ffaaa2;
      }

      body.dark #sawalif-agent-launcher {
        box-shadow: 0 5px 20px rgba(0, 0, 0, .4);
      }

      body.dark #sawalif-agent-indicator {
        box-shadow: 0 3px 14px rgba(0, 0, 0, .3);
      }

      @media (hover: hover) {
        #sawalif-agent-launcher:hover {
          transform: translateY(-2px);
          box-shadow: 0 7px 22px rgba(0, 0, 0, .26);
        }

        #sawalif-agent-panel #sawalif-agent-run:hover:not(:disabled) {
          opacity: .9;
        }
      }

      @media (max-width: 480px) {
        #sawalif-agent-launcher {
          width: 52px;
          height: 52px;
          min-width: 52px;
          min-height: 52px;
          font-size: 14px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        #sawalif-agent-launcher,
        #sawalif-agent-panel #agentCmd,
        #sawalif-agent-panel #sawalif-agent-run {
          transition: none;
        }

        #sawalif-agent-launcher[data-running="true"]::after {
          animation: none;
        }
      }
    `;

    document.head.appendChild(style);
  }

  function visibleRect(element) {
    if (!element || !element.isConnected) return null;

    const rect = element.getBoundingClientRect();

    if (
      !rect.width ||
      !rect.height ||
      rect.right <= 0 ||
      rect.bottom <= 0 ||
      rect.left >= window.innerWidth ||
      rect.top >= window.innerHeight
    ) {
      return null;
    }

    const css = window.getComputedStyle(element);

    if (css.display === 'none' || css.visibility === 'hidden') {
      return null;
    }

    return rect;
  }

  function getComposerTop(viewportBottom) {
    let top = viewportBottom;
    let found = false;

    for (const id of ['send', 'text', 'tools']) {
      const control = document.getElementById(id);
      const rect = visibleRect(control);

      if (!rect) continue;

      found = true;
      top = Math.min(top, rect.top);

      // Include the surrounding dock's padding and any attachment rows.
      let parent = control.parentElement;

      while (parent && parent !== document.body) {
        const parentRect = visibleRect(parent);

        if (!parentRect) break;

        const maxDockHeight = Math.min(
          window.innerHeight * 0.5,
          Math.max(240, rect.height + 100)
        );

        if (parentRect.height > maxDockHeight) break;

        if (
          parentRect.width >= Math.min(220, window.innerWidth * 0.55) &&
          parentRect.bottom >= rect.bottom - 2
        ) {
          top = Math.min(top, parentRect.top);
        }

        parent = parent.parentElement;
      }
    }

    return found ? top : viewportBottom - 84;
  }

  function positionLauncher() {
    layoutFrame = 0;

    if (!floatingButton || !floatingButton.isConnected) return;

    const viewport = window.visualViewport;
    const viewportLeft = viewport ? viewport.offsetLeft : 0;
    const viewportTop = viewport ? viewport.offsetTop : 0;
    const viewportWidth = viewport ? viewport.width : window.innerWidth;
    const viewportHeight = viewport ? viewport.height : window.innerHeight;
    const viewportRight = viewportLeft + viewportWidth;
    const viewportBottom = viewportTop + viewportHeight;

    const gap = 14;
    const size = window.matchMedia('(max-width: 480px)').matches ? 52 : 56;

    let left = viewportLeft + gap;
    let top = Math.min(
      getComposerTop(viewportBottom) - size - gap,
      viewportBottom - size - gap
    );

    const sidebarElements = document.querySelectorAll(
      '#sidebar, .sidebar, aside, [role="complementary"]'
    );

    for (const sidebar of sidebarElements) {
      const rect = visibleRect(sidebar);

      if (!rect || rect.height < viewportHeight * 0.35) continue;

      const overlapsVertically =
        top < rect.bottom && top + size > rect.top;

      const overlapsHorizontally =
        left < rect.right && left + size > rect.left;

      if (!overlapsVertically || !overlapsHorizontally) continue;

      if (rect.right + gap + size <= viewportRight - gap) {
        left = rect.right + gap;
      } else {
        // A mobile sidebar is covering the available chat area.
        floatingButton.hidden = true;
        floatingStatus.hidden = true;
        return;
      }
    }

    if (
      top < viewportTop + gap ||
      left + size > viewportRight - gap
    ) {
      floatingButton.hidden = true;
      floatingStatus.hidden = true;
      return;
    }

    floatingButton.hidden = false;
    floatingButton.style.left = `${Math.round(left)}px`;
    floatingButton.style.top = `${Math.round(top)}px`;
    floatingButton.style.bottom = 'auto';

    floatingStatus.style.left = `${Math.round(left)}px`;
    floatingStatus.style.top = `${Math.round(top - 46)}px`;
    floatingStatus.style.maxWidth =
      `${Math.max(0, Math.min(230, viewportRight - left - gap))}px`;

    floatingStatus.hidden =
      !floatingStatus.textContent ||
      top - 46 < viewportTop + gap ||
      Boolean(document.getElementById('dialog')?.open);
  }

  function scheduleLayout() {
    if (!layoutFrame) {
      layoutFrame = window.requestAnimationFrame(positionLauncher);
    }
  }

  function setFloatingStatus(text, duration = 0) {
    window.clearTimeout(statusTimer);

    floatingStatus.textContent = text;
    floatingStatus.hidden = !text;

    scheduleLayout();

    if (duration > 0) {
      statusTimer = window.setTimeout(function () {
        floatingStatus.textContent = '';
        floatingStatus.hidden = true;
      }, duration);
    }
  }

  function updatePanel() {
    const panel = document.getElementById('sawalif-agent-panel');

    if (!panel) return;

    const command = panel.querySelector('#agentCmd');
    const runButton = panel.querySelector('#sawalif-agent-run');
    const status = panel.querySelector('#agentStatus');

    if (command) {
      command.disabled = running;
    }

    if (runButton) {
      runButton.disabled = running;
      runButton.setAttribute('aria-busy', String(running));
    }

    if (status) {
      status.textContent = lastStatus;
      status.dataset.state = lastState;
    }

    panel.setAttribute('aria-busy', String(running));
  }

  function setStatus(text, state) {
    lastStatus = text;
    lastState = state;

    if (floatingButton) {
      floatingButton.dataset.running = String(running);
      floatingButton.setAttribute(
        'aria-label',
        running ? 'الوكيل يشتغل، عرض الحالة' : 'فتح الوكيل'
      );

      floatingButton.title = running ? 'الوكيل يشتغل…' : 'وكيل';
    }

    updatePanel();
  }

  function errorMessage(error, apiKey) {
    let message = '';

    if (typeof error === 'string') {
      message = error;
    } else if (typeof error?.message === 'string') {
      message = error.message;
    } else if (typeof error?.error?.message === 'string') {
      message = error.error.message;
    }

    message = message.trim();

    if (apiKey && message.includes(apiKey)) {
      message = message.split(apiKey).join('[محجوب]');
    }

    message = message
      .replace(/Bearer\s+\S+/gi, 'Bearer [محجوب]')
      .replace(/\b(?:sk-or-v1-|sk-|gsk_)[\w-]+/g, '[محجوب]');

    if (!message) {
      return 'تعذّر تنفيذ المهمة';
    }

    if (/failed to fetch|networkerror|network request failed/i.test(message)) {
      return 'تعذّر الاتصال بمزوّد النموذج، تحقّق من اتصالك بالإنترنت';
    }

    if (/\b401\b|invalid api key|unauthorized/i.test(message)) {
      return 'مفتاح المزوّد غير صالح، تحقّق منه في الإعدادات';
    }

    if (/\b429\b|rate limit/i.test(message)) {
      return 'تم تجاوز حدّ الطلبات، حاول مرة أخرى لاحقًا';
    }

    return 'خطأ: ' + message.slice(0, 1000);
  }

  function stopAgent(agent) {
    if (!agent || typeof agent.stop !== 'function') return;

    try {
      Promise.resolve(agent.stop()).catch(function () {
        // The timeout has already settled the visible operation.
      });
    } catch (_) {
      // Stopping is best-effort when supported by the library.
    }
  }

  async function executeWithTimeout(agent, instruction) {
    let timer;

    const timeout = new Promise(function (_, reject) {
      timer = window.setTimeout(function () {
        reject(TIMEOUT);
      }, TIMEOUT_MS);
    });

    try {
      const execution = Promise.resolve().then(function () {
        return agent.execute(instruction);
      });

      return await Promise.race([execution, timeout]);
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function runAgent() {
    if (running) return;

    if (!libraryAvailable()) {
      toast('تعذّر تحميل مكتبة الوكيل');
      return;
    }

    const command = document.getElementById('agentCmd');
    if (!command) return;

    const instruction = command.value.trim();

    if (!instruction) {
      setStatus('اكتب المهمة أولًا', 'error');
      toast('اكتب المهمة أولًا');
      command.focus();
      return;
    }

    lastCommand = instruction;

    const config = getProvider();

    if (!config) {
      const message = 'أضف مفتاح OpenRouter أو Groq من الإعدادات';

      setStatus(message, 'error');
      toast(message);

      const appDialog = document.getElementById('dialog');

      if (appDialog?.open) {
        appDialog.close();
      }

      actions.settings();
      return;
    }

    running = true;
    setStatus('يشتغل…', 'running');
    setFloatingStatus('يشتغل…');

    let agent = null;

    try {
      agent = getAgent(config);

      // A modal dialog makes the rest of the document inert.
      // Close it so the agent can interact with the underlying app.
      const appDialog = document.getElementById('dialog');

      if (
        appDialog?.open &&
        appDialog.querySelector('#sawalif-agent-panel')
      ) {
        appDialog.close();
      }

      scheduleLayout();

      const result = await executeWithTimeout(agent, instruction);

      if (result && result.success === false) {
        const detail =
          result.error?.message ||
          result.error ||
          result.message ||
          result.data;

        throw new Error(
          typeof detail === 'string' && detail.trim()
            ? detail
            : 'تعذّر تنفيذ المهمة'
        );
      }

      running = false;
      setStatus('تم', 'success');
      setFloatingStatus('تم', 3500);
    } catch (error) {
      running = false;

      if (error === TIMEOUT) {
        stopAgent(agent);
        setStatus('توقف', 'timeout');
        setFloatingStatus('توقف', 4000);
        toast('توقف');
      } else {
        const message = errorMessage(error, config.apiKey);

        setStatus(message, 'error');
        setFloatingStatus('تعذّر تنفيذ المهمة', 4500);
        toast(message);
      }
    } finally {
      running = false;
      updatePanel();
      scheduleLayout();
    }
  }

  function openAgentModal() {
    if (!libraryAvailable()) {
      toast('تعذّر تحميل مكتبة الوكيل');
      return;
    }

    modal(
      'وكيل',
      `
        <section id="sawalif-agent-panel" dir="rtl" lang="ar">
          <p class="sawalif-agent-description">
            اكتب مهمتك وسيقوم الوكيل بتنفيذها داخل التطبيق.
          </p>

          <textarea
            id="agentCmd"
            dir="rtl"
            rows="4"
            aria-label="المهمة"
            aria-describedby="agentStatus"
            placeholder="مثال: دير محادثة جديدة مع Qwen3 Coder وسوليه على الدوال"
            autocomplete="off"
          ></textarea>

          <button
            type="button"
            id="sawalif-agent-run"
            class="primary"
          >
            ${icon('send')}
            <span>شغّل الوكيل</span>
          </button>

          <div
            id="agentStatus"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          ></div>
        </section>
      `
    );

    const command = document.getElementById('agentCmd');
    const runButton = document.getElementById('sawalif-agent-run');

    if (!command || !runButton) return;

    command.value = lastCommand;

    command.oninput = function () {
      lastCommand = command.value;

      if (!running && lastState !== 'idle') {
        setStatus('', 'idle');
      }
    };

    command.onkeydown = function (event) {
      if (
        event.key === 'Enter' &&
        (event.ctrlKey || event.metaKey) &&
        !event.isComposing &&
        !running
      ) {
        event.preventDefault();
        void runAgent();
      }
    };

    runButton.onclick = function () {
      void runAgent();
    };

    updatePanel();
    scheduleLayout();

    if (!running) {
      window.requestAnimationFrame(function () {
        if (
          command.isConnected &&
          document.getElementById('dialog')?.open
        ) {
          command.focus({ preventScroll: true });
        }
      });
    }
  }

  function observeLayout() {
    window.addEventListener('resize', scheduleLayout, { passive: true });
    window.addEventListener('orientationchange', scheduleLayout, {
      passive: true
    });

    window.addEventListener('scroll', scheduleLayout, {
      passive: true,
      capture: true
    });

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', scheduleLayout, {
        passive: true
      });

      window.visualViewport.addEventListener('scroll', scheduleLayout, {
        passive: true
      });
    }

    const appDialog = document.getElementById('dialog');

    if (appDialog) {
      appDialog.addEventListener('close', scheduleLayout);
    }

    const observedElements = new WeakSet();

    const resizeObserver =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(scheduleLayout)
        : null;

    function observeControls() {
      if (!resizeObserver) return;

      const controls = document.querySelectorAll(
        '#send, #text, #tools, #sidebar, .sidebar, aside'
      );

      for (const control of controls) {
        let element = control;

        for (let depth = 0; element && depth < 3; depth++) {
          if (!observedElements.has(element)) {
            observedElements.add(element);
            resizeObserver.observe(element);
          }

          element = element.parentElement;
        }
      }
    }

    observeControls();

    const mutationObserver = new MutationObserver(function (records) {
      let changed = false;
      let controlsMayHaveChanged = false;

      for (const record of records) {
        const target = record.target;

        if (
          target === floatingButton ||
          target === floatingStatus ||
          floatingButton.contains(target) ||
          floatingStatus.contains(target)
        ) {
          continue;
        }

        changed = true;

        if (record.type === 'childList') {
          controlsMayHaveChanged = true;
        }
      }

      if (controlsMayHaveChanged) {
        observeControls();
      }

      if (changed) {
        scheduleLayout();
      }
    });

    mutationObserver.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'hidden', 'open', 'style']
    });

    document.addEventListener('transitionend', scheduleLayout, {
      passive: true
    });
  }

  function init() {
    if (document.getElementById('sawalif-agent-launcher')) return;

    injectStyles();

    floatingButton = document.createElement('button');
    floatingButton.id = 'sawalif-agent-launcher';
    floatingButton.type = 'button';
    floatingButton.dir = 'rtl';
    floatingButton.lang = 'ar';
    floatingButton.textContent = 'وكيل';
    floatingButton.title = 'وكيل';
    floatingButton.setAttribute('aria-label', 'فتح الوكيل');
    floatingButton.setAttribute('aria-haspopup', 'dialog');
    floatingButton.setAttribute('aria-controls', 'dialog');
    floatingButton.dataset.running = 'false';
    floatingButton.onclick = openAgentModal;

    floatingStatus = document.createElement('div');
    floatingStatus.id = 'sawalif-agent-indicator';
    floatingStatus.dir = 'rtl';
    floatingStatus.lang = 'ar';
    floatingStatus.hidden = true;
    floatingStatus.setAttribute('role', 'status');
    floatingStatus.setAttribute('aria-live', 'polite');
    floatingStatus.setAttribute('aria-atomic', 'true');

    document.body.appendChild(floatingStatus);
    document.body.appendChild(floatingButton);

    positionLauncher();
    observeLayout();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
