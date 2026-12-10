(() => {
  const $ = (q, root=document) => root.querySelector(q);
  const $$ = (q, root=document) => [...root.querySelectorAll(q)];
  const state = {
    page: "home",
    dubStep: 1,
    dubbingFile: "",
    sourceLang: "Auto detect",
    targetLang: "Tamil",
    lipSync: true,
    voiceFilter: "All voices",
    voiceSearch: "",
    projectSearch: "",
    favorites: ["Maya Chen"],
    generated: false,
    toolFile: null
  };

  const voices = [
    {name:"Maya Chen",role:"Warm storyteller",desc:"Calm, expressive and conversational",tags:["Female","American","Warm"],initial:"M",tone:"tone-a"},
    {name:"James Carter",role:"Confident narrator",desc:"Clear delivery with a rich low tone",tags:["Male","British","Narration"],initial:"J",tone:"tone-b"},
    {name:"Ananya Rao",role:"Friendly presenter",desc:"Bright, natural and easy to listen to",tags:["Female","Indian","Friendly"],initial:"A",tone:"tone-c"},
    {name:"Leo Martin",role:"Creative voice",desc:"Youthful energy with a playful edge",tags:["Male","American","Energetic"],initial:"L",tone:"tone-d"},
    {name:"Sofia Laurent",role:"Elegant storyteller",desc:"Soft, measured and articulate",tags:["Female","French","Calm"],initial:"S",tone:"tone-e"},
    {name:"Arjun Mehta",role:"Thoughtful narrator",desc:"Grounded voice for long-form content",tags:["Male","Indian","Deep"],initial:"A",tone:"tone-f"}
  ];
  const projects = [
    {name:"Product launch — English",type:"Text to speech",date:"Today · 10:42 AM",status:"Ready",glyph:"◉",color:"ic-purple"},
    {name:"Creator intro — Tamil",type:"AI dubbing",date:"Yesterday · 4:18 PM",status:"Ready",glyph:"◫",color:"ic-peach"},
    {name:"Podcast episode 08",type:"Voice changer",date:"Dec 08 · 11:06 AM",status:"Draft",glyph:"⌁",color:"ic-mint"},
    {name:"Studio notes",type:"Speech to text",date:"Dec 06 · 8:34 PM",status:"Ready",glyph:"≋",color:"ic-blue"}
  ];
  const pageNames = {home:"Home",studio:"Studio",text:"Text to speech",dialogue:"Text to dialogue",dubbing:"Dubbing",soundfx:"Sound effects",music:"Music",changer:"Voice changer",transcribe:"Speech to text",isolator:"Voice isolator",voicedesign:"Voice design",clone:"Voice cloning",voices:"Voice library",myvoices:"My voices",agents:"Agents",projects:"Projects",api:"API keys",usage:"Usage & billing",settings:"Settings",media:"Image & video",align:"Forced alignment",remix:"Voice remix",pronunciation:"Pronunciation",realtime:"Realtime playground",audionative:"Audio Native"};
  const languages = ["Tamil","English","Hindi","Telugu","Malayalam","Kannada","Bengali","Marathi","Spanish","French","German","Japanese","Korean","Arabic","Portuguese"];

  function pageHeading(kicker,title,desc,button="") {
    return `<div class="page-heading"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><p>${desc}</p></div>${button}</div>`;
  }
  function button(label,action,kind="primary-btn",icon="") {
    const attr = pageNames[action] ? "data-page" : "data-action";
    return `<button class="${kind}" ${attr}="${action}">${label}${icon ? ` <span class="btn-arrow">${icon}</span>` : ""}</button>`;
  }
  function voiceAvatar(v) {
    return `<div class="voice-avatar ${v.tone||""}">${v.initial}</div>`;
  }
  function projectRows(list=projects) {
    return list.map(p=>`<div class="project-row"><div class="project-thumb ${p.color}">${p.glyph}</div><div><strong>${p.name}</strong><small>${p.type}</small></div><span class="project-date">${p.date}</span><span class="status-chip ${p.status==="Ready"?"done":""}"><i></i>${p.status}</span><span class="more">···</span></div>`).join("");
  }
  function homePage() {
    return "\n<div class=\"marketing-shell\">\n  <div class=\"marketing-top\">\n    <div class=\"promo-strip editorial-promo\"><span class=\"promo-tag\">OPENVOICE STUDIO</span><span>One workspace for the voices, visuals and sounds behind your next idea.</span><a href=\"#platform\">Explore the platform <b>→</b></a></div>\n    <header class=\"marketing-header\">\n      <a class=\"marketing-brand\" href=\"#\" data-page=\"home\"><img class=\"brand-logo-img\" src=\"openvoicelabs-logo.png?v=20261210-logo-fixed-12\" width=\"500\" height=\"96\" alt=\"OpenVoiceLabs\" draggable=\"false\" data-protected-logo fetchpriority=\"high\"></a>\n      <nav class=\"marketing-nav\"><a href=\"#platform\">Platform</a><a href=\"#features\">Explore</a><a href=\"#developers\">Developers</a><a href=\"#pricing\">Pricing</a></nav>\n      <div class=\"marketing-actions\"><button class=\"marketing-sales\" data-action=\"sales\">Talk to sales</button><button class=\"marketing-cta\" data-action=\"create\">Join free</button><button class=\"marketing-account\" data-action=\"profile\" aria-label=\"Open account\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"3.5\"></circle><path d=\"M4.8 20c.7-3.6 3.3-5.5 7.2-5.5s6.5 1.9 7.2 5.5\"></path></svg></button></div>\n    </header>\n  </div>\n  <section class=\"marketing-hero\">\n    <div class=\"hero-glow hero-glow-a\"></div><div class=\"hero-glow hero-glow-b\"></div>\n    <div class=\"marketing-hero-copy\">\n      <div class=\"marketing-eyebrow\"><i></i> VOICE AI, BUILT AROUND YOU</div>\n      <h1>Your brand\'s voice,<br><em>everywhere it speaks.</em></h1>\n      <p>Create expressive voiceovers, localize audio, and prototype conversational experiences — all from one connected creative workspace.</p>\n      <div class=\"marketing-hero-actions\"><button class=\"marketing-cta large\" data-action=\"create\">Start creating <span>↗</span></button><a href=\"#platform\" class=\"hero-text-link\">Explore the platform <span>↓</span></a></div>\n      <div class=\"hero-trust\"><span class=\"trust-check\">✓</span> No setup needed <i></i> Create in your browser <i></i> Built for every voice</div>\n    </div>\n    <div class=\"hero-bottom-line\"><span>ONE PLATFORM</span><span>VOICE · AUDIO · AGENTS · API</span><span>MADE TO MOVE WITH YOU</span></div>\n  </section>\n  <section class=\"platform-section\" id=\"platform\">\n    <div class=\"section-intro\"><div class=\"marketing-eyebrow light\"><i></i> ONE CONNECTED PLATFORM</div><h2>One voice.<br>Many ways to <em>create.</em></h2><p>Choose a product to explore its workspace, then move from the first creative spark to a more complete voice experience.</p></div>\n    <div class=\"platform-sales-cta\"><button type=\"button\" data-action=\"sales\">Talk to sales</button></div>\n    <div class=\"product-tabs\" role=\"tablist\" aria-label=\"OpenVoice products\">\n      <button class=\"product-tab\" id=\"product-tab-creative\" data-home-tab=\"creative\" role=\"tab\" aria-selected=\"false\" aria-controls=\"hub-panel-creative\"><span class=\"pillar-orb pillar-orb-creative\" aria-hidden=\"true\"></span> OpenVoice Creative</button>\n      <button class=\"product-tab active\" id=\"product-tab-agents\" data-home-tab=\"agents\" role=\"tab\" aria-selected=\"true\" aria-controls=\"hub-panel-agents\"><span class=\"pillar-orb pillar-orb-agents\" aria-hidden=\"true\"></span> OpenVoice Agents</button>\n      <button class=\"product-tab\" id=\"product-tab-api\" data-home-tab=\"api\" role=\"tab\" aria-selected=\"false\" aria-controls=\"hub-panel-api\"><span class=\"pillar-orb pillar-orb-api\" aria-hidden=\"true\"></span> OpenVoice API</button>\n    </div>\n    <div class=\"product-panel\" id=\"hub-panel-creative\" role=\"tabpanel\" aria-labelledby=\"product-tab-creative\" data-hub-panel=\"creative\" hidden>\n      <div class=\"creative-product-label\"><span class=\"creative-product-icon\">✳</span><strong>OpenVoice Creative</strong></div>\n      <div class=\"product-copy\"><div class=\"panel-index\">01 / CREATE</div><h3>Turn a blank page<br>into <em>something heard.</em></h3><p>Generate expressive speech, localize content and shape audio with a focused creative workspace.</p><div class=\"product-link-row\"><button class=\"dark-cta\" data-page=\"text\">Explore voice tools <span>↗</span></button><span class=\"product-note\">Text to speech · Dubbing · Studio</span></div></div>\n      <div class=\"creative-demo\">\n        <div class=\"demo-window-top\"><span class=\"demo-window-title\"><i></i> VOICE STUDIO</span><span class=\"demo-window-status\">PREVIEW</span></div>\n        <div class=\"creative-demo-body\"><div class=\"demo-label\">YOUR SCRIPT</div><div class=\"creative-style-presets\" role=\"group\" aria-label=\"Voice style\"><button class=\"active\" type=\"button\" data-creative-style=\"Narration\">Narration</button><button type=\"button\" data-creative-style=\"Conversational\">Conversational</button><button type=\"button\" data-creative-style=\"Characters\">Characters</button><button type=\"button\" data-creative-style=\"Advertisement\">Advertisement</button></div><p class=\"demo-script\">“The best stories don't just reach people. They make people feel something.”</p><div class=\"demo-voice-row\"><span class=\"demo-avatar\">M</span><span><b>Maya Chen</b><small>Warm storyteller · English</small></span><button class=\"demo-play\" data-action=\"creative-preview\" aria-label=\"Play voice preview\">▶</button></div><div class=\"demo-wave\" aria-label=\"Decorative audio waveform\"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><input class=\"creative-scrubber\" id=\"creativeScrubber\" type=\"range\" min=\"0\" max=\"8\" step=\"0.1\" value=\"0\" aria-label=\"Preview position\"><div class=\"demo-audio-meta\"><span id=\"creativeElapsed\">00:00</span><span>00:08</span></div></div>\n      </div>\n    </div>\n    <div class=\"product-panel active\" id=\"hub-panel-agents\" role=\"tabpanel\" aria-labelledby=\"product-tab-agents\" data-hub-panel=\"agents\">\n      <div class=\"product-copy\"><div class=\"panel-index\">02 / CONVERSE</div><h3>Build conversations<br>that feel <em>natural.</em></h3><p>Prototype voice agents, test dialogue and design helpful experiences for customers and teams.</p><div class=\"product-link-row\"><button class=\"dark-cta\" data-page=\"agents\">Explore voice agents <span>↗</span></button><span class=\"product-note\">Voice agents · Realtime · Audio Native</span></div></div>\n      <div class=\"agent-demo\">\n        <div class=\"demo-window-top\"><span class=\"demo-window-title\"><i></i> AGENT PLAYGROUND</span><span class=\"demo-window-status\">SIMULATED</span></div>\n        <div class=\"agent-chat-log\" id=\"agentChatLog\"><div class=\"agent-message bot\"><span>OV</span><p>Hi there. Welcome to OpenVoice. What would you like to create today?</p></div><div class=\"agent-message user\"><p>I'd like to make a voiceover for my video.</p></div><div class=\"agent-message bot\"><span>OV</span><p>Absolutely. We can start with your script and find a voice that fits your story.</p></div></div>\n        <div class=\"agent-chat-compose\"><input id=\"agentDemoInput\" type=\"text\" maxlength=\"180\" placeholder=\"Write a message to the demo agent…\"><button data-action=\"agent-demo-send\" aria-label=\"Send message\">↑</button></div><div class=\"agent-demo-foot\">Example conversation · No live agent connected</div>\n      </div>\n    </div>\n    <div class=\"product-panel\" id=\"hub-panel-api\" role=\"tabpanel\" aria-labelledby=\"product-tab-api\" data-hub-panel=\"api\" hidden>\n      <div class=\"product-copy\"><div class=\"panel-index\">03 / BUILD</div><h3>Bring voice into<br>your <em>products.</em></h3><p>Explore a developer-first API surface for speech, music and sound generation. Start with a simple request.</p><div class=\"product-link-row\"><button class=\"dark-cta\" data-page=\"api\">Explore developer tools <span>↗</span></button><span class=\"product-note\">TypeScript · REST · Webhooks</span></div></div>\n      <div class=\"api-demo\" id=\"api-legacy-panel\">\n        <div class=\"demo-window-top\"><span class=\"demo-window-title\"><i></i> API QUICKSTART</span><span class=\"demo-window-status\">CODE PREVIEW</span></div>\n        <div class=\"api-code-tabs\"><button class=\"active\" data-code-tab=\"text\">Text</button><button data-code-tab=\"music\">Music</button><button data-code-tab=\"sound\">Sound effects</button></div>\n        <div class=\"code-card\"><div class=\"code-top\"><span><i></i><i></i><i></i></span><small>TypeScript</small><button data-action=\"api-copy\">Copy</button></div><pre id=\"apiCodeSample\"><code>const response = await fetch(\n  \"https://api.openvoicelabs.com/v1/speech\",\n  {\n    method: \"POST\",\n    headers: {\n      Authorization: \"Bearer YOUR_API_KEY\",\n      \"Content-Type\": \"application/json\"\n    },\n    body: JSON.stringify({\n      text: \"Hello from OpenVoice\",\n      voice: \"maya-chen\"\n    })\n  }\n);</code></pre></div>\n        <div class=\"api-run-row\"><span><i></i> Example request · preview only</span><button data-action=\"api-run\">Run example <b>▶</b></button></div>\n      </div>\n    </div>\n  </section>\n<section class=\"agents-feature-section\" id=\"agents\">\n  <article class=\"agents-feature-card\">\n    <div class=\"agents-feature-copy\">\n      <div class=\"agents-product-label\"><span class=\"agents-product-icon\"><span class=\"agents-mini-orb\"></span></span><strong>OpenVoice Agents</strong></div>\n      <h2>Agents that talk,<br>type, and take action</h2>\n      <p>Voice and chat agents in 90+ languages that connect to your systems and resolve the issue. Tap the demo to try it.</p>\n    </div>\n    <div class=\"agents-demo-card\">\n      <div class=\"agents-demo-stage\">\n        <div class=\"agents-voice-view\" id=\"agentsVoiceView\">\n          <div class=\"agents-orb-aura\"></div>\n          <div class=\"agents-orb\" id=\"agentsDemoOrb\" aria-label=\"Voice agent orb\"><canvas class=\"agents-orb-canvas\" id=\"agentsOrbCanvas\" aria-hidden=\"true\"></canvas><span class=\"agents-orb-gloss\"></span><span class=\"agents-orb-grain\"></span></div>\n          <button type=\"button\" class=\"agents-call-button\" id=\"agentsCallButton\" data-action=\"agent-call\" aria-label=\"Start voice demo\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7.2 3.8 9.8 7a1.7 1.7 0 0 1-.1 2.3l-1.4 1.4a14.3 14.3 0 0 0 5 5l1.4-1.4a1.7 1.7 0 0 1 2.3-.1l3.2 2.6a1.7 1.7 0 0 1 .4 2.1l-.8 1.5a2.1 2.1 0 0 1-2.2 1.1C9.8 20.4 3.6 14.2 2.5 6.4a2.1 2.1 0 0 1 1.1-2.2l1.5-.8a1.7 1.7 0 0 1 2.1.4Z\"></path></svg></button>\n          <p class=\"agents-voice-caption\" id=\"agentsVoiceCaption\">Tap to start a live demo</p>\n        </div>\n        <div class=\"agents-chat-view\" id=\"agentsChatView\" hidden>\n          <div class=\"agents-chat-avatar\"><span class=\"agents-mini-orb\"></span></div>\n          <div class=\"agents-chat-messages\" id=\"agentsChatMessages\" aria-live=\"polite\"></div>\n          <div class=\"agents-chat-status\"><i></i><span>Connecting...</span><small>Interactive preview · no live agent connected</small></div>\n          <form class=\"agents-chat-form\" id=\"agentsChatForm\"><input id=\"agentsChatInput\" type=\"text\" maxlength=\"240\" placeholder=\"Type a message...\" autocomplete=\"off\" aria-label=\"Type a message\"><button type=\"submit\" aria-label=\"Send message\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 12h13M12 5l7 7-7 7\"></path></svg></button></form>\n        </div>\n      </div>\n      <div class=\"agents-demo-controls\">\n        <div class=\"agents-persona-wrap\">\n          <button type=\"button\" class=\"agents-persona\" data-action=\"agent-persona\" aria-expanded=\"false\"><span class=\"agents-persona-avatar\"><span class=\"agents-mini-orb\"></span></span><span class=\"agents-persona-name\" id=\"agentsPersonaName\">OpenVoice agent</span><span class=\"agents-chevron\">⌄</span></button>\n          <div class=\"agents-persona-menu\" id=\"agentsPersonaMenu\" hidden><button type=\"button\" data-agent-persona-choice=\"OpenVoice agent\">OpenVoice agent <small>Balanced · Multilingual</small></button><button type=\"button\" data-agent-persona-choice=\"Maya Chen\">Maya Chen <small>Warm · Conversational</small></button><button type=\"button\" data-agent-persona-choice=\"Arjun Mehta\">Arjun Mehta <small>Clear · Thoughtful</small></button></div>\n        </div>\n        <div class=\"agents-mode-switch\" role=\"group\" aria-label=\"Demo mode\"><button type=\"button\" class=\"active\" data-agent-mode=\"voice\" aria-pressed=\"true\">Voice</button><button type=\"button\" data-agent-mode=\"chat\" aria-pressed=\"false\">Chat</button></div>\n      </div>\n    </div>\n  </article>\n</section>\n<section class=\"api-feature-section\" id=\"developers\">\n  <article class=\"api-feature-card\" id=\"elevenapi\">\n    <div class=\"api-feature-copy\">\n      <div class=\"api-product-label\"><span class=\"api-product-icon\">⌘</span><strong>OpenVoice API</strong></div>\n      <h2>Bring voice into<br>your <em>products.</em></h2>\n      <p>Build with speech, music and sound generation. Start with a clear example, choose your SDK language and adapt the request to your app.</p>\n      <div class=\"api-capability-tags\"><span>Text to speech</span><span>Music</span><span>Sound effects</span></div>\n    </div>\n    <div class=\"api-playground-card\">\n      <div class=\"api-playground-top\"><div><span class=\"api-live-dot\"></span><strong>API QUICKSTART</strong></div><span>CODE PREVIEW</span></div>\n      <div class=\"api-playground-controls\">\n        <div class=\"api-kind-tabs\" role=\"group\" aria-label=\"API example\">\n          <button class=\"active\" type=\"button\" data-api-kind=\"text\" aria-pressed=\"true\">Text / TTS</button>\n          <button type=\"button\" data-api-kind=\"music\" aria-pressed=\"false\">Music</button>\n          <button type=\"button\" data-api-kind=\"sound\" aria-pressed=\"false\">Sound effects</button>\n        </div>\n        <div class=\"api-language-tabs\" role=\"group\" aria-label=\"SDK language\">\n          <button class=\"active\" type=\"button\" data-api-language=\"typescript\" aria-pressed=\"true\">TypeScript</button>\n          <button type=\"button\" data-api-language=\"python\" aria-pressed=\"false\">Python</button>\n        </div>\n      </div>\n      <div class=\"api-editor\">\n        <div class=\"api-editor-top\"><span><i></i><i></i><i></i></span><small id=\"apiLanguageLabel\">TypeScript</small><button type=\"button\" data-action=\"api-copy\">Copy code</button></div>\n        <pre class=\"api-editor-code\"><code id=\"openVoiceApiCode\">const response = await fetch(\"/v1/speech\", {\n  method: \"POST\",\n  headers: {\n    Authorization: \"Bearer YOUR_API_KEY\",\n    \"Content-Type\": \"application/json\"\n  },\n  body: JSON.stringify({\n    text: \"Hello from OpenVoice\",\n    voice: \"maya-chen\"\n  })\n});</code></pre>\n      </div>\n      <div class=\"api-playground-footer\"><span><i></i> Example only · connect your API endpoint to run live</span><button type=\"button\" data-action=\"api-run\">Run preview <b>↗</b></button></div>\n    </div>\n  </article>\n</section>\n  <section class=\"capability-section\" id=\"features\">\n    <div class=\"capability-heading\"><div><div class=\"marketing-eyebrow light\"><i></i> MADE FOR THE WAY YOU WORK</div><h2>More than a voice.<br><em>A whole creative language.</em></h2></div><p>From a single line of dialogue to a complete audio experience, every tool works together.</p></div>\n    <div class=\"capability-grid\">\n      <article class=\"capability-card capability-large\"><div class=\"capability-kicker\">01 — CREATE</div><div class=\"capability-art voice-art\"><div class=\"mini-orb\"></div><div class=\"mini-wave\"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div><h3>Voices with character.</h3><p>Build natural speech, design vocal styles and bring every script to life.</p><button data-page=\"text\">Explore voice creation ↗</button></article>\n      <article class=\"capability-card\"><div class=\"capability-kicker\">02 — LOCALIZE</div><div class=\"capability-art language-art\"><span>EN</span><b>↔</b><span>தமிழ்</span><span>ES</span><span>हिंदी</span></div><h3>Speak every language.</h3><p>Adapt your message for audiences around the world.</p><button data-page=\"dubbing\">Explore dubbing ↗</button></article>\n      <article class=\"capability-card\"><div class=\"capability-kicker\">03 — BUILD</div><div class=\"capability-art code-art\"><span>const voice =</span><b> await</b><span> openVoice()</span><i>▍</i></div><h3>Made for makers.</h3><p>Connect voice experiences to your apps with a developer-first workflow.</p><button data-page=\"api\">Explore the API ↗</button></article>\n    </div>\n  </section>\n  <section class=\"pricing-section\" id=\"pricing\">\n    <div class=\"pricing-heading\"><div class=\"marketing-eyebrow light\"><i></i> PLANS THAT GROW WITH YOU</div><h2>Make room for<br><em>what's next.</em></h2><p>Start exploring, then choose the space your ideas need.</p><div class=\"pricing-toggle\" role=\"group\" aria-label=\"Billing period\"><button data-pricing=\"monthly\">Monthly</button><button class=\"active\" data-pricing=\"yearly\">Yearly <span>2 months free</span></button></div><small class=\"pricing-disclaimer\">Illustrative plan preview based on the supplied structure · billing is not connected yet</small></div>\n    <div class=\"pricing-grid\">\n      <article class=\"price-card\"><div class=\"price-top\"><span>STARTER</span><small>For independent creators</small></div><div class=\"price-amount\"><strong data-plan-price data-monthly=\"$6\" data-yearly=\"$5\">$5</strong><span>/ month</span></div><p class=\"price-description\">30,000 monthly credits for everyday creation.</p><button class=\"price-button secondary\" data-action=\"upgrade\">Choose Starter</button><div class=\"price-divider\"></div><b>Included</b><ul><li>30,000 monthly credits</li><li>Voice generation essentials</li><li>Personal projects</li><li>First-month introductory offer</li></ul></article>\n      <article class=\"price-card featured\"><div class=\"popular-label\">MOST POPULAR</div><div class=\"price-top\"><span>CREATOR</span><small>For people who make things</small></div><div class=\"price-amount\"><strong data-plan-price data-monthly=\"$22\" data-yearly=\"$18.33\">$18</strong><span>/ month</span></div><p class=\"price-description\">121,000 monthly credits for a growing creative workflow.</p><button class=\"price-button primary\" data-action=\"upgrade\">Choose Creator</button><div class=\"price-divider\"></div><b>Everything in Starter, plus</b><ul><li>121,000 monthly credits</li><li>Expanded voice and language options</li><li>Commercial-use options</li><li>First-month introductory offer</li></ul></article>\n      <article class=\"price-card\"><div class=\"price-top\"><span>PRO</span><small>For teams and builders</small></div><div class=\"price-amount\"><strong data-plan-price data-monthly=\"$99\" data-yearly=\"$82.50\">$82</strong><span>/ month</span></div><p class=\"price-description\">600,000 monthly credits for demanding production workflows.</p><button class=\"price-button secondary\" data-action=\"upgrade\">Choose Pro</button><div class=\"price-divider\"></div><b>Everything in Creator, plus</b><ul><li>600,000 monthly credits</li><li>Developer API workflows</li><li>Advanced voice-cloning tiers</li><li>Team and production controls</li></ul></article>\n    </div>\n    <div class=\"pricing-extra-row\"><article class=\"pricing-extra-card\"><div><b>FREE</b><small>Start exploring with no subscription.</small></div><button type=\"button\" data-action=\"create\">Join free <span>↗</span></button></article><article class=\"pricing-extra-card\"><div><b>SCALE / BUSINESS</b><small>Custom volumes, concurrency and enterprise workflows.</small></div><button type=\"button\" data-action=\"sales\">Talk to sales <span>↗</span></button></article></div>\n  </section>\n  <section class=\"faq-section\">\n    <div class=\"faq-heading\"><div class=\"marketing-eyebrow light\"><i></i> GOOD QUESTIONS</div><h2>Curious? <em>Good.</em></h2><p>A few quick answers to help you get started.</p></div>\n    <div class=\"faq-list\">\n      <details><summary>What can I create with OpenVoice Labs?<span>+</span></summary><p>Explore text-to-speech, voice design, dubbing, audio tools and conversational agent experiences in one workspace.</p></details>\n      <details><summary>Can I use my own voice recordings?<span>+</span></summary><p>Audio upload interfaces are available in the workspace. Processing and voice cloning require the relevant backend service and appropriate rights or consent.</p></details>\n      <details><summary>Does the live orb send my microphone audio anywhere?<span>+</span></summary><p>No. The orb uses local browser audio analysis to estimate volume and animate the visual. It does not record or upload microphone audio.</p></details>\n      <details><summary>Is the API ready for production?<span>+</span></summary><p>The code samples show the intended integration shape. A production API endpoint, authentication service and secure backend still need to be connected.</p></details>\n      <details><summary>Does the voice preview use OpenVoice models?<span>+</span></summary><p>The landing-page voice button currently uses your browser’s built-in speech synthesis as a local preview. It is not yet connected to a hosted OpenVoice voice model.</p></details>\n      <details><summary>Can I use the workspace on my phone?<span>+</span></summary><p>Yes. The interface is responsive and can be explored in a modern mobile browser. Some production workflows still need their backend integrations.</p></details>\n      <details><summary>Does the agent demo contact a real customer service agent?<span>+</span></summary><p>No. The current chat is a local interactive sample, and the microphone-reactive orb analyzes audio in your browser. No live agent service is connected.</p></details>\n      <details><summary>Can I connect my own API key?<span>+</span></summary><p>The code playground shows an example request shape. Secure key storage, server-side proxying and a production API endpoint must be added before sending real requests.</p></details>\n      <details><summary>Are the displayed plan prices active subscriptions?<span>+</span></summary><p>No. Prices are illustrative previews only. Checkout, subscription management and payment processing are not connected yet.</p></details>\n    </div>\n  </section>\n  <section class=\"closing-cta\"><div class=\"closing-cta-copy\"><span class=\"closing-cta-kicker\">YOUR NEXT IDEA STARTS HERE</span><h2>Give your ideas<br>a voice of their own.</h2><p>Explore the creative workspace and see what you can build.</p></div><div class=\"closing-cta-actions\"><button class=\"marketing-cta large\" data-action=\"create\">Start creating <span>↗</span></button><button class=\"closing-sales\" data-action=\"sales\">Talk to sales</button></div></section>\n  <footer class=\"marketing-footer\"><a class=\"marketing-brand\" href=\"#\" data-page=\"home\"><img class=\"brand-logo-img\" src=\"openvoicelabs-logo.png?v=20261210-logo-fixed-12\" width=\"500\" height=\"96\" alt=\"OpenVoiceLabs\" draggable=\"false\" data-protected-logo loading=\"lazy\"></a><span>Voice, audio and conversations — all in one place.</span><div><a href=\"#platform\">Platform</a><a href=\"#pricing\">Pricing</a><a href=\"#developers\">Developers</a></div><small>© 2026 OpenVoice Labs · Frontend preview</small></footer>\n</div>";
  }

  function textPage() {
    return `
      ${pageHeading("VOICE GENERATION","Text to speech","Create expressive speech with a voice that feels unmistakably human.",button("＋ New project","create","primary-btn"))}
      <div class="tool-layout">
        <section class="editor-panel">
          <div class="editor-title"><h3>Script</h3><small>Write, paste or start with a sample</small></div>
          <div class="field-label">Your text <span id="charCount">0 / 5,000 characters</span></div>
          <textarea class="textarea" id="ttsText" maxlength="5000" placeholder="Type something worth listening to…&#10;&#10;Your words will come to life here."></textarea>
          <div class="editor-toolbar"><span>Tip: Use punctuation to guide natural pauses.</span><div class="toolbar-actions"><button class="mini-tool" title="Clear text" data-action="clear-text">⌫</button><button class="mini-tool" title="Insert sample" data-action="sample-text">✦</button></div></div>
          <div class="field-label">Choose a voice</div>
          <button class="voice-select" data-action="choose-voice"><span class="voice-avatar">M</span><span class="voice-meta"><strong id="selectedVoice">Maya Chen</strong><small id="selectedVoiceInfo">Warm storyteller · American</small></span><span class="preview-btn">▶</span><span>⌄</span></button>
          <div class="field-row">
            <div><div class="field-label">Model</div><select class="select" id="ttsModel"><option>OpenVoice Natural v1</option><option>OpenVoice Expressive v1</option><option>OpenVoice Multilingual beta</option></select></div>
            <div><div class="field-label">Language</div><select class="select" id="ttsLanguage"><option>Auto detect</option><option>English</option><option>Tamil</option><option>Hindi</option><option>Spanish</option></select></div>
          </div>
          <div class="audio-preview">
            <div class="audio-preview-head"><span>VOICE PREVIEW</span><span>Sample · 0:08</span></div>
            <div class="waveform">${[18,32,48,22,60,84,44,68,35,25,74,92,56,33,64,45,23,76,52,35,68,42,18,54,88,36,59,27,49,70,30,46,18,64,40,22,55,33,72,45,26,59,34,78,41,22,62,39,56,25,71,34,49,18,61].map((v)=>`<i style="--h:${v}%"></i>`).join("")}</div>
            <div class="audio-controls"><button class="play-large" data-action="preview">▶</button><span class="audio-time">0:00</span><div class="audio-track"><span></span></div><span class="audio-time">0:08</span></div>
          </div>
          <div class="generate-bar"><small>Estimated usage: <strong>~1 credit per character</strong></small><button class="primary-btn" data-action="generate">Generate speech <span>✦</span></button></div>
        </section>
        <aside class="settings-panel">
          <h3>Voice settings</h3>
          <div class="setting-row"><div><strong>Stability</strong><small>Consistent delivery</small></div><span class="slider-value" id="stabilityValue">65</span></div><input class="range" id="stability" type="range" min="0" max="100" value="65">
          <div class="setting-row"><div><strong>Similarity</strong><small>Match the selected voice</small></div><span class="slider-value" id="similarityValue">80</span></div><input class="range" id="similarity" type="range" min="0" max="100" value="80">
          <div class="setting-row"><div><strong>Style exaggeration</strong><small>Expressive variation</small></div><span class="slider-value" id="styleValue">20</span></div><input class="range" id="style" type="range" min="0" max="100" value="20">
          <div class="divider"></div>
          <div class="setting-row"><div><strong>Speaker boost</strong><small>Enhance voice presence</small></div><button class="toggle on" data-toggle="speakerBoost" aria-label="Toggle speaker boost"></button></div>
          <div class="notice">Generation controls are ready for your speech API connection. This preview currently runs in demo mode.</div>
        </aside>
      </div>`;
  }
  function dubbingPage() {
    const steps = ["Upload media","Languages","Review & export"];
    return `
      ${pageHeading("MULTILINGUAL STUDIO","AI dubbing","Translate your audio and video while keeping the personality of every speaker.",button("View projects","projects","secondary-btn"))}
      <div class="workflow-steps">${steps.map((s,i)=>`<div class="step ${state.dubStep===i+1?"active":state.dubStep>i+1?"complete":""}"><b>${state.dubStep>i+1?"✓":i+1}</b>${s}</div>`).join("")}</div>
      <div class="tool-layout">
        <section class="editor-panel">
          <div class="editor-title"><h3>${state.dubStep===1?"Add your media":state.dubStep===2?"Set your languages":"Review your dubbing setup"}</h3><small>Step 0${state.dubStep} of 03</small></div>
          ${state.dubStep===1? `
            <label class="dropzone" for="dubFile"><span class="upload-icon">↑</span><strong>${state.dubbingFile||"Drop a video or audio file here"}</strong><small>or <u>browse files</u><br>MP4, MOV, WEBM, MP3, WAV · Up to 1 GB</small><input id="dubFile" type="file" accept="audio/*,video/*"></label>
            <div class="notice">For best results, use a clear recording with minimal background noise. Multi-speaker content is supported by the future dubbing service.</div>` :
            state.dubStep===2 ? `
              <div class="field-row"><div><div class="field-label">Original language</div><select class="select" id="sourceLanguage">${["Auto detect",...languages].map(l=>`<option ${l===state.sourceLang?"selected":""}>${l}</option>`).join("")}</select></div><div><div class="field-label">Translate into</div><select class="select" id="targetLanguage">${languages.map(l=>`<option ${l===state.targetLang?"selected":""}>${l}</option>`).join("")}</select></div></div>
              <div class="setting-row"><div><strong>Preserve original voice</strong><small>Keep the speaker's vocal identity</small></div><button class="toggle on" data-toggle="preserveVoice"></button></div>
              <div class="setting-row"><div><strong>Lip synchronization</strong><small>Align mouth movement in video</small></div><button class="toggle ${state.lipSync?"on":""}" data-toggle="lipSync"></button></div>
              <div class="setting-row"><div><strong>Background audio</strong><small>Retain music and ambient sound</small></div><button class="toggle on" data-toggle="backgroundAudio"></button></div>
              <div class="notice">You can add more target languages after the first translation is reviewed.</div>` : `
              <div class="dubbing-preview"><h4>Ready for translation</h4><p>Media: ${state.dubbingFile||"Demo video.mp4"}<br>From: ${state.sourceLang} → To: ${state.targetLang}<br>Voice preservation: On · Lip sync: ${state.lipSync?"On":"Off"}</p></div>
              <div class="notice">The dubbing engine is not connected yet. This screen is a preview of the review and export stage.</div>`}
          <div class="generate-bar"><small>${state.dubStep===1?"Your file stays in this browser preview.":state.dubStep===2?"Choose the output language and style.":"Check your settings before generating."}</small><div class="toolbar-actions">${state.dubStep>1?'<button class="secondary-btn" data-action="dub-back">Back</button>':""}<button class="primary-btn" data-action="dub-next">${state.dubStep===3?"Connect dubbing API":"Continue"} <span>→</span></button></div></div>
        </section>
        <aside class="settings-panel"><h3>Studio workflow</h3><div class="setting-row"><div><strong>Natural translation</strong><small>Retain meaning and tone</small></div><span class="quick-icon ic-purple">✦</span></div><div class="setting-row"><div><strong>Speaker detection</strong><small>Separate voices by speaker</small></div><span class="quick-icon ic-peach">◉</span></div><div class="setting-row"><div><strong>Subtitle export</strong><small>SRT and transcript options</small></div><span class="quick-icon ic-mint">≋</span></div><div class="setting-row"><div><strong>Multi-language output</strong><small>Localize in more than one language</small></div><span class="quick-icon ic-blue">◎</span></div></aside>
      </div>`;
  }
  function uploadPage(type) {
    const cfg = {
      changer:{k:"VOICE TRANSFORMATION",t:"Voice changer",d:"Give a recording a different voice while keeping its natural flow.",title:"Upload audio to transform",hint:"WAV, MP3, M4A · Up to 100 MB",cta:"Choose a target voice",icon:"⌁"},
      transcribe:{k:"SPEECH RECOGNITION",t:"Speech to text",d:"Turn recordings into accurate, editable transcripts.",title:"Upload audio to transcribe",hint:"WAV, MP3, M4A, MP4 · Up to 1 GB",cta:"Choose transcription settings",icon:"≋"},
      isolator:{k:"AUDIO CLEANUP",t:"Voice isolator",d:"Separate speech from music, noise and other background sounds.",title:"Upload audio to isolate",hint:"WAV, MP3, M4A · Up to 100 MB",cta:"Clean up audio",icon:"◌"}
    }[type];
    return `
      ${pageHeading(cfg.k,cfg.t,cfg.d)}
      <div class="tool-layout">
        <section class="editor-panel"><div class="editor-title"><h3>Start with a recording</h3><small>Private workspace</small></div>
          <label class="dropzone" for="toolFile"><span class="upload-icon">${cfg.icon}</span><strong id="toolFileName">${cfg.title}</strong><small>Drag and drop or <u>browse files</u><br>${cfg.hint}</small><input id="toolFile" type="file" accept="audio/*,video/*"></label>
          ${type==="changer"?'<div class="field-label">Target voice</div><button class="voice-select" data-action="choose-voice"><span class="voice-avatar">A</span><span class="voice-meta"><strong>Ananya Rao</strong><small>Friendly presenter · Indian</small></span><span>⌄</span></button>':""}
          ${type==="transcribe"?'<div class="field-row"><div><div class="field-label">Language</div><select class="select"><option>Auto detect</option><option>Tamil</option><option>English</option><option>Hindi</option></select></div><div><div class="field-label">Speaker labels</div><select class="select"><option>Detect speakers</option><option>Off</option></select></div></div>':""}
          ${type==="isolator"?'<div class="setting-row"><div><strong>Remove background noise</strong><small>Reduce room tone and hiss</small></div><button class="toggle on" data-toggle="noiseRemoval"></button></div><div class="setting-row"><div><strong>Keep speech natural</strong><small>Preserve vocal texture</small></div><button class="toggle on" data-toggle="naturalVoice"></button></div>':""}
          <div class="generate-bar"><small>Backend processing is not connected yet.</small><button class="primary-btn" data-action="tool-process">${cfg.cta} →</button></div>
        </section>
        <aside class="settings-panel"><h3>How it works</h3><div class="setting-row"><div><strong>01 · Upload</strong><small>Add a recording from your device.</small></div></div><div class="setting-row"><div><strong>02 · Configure</strong><small>Choose the output and quality settings.</small></div></div><div class="setting-row"><div><strong>03 · Review</strong><small>Preview your result and export it.</small></div></div><div class="notice">Your audio tools will connect to OpenVoice processing services when the backend is ready.</div></aside>
      </div>`;
  }
  function voiceCards() {
    let list=voices.filter(v=>{
      const query=state.voiceSearch.toLowerCase();
      const matches= !query || (v.name+" "+v.role+" "+v.tags.join(" ")).toLowerCase().includes(query);
      const filter=state.voiceFilter;
      return matches && (filter==="All voices" || v.tags.some(t=>t.toLowerCase()===filter.toLowerCase()));
    });
    if(!list.length)return '<div class="empty-state">No voices match your search. Try another filter.</div>';
    return list.map(v=>`<article class="voice-card"><div class="voice-card-top">${voiceAvatar(v)}<button class="heart ${state.favorites.includes(v.name)?"saved":""}" data-action="favorite" data-voice="${v.name}" aria-label="Save voice">${state.favorites.includes(v.name)?"♥":"♡"}</button></div><h3>${v.name}</h3><p>${v.role} · ${v.desc}</p><div class="voice-tags">${v.tags.map(t=>`<span>${t}</span>`).join("")}</div><div class="voice-card-bottom"><small>OpenVoice voice preview</small><button class="text-link" data-action="use-voice" data-voice="${v.name}">Use voice ↗</button></div></article>`).join("");
  }
  function voicesPage() {
    const filters=["All voices","Female","Male","Indian","American","British"];
    return `
      ${pageHeading("VOICE DISCOVERY","Voice library","Find the right voice for every story, audience and moment.",button("＋ Create a voice","create","primary-btn"))}
      <div class="filter-row">${filters.map(f=>`<button class="filter-chip ${state.voiceFilter===f?"active":""}" data-filter="${f}">${f}</button>`).join("")}<label class="search-inline"><input id="voiceSearch" placeholder="Search voices…" value="${state.voiceSearch}"></label></div>
      <div class="voice-grid" id="voiceGrid">${voiceCards()}</div>
      <div class="notice">Voice profiles shown here are demo content for the frontend. Connect your voice catalog to load real profiles and previews.</div>`;
  }
  function myVoicesPage() {
    return `
      ${pageHeading("YOUR COLLECTION","My voices","Keep your favorite voices and custom voice identities close at hand.",button("＋ Add a voice","create","primary-btn"))}
      <div class="panel"><div class="empty-state"><div class="quick-icon ic-purple" style="margin:0 auto 14px;font-size:22px">♬</div><h3 style="color:#343746;font:700 14px Manrope">Your voice collection starts here</h3><p>Save voices from the library or connect a voice-cloning service to add your own.</p><button class="primary-btn" data-page="voices">Explore voice library ↗</button></div></div>`;
  }
  function projectsPage() {
    const list=projects.filter(p=>(p.name+" "+p.type).toLowerCase().includes(state.projectSearch.toLowerCase()));
    return `
      ${pageHeading("YOUR WORKSPACE","Projects","Pick up where you left off. Every idea, draft and finished creation lives here.",button("＋ New project","create","primary-btn"))}
      <div class="project-toolbar"><input class="input" id="projectSearch" placeholder="Search projects…" value="${state.projectSearch}"><button class="secondary-btn" data-action="filter-projects">☷ Filters</button></div>
      <div class="table-panel"><table class="project-table"><thead><tr><th>Project</th><th>Tool</th><th>Last edited</th><th>Status</th><th></th></tr></thead><tbody>${list.map(p=>`<tr><td><div class="table-name"><span class="project-thumb ${p.color}">${p.glyph}</span><strong>${p.name}</strong></div></td><td>${p.type}</td><td>${p.date}</td><td><span class="status-chip ${p.status==="Ready"?"done":""}"><i></i>${p.status}</span></td><td>···</td></tr>`).join("")||'<tr><td colspan="5"><div class="empty-state">No projects found.</div></td></tr>'}</tbody></table></div>`;
  }

  function workspacePage(type) {
    const configs = {
      studio:{k:"PRODUCTION WORKSPACE",t:"Studio",d:"Create, arrange and polish complete audio productions in one timeline.",mode:"Timeline editor",prompt:"Describe the production you want to create…",primary:"Create production",fields:["Voiceover","Music","Sound effects","Captions"],note:"Studio workspace preview · Timeline editing and exports connect to production services."},
      dialogue:{k:"MULTI-SPEAKER GENERATION",t:"Text to dialogue",d:"Turn a script into a natural conversation with distinct speakers and delivery.",mode:"Dialogue script",prompt:"Speaker 1: Welcome back.\nSpeaker 2: It's great to be here.",primary:"Generate dialogue",fields:["Speaker 1","Speaker 2","Emotion","Pacing"],note:"Multi-speaker audio generation requires a connected speech model."},
      soundfx:{k:"GENERATIVE AUDIO",t:"Sound effects",d:"Create cinematic, realistic or designed sound effects from a text prompt.",mode:"Sound effect prompt",prompt:"A distant thunderstorm rolling over a quiet city, cinematic and immersive…",primary:"Generate sound effect",fields:["Duration","Loop","Prompt influence","Output format"],note:"Prompt-based sound generation is shown in preview mode until an audio model is connected."},
      music:{k:"MUSIC GENERATION",t:"Music",d:"Compose original music, instrumentals and soundtracks from a creative brief.",mode:"Describe your music",prompt:"Warm cinematic ambient soundtrack, gentle piano, evolving strings, no vocals…",primary:"Generate music",fields:["Genre","Mood","Duration","Vocals"],note:"Music generation and commercial-use controls require a connected music provider."},
      voicedesign:{k:"CUSTOM VOICE CREATION",t:"Voice design",d:"Describe a voice in natural language and explore a new vocal identity.",mode:"Voice description",prompt:"A confident, warm South Indian English narrator in their late 20s, clear articulation…",primary:"Design voice",fields:["Gender presentation","Age","Accent","Vocal style"],note:"Generated voice previews are not available until a voice-design model is connected."},
      clone:{k:"VOICE REPLICATION",t:"Voice cloning",d:"Create a voice from recordings you have permission to use.",mode:"Voice sample",prompt:"Add a short, clean recording to begin voice setup.",primary:"Create voice clone",fields:["Voice name","Language","Quality","Consent"],note:"Only clone voices with explicit permission. Verification and secure processing must be enabled by the backend."},
      agents:{k:"CONVERSATIONAL AI",t:"Agents",d:"Design, test and deploy voice agents for websites, apps and phone workflows.",mode:"Agent instructions",prompt:"You are a helpful support assistant. Answer clearly, ask one question at a time, and escalate when needed.",primary:"Create agent",fields:["Agent name","Voice","Language","Model"],note:"Agent deployment requires a realtime speech backend, model provider and server-side credentials."},
      api:{k:"DEVELOPER PLATFORM",t:"API keys",d:"Manage secure credentials and connect OpenVoiceLabs to your applications.",mode:"API connection",prompt:"API keys are created and stored by your backend. Never paste a production secret into a public frontend.",primary:"Configure API",fields:["Speech generation","Transcription","Realtime agents","Webhooks"],note:"No API secrets are stored in this browser preview."},
      usage:{k:"WORKSPACE OVERVIEW",t:"Usage & billing",d:"Track generation activity, credits and workspace limits.",mode:"Usage overview",prompt:"Your usage data will appear here after connecting account and billing services.",primary:"View plans",fields:["Characters generated","Audio minutes","Storage","Credits remaining"],note:"Usage values are sample placeholders, not real account balances."},
      media:{k:"CREATIVE MEDIA",t:"Image & video",d:"Build visual assets and video projects alongside your audio workflow.",mode:"Media prompt",prompt:"Describe the visual scene or video you want to create…",primary:"Create media",fields:["Aspect ratio","Style","Duration","Resolution"],note:"Image and video generation require a connected media provider."},
      align:{k:"AUDIO WORKFLOW",t:"Forced alignment",d:"Align a transcript to recorded speech with precise word-level timestamps.",mode:"Transcript alignment",prompt:"Paste the exact transcript that matches your uploaded audio…",primary:"Align transcript",fields:["Language","Timestamp precision","Speaker labels","Export format"],note:"Alignment requires an audio file and a connected alignment service."},
      remix:{k:"VOICE WORKFLOW",t:"Voice remix",d:"Explore variations of a voice while preserving its core identity.",mode:"Voice direction",prompt:"Describe the vocal style, tone and characteristics you want to explore…",primary:"Remix voice",fields:["Voice source","Style strength","Similarity","Output quality"],note:"Voice remixing requires a connected voice transformation model and permission to use the source voice."},
      pronunciation:{k:"VOICE CONTROLS",t:"Pronunciation",d:"Create a pronunciation dictionary for names, brands and specialist terms.",mode:"Dictionary entries",prompt:"Add a word and its preferred phonetic pronunciation…",primary:"Save dictionary",fields:["Dictionary name","Language","Term","Pronunciation"],note:"Dictionary storage and TTS pronunciation hooks require a connected account backend."},
      realtime:{k:"LIVE AUDIO",t:"Realtime playground",d:"Test low-latency speech conversations and turn-taking in the browser.",mode:"Agent system prompt",prompt:"You are a concise, helpful voice assistant. Listen carefully and respond naturally…",primary:"Start realtime session",fields:["Realtime model","Voice","Language","Turn detection"],note:"Microphone streaming and realtime sessions need a secure server-issued session token and connected realtime provider."},
      audionative:{k:"PUBLISHING",t:"Audio Native",d:"Prepare an embeddable audio experience for articles and web pages.",mode:"Article content",prompt:"Paste article text or enter the URL handled by your publishing backend…",primary:"Create audio player",fields:["Voice","Language","Player theme","Placement"],note:"Embeddable players need a publishing integration and server-side audio generation."},
      settings:{k:"PREFERENCES",t:"Settings",d:"Manage your workspace, profile, preferences and connected services.",mode:"Workspace settings",prompt:"Configure your OpenVoiceLabs workspace preferences.",primary:"Save settings",fields:["Workspace profile","Default language","Audio quality","Notifications"],note:"Account settings and persistence require authentication and a backend."}
    };
    const c=configs[type]; if(!c)return homePage();
    const clone=type==="clone";
    const upload=clone||type==="studio"||type==="align"||type==="media"||type==="remix";
    const special = type==="studio" ? '<div class="studio-toolbar"><span><i class="live-dot"></i> Draft timeline</span><button class="secondary-btn" data-action="studio-add-track">＋ Add track</button></div><div class="timeline-ruler"><span>00:00</span><span>00:15</span><span>00:30</span><span>00:45</span><span>01:00</span></div><div class="timeline-track"><div class="track-label"><b>VO</b><span>Voiceover</span></div><div class="track-lane"><div class="clip clip-voice">Voiceover script</div></div></div><div class="timeline-track"><div class="track-label"><b>♫</b><span>Music</span></div><div class="track-lane"><div class="clip clip-music">Background score</div></div></div><div class="timeline-track"><div class="track-label"><b>✳</b><span>Effects</span></div><div class="track-lane"><div class="clip clip-fx">Atmosphere</div></div></div>' :
      type==="clone" ? '<div class="consent-panel"><strong>Voice permission required</strong><p>Only upload your own voice or a recording you have explicit permission to clone.</p><label class="consent-check"><input id="cloneConsent" type="checkbox"> I confirm I have permission to use this voice.</label></div><div class="field-row"><div><div class="field-label">Voice name</div><input class="input" id="cloneName" placeholder="Studio narrator"></div><div><div class="field-label">Sample language</div><select class="select"><option>Auto detect</option><option>English</option><option>Tamil</option><option>Hindi</option></select></div></div>' :
      type==="agents" ? '<div class="capability-list"><label><input type="checkbox" checked> Answer from a knowledge base</label><label><input type="checkbox"> Transfer to a human agent</label><label><input type="checkbox"> Collect structured information</label></div><div class="agent-test"><div><strong>Agent test</strong><small>Test instructions after connecting a realtime model.</small></div><button class="secondary-btn" data-action="agent-test">Test setup</button></div>' :
      type==="api" ? '<div class="integration-card"><div class="integration-head"><strong>Speech generation</strong><span class="integration-status">Not connected</span></div><code>POST /v1/audio/speech</code><p>Generate speech from text using a selected voice.</p></div><div class="integration-card"><div class="integration-head"><strong>Transcription</strong><span class="integration-status">Not connected</span></div><code>POST /v1/audio/transcriptions</code><p>Convert recordings into editable text.</p></div><div class="notice">Provider secrets must remain on the server. This frontend never stores API keys.</div>' :
      type==="usage" ? '<div class="usage-metrics"><div><small>Characters generated</small><strong>—</strong><span>Connect account data</span></div><div><small>Audio minutes</small><strong>—</strong><span>Connect account data</span></div><div><small>Credits remaining</small><strong>—</strong><span>Connect account data</span></div></div><div class="usage-chart"><div class="usage-chart-head"><strong>Usage activity</strong><span>Last 30 days</span></div><div class="usage-bars">'+[28,42,34,58,46,72,51,64,38,80,55,68,44,90,61,49,74,56,82,40,66,52,76,60,92,47,70,57].map(v=>'<i style="--bar:'+v+'%"></i>').join("")+'</div></div>' :
      type==="realtime" ? '<div class="realtime-console"><i class="realtime-indicator"></i><div><strong>Session not started</strong><small>Connect a realtime provider to enable live microphone streaming.</small></div><button class="secondary-btn" data-action="realtime-start">Configure</button></div>' :
      type==="pronunciation" ? '<div class="pronunciation-entry"><div><div class="field-label">Word or phrase</div><input class="input" placeholder="OpenVoiceLabs"></div><div><div class="field-label">Pronunciation</div><input class="input" placeholder="oh-pen voice labs"></div></div>' :
      type==="audionative" ? '<div class="embed-preview"><span>OPENVOICELABS AUDIO</span><strong>Listen to this article</strong><div class="audio-track"><span></span></div><small>Player preview · audio service not connected</small></div>' : "";
    return `
      ${pageHeading(c.k,c.t,c.d,button("View projects","projects","secondary-btn"))}
      <div class="workspace-tabs"><button class="workspace-tab active" data-tab="create">Create</button><button class="workspace-tab" data-tab="history">History</button><button class="workspace-tab" data-tab="settings">Settings</button></div>
      <div class="tool-layout">
        <section class="editor-panel workspace-editor">
          <div class="editor-title"><h3>${c.mode}</h3><small>OpenVoiceLabs workspace</small></div>
          ${upload?`<label class="dropzone" for="workspaceFile"><span class="upload-icon">↑</span><strong id="workspaceFileName">${clone?"Upload a voice recording":"Add audio or video to your production"}</strong><small>Drag and drop or <u>browse files</u><br>MP3, WAV, M4A, MP4 · Local preview</small><input id="workspaceFile" type="file" accept="audio/*,video/*"></label>`:""}
          ${special}
          <div class="field-label">${c.mode}</div>
          <textarea class="textarea workspace-prompt" id="workspacePrompt" placeholder="${c.prompt}">${type==="dialogue"?c.prompt:type==="agents"?c.prompt:""}</textarea>
          <div class="field-row workspace-field-row">
            ${c.fields.slice(0,2).map((f,i)=>`<div><div class="field-label">${f}</div><select class="select"><option>${i===0?"Default":"Auto"}</option><option>Natural</option><option>Expressive</option><option>High quality</option></select></div>`).join("")}
          </div>
          <div class="field-row workspace-field-row">
            ${c.fields.slice(2,4).map((f,i)=>`<div><div class="field-label">${f}</div><select class="select"><option>Default</option><option>Low</option><option>Medium</option><option>High</option></select></div>`).join("")}
          </div>
          <div class="generate-bar"><small>Preview mode · No backend connected</small><button class="primary-btn" data-action="workspace-generate" data-kind="${type}">${c.primary} <span>✦</span></button></div>
          <div class="notice">${c.note}</div>
        </section>
        <aside class="settings-panel">
          <h3>Workspace controls</h3>
          <div class="workspace-control-list">${c.fields.map((f,i)=>`<div class="setting-row"><div><strong>${f}</strong><small>${["Choose a preferred option","Adjust output behavior","Configure generation","Review before export"][i%4]}</small></div><span class="control-status">${i===0?"Default":"Auto"}</span></div>`).join("")}</div>
          <div class="divider"></div>
          <h3>Recent activity</h3>
          <div class="empty-state compact-empty">Your recent ${c.t.toLowerCase()} will appear here.</div>
        </aside>
      </div>`;
  }

  function render() {
    document.body.classList.toggle("marketing-home",state.page==="home");
    const pages={home:homePage,studio:()=>workspacePage("studio"),text:textPage,dialogue:()=>workspacePage("dialogue"),dubbing:dubbingPage,soundfx:()=>workspacePage("soundfx"),music:()=>workspacePage("music"),changer:()=>uploadPage("changer"),transcribe:()=>uploadPage("transcribe"),isolator:()=>uploadPage("isolator"),voicedesign:()=>workspacePage("voicedesign"),clone:()=>workspacePage("clone"),voices:voicesPage,myvoices:myVoicesPage,agents:()=>workspacePage("agents"),projects:projectsPage,api:()=>workspacePage("api"),usage:()=>workspacePage("usage"),settings:()=>workspacePage("settings"),media:()=>workspacePage("media"),align:()=>workspacePage("align"),remix:()=>workspacePage("remix"),pronunciation:()=>workspacePage("pronunciation"),realtime:()=>workspacePage("realtime"),audionative:()=>workspacePage("audionative")};
    $("#pageContent").innerHTML=(pages[state.page]||homePage)();
    if(state.page==="home")initAgentOrbShader();else destroyAgentOrbShader();
    $("#pageCrumb").textContent=pageNames[state.page]||"Home";
    $$(".nav-item[data-page]").forEach(el=>el.classList.toggle("active",el.dataset.page===state.page));
    $("#pageContent").focus({preventScroll:true});
    if(state.page==="text") bindTextPage();
    if(state.page==="dubbing") bindDubbingPage();
    if(["changer","transcribe","isolator"].includes(state.page)) bindUploadPage();
    if(state.page==="voices") bindVoiceSearch();
    if(state.page==="projects") bindProjectSearch();
  }
  let orbAudioContext = null;
  let orbAudioStream = null;
  let orbAnimationFrame = null;

  function setOrbStatus(message, live=false) {
    const status=$("#orbStatus"),orb=$("#audioOrb");
    if(status)status.textContent=message;
    if(orb)orb.classList.toggle("is-live",live);
  }
  function stopOrbCapture(update=true) {
    if(orbAnimationFrame)cancelAnimationFrame(orbAnimationFrame);
    orbAnimationFrame=null;
    if(orbAudioStream){orbAudioStream.getTracks().forEach(track=>track.stop());orbAudioStream=null}
    if(orbAudioContext){orbAudioContext.close().catch(()=>{});orbAudioContext=null}
    const orb=$("#audioOrb");
    if(orb){orb.style.setProperty("--orb-level",".035");orb.classList.remove("is-live","is-demo")}
    if($("#orbStart"))$("#orbStart").hidden=false;
    if($("#orbStop"))$("#orbStop").hidden=true;
    if(update)setOrbStatus("VOICE REACTOR · READY",false);
  }
  async function startOrbCapture() {
    const orb=$("#audioOrb");
    if(!orb)return;
    stopOrbCapture(false);
    if(!navigator.mediaDevices?.getUserMedia){setOrbStatus("MICROPHONE ACCESS NEEDS HTTPS",false);toast("Open this site over HTTPS and allow microphone access.");return}
    try{
      orbAudioStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      const AudioContextClass=window.AudioContext||window.webkitAudioContext;
      if(!AudioContextClass)throw new Error("Audio analyser is not supported in this browser.");
      orbAudioContext=new AudioContextClass();
      if(orbAudioContext.state==="suspended")await orbAudioContext.resume();
      const source=orbAudioContext.createMediaStreamSource(orbAudioStream);
      const analyser=orbAudioContext.createAnalyser();
      analyser.fftSize=256;
      source.connect(analyser);
      const samples=new Uint8Array(analyser.fftSize);
      $("#orbStart").hidden=true;
      $("#orbStop").hidden=false;
      setOrbStatus("MICROPHONE LIVE · VOLUME REACTIVE",true);
      const tick=()=>{
        if(!orbAudioContext||!orbAudioStream)return;
        analyser.getByteTimeDomainData(samples);
        let energy=0;
        for(let i=0;i<samples.length;i++){const n=(samples[i]-128)/128;energy+=n*n}
        const rms=Math.sqrt(energy/samples.length);
        const level=Math.min(1,Math.max(.025,rms*5.5));
        $("#audioOrb")?.style.setProperty("--orb-level",level.toFixed(3));
        orbAnimationFrame=requestAnimationFrame(tick);
      };
      tick();
    }catch(error){
      stopOrbCapture(false);
      const message=error?.name==="NotAllowedError"?"MICROPHONE PERMISSION BLOCKED":"MICROPHONE UNAVAILABLE";
      setOrbStatus(message,false);
      toast(error?.name==="NotAllowedError"?"Allow microphone permission in your browser, then try again.":(error?.message||"Could not start microphone input."));
    }
  }
  function runOrbDemo() {
    stopOrbCapture(false);
    const orb=$("#audioOrb");
    if(!orb)return;
    orb.classList.add("is-demo");
    $("#orbStart").hidden=true;
    $("#orbStop").hidden=false;
    setOrbStatus("DEMO PULSE · SIMULATED INPUT",true);
    const tick=(time)=>{
      if(!$("#audioOrb")?.classList.contains("is-demo"))return;
      const level=.12+(.22*(.5+.5*Math.sin(time/260)))+(.09*(.5+.5*Math.sin(time/93)));
      $("#audioOrb")?.style.setProperty("--orb-level",level.toFixed(3));
      orbAnimationFrame=requestAnimationFrame(tick);
    };
    orbAnimationFrame=requestAnimationFrame(tick);
  }
  function sendAgentDemo() {
    const input=$("#agentDemoInput"),log=$("#agentChatLog");
    const message=input?.value.trim();
    if(!message||!log)return;
    const user=document.createElement("div");user.className="agent-message user";
    const bubble=document.createElement("p");bubble.textContent=message;user.appendChild(bubble);log.appendChild(user);
    input.value="";
    const reply=document.createElement("div");reply.className="agent-message bot";
    const avatar=document.createElement("span");avatar.textContent="OV";
    const text=document.createElement("p");text.textContent="That sounds like a great place to start. In a connected workspace, I could help you turn that into a voice workflow.";
    reply.append(avatar,text);log.appendChild(reply);log.scrollTop=log.scrollHeight;
  }
  function updatePricing(period) {
    document.querySelectorAll("[data-pricing]").forEach(button=>button.classList.toggle("active",button.dataset.pricing===period));
    document.querySelectorAll("[data-plan-price]").forEach(price=>price.textContent=price.dataset[period]);
  }
  function selectCodeTab(kind) {
    const samples={
      text:[
        'const response = await fetch(',
        '  "https://api.openvoicelabs.com/v1/speech",',
        '  {',
        '    method: "POST",',
        '    headers: {',
        '      Authorization: "Bearer YOUR_API_KEY",',
        '      "Content-Type": "application/json"',
        '    },',
        '    body: JSON.stringify({ text: "Hello from OpenVoice", voice: "maya-chen" })',
        '  }',
        ');'
      ].join("\n"),
      music:[
        'const response = await fetch(',
        '  "https://api.openvoicelabs.com/v1/music",',
        '  {',
        '    method: "POST",',
        '    headers: { Authorization: "Bearer YOUR_API_KEY" },',
        '    body: JSON.stringify({ prompt: "Warm ambient intro", duration: 15 })',
        '  }',
        ');'
      ].join("\n"),
      sound:[
        'const response = await fetch(',
        '  "https://api.openvoicelabs.com/v1/sound-effects",',
        '  {',
        '    method: "POST",',
        '    headers: { Authorization: "Bearer YOUR_API_KEY" },',
        '    body: JSON.stringify({ prompt: "Soft cinematic whoosh", duration: 3 })',
        '  }',
        ');'
      ].join("\n")
    };
    const sample=$("#apiCodeSample");
    if(sample)sample.textContent=samples[kind]||samples.text;
    document.querySelectorAll("[data-code-tab]").forEach(button=>button.classList.toggle("active",button.dataset.codeTab===kind));
  }

  function navigate(page) {
    if(!pageNames[page])return;
    if(page!=="home"){stopOrbCapture();stopAgentDemo();destroyAgentOrbShader();}
    state.page=page;
    if(page==="dubbing")state.dubStep=1;
    $("#sidebar").classList.remove("open");
    render();
    window.scrollTo({top:0,behavior:"smooth"});
  }
  function toast(message) {
    const el=document.createElement("div");el.className="toast";el.textContent=message;
    $("#toastRegion").appendChild(el);setTimeout(()=>el.remove(),3500);
  }
  function openModal(kind="create") {
    const body=$("#modalBody");
    if(kind==="create"){
      body.innerHTML=`<div class="eyebrow">MAKE SOMETHING GREAT</div><h2 id="modalTitle">What are we creating today?</h2><p>Choose a starting point. You can move between tools as your project grows.</p><div class="modal-options">
        <button class="modal-option" data-page="text"><span>◉</span><strong>Text to speech</strong><small>Generate a voice from your script</small></button>
        <button class="modal-option" data-page="dubbing"><span>◫</span><strong>AI dubbing</strong><small>Localize a video or recording</small></button>
        <button class="modal-option" data-page="changer"><span>⌁</span><strong>Voice changer</strong><small>Transform an audio recording</small></button>
        <button class="modal-option" data-page="transcribe"><span>≋</span><strong>Speech to text</strong><small>Turn audio into a transcript</small></button>
      </div><div class="notice">Your projects will be saved here once a project service is connected.</div>`;
    } else if(kind==="voice"){
      body.innerHTML=`<div class="eyebrow">VOICE LIBRARY</div><h2 id="modalTitle">Choose a voice</h2><p>Pick a voice identity for your next creation.</p><div class="voice-grid">${voices.slice(0,4).map(v=>`<button class="voice-card" data-action="use-voice" data-voice="${v.name}">${voiceAvatar(v)}<h3 style="margin-top:10px">${v.name}</h3><p>${v.role}</p><span class="text-link">Select voice ↗</span></button>`).join("")}</div>`;
    } else {
      body.innerHTML=`<div class="eyebrow">OPENVOICELABS</div><h2 id="modalTitle">${kind==="upgrade"?"Plans are coming soon":kind==="profile"?"Your account":"A note from the studio"}</h2><p>${kind==="upgrade"?"Subscription and credit management will be available when billing is connected.":kind==="profile"?"Profile settings will be available in a future workspace update.":"This part of the workspace is a frontend preview. Connect the relevant service to enable it."}</p><button class="primary-btn" data-action="close-modal">Got it</button>`;
    }
    $("#modalBackdrop").classList.add("open");$("#modalBackdrop").setAttribute("aria-hidden","false");
  }
  function closeModal(){$("#modalBackdrop").classList.remove("open");$("#modalBackdrop").setAttribute("aria-hidden","true")}
  function bindTextPage(){
    const input=$("#ttsText"),count=$("#charCount");
    input?.addEventListener("input",()=>count.textContent=`${input.value.length.toLocaleString()} / 5,000 characters`);
    ["stability","similarity","style"].forEach(id=>{$("#"+id)?.addEventListener("input",e=>$("#"+id+"Value").textContent=e.target.value)});
  }
  function bindDubbingPage(){
    const f=$("#dubFile");f?.addEventListener("change",()=>{state.dubbingFile=f.files?.[0]?.name||"";render()});
    $("#sourceLanguage")?.addEventListener("change",e=>state.sourceLang=e.target.value);
    $("#targetLanguage")?.addEventListener("change",e=>state.targetLang=e.target.value);
  }
  function bindUploadPage(){
    const f=$("#toolFile");f?.addEventListener("change",()=>{state.toolFile=f.files?.[0]||null;$("#toolFileName").textContent=state.toolFile?.name||"Upload audio to process"});
    const dz=$(".dropzone");dz?.addEventListener("dragover",e=>{e.preventDefault();dz.classList.add("dragover")});
    dz?.addEventListener("dragleave",()=>dz.classList.remove("dragover"));
    dz?.addEventListener("drop",e=>{e.preventDefault();dz.classList.remove("dragover");const file=e.dataTransfer.files?.[0];if(file){state.toolFile=file;$("#toolFileName").textContent=file.name}});
  }
  function bindVoiceSearch(){
    $("#voiceSearch")?.addEventListener("input",e=>{state.voiceSearch=e.target.value;const grid=$("#voiceGrid");if(grid)grid.innerHTML=voiceCards()});
  }
  function bindProjectSearch(){
    $("#projectSearch")?.addEventListener("input",e=>{state.projectSearch=e.target.value;const pos=e.target.selectionStart;render();const field=$("#projectSearch");field?.focus();field?.setSelectionRange(pos,pos)});
  }
  function browserPreview(){
    const txt=$("#ttsText")?.value.trim();
    if(!txt){toast("Add a script first to preview your voice.");return}
    if(!("speechSynthesis" in window)){toast("Audio preview is not supported in this browser.");return}
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(txt.slice(0,450));
    utterance.rate=1;utterance.pitch=1;
    const voicesAvailable=window.speechSynthesis.getVoices();
    const selected=voicesAvailable.find(v=>v.lang.startsWith("en"));
    if(selected)utterance.voice=selected;
    window.speechSynthesis.speak(utterance);
    toast("Playing a local browser preview. Connect the voice API for OpenVoice audio.");
  }


  let agentOrbGl=null,agentOrbProgram=null,agentOrbRaf=0,agentOrbResizeObserver=null;
  let agentOrbTargetVolume=0,agentOrbSmoothVolume=0,agentOrbState=0,agentOrbPalette=0;
  function destroyAgentOrbShader(){
    if(agentOrbRaf)cancelAnimationFrame(agentOrbRaf);agentOrbRaf=0;
    if(agentOrbResizeObserver){agentOrbResizeObserver.disconnect();agentOrbResizeObserver=null}
    agentOrbGl=null;agentOrbProgram=null;
  }
  function initAgentOrbShader(){
    const canvas=$("#agentsOrbCanvas"),orb=$("#agentsDemoOrb");
    if(!canvas||!orb)return;
    if(agentOrbGl&&agentOrbGl.canvas===canvas)return;
    destroyAgentOrbShader();
    const gl=canvas.getContext("webgl",{alpha:true,antialias:true,depth:false,stencil:false,powerPreference:"low-power"});
    if(!gl)return;
    const vertexSource=`attribute vec2 a_position;
      varying vec2 v_uv;
      void main(){v_uv=a_position*.5+.5;gl_Position=vec4(a_position,0.0,1.0);}`;
    const fragmentSource=`precision mediump float;
      varying vec2 v_uv;
      uniform float u_time;
      uniform float u_volume;
      uniform float u_state;
      uniform vec3 u_moss;
      uniform vec3 u_mint;
      uniform vec3 u_sky;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                   mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
      }
      float fbm(vec2 p){
        float v=0.0,a=.5;
        for(int i=0;i<4;i++){v+=noise(p)*a;p*=2.03;a*=.5;}
        return v;
      }
      void main(){
        vec2 p=(v_uv-.5)*2.0;
        float radius=length(p);
        if(radius>1.0)discard;
        float t=u_time*(u_state>.5?.24:.105);
        float volume=clamp(u_volume,0.0,1.0);
        float n=fbm(p*3.5+vec2(t,-t*.72));
        float n2=fbm(p*6.0-vec2(t*.55,t*.31));
        vec2 flow=p+.075*vec2(n-.5,n2-.5)+.035*volume*vec2(sin(t*2.0+p.y*5.0),cos(t*1.6+p.x*5.0));
        float blendA=smoothstep(-.38,.62,flow.x*.72-flow.y*.24+n*.38);
        float blendB=smoothstep(.02,.82,flow.y*.55+flow.x*.38+n2*.32);
        vec3 colour=mix(u_moss,u_mint,blendA);
        colour=mix(colour,u_sky,blendB);
        float z=sqrt(max(.001,1.0-dot(p,p)));
        vec3 normal=normalize(vec3(p.x,-p.y,z));
        vec3 light=normalize(vec3(-.48,.62,.84));
        float diffuse=.72+.28*max(dot(normal,light),0.0);
        float fresnel=pow(1.0-max(normal.z,0.0),2.3);
        float spec=pow(max(dot(reflect(-light,normal),vec3(0.,0.,1.)),0.0),34.0);
        float rim=smoothstep(.72,1.0,radius);
        float grain=(hash(gl_FragCoord.xy+u_time)-.5)*.035;
        vec3 highlight=vec3(.92,.98,.95)*(spec*.42+fresnel*.13);
        colour=colour*diffuse+highlight+grain;
        colour*=1.0-.12*rim;
        float pulse=1.0+volume*.035*sin(t*4.0);
        gl_FragColor=vec4(colour,pulse*(1.0-smoothstep(.965,1.0,radius)));
      }`;
    function compile(type,source){
      const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null}
      return shader;
    }
    const vs=compile(gl.VERTEX_SHADER,vertexSource),fs=compile(gl.FRAGMENT_SHADER,fragmentSource);
    if(!vs||!fs)return;
    const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    gl.deleteShader(vs);gl.deleteShader(fs);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    gl.useProgram(program);
    const position=gl.getAttribLocation(program,"a_position");gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const uniforms={
      time:gl.getUniformLocation(program,"u_time"),
      volume:gl.getUniformLocation(program,"u_volume"),
      state:gl.getUniformLocation(program,"u_state"),
      moss:gl.getUniformLocation(program,"u_moss"),
      mint:gl.getUniformLocation(program,"u_mint"),
      sky:gl.getUniformLocation(program,"u_sky")
    };
    const palettes=[
      [[.36,.54,.36],[.48,.74,.65],[.22,.57,.73]],
      [[.52,.62,.46],[.57,.80,.72],[.38,.66,.79]],
      [[.28,.48,.40],[.37,.68,.66],[.29,.49,.69]]
    ];
    function resize(){
      const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);
      const width=Math.max(1,Math.round(rect.width*dpr)),height=Math.max(1,Math.round(rect.height*dpr));
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height)}
    }
    const draw=(timestamp)=>{
      if(!canvas.isConnected||state.page!=="home"){destroyAgentOrbShader();return}
      resize();
      agentOrbSmoothVolume+=(agentOrbTargetVolume-agentOrbSmoothVolume)*.14;
      const palette=palettes[agentOrbPalette]||palettes[0];
      gl.useProgram(program);
      gl.uniform1f(uniforms.time,timestamp*.001);
      gl.uniform1f(uniforms.volume,agentOrbSmoothVolume);
      gl.uniform1f(uniforms.state,agentOrbState);
      gl.uniform3fv(uniforms.moss,palette[0]);gl.uniform3fv(uniforms.mint,palette[1]);gl.uniform3fv(uniforms.sky,palette[2]);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      agentOrbRaf=requestAnimationFrame(draw);
    };
    agentOrbGl=gl;agentOrbProgram=program;orb.classList.add("has-webgl");
    if(typeof ResizeObserver!=="undefined"){agentOrbResizeObserver=new ResizeObserver(resize);agentOrbResizeObserver.observe(canvas)}
    resize();agentOrbRaf=requestAnimationFrame(draw);
  }
  function setAgentOrbPalette(name){
    agentOrbPalette=name==="Maya Chen"?1:name==="Arjun Mehta"?2:0;
  }
  let agentDemoStream=null,agentDemoContext=null,agentDemoFrame=null,agentDemoActive=false;
  function stopAgentDemo(){
    if(agentDemoFrame)cancelAnimationFrame(agentDemoFrame);agentDemoFrame=null;
    if(agentDemoStream){agentDemoStream.getTracks().forEach(track=>track.stop());agentDemoStream=null}
    if(agentDemoContext){agentDemoContext.close().catch(()=>{});agentDemoContext=null}
    agentDemoActive=false;agentOrbTargetVolume=0;agentOrbState=0;
    const orb=$("#agentsDemoOrb"),btn=$("#agentsCallButton"),caption=$("#agentsVoiceCaption");
    if(orb){orb.style.setProperty("--agent-level",".02");orb.classList.remove("is-listening")}
    if(btn){btn.classList.remove("is-active");btn.setAttribute("aria-label","Start voice demo")}
    if(caption)caption.textContent="Tap to start a live demo";
  }
  async function startAgentDemo(){
    const orb=$("#agentsDemoOrb"),btn=$("#agentsCallButton"),caption=$("#agentsVoiceCaption");
    if(!orb)return;if(agentDemoActive){stopAgentDemo();return}
    if(!navigator.mediaDevices?.getUserMedia){toast("Microphone access requires a secure browser connection.");return}
    if(caption)caption.textContent="Waiting for microphone permission…";
    try{
      agentDemoStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      const AudioContextClass=window.AudioContext||window.webkitAudioContext;
      if(!AudioContextClass)throw new Error("Audio input analysis is not supported in this browser.");
      agentDemoContext=new AudioContextClass();if(agentDemoContext.state==="suspended")await agentDemoContext.resume();
      const source=agentDemoContext.createMediaStreamSource(agentDemoStream),analyser=agentDemoContext.createAnalyser();analyser.fftSize=256;source.connect(analyser);
      const samples=new Uint8Array(analyser.fftSize);agentDemoActive=true;agentOrbState=1;orb.classList.add("is-listening");btn?.classList.add("is-active");btn?.setAttribute("aria-label","End voice demo");
      if(caption)caption.textContent="Listening · local microphone preview";
      const tick=()=>{if(!agentDemoActive||!agentDemoContext)return;analyser.getByteTimeDomainData(samples);let energy=0;for(let i=0;i<samples.length;i++){const v=(samples[i]-128)/128;energy+=v*v}const rms=Math.sqrt(energy/samples.length);agentOrbTargetVolume=Math.min(1,Math.max(0,rms*6));orb.style.setProperty("--agent-level",Math.min(.9,Math.max(.02,rms*5)).toFixed(3));agentDemoFrame=requestAnimationFrame(tick)};tick();
    }catch(error){stopAgentDemo();toast(error?.name==="NotAllowedError"?"Allow microphone access to try the voice visualizer.":(error?.message||"Could not start the voice preview."))}
  }
  function setAgentMode(mode){
    stopAgentDemo();agentOrbState=0;agentOrbTargetVolume=0;const voice=$("#agentsVoiceView"),chat=$("#agentsChatView");
    if(voice)voice.hidden=mode!=="voice";if(chat)chat.hidden=mode!=="chat";
    document.querySelectorAll("[data-agent-mode]").forEach(button=>{const active=button.dataset.agentMode===mode;button.classList.toggle("active",active);button.setAttribute("aria-pressed",active?"true":"false")});
    if(mode==="chat")setTimeout(()=>$("#agentsChatInput")?.focus(),40);
  }

  const apiCodeSamples={
    text:{
      typescript:`const response = await fetch("/v1/speech", {
  method: "POST",
  headers: {
    Authorization: "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    text: "Hello from OpenVoice",
    voice: "maya-chen"
  })
});`,
      python:`import requests

response = requests.post(
    "https://api.openvoicelabs.com/v1/speech",
    headers={"Authorization": "Bearer YOUR_API_KEY"},
    json={"text": "Hello from OpenVoice", "voice": "maya-chen"},
)
print(response.status_code)`
    },
    music:{
      typescript:`const response = await fetch("/v1/music", {
  method: "POST",
  headers: {
    Authorization: "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    prompt: "Warm cinematic ambient intro",
    duration: 15
  })
});`,
      python:`import requests

response = requests.post(
    "https://api.openvoicelabs.com/v1/music",
    headers={"Authorization": "Bearer YOUR_API_KEY"},
    json={"prompt": "Warm cinematic ambient intro", "duration": 15},
)
print(response.status_code)`
    },
    sound:{
      typescript:`const response = await fetch("/v1/sound-effects", {
  method: "POST",
  headers: {
    Authorization: "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    prompt: "Soft cinematic whoosh",
    duration: 3
  })
});`,
      python:`import requests

response = requests.post(
    "https://api.openvoicelabs.com/v1/sound-effects",
    headers={"Authorization": "Bearer YOUR_API_KEY"},
    json={"prompt": "Soft cinematic whoosh", "duration": 3},
)
print(response.status_code)`
    }
  };
  function updateApiCode(){
    const kind=document.querySelector("[data-api-kind].active")?.dataset.apiKind||"text";
    const language=document.querySelector("[data-api-language].active")?.dataset.apiLanguage||"typescript";
    const code=$("#openVoiceApiCode"),label=$("#apiLanguageLabel");
    if(code)code.textContent=apiCodeSamples[kind][language];
    if(label)label.textContent=language==="python"?"Python":"TypeScript";
    document.querySelectorAll("[data-api-kind]").forEach(button=>{const active=button.dataset.apiKind===kind;button.classList.toggle("active",active);button.setAttribute("aria-pressed",active?"true":"false")});
    document.querySelectorAll("[data-api-language]").forEach(button=>{const active=button.dataset.apiLanguage===language;button.classList.toggle("active",active);button.setAttribute("aria-pressed",active?"true":"false")});
  }
  function sendAgentChat(event){
    event?.preventDefault();const input=$("#agentsChatInput"),messages=$("#agentsChatMessages"),value=input?.value.trim();if(!value||!messages)return;
    const user=document.createElement("div");user.className="agents-chat-bubble user";user.textContent=value;messages.appendChild(user);input.value="";
    agentOrbState=2;window.setTimeout(()=>{if(!agentDemoActive)agentOrbState=0},650);
    const reply=document.createElement("div");reply.className="agents-chat-bubble assistant";reply.textContent="Thanks for sharing that. This is a sample conversation. A live agent connection will be available when the OpenVoice backend is connected.";messages.appendChild(reply);messages.scrollTop=messages.scrollHeight;
  }
  function toggleAgentPersona(){
    const menu=$("#agentsPersonaMenu"),button=$(".agents-persona");if(!menu||!button)return;
    menu.hidden=!menu.hidden;button.setAttribute("aria-expanded",menu.hidden?"false":"true");
  }
  function handleAction(action,el){
    switch(action){
      case "create":openModal("create");break;
      case "orb-start":startOrbCapture();break;
      case "orb-stop":stopOrbCapture();break;
      case "orb-demo":runOrbDemo();break;
      case "agent-demo-send":sendAgentDemo();break;
      case "agent-call":startAgentDemo();break;
      case "agent-persona":toggleAgentPersona();break;
      case "sales":toast("Talk to sales: sales contact details will be added here.");break;
      case "api-run":toast("This is a code preview. Connect your OpenVoice API endpoint and server-side key to run a live request.");break;
      case "api-copy":{const code=$("#openVoiceApiCode")?.textContent||$("#apiCodeSample")?.textContent||"";if(navigator.clipboard?.writeText)navigator.clipboard.writeText(code).then(()=>toast("Code copied.")).catch(()=>toast("Select and copy the code manually."));else toast("Clipboard access is unavailable in this browser.");break;}
      case "creative-preview":{const sample="The best stories don't just reach people. They make people feel something.";if("speechSynthesis" in window){window.speechSynthesis.cancel();window.speechSynthesis.speak(new SpeechSynthesisUtterance(sample));toast("Playing a local browser voice preview.");}else toast("Speech preview is not supported in this browser.");break;}
      case "close-modal":closeModal();break;
      case "choose-voice":openModal("voice");break;
      case "preview":browserPreview();break;
      case "generate":{
        const txt=$("#ttsText")?.value.trim();if(!txt){toast("Write a script before generating.");break}
        state.generated=true;toast("Frontend is ready. Connect your speech-generation API to create the final audio.");break;
      }
      case "clear-text":if($("#ttsText")){$("#ttsText").value="";$("#charCount").textContent="0 / 5,000 characters"}break;
      case "sample-text":if($("#ttsText")){$("#ttsText").value="Every great story deserves to be heard. With OpenVoice, your words can travel further, sound more human, and connect with people everywhere.";$("#charCount").textContent=$("#ttsText").value.length+" / 5,000 characters"}break;
      case "dub-next":
        if(state.dubStep===1&&!state.dubbingFile){toast("Choose an audio or video file first.");break}
        if(state.dubStep<3){state.dubStep++;render()}else toast("Dubbing API connection point is ready.");break;
      case "dub-back":state.dubStep=Math.max(1,state.dubStep-1);render();break;
      case "tool-process":{const file=$("#toolFile")?.files?.[0]||state.toolFile;if(!file){toast("Upload a file first to continue.");break}toast("File selected. Connect the processing API to run this tool.");break}
      case "favorite":{const name=el.dataset.voice;if(state.favorites.includes(name))state.favorites=state.favorites.filter(x=>x!==name);else state.favorites.push(name);if(state.page==="voices")render();break}
      case "use-voice":{const name=el.dataset.voice;closeModal();navigate("text");setTimeout(()=>{const v=voices.find(x=>x.name===name);if(v){$("#selectedVoice").textContent=v.name;$("#selectedVoiceInfo").textContent=v.role+" · "+v.tags[1]}toast(name+" selected for your next script.")},0);break}
      case "upgrade":openModal("upgrade");break;
      case "profile":openModal("profile");break;
      case "help":case "notifications":case "privacy":case "status":toast("This workspace section will be connected in a later release.");break;
      case "filter-projects":toast("Project filters will be available when project data is connected.");break;
      case "explore-tools":$(".suite-heading")?.scrollIntoView({behavior:"smooth",block:"start"});break;
      case "studio-add-track":toast("Timeline layout is ready. Connect the production engine to add media tracks.");break;
      case "agent-test":toast("Agent testing requires a connected realtime model.");break;
      case "realtime-start":toast("Realtime sessions require a secure server-issued token.");break;
      case "workspace-generate":{const kind=el.dataset.kind;const prompt=$("#workspacePrompt")?.value.trim();if(["clone","align","media","remix"].includes(kind)&&!$("#workspaceFile")?.files?.length){toast("Add a source file first.");break}if(kind==="clone"&&!$("#cloneConsent")?.checked){toast("Confirm you have permission to clone this voice.");break}if(["soundfx","music","voicedesign","dialogue","agents","align","media","remix","realtime","audionative"].includes(kind)&&!prompt){toast("Add the required prompt or content first.");break}toast("Your "+(pageNames[kind]||"workspace")+" is configured. Connect the backend to run this action.");break;}
    }
  }
  document.addEventListener("click",e=>{
    const page=e.target.closest("[data-page]");
    if(page){e.preventDefault();closeModal();navigate(page.dataset.page);return}
    const homeTab=e.target.closest("[data-home-tab]");
    if(homeTab){document.querySelectorAll("[data-home-tab]").forEach(x=>{x.classList.toggle("active",x===homeTab);x.setAttribute("aria-selected",x===homeTab?"true":"false")});document.querySelectorAll("[data-hub-panel]").forEach(panel=>{panel.hidden=panel.dataset.hubPanel!==homeTab.dataset.homeTab;panel.classList.toggle("active",!panel.hidden)});return}
    const agentMode=e.target.closest("[data-agent-mode]");
    if(agentMode){setAgentMode(agentMode.dataset.agentMode);return}
    const personaChoice=e.target.closest("[data-agent-persona-choice]");
    if(personaChoice){$("#agentsPersonaName").textContent=personaChoice.dataset.agentPersonaChoice;setAgentOrbPalette(personaChoice.dataset.agentPersonaChoice);$("#agentsPersonaMenu").hidden=true;$(".agents-persona")?.setAttribute("aria-expanded","false");return}
    const codeTab=e.target.closest("[data-code-tab]");
    if(codeTab){selectCodeTab(codeTab.dataset.codeTab);return}
    const apiKind=e.target.closest("[data-api-kind]");
    const apiLanguage=e.target.closest("[data-api-language]");
    if(apiKind||apiLanguage){updateApiCode();return}
    const creativeStyle=e.target.closest("[data-creative-style]");
    if(creativeStyle){document.querySelectorAll("[data-creative-style]").forEach(button=>button.classList.toggle("active",button===creativeStyle));return}
    const pricing=e.target.closest("[data-pricing]");
    if(pricing){updatePricing(pricing.dataset.pricing);return}
    const preset=e.target.closest("[data-prompt]");if(preset){const field=$("#workspacePrompt");if(field)field.value=preset.dataset.prompt;return}
    const tab=e.target.closest("[data-tab]");
    if(tab){const parent=tab.closest(".workspace-tabs");parent?.querySelectorAll(".workspace-tab").forEach(x=>x.classList.toggle("active",x===tab));toast(tab.dataset.tab==="create"?"Create workspace selected":tab.dataset.tab==="history"?"History will appear when projects are connected":"Workspace settings selected");return}
    const action=e.target.closest("[data-action]");
    if(action){e.preventDefault();handleAction(action.dataset.action,action);return}
    const filter=e.target.closest("[data-filter]");
    if(filter){state.voiceFilter=filter.dataset.filter;render();return}
    const toggle=e.target.closest("[data-toggle]");
    if(toggle){toggle.classList.toggle("on");if(toggle.dataset.toggle==="lipSync")state.lipSync=toggle.classList.contains("on");return}
  });
  $("#modalClose").addEventListener("click",closeModal);
  document.addEventListener("change",e=>{if(e.target.id==="workspaceFile"){const n=$("#workspaceFileName");if(n)n.textContent=e.target.files?.[0]?.name||"Choose a file"}});
  $("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
  $("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
  $("#globalSearch").addEventListener("keydown",e=>{
    if(e.key==="Enter"){const q=e.target.value.toLowerCase();if(q.includes("dub"))navigate("dubbing");else if(q.includes("voice"))navigate("voices");else if(q.includes("project"))navigate("projects");else if(q.includes("speech")||q.includes("text"))navigate("text");else toast("Try searching for voices, dubbing or projects.");}
  });
  document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="agentDemoInput"){e.preventDefault();sendAgentDemo()}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#globalSearch").focus()}if(e.key==="Escape")closeModal()});
  $("#creativeScrubber")?.addEventListener("input",e=>{const v=Number(e.target.value)||0;const m=Math.floor(v/60).toString().padStart(2,"0"),sec=Math.floor(v%60).toString().padStart(2,"0");$("#creativeElapsed").textContent=m+":"+sec});
  $("#agentsChatForm")?.addEventListener("submit",sendAgentChat);
  document.addEventListener("click",e=>{if(!e.target.closest(".agents-persona-wrap")){const menu=$("#agentsPersonaMenu");if(menu)menu.hidden=true;$(".agents-persona")?.setAttribute("aria-expanded","false")}});
  document.addEventListener("contextmenu",e=>{
    if(e.target.closest("[data-protected-logo]"))e.preventDefault();
  },{capture:true});
  document.addEventListener("dragstart",e=>{
    if(e.target.closest("[data-protected-logo]"))e.preventDefault();
  },{capture:true});

  render();
})();