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
    return `
      <div class="welcome-line"><div class="eyebrow">YOUR CREATIVE VOICE WORKSPACE</div></div>
      <section class="hero-card">
        <div class="hero-content">
          <div class="hero-pill"><i></i> THE SOUND OF WHAT'S NEXT</div>
          <h2>Give every idea<br> a voice of its own.</h2>
          <p>Create lifelike speech, transform audio and bring your content to the world in any language — all from one calm workspace.</p>
          <button class="primary-btn" data-action="create">Create your first project <span class="btn-arrow">↗</span></button>
        </div>
        <div class="hero-art" aria-hidden="true"><div class="wave-ring"></div><div class="wave-ring two"></div><div class="orb"></div><div class="floating-label one">✦ Studio quality</div><div class="floating-label two">◖  Voice, reimagined</div></div>
      </section>
      <div class="section-head"><div><h3>Start creating</h3><p>Pick a tool and turn your next idea into something people can hear.</p></div><button class="text-link" data-action="explore-tools">Explore tools ↗</button></div>
      <section class="quick-grid">
        <button class="quick-card" data-page="text"><span class="quick-arrow">↗</span><span class="quick-icon ic-purple">◉</span><strong>Text to speech</strong><small>Turn words into expressive, natural-sounding audio.</small></button>
        <button class="quick-card" data-page="dubbing"><span class="quick-arrow">↗</span><span class="quick-icon ic-peach">◫</span><strong>AI dubbing</strong><small>Make your video speak to a world of audiences.</small></button>
        <button class="quick-card" data-page="changer"><span class="quick-arrow">↗</span><span class="quick-icon ic-mint">⌁</span><strong>Voice changer</strong><small>Transform a recording while keeping its delivery.</small></button>
        <button class="quick-card" data-page="transcribe"><span class="quick-arrow">↗</span><span class="quick-icon ic-blue">≋</span><strong>Speech to text</strong><small>Turn spoken moments into searchable words.</small></button>
      </section>
      <div class="section-head suite-heading"><div><h3>Explore the creative suite</h3><p>Every tool for voice, audio and conversational experiences.</p></div><span class="suite-count">25 WORKSPACES</span></div>
      <section class="suite-directory">
        <div class="suite-category"><div class="suite-category-head"><span class="quick-icon ic-purple">◉</span><div><strong>Voice & speech</strong><small>Create, transform and understand speech.</small></div></div><div class="suite-links"><button data-page="text">Text to speech <span>↗</span></button><button data-page="dialogue">Text to dialogue <span>↗</span></button><button data-page="transcribe">Speech to text <span>↗</span></button><button data-page="align">Forced alignment <span>↗</span></button><button data-page="audionative">Audio Native <span>↗</span></button></div></div>
        <div class="suite-category"><div class="suite-category-head"><span class="quick-icon ic-peach">✧</span><div><strong>Voice lab</strong><small>Discover and shape vocal identities.</small></div></div><div class="suite-links"><button data-page="voices">Voice library <span>↗</span></button><button data-page="voicedesign">Voice design <span>↗</span></button><button data-page="clone">Voice cloning <span>↗</span></button><button data-page="remix">Voice remix <span>↗</span></button><button data-page="pronunciation">Pronunciation <span>↗</span></button></div></div>
        <div class="suite-category"><div class="suite-category-head"><span class="quick-icon ic-mint">◫</span><div><strong>Audio & production</strong><small>Localize, edit and create sound.</small></div></div><div class="suite-links"><button data-page="studio">Studio <span>↗</span></button><button data-page="dubbing">Dubbing <span>↗</span></button><button data-page="changer">Voice changer <span>↗</span></button><button data-page="isolator">Voice isolator <span>↗</span></button><button data-page="soundfx">Sound effects <span>↗</span></button><button data-page="music">Music <span>↗</span></button><button data-page="media">Image & video <span>↗</span></button></div></div>
        <div class="suite-category"><div class="suite-category-head"><span class="quick-icon ic-blue">◎</span><div><strong>Agents & platform</strong><small>Build, connect and manage experiences.</small></div></div><div class="suite-links"><button data-page="agents">Agents <span>↗</span></button><button data-page="realtime">Realtime playground <span>↗</span></button><button data-page="projects">Projects <span>↗</span></button><button data-page="api">API keys & integrations <span>↗</span></button><button data-page="usage">Usage & billing <span>↗</span></button><button data-page="settings">Settings <span>↗</span></button></div></div>
      </section>
      <div class="bottom-grid">
        <section class="panel">
          <div class="panel-head"><div><h3>Recent projects</h3><small>Your latest creative work, all in one place.</small></div><button class="text-link" data-page="projects">View all ↗</button></div>
          <div class="project-list">${projectRows(projects.slice(0,3))}</div>
        </section>
        <section class="activity-card">
          <div class="panel-head"><div><h3>Your workspace</h3><small>A little progress goes a long way.</small></div><span>✦</span></div>
          <p>Your voice workspace is ready for its next big idea. Start a project to see your activity here.</p>
          <div class="activity-chart">${[32,50,40,74,56,88,66,96,55,72,44,84].map((v)=>`<span style="--h:${v}%"></span>`).join("")}</div>
          <div class="activity-foot"><span>CREATION ACTIVITY</span><span>Last 12 sessions</span></div>
        </section>
      </div>`;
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
    const pages={home:homePage,studio:()=>workspacePage("studio"),text:textPage,dialogue:()=>workspacePage("dialogue"),dubbing:dubbingPage,soundfx:()=>workspacePage("soundfx"),music:()=>workspacePage("music"),changer:()=>uploadPage("changer"),transcribe:()=>uploadPage("transcribe"),isolator:()=>uploadPage("isolator"),voicedesign:()=>workspacePage("voicedesign"),clone:()=>workspacePage("clone"),voices:voicesPage,myvoices:myVoicesPage,agents:()=>workspacePage("agents"),projects:projectsPage,api:()=>workspacePage("api"),usage:()=>workspacePage("usage"),settings:()=>workspacePage("settings"),media:()=>workspacePage("media"),align:()=>workspacePage("align"),remix:()=>workspacePage("remix"),pronunciation:()=>workspacePage("pronunciation"),realtime:()=>workspacePage("realtime"),audionative:()=>workspacePage("audionative")};
    $("#pageContent").innerHTML=(pages[state.page]||homePage)();
    $("#pageCrumb").textContent=pageNames[state.page]||"Home";
    $$(".nav-item[data-page]").forEach(el=>el.classList.toggle("active",el.dataset.page===state.page));
    $("#pageContent").focus({preventScroll:true});
    if(state.page==="text") bindTextPage();
    if(state.page==="dubbing") bindDubbingPage();
    if(["changer","transcribe","isolator"].includes(state.page)) bindUploadPage();
    if(state.page==="voices") bindVoiceSearch();
    if(state.page==="projects") bindProjectSearch();
  }
  function navigate(page) {
    if(!pageNames[page])return;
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
  function handleAction(action,el){
    switch(action){
      case "create":openModal("create");break;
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
  document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#globalSearch").focus()}if(e.key==="Escape")closeModal()});
  render();
})();