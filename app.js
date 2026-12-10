/* OpenVoiceLabs frontend shell — UI only; API and persistence are intentionally deferred. */
(function () {
  "use strict";

  var ROOT = "stitch-source/stitch_elevenlabs_voice_ai_studio/";
  var LANDING_SOURCE = "site/landing.html";
  var pages = {
    "overview": ["Overview", "03._overview_empty"],
    "text-to-speech": ["Text to Speech", "06._text_to_speech_studio"],
    "text-to-speech-home": ["Text to Speech", "02._text_to_speech"],
    "voice-lab": ["Voice Lab", "08._voice_lab"],
    "sound-effects": ["Sound Effects", "09._sound_effects"],
    "dubbing": ["Dubbing", "10._dubbing"],
    "history": ["History", "07._history"],
    "pricing": ["Pricing", "11._pricing"],
    "api-keys": ["API Keys", "12._api_keys"],
    "projects": ["Projects", "13._projects"],
    "sound-library": ["Sound Library", "14._sound_library"],
    "billing": ["Billing", "15._billing"],
    "affiliate-program": ["Affiliate Program", "16._affiliate_program"],
    "profile-settings": ["Profile Settings", "17._profile_settings"],
    "custom-templates": ["Custom Templates", "18._custom_templates"],
    "voice-library": ["Voice Library", "19._voice_library"],
    "voice-cloning": ["Voice Cloning", "20._voice_cloning"],
    "team-workspace": ["Team Workspace", "21._team_workspace"],
    "audio-native": ["Audio Native", "22._audio_native"],
    "conversational-ai": ["Conversational AI", "23._conversational_ai"],
    "usage-analytics": ["Usage Analytics", "24._usage_analytics"],
    "enterprise-security": ["Enterprise Security", "25._enterprise_security"],
    "webhooks": ["Webhooks", "26._webhooks"],
    "audiobook-studio": ["Audiobook Studio", "27._audiobook_studio"],
    "pronunciation-dictionary": ["Pronunciation Dictionary", "28._pronunciation_dictionary"],
    "voice-isolator": ["Voice Isolator", "29._voice_isolator"],
    "dubbing-editor": ["Dubbing Editor", "30._dubbing_editor"],
    "voice-design": ["Voice Design", "31._voice_design"],
    "speech-to-speech": ["Speech to Speech", "32._speech_to_speech"],
    "voiceover-studio": ["Voiceover Studio", "33._voiceover_studio"],
    "creator-payouts": ["Creator Payouts", "34._creator_payouts"],
    "api-documentation": ["API Documentation", "35._api_documentation"],
    "sign-in": ["Sign In", "36._sign_in"],
    "sign-up": ["Create Account", "37._sign_up"],
    "onboarding": ["Welcome", "38._onboarding_welcome"],
    "notifications": ["Notifications", "39._notifications"],
    "model-benchmarks": ["Model Benchmarks", "40._model_benchmarks"],
    "enterprise-case-studies": ["Enterprise Case Studies", "41._enterprise_case_studies"],
    "reader-app": ["Reader App", "42._reader_app"],
    "knowledge-base": ["Knowledge Base", "43._knowledge_base"],
    "agent-call-logs": ["Agent Call Logs", "44._agent_call_logs"],
    "batch-synthesis": ["Batch Synthesis", "45._batch_synthesis"],
    "music-stems": ["Music Stems", "46._music_stems"],
    "safety-moderation": ["Safety & Moderation", "47._safety_moderation"],
    "integrations-hub": ["Integrations Hub", "48._integrations_hub"],
    "invoice-history": ["Invoice History", "49._invoice_history"],
    "audit-log": ["Audit Log", "50._audit_log"],
    "voice-detail": ["Voice Detail", "51._voice_detail"],
    "system-status": ["System Status", "52._system_status"],
    "help-support": ["Help & Support", "53._help_support"],
    "loading-preview": ["Loading State", "04._overview_loading"],
    "error-preview": ["Error State", "05._overview_error"]
  };

  var navGroups = [
    { title: "Workspace", icon: "space_dashboard", items: ["overview", "projects", "history", "usage-analytics", "notifications"] },
    { title: "Voice studio", icon: "graphic_eq", items: ["text-to-speech", "voice-lab", "voice-library", "voice-cloning", "voice-design", "speech-to-speech", "voiceover-studio", "audiobook-studio", "reader-app", "custom-templates", "pronunciation-dictionary", "voice-detail"] },
    { title: "Audio tools", icon: "graphic_eq", items: ["sound-effects", "dubbing", "dubbing-editor", "sound-library", "voice-isolator", "audio-native", "music-stems", "batch-synthesis"] },
    { title: "Developers", icon: "code", items: ["api-keys", "api-documentation", "webhooks", "integrations-hub", "conversational-ai", "agent-call-logs", "safety-moderation", "model-benchmarks", "knowledge-base"] },
    { title: "Workspace admin", icon: "settings", items: ["team-workspace", "enterprise-security", "billing", "invoice-history", "creator-payouts", "affiliate-program", "audit-log", "system-status", "help-support", "pricing", "enterprise-case-studies"] }
  ];

  var icons = {
    "overview":"space_dashboard","projects":"folder_open","history":"history","usage-analytics":"monitoring","notifications":"notifications",
    "text-to-speech":"record_voice_over","voice-lab":"tune","voice-library":"library_music","voice-cloning":"mic",
    "voice-design":"neurology","speech-to-speech":"graphic_eq","voiceover-studio":"movie","audiobook-studio":"menu_book",
    "reader-app":"auto_stories","custom-templates":"dashboard_customize","pronunciation-dictionary":"spellcheck","voice-detail":"record_voice_over",
    "sound-effects":"audio_file","dubbing":"translate","dubbing-editor":"subtitles","sound-library":"library_music",
    "voice-isolator":"spatial_audio","audio-native":"volume_up","music-stems":"piano","batch-synthesis":"playlist_add",
    "api-keys":"key","api-documentation":"terminal","webhooks":"webhook","integrations-hub":"hub","conversational-ai":"forum",
    "agent-call-logs":"call_log","safety-moderation":"shield","model-benchmarks":"speed","knowledge-base":"menu_book",
    "team-workspace":"groups","enterprise-security":"verified_user","billing":"credit_card","invoice-history":"receipt_long",
    "creator-payouts":"payments","affiliate-program":"handshake","audit-log":"fact_check","system-status":"monitor_heart",
    "help-support":"support_agent","pricing":"sell","enterprise-case-studies":"business"
  };

  var aliases = [
    ["text to speech", "text-to-speech"], ["voice cloning", "voice-cloning"], ["voice lab", "voice-lab"],
    ["voice library", "voice-library"], ["sound effects", "sound-effects"], ["dubbing editor", "dubbing-editor"],
    ["dubbing", "dubbing"], ["pricing", "pricing"], ["history", "history"], ["api docs", "api-documentation"],
    ["api documentation", "api-documentation"], ["products", "text-to-speech"], ["about us", "enterprise-case-studies"], ["community", "help-support"], ["blog", "knowledge-base"], ["projects", "projects"], ["voices", "voice-library"],
    ["sound library", "sound-library"], ["integrations", "integrations-hub"], ["help & support", "help-support"],
    ["support", "help-support"], ["enterprise", "enterprise-security"], ["billing", "billing"],
    ["profile", "profile-settings"], ["settings", "profile-settings"], ["sign in", "sign-in"],
    ["create a free account", "sign-up"], ["sign up", "sign-up"], ["notifications", "notifications"]
  ];

  var app = document.getElementById("app");
  var toastRoot = document.getElementById("toast-root");
  var toastTimer = null;
  var currentId = null;
  var currentPageToken = 0;

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c];
    });
  }

  function notify(message, detail) {
    var node = document.createElement("div");
    node.className = "toast";
    node.textContent = message;
    if (detail) {
      var small = document.createElement("small");
      small.textContent = detail;
      node.appendChild(small);
    }
    toastRoot.appendChild(node);
    window.setTimeout(function () {
      node.style.opacity = "0";
      node.style.transform = "translateY(6px)";
      window.setTimeout(function () { node.remove(); }, 220);
    }, 3600);
  }

  function routeItem(id) {
    var p = pages[id];
    if (!p) return "";
    var icon = icons[id] || "circle";
    return '<a class="nav-link" href="#/app/' + esc(id) + '" data-route="' + esc(id) + '">' +
      '<span class="material-symbols-outlined">' + esc(icon) + '</span><span>' + esc(p[0]) + '</span></a>';
  }

  function buildNav() {
    return navGroups.map(function (group) {
      return '<section class="nav-group" data-nav-group><div class="nav-group-title">' + esc(group.title) + '</div>' +
        group.items.map(routeItem).join("") + '</section>';
    }).join("");
  }

  function renderShell(id) {
    var p = pages[id] || pages.overview;
    app.innerHTML =
      '<div class="app-shell">' +
        '<aside class="app-sidebar" id="app-sidebar" aria-label="Main navigation">' +
          '<a class="sidebar-brand" href="#home" data-route="landing">' +
            '<span class="brand-mark"><span class="material-symbols-outlined">graphic_eq</span></span>' +
            '<span><strong>openvoicelabs</strong><small>Voice creation suite</small></span>' +
          '</a>' +
          '<div class="sidebar-workspace"><span class="workspace-avatar"><span class="material-symbols-outlined">graphic_eq</span></span>' +
            '<span class="workspace-meta"><strong>Personal workspace</strong><span>Free preview · Frontend</span></span>' +
            '<span class="material-symbols-outlined" style="font-size:16px;color:#8f899f">expand_more</span></div>' +
          '<div class="sidebar-search"><span class="material-symbols-outlined">search</span><input id="sidebar-search" type="search" placeholder="Find a tool…" aria-label="Find a tool"></div>' +
          '<nav class="sidebar-nav">' + buildNav() + '</nav>' +
          '<div class="sidebar-bottom"><div class="sidebar-user"><span class="user-avatar">OV</span><span class="sidebar-user-text"><strong>Guest creator</strong><span>Frontend preview</span></span>' +
            '<button class="topbar-icon" data-route="profile-settings" aria-label="Profile settings"><span class="material-symbols-outlined">settings</span></button></div>' +
            '<button class="nav-link" data-route="sign-in"><span class="material-symbols-outlined">login</span><span>Sign in</span></button>' +
            '<button class="nav-link" data-route="landing"><span class="material-symbols-outlined">public</span><span>Visit website</span></button></div>' +
        '</aside>' +
        '<div class="main-column">' +
          '<header class="app-topbar">' +
            '<button class="mobile-menu" id="mobile-menu" aria-label="Open navigation"><span class="material-symbols-outlined">menu</span></button>' +
            '<div class="topbar-heading"><div class="topbar-eyebrow">Your workspace</div><div class="topbar-title" id="topbar-title">' + esc(p[0]) + '</div></div>' +
            '<button class="topbar-search" id="topbar-search" aria-label="Search tools"><span class="material-symbols-outlined">search</span><span>Search tools and pages</span><kbd>⌘ K</kbd></button>' +
            '<button class="topbar-pill" data-route="pricing">Upgrade plan</button>' +
            '<button class="topbar-icon" data-route="notifications" aria-label="Notifications"><span class="material-symbols-outlined">notifications</span></button>' +
          '</header>' +
          '<div class="screen-wrap"><div class="screen-content" id="screen-content"><div class="screen-loading">Loading your workspace</div></div></div>' +
          '<div class="audio-dock"><div class="audio-cover"><span class="material-symbols-outlined">graphic_eq</span></div>' +
            '<div class="audio-copy"><strong>Audio preview</strong><span id="audio-status">Your generated audio will appear here. Connect the voice engine in the backend phase.</span></div>' +
            '<div class="audio-bars" aria-hidden="true">' + Array.from({length:22},function(_,i){return '<i style="height:' + (5 + ((i*7)%17)) + 'px"></i>';}).join("") + '</div>' +
            '<button class="audio-play" id="audio-play" aria-label="Audio preview unavailable" disabled><span class="material-symbols-outlined">play_arrow</span></button></div>' +
          '<footer class="app-footer"><span>© 2026 OpenVoiceLabs. All rights reserved.</span><span class="footer-state"><i class="footer-dot"></i> Frontend preview · Backend not connected</span></footer>' +
        '</div>' +
      '</div>';

    Array.prototype.forEach.call(document.querySelectorAll(".nav-link[data-route]"), function (el) {
      el.classList.toggle("active", el.getAttribute("data-route") === id);
    });
    loadScreen(id);
  }

  function loadScreen(id) {
    var p = pages[id];
    var token = ++currentPageToken;
    var content = document.getElementById("screen-content");
    if (!p || !content) return;
    content.dataset.page = id;
    content.classList.remove("screen-ready");
    content.innerHTML = '<div class="screen-loading">Opening ' + esc(p[0]) + '</div>';
    var screenPath = ROOT + p[1] + "/code.html";
    fetch(screenPath, { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("Unable to load this screen.");
        return response.text();
      })
      .then(function (source) {
        if (token !== currentPageToken) return;
        var doc = new DOMParser().parseFromString(source, "text/html");
        var main = doc.querySelector("main");
        content.innerHTML = main ? main.outerHTML : '<div class="empty-route">This screen is not available yet.</div>';
        content.classList.add("screen-ready");
        document.title = p[0] + " — OpenVoiceLabs";
        var heading = document.getElementById("topbar-title");
        if (heading) heading.textContent = p[0];
        Array.prototype.forEach.call(content.querySelectorAll("img"), function (img) {
          img.loading = "lazy";
        });
      })
      .catch(function (error) {
        if (token !== currentPageToken) return;
        content.innerHTML = '<div class="empty-route"><span class="material-symbols-outlined" style="font-size:32px">cloud_off</span><h2 style="font:700 24px Bricolage Grotesque;margin:12px 0 6px">Could not open this screen</h2><p style="font-size:12px">' +
          esc(error.message) + '</p><button class="topbar-pill" style="margin-top:16px" data-route="overview">Back to overview</button></div>';
      });
  }

  function renderLanding() {
    var token = ++currentPageToken;
    app.innerHTML = '<div class="screen-loading">Loading OpenVoiceLabs</div>';
    fetch(LANDING_SOURCE, { cache: "no-cache" }).then(function (response) {
      if (response.ok) return response;
      return fetch("stitch-source/openvoicelabs-redesign/landing/code.html", { cache: "no-cache" });
    }).then(function (response) {
      if (response.ok) return response;
      return fetch(ROOT + "01._overview/code.html", { cache: "no-cache" });
    })
      .then(function (response) {
        if (!response.ok) throw new Error("Unable to load the website.");
        return response.text();
      })
      .then(function (source) {
        if (token !== currentPageToken) return;
        var doc = new DOMParser().parseFromString(source, "text/html");
        app.innerHTML = '<div class="marketing-view">' + doc.body.innerHTML + '</div>';
        document.title = "OpenVoiceLabs — AI Voice Studio";
      })
      .catch(function () {
        app.innerHTML = '<div class="empty-route"><h1>OpenVoiceLabs</h1><p>The website preview could not be loaded.</p><button class="topbar-pill" data-route="overview">Open Studio</button></div>';
      });
  }

  function currentRoute() {
    var hash = window.location.hash || "#home";
    var publicMatch = hash.match(/^#\/public\/([a-z0-9-]+)/i);
    if (publicMatch && window.OVPublic && window.OVPublic.isRoute(publicMatch[1])) return "public:" + publicMatch[1];
    if (hash === "#home" || hash === "#/" || hash === "#") return "public:home";
    var match = hash.match(/^#\/app\/([a-z0-9-]+)/i);
    return match && pages[match[1]] ? match[1] : "landing";
  }

  function navigate(id) {
    if (window.OVPublic && window.OVPublic.isRoute(id)) { window.location.hash = "/public/" + id; if (window.location.hash === "#/public/" + id) window.OVPublic.render(id); return; }
    if (id === "landing") {
      if (window.location.hash !== "#home") window.location.hash = "home";
      else if (window.OVPublic) window.OVPublic.render("home");
      else renderLanding();
      return;
    }
    if (!pages[id]) id = "overview";
    var next = "#/app/" + id;
    if (window.location.hash !== next) window.location.hash = "/app/" + id;
    else renderShell(id);
    var sidebar = document.getElementById("app-sidebar");
    if (sidebar) sidebar.classList.remove("sidebar-open");
    window.scrollTo(0, 0);
  }

  function routeFromLabel(label) {
    var value = String(label || "").toLowerCase().replace(/\s+/g, " ").trim();
    for (var i = 0; i < aliases.length; i++) {
      if (value.indexOf(aliases[i][0]) !== -1) return aliases[i][1];
    }
    if (value.indexOf("generate free") !== -1) return "text-to-speech";
    if (value.indexOf("get started") !== -1 || value.indexOf("create free") !== -1) return "sign-up";
    if (value.indexOf("generate speech") !== -1 || value.indexOf("generate voice") !== -1) return "text-to-speech";
    if (value.indexOf("create voice") !== -1) return "voice-lab";
    if (value.indexOf("request demo") !== -1) return "help-support";
    if (value.indexOf("continue to studio") !== -1 || value.indexOf("skip setup") !== -1) return "overview";
    return null;
  }

  function handleButton(button) {
    var label = (button.innerText || button.textContent || "").replace(/\s+/g, " ").trim();
    var lower = label.toLowerCase();
    if (button.hasAttribute("aria-pressed")) {
      var group = button.parentElement;
      if (group) {
        Array.prototype.forEach.call(group.querySelectorAll("button[aria-pressed]"), function (peer) {
          peer.setAttribute("aria-pressed", peer === button ? "true" : "false");
          peer.classList.toggle("selected", peer === button);
        });
      }
      return;
    }
    if (lower.indexOf("copy") !== -1) {
      var area = button.closest("section,article,div");
      var code = area && area.querySelector("pre,code");
      if (code && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code.innerText).then(function(){ notify("Code copied to clipboard."); })
          .catch(function(){ notify("Clipboard access is unavailable in this browser."); });
      } else notify("Select the code block and copy it manually.");
      return;
    }
    if (lower.indexOf("generate") !== -1 || lower.indexOf("start dubbing") !== -1 || lower.indexOf("convert chapter") !== -1 || lower.indexOf("create voice clone") !== -1) {
      notify("Your creation flow is ready in the UI.", "Voice generation and media processing will be connected in the backend phase.");
      return;
    }
    if (lower.indexOf("save") !== -1 || lower.indexOf("discard") !== -1) {
      notify(lower.indexOf("discard") !== -1 ? "Draft cleared in this preview." : "Your UI action is ready.", "Persistent saving will be added with the backend.");
      return;
    }
    if (lower.indexOf("download") !== -1 || lower.indexOf("export") !== -1) {
      notify("Export controls are in place.", "Connect storage and generation services to enable real downloads.");
      return;
    }
    if (lower.indexOf("invite") !== -1 || lower.indexOf("create new key") !== -1 || lower.indexOf("configure") !== -1 || lower.indexOf("connect") !== -1) {
      notify("This workflow is mapped in the frontend.", "Account actions and API connections are part of the backend phase.");
      return;
    }
    if (lower.indexOf("sign in") !== -1 || lower.indexOf("continue with google") !== -1 || lower.indexOf("enterprise sso") !== -1 || lower.indexOf("create free account") !== -1) {
      notify("Authentication screen is ready.", "Secure sign-in will be connected after the frontend review.");
      return;
    }
    if (lower.indexOf("retry connection") !== -1) {
      notify("Retry requested.", "No voice service is connected yet.");
      return;
    }
    notify("This control is ready for integration.", "Backend services are intentionally not connected in this phase.");
  }

  document.addEventListener("click", function (event) {
    var demoTab = event.target.closest("[data-demo-tab]");
    if (demoTab) {
      var modes = {
        tts: ["Text to Speech", "Write a short script and choose a voice."],
        music: ["Music", "Describe the mood, style and energy you want to hear."],
        transcribe: ["Transcription", "Add an audio file in the studio to turn speech into text."],
        dubbing: ["Dubbing", "Describe the language you want to localize into."],
        voice: ["Voice Design", "Describe the voice you want to create."]
      };
      Array.prototype.forEach.call(document.querySelectorAll("[data-demo-tab]"), function (tab) {
        var selected = tab === demoTab;
        tab.setAttribute("aria-pressed", selected ? "true" : "false");
        tab.classList.toggle("is-active", selected);
      });
      var mode = modes[demoTab.getAttribute("data-demo-tab")] || modes.tts;
      var heading = document.getElementById("demo-panel-title");
      var editor = document.getElementById("demo-text");
      if (heading) heading.textContent = mode[0];
      if (editor) editor.placeholder = mode[1];
      return;
    }
    var demoGenerate = event.target.closest("[data-demo-generate]");
    if (demoGenerate) {
      var activeDemo = document.querySelector("[data-demo-tab][aria-pressed='true']");
      var selectedMode = activeDemo ? activeDemo.getAttribute("data-demo-tab") : "tts";
      var demoRoutes = { music: "music-stems", transcribe: "batch-synthesis", dubbing: "dubbing", voice: "voice-design", tts: "text-to-speech" };
      navigate(demoRoutes[selectedMode] || "text-to-speech");
      return;
    }
    var voiceChoice = event.target.closest(".demo-voice");
    if (voiceChoice) {
      Array.prototype.forEach.call(document.querySelectorAll(".demo-voice"), function (voice) {
        var selected = voice === voiceChoice;
        voice.classList.toggle("is-selected", selected);
        voice.setAttribute("aria-pressed", selected ? "true" : "false");
      });
      return;
    }
    var publicNode = event.target.closest("[data-public]");
    if (publicNode && window.OVPublic) { event.preventDefault(); window.location.hash = "/public/" + publicNode.getAttribute("data-public"); return; }
    var routeNode = event.target.closest("[data-route]");
    if (routeNode) {
      event.preventDefault();
      navigate(routeNode.getAttribute("data-route"));
      return;
    }

    if (event.target.closest("#mobile-menu")) {
      var side = document.getElementById("app-sidebar");
      if (side) side.classList.toggle("sidebar-open");
      return;
    }
    if (event.target.closest("#topbar-search")) {
      var sideForSearch = document.getElementById("app-sidebar");
      if (sideForSearch && window.matchMedia("(max-width: 820px)").matches) sideForSearch.classList.add("sidebar-open");
      var search = document.getElementById("sidebar-search");
      if (search) {
        search.focus();
        search.scrollIntoView({ block: "nearest" });
      }
      return;
    }

    var anchor = event.target.closest("a");
    if (anchor) {
      var href = anchor.getAttribute("href") || "";
      var target = routeFromLabel(anchor.innerText || anchor.textContent);
      if (href === "#" || href === "" || href.indexOf("javascript:") === 0) {
        if (target) {
          event.preventDefault();
          navigate(target);
        } else if (href === "#") {
          event.preventDefault();
          notify("This link will be connected in the next product pass.");
        }
      }
      return;
    }

    var button = event.target.closest("button");
    if (button && !button.disabled) {
      var buttonText = (button.innerText || button.textContent || "").toLowerCase();
      if (button.closest("#screen-content")) {
        if (buttonText.indexOf("continue to studio") !== -1 || buttonText.indexOf("skip setup") !== -1) {
          event.preventDefault();
          navigate("overview");
          return;
        }
        if (button.id !== "audio-play") handleButton(button);
        return;
      }
      var buttonRoute = routeFromLabel(button.innerText || button.textContent);
      if (buttonRoute) {
        event.preventDefault();
        navigate(buttonRoute);
        return;
      }
      if (button.id !== "audio-play") handleButton(button);
    }
  });

  document.addEventListener("submit", function (event) {
    event.preventDefault();
    var form = event.target;
    if (form && typeof form.reportValidity === "function" && !form.reportValidity()) return;
    notify("Form layout is ready.", "Authentication, billing and saved records will be connected in the backend phase.");
  });

  document.addEventListener("change", function (event) {
    var target = event.target;
    if (target && target.matches('input[type="file"]') && target.files && target.files.length) {
      notify(target.files.length + " file selected.", "The upload UI is ready; file storage will be connected later.");
    }
  });

  document.addEventListener("input", function (event) {
    var target = event.target;
    if (target && target.id === "demo-text") {
      var counter = document.getElementById("demo-count");
      if (counter) counter.textContent = target.value.length.toLocaleString() + " / 1,200";
      return;
    }
    if (!target || target.id !== "sidebar-search") return;
    var query = target.value.toLowerCase().trim();
    Array.prototype.forEach.call(document.querySelectorAll("[data-nav-group]"), function (group) {
      var links = Array.prototype.slice.call(group.querySelectorAll(".nav-link"));
      var visible = 0;
      links.forEach(function (link) {
        var match = !query || link.textContent.toLowerCase().indexOf(query) !== -1;
        link.hidden = !match;
        if (match) visible++;
      });
      group.hidden = visible === 0;
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.target && event.target.id === "sidebar-search" && event.key === "Enter") {
      var firstMatch = document.querySelector(".sidebar-nav .nav-link:not([hidden])");
      if (firstMatch) {
        event.preventDefault();
        navigate(firstMatch.getAttribute("data-route"));
      }
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      var search = document.getElementById("sidebar-search");
      if (search) search.focus();
    }
    if (event.key === "Escape") {
      var side = document.getElementById("app-sidebar");
      if (side) side.classList.remove("sidebar-open");
    }
  });

  window.addEventListener("hashchange", function () {
    var hash = window.location.hash || "#home";
    if (hash !== "#home" && hash !== "#/" && hash !== "#" && !/^#\/app\//i.test(hash)) {
      if (document.querySelector(".landing-view")) return;
    }
    var id = currentRoute();
    if (id.indexOf("public:") === 0 && window.OVPublic) window.OVPublic.render(id.slice(7));
    else if (id === "landing") renderLanding();
    else renderShell(id);
  });

  var initial = currentRoute();
  if (initial.indexOf("public:") === 0 && window.OVPublic) window.OVPublic.render(initial.slice(7));
  else if (initial === "landing") renderLanding();
  else renderShell(initial);
})();