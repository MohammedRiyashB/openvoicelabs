(() => {
  const $ = (q, root=document) => root.querySelector(q);
  const $$ = (q, root=document) => [...root.querySelectorAll(q)];
  const OPENROUTER_VERIFIED_FREE_TTS_FALLBACKS = [
    {
      id: "fish-audio/s2.1-pro-free:free",
      name: "Fish Audio: S2.1 Pro Free",
      description: "Verified $0 Fish Audio TTS model for low-volume use.",
      providers: ["Fish Audio"],
      voices: [],
      voiceMode: "prompt",
      voiceCount: 0,
      formats: ["mp3"],
      speedRange: null,
      supportsInstructions: true,
      languages: [],
      languageCount: 0,
      pricing: { prompt: "0", completion: "0" },
      pricingStatus: "free",
      isFree: true
    },
    {
      id: "fish-audio/s3-pro:free",
      name: "Fish Audio: S3 Pro Free",
      description: "Verified $0 Fish Audio S3 Pro text-to-speech model.",
      providers: ["Fish Audio"],
      voices: [],
      voiceMode: "prompt",
      voiceCount: 0,
      formats: ["mp3"],
      speedRange: null,
      supportsInstructions: true,
      languages: [],
      languageCount: 0,
      pricing: { prompt: "0", completion: "0" },
      pricingStatus: "free",
      isFree: true
    }
  ];
  const state = {
    page: "home",
    authMode: "signin",
    dubStep: 1,
    dubbingFile: "",
    sourceLang: "Auto detect",
    targetLang: "Tamil",
    lipSync: true,
    voiceFilter: "All languages",
    voiceSearch: "",
    projectSearch: "",
    favorites: [],
    generated: false,
    toolFile: null,
    homeTab: "quickstarts",
    homeCarouselIndex: 0,
    homeAgentConversation: [],
    sidebarMoreOpen: false,
    ttsAudioUrl: null,
    ttsGenerating: false,
    ttsAutoTagging: false,
    ttsPromptGenerating: false,
    ttsPromptPresetOrder: [],
    ttsLanguage: "auto",
    ttsProvider: "openrouter:fish-audio/s3-pro:free",
    ttsText: "",
    ttsTurns: [],
    ttsVoiceStyle: "natural",
    ttsVoiceTab: "explore",
    ttsVoiceSearch: "",
    ttsLanguageSearch: "",
    ttsRecentLanguages: ["auto","en","ta","hi","ml","te"],
    ttsModelSearch: "",
    ttsUndoText: null,
    ttsHandoffAudioBlob: null,
    ttsHandoffAudioName: "",
    ttsHandoffAudioUrl: "",
    ttsHandoffTarget: "",
    ttsSavedVoiceStyles: [],
    ttsAutoTagMode: "balanced",
    ttsAutoTagMenuOpen: false,
    ttsHistory: [],
    ttsOpenRouterModels: OPENROUTER_VERIFIED_FREE_TTS_FALLBACKS.map(model=>({...model})),
    ttsOpenRouterLoaded: false,
    ttsOpenRouterLoading: false,
    ttsOpenRouterError: "",
    ttsOpenRouterLastAttemptAt: 0,
    ttsOpenRouterVoiceSearch: "",
    ttsOpenRouterVoice: "",
    ttsOpenRouterFormat: "mp3",
    ttsOpenRouterSpeed: 1,
    ttsOpenRouterInstructions: "",
    agentReferenceAudioBase64: "",
    agentReferenceAudioName: "",
    agentReferenceText: "",
    agentVoiceConsent: false,
    agentOpenRouterModelId: "",
    agentOpenRouterVoiceName: "",
    agentOpenRouterVoiceSearch: "",
    agentOpenRouterFormat: "mp3",
    agentChatModels: [],
    agentChatModelsLoaded: false,
    agentChatModelsLoading: false,
    agentChatModelId: "openrouter/free",
    agentSpeechModelId: "auto",
    agentModelsError: "",
    agentConversation: [],
    agentChatLanguage: "en",
    agentChatVoiceType: "default",
    agentChatReferenceAudioBase64: "",
    agentChatReferenceAudioName: "",
    agentChatReferenceText: "",
    agentChatVoiceConsent: false,
    agentTestConversation: []
  };

  const firebaseAuth = (() => { try { return window.firebase?.apps?.length ? window.firebase.auth() : null; } catch (_) { return null; } })();
  let authUser = null;
  let authReady = !firebaseAuth;
  let authRedirectError = "";
  let authPersistenceReady = Promise.resolve();
  let authNavigationStarted = false;
  let authFormSubmitting = false;
  let authBootWatchdog = null;

  const ttsLanguageCatalog = [
    ["ar","Arabic","chatterbox"],["da","Danish","chatterbox"],["de","German","chatterbox"],["el","Greek","chatterbox"],
    ["en","English","chatterbox"],["es","Spanish","chatterbox"],["fi","Finnish","chatterbox"],["fr","French","chatterbox"],
    ["he","Hebrew","chatterbox"],["hi","Hindi","svara"],["it","Italian","chatterbox"],["ja","Japanese","chatterbox"],
    ["ko","Korean","chatterbox"],["ms","Malay","chatterbox"],["nl","Dutch","chatterbox"],["no","Norwegian","chatterbox"],
    ["pl","Polish","chatterbox"],["pt","Portuguese","chatterbox"],["ru","Russian","chatterbox"],["sv","Swedish","chatterbox"],
    ["sw","Swahili","chatterbox"],["tr","Turkish","chatterbox"],["zh","Chinese","chatterbox"],
    ["as","Assamese","svara"],["bn","Bengali","svara"],["gu","Gujarati","svara"],["kn","Kannada","svara"],
    ["ml","Malayalam","svara"],["mr","Marathi","svara"],["or","Odia","indicf5"],["pa","Punjabi","svara"],
    ["ta","Tamil","svara"],["te","Telugu","svara"],["bho","Bhojpuri","svara"],["brx","Bodo","svara"],
    ["hne","Chhattisgarhi","svara"],["doi","Dogri","svara"],["mai","Maithili","svara"],["mag","Magahi","svara"],
    ["ne","Nepali","svara"],["sa","Sanskrit","svara"],["en-IN","English (Indian)","svara"]
  ].map(([code,name,provider],index)=>{
    const indicCodes=["as","bn","gu","hi","kn","ml","mr","or","pa","ta","te"];
    const providers=[];
    if(provider==="chatterbox")providers.push("chatterbox");
    if(provider==="svara")providers.push("svara");
    if(provider==="indicf5"||indicCodes.includes(code))providers.push("indicf5");
    if(code==="hi")providers.push("chatterbox");
    const role=providers.includes("svara")?"Expressive Indian speech · Male and Female":providers.includes("indicf5")?"Reference-voice Indian speech":"Multilingual built-in voice";
    const desc=providers.includes("svara")?"Svara · Male/Female voices and emotion styles":providers.includes("indicf5")?"IndicF5 reference recording and transcript available":"Chatterbox built-in voice · optional reference style";
    return {code,name,provider,providers,role,desc,tags:providers.map(id=>id==="svara"?"Svara TTS":id==="indicf5"?"IndicF5":"Chatterbox"),initial:name.charAt(0),tone:["tone-a","tone-b","tone-c","tone-d","tone-e","tone-f"][index%6]};
  });
  const ttsVoiceStyles = [
    {id:"natural",name:"Auto-select voice",description:"Balanced delivery that adapts to your script.",instructions:"Use a natural, balanced and clear conversational delivery."},
    {id:"warm",name:"Warm storyteller",description:"Friendly, intimate and gently expressive.",instructions:"Use a warm, reassuring storyteller delivery with gentle phrasing and natural pauses."},
    {id:"professional",name:"Calm professional",description:"Clear, composed and confident.",instructions:"Use a calm, polished professional delivery. Keep the pacing measured and the articulation clear."},
    {id:"bright",name:"Bright conversational",description:"Upbeat, approachable and lively.",instructions:"Use a bright, friendly conversational delivery with light energy and natural variation."},
    {id:"cinematic",name:"Deep cinematic",description:"Rich, deliberate and atmospheric.",instructions:"Use a deep, composed cinematic narration style with deliberate pacing and controlled emphasis."},
    {id:"energetic",name:"Energetic presenter",description:"Confident, engaging and animated.",instructions:"Use an energetic presenter style with crisp articulation, confident emphasis and varied pacing."},
    {id:"gentle",name:"Soft and gentle",description:"Relaxed, soothing and unhurried.",instructions:"Use a soft, gentle, soothing delivery with relaxed pacing and smooth transitions."},
    {id:"dramatic",name:"Expressive performer",description:"Emotion-led delivery with strong contrast.",instructions:"Use expressive performance choices with clear emotional contrast while keeping the words easy to understand."}
  ];
  const ttsPromptPresets = [
    {id:"command",label:"Command the room",icon:"megaphone"},
    {id:"betrayal",label:"Feel the betrayal",icon:"heart"},
    {id:"laugh",label:"Laugh uncontrollably",icon:"smile"},
    {id:"predicament",label:"Direct a predicament",icon:"phone"},
    {id:"mystery",label:"Narrate a mystery",icon:"moon"},
    {id:"overlap",label:"Overlap speech",icon:"messages"}
  ];
  const fishS3LanguageCatalog = [
    ["auto","Auto-detect","Automatic"],["en","English","Native"],["ja","Japanese","Native"],["de","German","Native"],["ko","Korean","Native"],["es","Spanish","Native"],["ru","Russian","Native"],["ar","Arabic","Native"],["fr","French","Native"],["pt","Portuguese","Native"],["hi","Hindi","Native"],["zh","Chinese (Mandarin)","Native"],
    ["bn","Bengali","Fluent"],["tr","Turkish","Fluent"],["id","Indonesian","Fluent"],["vi","Vietnamese","Fluent"],["th","Thai","Fluent"],["el","Greek","Fluent"],["pl","Polish","Fluent"],["nl","Dutch","Fluent"],["it","Italian","Fluent"],["cs","Czech","Fluent"],["az","Azerbaijani","Fluent"],["sr","Serbo-Croatian","Fluent"],["sq","Albanian","Fluent"],["he","Hebrew","Fluent"],["fa","Persian","Fluent"],
    ["ur","Urdu","Conversational"],["da","Danish","Conversational"],["ta","Tamil","Conversational"],["sv","Swedish","Conversational"],["te","Telugu","Conversational"],["uk","Ukrainian","Conversational"],["ml","Malayalam","Conversational"],["ca","Catalan","Conversational"],["ne","Nepali","Conversational"],["mr","Marathi","Conversational"],["pa","Punjabi","Conversational"],["cy","Welsh","Conversational"],["am","Amharic","Conversational"],["kn","Kannada","Conversational"],
    ["or","Odia","Extended"],["tl","Tagalog","Extended"],["gu","Gujarati","Extended"],["ro","Romanian","Extended"],["fi","Finnish","Extended"],["yue","Cantonese","Extended"],["no","Norwegian","Extended"],["sk","Slovak","Extended"],["ms","Malay","Extended"],["hu","Hungarian","Extended"],["lt","Lithuanian","Extended"],["lv","Latvian","Extended"],["gl","Galician","Extended"],["jv","Javanese","Extended"],["uz","Uzbek","Extended"],["hy","Armenian","Extended"],["bg","Bulgarian","Extended"],["mk","Macedonian","Extended"],["eu","Basque","Extended"],["sl","Slovenian","Extended"],["ug","Uyghur","Extended"],["et","Estonian","Extended"],["km","Khmer","Extended"],["si","Sinhala","Extended"],["mi","Maori","Extended"],["as","Assamese","Extended"],["my","Burmese","Extended"],["la","Latin","Extended"]
  ].map(([code,name,tier])=>({code,name,tier}));
  const voices = ttsLanguageCatalog;
  const projects = [
    {name:"Product launch — English",type:"Text to speech",date:"Today · 10:42 AM",status:"Ready",glyph:"◉",color:"ic-purple"},
    {name:"Creator intro — Tamil",type:"AI dubbing",date:"Yesterday · 4:18 PM",status:"Ready",glyph:"◫",color:"ic-peach"},
    {name:"Podcast episode 08",type:"Voice changer",date:"Dec 08 · 11:06 AM",status:"Draft",glyph:"⌁",color:"ic-mint"},
    {name:"Studio notes",type:"Speech to text",date:"Dec 06 · 8:34 PM",status:"Ready",glyph:"≋",color:"ic-blue"}
  ];
  const pageNames = {home:"Home",apphome:"Home",studio:"Studio",text:"Text to Speech",dialogue:"Text to dialogue",dubbing:"Dubbing",soundfx:"Sound effects",music:"Music",changer:"Voice changer",transcribe:"Speech to text",isolator:"Voice isolator",voicedesign:"Voice design",clone:"Voice cloning",voices:"Voice library",myvoices:"My voices",apps:"Apps",agents:"Agents",projects:"Projects",api:"API connections",usage:"Usage & billing",settings:"Settings",media:"Image & video",align:"Forced alignment",remix:"Voice remix",pronunciation:"Pronunciation",realtime:"Realtime playground",audionative:"Audio Native",signin:"Sign in",signup:"Sign up"};
  const languages = ["Tamil","English","Hindi","Telugu","Malayalam","Kannada","Bengali","Marathi","Spanish","French","German","Japanese","Korean","Arabic","Portuguese"];
  const appRouteSlugs = {apphome:"",apps:"apps",studio:"studio",text:"text-to-speech",dialogue:"text-to-dialogue",dubbing:"dubbing",soundfx:"sound-effects",music:"music",changer:"voice-changer",transcribe:"speech-to-text",isolator:"voice-isolator",voicedesign:"voice-design",clone:"voice-cloning",voices:"voice-library",myvoices:"my-voices",agents:"agents",projects:"projects",api:"api-keys",usage:"usage-billing",settings:"settings",media:"image-video",align:"forced-alignment",remix:"voice-remix",pronunciation:"pronunciation",realtime:"realtime-playground",audionative:"audio-native"};
  const routePaths = {home:"/",signin:"/app/sign-in",signup:"/app/sign-up"};
  Object.entries(appRouteSlugs).forEach(([page,slug]) => { routePaths[page] = "/home/apps/" + slug; });
  function resolvePageFromPath(pathname) {
    const path = (pathname || "/").replace(/\/+$/, "") || "/";
    if (path === "/signin" || path === "/sign-in") return "signin";
    if (path === "/signup" || path === "/sign-up") return "signup";
    const normalize = value => (value || "/").replace(/\/+$/, "") || "/";
    if (path === "/home/apps") return "apphome";
    return Object.keys(routePaths).find(page => normalize(routePaths[page]) === path) || "home";
  }
  function isProtectedPage(page) {
    return !!routePaths[page] && !["home","signin","signup"].includes(page);
  }
  state.page = resolvePageFromPath(window.location.pathname);
  // Keep the current OpenVoiceLabs route in the browser history so Android Back
  // can always restore the page that was open before the current tool.
  try {
    history.scrollRestoration = "manual";
    const rawHistoryState = history.state && typeof history.state === "object" ? history.state : {};
    const {ovlTtsBackGuard,backGuard,...currentHistoryState} = rawHistoryState;
    history.replaceState({...currentHistoryState,ovlRoute:true,page:state.page,scrollY:window.scrollY||0},"",window.location.href);
  } catch (_) {}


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


  function authPage() {
    const signup = state.page === "signup";
    return '<div class="auth-viewport neo-auth-viewport"><div class="auth-layout">' +
      '<section class="auth-panel" aria-labelledby="authTitle">' +
        '<div class="auth-card"><div class="auth-card-mark" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>' +
          '<div class="auth-heading"><span class="auth-form-kicker">' + (signup ? "CREATE YOUR SPACE / 01" : "WELCOME BACK / 02") + '</span><h1 id="authTitle">' + (signup ? "Create your account" : "Welcome back") + '</h1><p>' + (signup ? "One account. A whole studio of sounds to make." : "Pick up where your next great sound begins.") + '</p></div>' +
          '<div class="auth-oauth-stack"><button class="auth-oauth-button" type="button" data-action="auth-google"><span class="auth-oauth-icon"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.88c-.58 2.96-2.27 5.47-4.8 7.16l7.72 6C44.31 38.05 46.98 31.9 46.98 24.55Z"/><path fill="#FBBC05" d="M10.54 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.28-3.13.79-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.9.93 7.59 2.56 10.78l7.98-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.82l-7.72-6c-2.14 1.44-4.88 2.3-8.18 2.3-6.26 0-11.57-4.22-13.46-9.9l-7.98 6.2C6.51 42.62 14.62 48 24 48Z"/></svg></span><span>Continue with Google</span><span class="auth-button-arrow">↗</span></button></div>' +
          '<div class="auth-divider"><span>OR CONTINUE WITH EMAIL</span></div>' +
          '<form class="auth-form ' + (signup ? "auth-signup-form" : "") + '" id="authForm" novalidate>' +
            (signup ? '<label class="auth-field auth-name-field"><span>Full name</span><span class="auth-input-wrap"><span class="auth-input-symbol">ID</span><input id="authName" name="name" type="text" autocomplete="name" maxlength="80" placeholder="Your name" required aria-invalid="false" aria-describedby="authNameError"></span><small class="auth-field-error" id="authNameError" aria-live="polite" hidden></small></label>' : '') +
            '<label class="auth-field"><span>Email address</span><span class="auth-input-wrap"><span class="auth-input-symbol">@</span><input id="authEmail" name="email" type="email" autocomplete="email" spellcheck="false" placeholder="you@example.com" required aria-invalid="false" aria-describedby="authEmailError"></span><small class="auth-field-error" id="authEmailError" aria-live="polite" hidden></small></label>' +
            '<label class="auth-field"><span class="auth-password-label"><span>Password</span>' + (signup ? "" : '<button type="button" class="auth-text-link" data-action="auth-forgot">Forgot password?</button>') + '</span><span class="auth-password-wrap"><span class="auth-input-symbol">✳</span><input id="authPassword" name="password" type="password" autocomplete="' + (signup ? "new-password" : "current-password") + '" placeholder="Enter your password" minlength="' + (signup ? "8" : "6") + '" required aria-invalid="false" ' + (signup ? 'aria-describedby="authPasswordHint"' : "") + '><button type="button" class="auth-eye" data-action="auth-toggle-password" aria-label="Show password"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/></svg></button></span>' + (signup ? '<small class="auth-password-hint" id="authPasswordHint">Use at least 8 characters.</small>' : "") + '</label>' +
            (signup ? '<label class="auth-consent"><input type="checkbox" id="authUpdates" class="auth-checkbox"><span>Send me product updates, special offers and announcements.</span></label>' : '') +
            '<div class="auth-status" id="authStatus" role="status" aria-live="polite">' + escapeHtml(authRedirectError) + '</div>' +
            '<button class="auth-submit" id="authSubmit" type="submit" disabled><span id="authSubmitText">' + (signup ? "Create account" : "Sign in") + '</span><span class="auth-submit-arrow" aria-hidden="true">↗</span><span class="auth-spinner" id="authSpinner" hidden></span></button>' +
          '</form>' +
          '<p class="auth-switch">' + (signup ? 'Already have an account? <button type="button" data-action="auth-switch" data-mode="signin">Sign in</button>' : 'New to OpenVoice Labs? <button type="button" data-action="auth-switch" data-mode="signup">Create an account</button>') + '</p>' +
          (signup ? '<p class="auth-legal">By continuing, you agree to our <a href="/terms" data-action="auth-legal">Terms of Service</a> and <a href="/privacy" data-action="auth-legal">Privacy Policy</a>.</p>' : '<p class="auth-legal">Your workspace is protected by secure Firebase authentication.</p>') +
        '</div><div class="auth-panel-footer"><span>OPENVOICE LABS</span><span>CREATE WITH INTENTION. SOUND LIKE YOU.</span></div>' +
      '</section></div></div>';
  }
  function authMessage(message,kind="error"){
    const node=$("#authStatus");if(node){node.textContent=message;node.dataset.kind=kind;}else toast(message);
  }
  function setAuthFieldError(inputId,errorId,message){
    const input=$("#"+inputId),error=$("#"+errorId);
    if(input){input.classList.toggle("input-error",!!message);input.setAttribute("aria-invalid",message?"true":"false");}
    if(error){error.textContent=message||"";error.hidden=!message;}
  }
  function authErrorText(error){
    const code=error?.code||"";
    const map={
      "auth/invalid-email":"Enter a valid email address.",
      "auth/user-not-found":"No account was found for this email.",
      "auth/wrong-password":"That password is incorrect.",
      "auth/invalid-credential":"Email or password is incorrect.",
      "auth/email-already-in-use":"An account already exists with this email. Sign in instead.",
      "auth/weak-password":"Use a password with at least 8 characters.",
      "auth/too-many-requests":"Too many attempts. Please try again later.",
      "auth/popup-blocked":"The Google sign-in window was blocked. Allow pop-ups and try again.",
      "auth/unauthorized-domain":"This website domain is not authorized in Firebase Authentication.",
      "auth/operation-not-allowed":"Enable this sign-in method in Firebase Authentication settings.",
      "auth/network-request-failed":"Network error. Check your internet connection and try again.",
      "auth/web-storage-unsupported":"Your browser is blocking site storage. Enable cookies and site storage, then try again.",
      "auth/unsupported-persistence-type":"This browser cannot keep a sign-in session. Try enabling cookies and site storage."
    };
    return map[code]||error?.message||"Authentication failed. Please try again.";
  }
  function authFormValid(){
    const email=$("#authEmail")?.value.trim()||"",password=$("#authPassword")?.value||"",name=$("#authName")?.value.trim()||"";
    const emailValid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    return (state.page!=="signup"||name.length>=2)&&emailValid&&password.length>=(state.page==="signup"?8:6);
  }
  function authBusy(busy){
    const signup=state.page==="signup",submit=$("#authSubmit"),spinner=$("#authSpinner"),label=$("#authSubmitText");
    if(submit){submit.disabled=busy;submit.classList.toggle("is-loading",busy);}
    if(spinner)spinner.hidden=!busy;
    if(label)label.textContent=busy?(signup?"Creating account…":"Signing in…"):(signup?"Sign up":"Sign in");
    const google=document.querySelector("[data-action='auth-google']");
    if(google)google.disabled=busy;
  }
  function bindAuthPage(){
    const form=$("#authForm");if(!form)return;
    const signup=state.page==="signup",email=$("#authEmail"),password=$("#authPassword"),name=$("#authName");
    const update=()=>{const btn=$("#authSubmit");if(btn)btn.disabled=!authFormValid();};
    name?.addEventListener("input",()=>{
      const value=name.value.trim(),valid=value.length>=2;
      name.classList.toggle("input-error",!valid&&value.length>0);
      name.setAttribute("aria-invalid",!valid&&value.length>0?"true":"false");
      setAuthFieldError("authName","authNameError",!valid&&value.length>0?"Enter at least 2 characters.":"");
      update();
    });
    name?.addEventListener("blur",()=>{
      const invalid=name.value.trim().length<2;
      setAuthFieldError("authName","authNameError",invalid?"Enter your full name.":"");
      name.setAttribute("aria-invalid",invalid?"true":"false");
    });
    email?.addEventListener("blur",()=>{
      const value=email.value.trim();
      if(value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))setAuthFieldError("authEmail","authEmailError","Please enter a valid email address.");
      else setAuthFieldError("authEmail","authEmailError","");
    });
    email?.addEventListener("input",()=>{
      if(email.classList.contains("input-error")&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()))setAuthFieldError("authEmail","authEmailError","");
      update();
    });
    if(signup){
      const hint=$("#authPasswordHint");
      password?.addEventListener("focus",()=>{if(hint)hint.hidden=false;});
      password?.addEventListener("input",()=>{
        const good=password.value.length>=8;
        password.classList.toggle("input-error",password.value.length>0&&!good&&document.activeElement!==password);
        password.setAttribute("aria-invalid",password.value.length>0&&!good&&document.activeElement!==password?"true":"false");
        if(hint){hint.textContent=good?"Password looks good.":"Must be at least 8 characters.";hint.dataset.kind=good?"success":"hint";hint.hidden=false;}
        update();
      });
      password?.addEventListener("blur",()=>{
        const bad=password.value.length>0&&password.value.length<8;
        password.classList.toggle("input-error",bad);password.setAttribute("aria-invalid",bad?"true":"false");
        if(hint){hint.textContent=bad?"Use at least 8 characters.":"Must be at least 8 characters.";hint.dataset.kind=bad?"error":(password.value.length>=8?"success":"hint");hint.hidden=!password.value&&!hint.matches(":focus");}
      });
    }else{
      password?.addEventListener("input",update);
    }
    form.addEventListener("input",()=>{update();if($("#authStatus"))$("#authStatus").textContent="";});
    form.addEventListener("submit",async e=>{
      e.preventDefault();
      if(!authFormValid()){
        form.classList.remove("animate-shake");void form.offsetWidth;form.classList.add("animate-shake");
        if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()))setAuthFieldError("authEmail","authEmailError","Please enter a valid email address.");
        if(signup&&name&&name.value.trim().length<2)setAuthFieldError("authName","authNameError","Enter your full name.");
        if(signup&&password&&password.value.length<8){password.classList.add("input-error");password.setAttribute("aria-invalid","true");const hint=$("#authPasswordHint");if(hint){hint.textContent="Use at least 8 characters.";hint.dataset.kind="error";hint.hidden=false;}}
        return;
      }
      if(!firebaseAuth){authMessage("Firebase Authentication could not initialize. Check the Firebase Hosting setup for this site.");return;}
      const emailValue=email.value.trim(),passwordValue=password.value;
      const updates=$("#authUpdates")?.checked||false;
      const displayName=signup?($("#authName")?.value.trim()||""):"";
      authFormSubmitting=true;
      authBusy(true);
      try{
        await authPersistenceReady;
        let credential;
        if(signup){
          credential=await firebaseAuth.createUserWithEmailAndPassword(emailValue,passwordValue);
          if(displayName&&credential.user?.updateProfile){try{await credential.user.updateProfile({displayName});}catch(profileError){console.warn("Could not save the member display name to Firebase.",profileError);}}
          try{localStorage.setItem("ovl-marketing-updates:"+credential.user.uid,updates?"yes":"no");}catch(_){}
        }else{
          credential=await firebaseAuth.signInWithEmailAndPassword(emailValue,passwordValue);
        }
        const signedInUser=credential?.user||firebaseAuth.currentUser;
        if(!signedInUser)throw new Error("Your account was accepted, but the session could not be confirmed. Please try signing in again.");
        completeAuthNavigation(signedInUser,signup);
        return;
      }catch(error){
        const message=authErrorText(error);
        if(error?.code==="auth/invalid-email")setAuthFieldError("authEmail","authEmailError",message);
        if(error?.code==="auth/weak-password"&&signup){password.classList.add("input-error");password.setAttribute("aria-invalid","true");const hint=$("#authPasswordHint");if(hint){hint.textContent=message;hint.dataset.kind="error";hint.hidden=false;}}
        authFormSubmitting=false;
        authMessage(message);authBusy(false);
      }
    });
    update();
    if(authRedirectError){authMessage(authRedirectError);authRedirectError="";}
  }
  function isFreshFirebaseAccount(user){
    const created=Date.parse(user?.metadata?.creationTime||"");
    const signedIn=Date.parse(user?.metadata?.lastSignInTime||"");
    return Number.isFinite(created)&&Number.isFinite(signedIn)&&Math.abs(signedIn-created)<10000;
  }
  function completeAuthNavigation(user,isNewAccount=null){
    const signedInUser=user||firebaseAuth?.currentUser||null;
    if(!signedInUser||authNavigationStarted)return;
    authNavigationStarted=true;
    if(authBootWatchdog){window.clearTimeout(authBootWatchdog);authBootWatchdog=null;}
    authUser=signedInUser;
    authReady=true;
    let destination="apphome";
    try{
      const pending=sessionStorage.getItem("ovl-pending-auth-route");
      if(pending&&isProtectedPage(pending)&&routePaths[pending])destination=pending;
      sessionStorage.removeItem("ovl-pending-auth-route");
    }catch(_){}
    updateAuthChrome();
    const firstJoin=isNewAccount===true||(isNewAccount===null&&isFreshFirebaseAccount(signedInUser));
    try{sessionStorage.setItem("ovl-member-id-card",JSON.stringify({uid:signedInUser.uid,variant:firstJoin?"new":"returning"}));}catch(_){}
    // Return to the protected route that initiated sign-in, including a direct TTS deep link.
    window.location.replace(routePaths[destination]||routePaths.apphome||"/home/apps/");
  }
  async function startGoogleAuth(){
    if(!firebaseAuth){authMessage("Firebase Authentication could not initialize. Check the Firebase Hosting setup for this site.");return;}
    const google=document.querySelector("[data-action='auth-google']");
    if(google)google.disabled=true;
    authMessage("Connecting to Google…","info");
    try{
      await authPersistenceReady;
      const provider=new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({prompt:"select_account"});
      await firebaseAuth.signInWithRedirect(provider);
    }catch(error){
      authMessage(authErrorText(error));
      if(google)google.disabled=false;
    }
  }
  async function sendAuthPasswordReset(){
    const email=$("#authEmail")?.value.trim();
    if(!email){authMessage("Enter your email address first.");$("#authEmail")?.focus();return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setAuthFieldError("authEmail","authEmailError","Please enter a valid email address.");return;}
    if(!firebaseAuth){authMessage("Firebase Authentication is unavailable.");return;}
    try{await firebaseAuth.sendPasswordResetEmail(email);authMessage("Password reset email sent. Check your inbox.","success");}
    catch(error){authMessage(authErrorText(error));}
  }
  function updateAuthChrome(){
    const user=authUser||null,name=user?.displayName||user?.email?.split("@")[0]||"Guest",email=user?.email||"Sign in";
    const strong=$(".profile-copy strong"),small=$(".profile-copy small"),sideAvatar=$(".profile-avatar"),topAvatar=$(".top-avatar");
    if(strong)strong.textContent=name;if(small)small.textContent=email;
    const initial=(user?.displayName||user?.email||"G").trim().charAt(0).toUpperCase();
    if(sideAvatar)sideAvatar.textContent=initial;if(topAvatar)topAvatar.textContent=initial;
  }
  function initFirebaseAuth() {
    if (!firebaseAuth) { authReady = true; return; }
    authPersistenceReady = firebaseAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(error => {
      console.warn("Firebase LOCAL persistence is unavailable; trying SESSION persistence.", error);
      return firebaseAuth.setPersistence(firebase.auth.Auth.Persistence.SESSION).catch(fallbackError=>{
        console.warn("Firebase session persistence could not be set; continuing with the current auth session.",fallbackError);
        return null;
      });
    });
    authPersistenceReady.then(async () => {
      try{
        const result=await firebaseAuth.getRedirectResult();
        if(result?.user && (state.page==="signin" || state.page==="signup")){
          completeAuthNavigation(result.user,result.additionalUserInfo?.isNewUser===true?true:null);
        }
      }catch(error){
        authRedirectError=authErrorText(error);
        if(state.page==="signin" || state.page==="signup")authMessage(authRedirectError);
      }
    }).catch(error=>{
      console.warn("Firebase redirect-result initialization failed.",error);
      authRedirectError=authErrorText(error);
    });
    authBootWatchdog=window.setTimeout(()=>{
      if(authReady)return;
      const restoredUser=firebaseAuth.currentUser||null;
      authReady=true;
      authUser=restoredUser;
      authBootWatchdog=null;
      if(!restoredUser&&isProtectedPage(state.page)){
        try{sessionStorage.setItem("ovl-pending-auth-route",state.page);}catch(_){}
        state.page="signin";
        history.replaceState({page:"signin",ovlRoute:true},"",routePaths.signin);
      }
      render();
    },12000);
    firebaseAuth.onAuthStateChanged(user => {
      authReady = true;
      if(authBootWatchdog){window.clearTimeout(authBootWatchdog);authBootWatchdog=null;}
      authUser = user || null;
      updateAuthChrome();
      // The first render can happen before Firebase restores its persisted session.
      // Retry the speech catalogue after auth becomes available on a protected page.
      if (user && (state.page === "text" || state.page === "agents" || state.page === "voices")) {
        state.ttsOpenRouterLoaded = false;
        state.ttsOpenRouterError = "";
      }
      if (user && (state.page === "signin" || state.page === "signup")) {
        if(authFormSubmitting)return;
        completeAuthNavigation(user);
        return;
      }
      if (!user && isProtectedPage(state.page)) {
        try { sessionStorage.setItem("ovl-pending-auth-route", state.page); } catch (_) {}
        navigate("signin", {replace:true,skipAuth:true});
        return;
      }
      render();
    });
  }


  function homePage() {
    return "\n<div class=\"marketing-shell neo-brutal-home\">\n  <div class=\"marketing-top\">\n    <div class=\"promo-strip editorial-promo\"><span class=\"promo-tag\">OVL / SOUND LAB</span><span>Make something people can hear.</span><a href=\"/\" data-scroll=\"platform\">Explore the platform <b>→</b></a></div>\n    <header class=\"marketing-header\">\n      <a class=\"marketing-brand\" href=\"/\" data-page=\"home\"><span class=\"marketing-brand-lockup\"><img class=\"brand-logo-symbol\" src=\"/openvoicelabs-icon-64.png\" width=\"34\" height=\"34\" alt=\"\"><span class=\"brand-wordmark\">OpenVoice<span class=\"brand-labs\">Labs</span></span></span></a>\n      <nav class=\"marketing-nav\"><a href=\"/\" data-scroll=\"platform\">The lab</a><a href=\"/\" data-scroll=\"features\">Capabilities</a><a href=\"/\" data-scroll=\"developers\">For builders</a><a href=\"/\" data-scroll=\"pricing\">Plans</a></nav>\n      <div class=\"marketing-actions\"><button class=\"marketing-sales\" data-action=\"sales\">Let’s talk</button><button class=\"marketing-cta\" data-action=\"auth-signup\">Get started <span>↗</span></button><button class=\"marketing-account\" data-action=\"profile\" aria-label=\"Open account\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"3.5\"></circle><path d=\"M4.8 20c.7-3.6 3.3-5.5 7.2-5.5s6.5 1.9 7.2 5.5\"></path></svg></button></div>\n    </header>\n  </div>\n  <section class=\"marketing-hero\">\n    <div class=\"hero-glow hero-glow-a\"></div><div class=\"hero-glow hero-glow-b\"></div>\n    <div class=\"marketing-hero-copy\">\n      <div class=\"marketing-eyebrow\"><i></i> A CREATIVE SOUND SYSTEM</div>\n      <h1>Make something<br><em>people can hear.</em></h1>\n      <p>Shape speech, sound and conversations in one playful studio. Start with a line, a feeling or a file — then make it speak.</p>\n      <div class=\"marketing-hero-actions\"><button class=\"marketing-cta large\" data-action=\"auth-signup\">Enter the lab <span>↗</span></button><a href=\"/\" data-scroll=\"platform\" class=\"hero-text-link\">See what you can make <span>↓</span></a></div>\n      <div class=\"hero-trust\"><span class=\"trust-check\">✳</span> SPEECH <i></i> SOUND <i></i> VOICE AGENTS <i></i> CREATOR TOOLS</div>\n    </div>\n     <div class=\"hero-product-switcher\"><div class=\"neo-hero-signal\" aria-hidden=\"true\"><span class=\"neo-signal-label\">LIVE SOUND SYSTEM <b>01—03</b></span><div class=\"neo-signal-bars\"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><span class=\"neo-signal-index\">OVL / 001</span></div><div class=\"product-tabs\" role=\"tablist\" aria-label=\"OpenVoice products\">\n      <button class=\"product-tab active\" id=\"product-tab-creative\" data-home-tab=\"creative\" role=\"tab\" aria-selected=\"true\" aria-controls=\"hub-panel-creative\"><span class=\"pillar-orb pillar-orb-creative\" aria-hidden=\"true\"></span> OpenVoice Creative</button>\n      <button class=\"product-tab\" id=\"product-tab-agents\" data-home-tab=\"agents\" role=\"tab\" aria-selected=\"false\" aria-controls=\"hub-panel-agents\"><span class=\"pillar-orb pillar-orb-agents\" aria-hidden=\"true\"></span> OpenVoice Agents</button>\n      <button class=\"product-tab\" id=\"product-tab-api\" data-home-tab=\"api\" role=\"tab\" aria-selected=\"false\" aria-controls=\"hub-panel-api\"><span class=\"pillar-orb pillar-orb-api\" aria-hidden=\"true\"></span> OpenVoice API</button>\n    </div>       <div class=\"hero-product-preview\" id=\"heroProductPreview\" aria-live=\"polite\">         <div class=\"hero-preview-heading\"><span id=\"heroPreviewKicker\">AGENTS · LOCAL MICROPHONE VISUALIZER</span><span class=\"hero-preview-status\"><i></i> PREVIEW</span></div>         <strong id=\"heroPreviewTitle\">An assistant that responds to your voice</strong>         <p id=\"heroPreviewDescription\">A fluid orb reacts to microphone volume in your browser. Audio stays on this device; no hosted agent is connected.</p>       </div>       <div class=\"hero-proof-strip\" aria-label=\"OpenVoice product pillars\"><div><strong>01</strong><span>Speech</span></div><div><strong>02</strong><span>Agents</span></div><div><strong>03</strong><span>API</span></div></div>     </div>     \n  </section>\n  <section class=\"platform-section\" id=\"platform\">\n    <div class=\"section-intro\"><div class=\"marketing-eyebrow light\"><i></i> THREE WAYS INTO THE LAB</div><h2>Pick a tool.<br><em>Find your sound.</em></h2><p>Start with a voice, build a conversation or wire speech into something you are making. The pieces work together.</p></div>\n    <div class=\"platform-sales-cta\"><button type=\"button\" data-action=\"sales\">Talk to sales</button></div>\n    \n    <div class=\"product-panel active\" id=\"hub-panel-creative\" role=\"tabpanel\" aria-labelledby=\"product-tab-creative\" data-hub-panel=\"creative\">\n      <div class=\"creative-product-label\"><span class=\"creative-product-icon\">✳</span><strong>OpenVoice Creative</strong></div>\n      <div class=\"product-copy\"><div class=\"panel-index\">01 / CREATE</div><h3>Turn a blank page<br>into <em>something heard.</em></h3><p>Generate expressive speech, localize content and shape audio with a focused creative workspace.</p><div class=\"product-link-row\"><button class=\"dark-cta\" data-page=\"text\">Explore voice tools <span>↗</span></button><span class=\"product-note\">Text to speech · Dubbing · Studio</span></div></div>\n      <div class=\"creative-demo\">\n        <div class=\"demo-window-top\"><span class=\"demo-window-title\"><i></i> VOICE STUDIO</span><span class=\"demo-window-status\">PREVIEW</span></div>\n        <div class=\"creative-demo-body\"><div class=\"demo-label\">YOUR SCRIPT</div><div class=\"creative-style-presets voice-persona-presets\" role=\"group\" aria-label=\"Hosted voice profile\"><button class=\"active\" type=\"button\" data-voice-persona=\"maya\" aria-pressed=\"true\"><b>Warm sample</b><small>Hosted preview</small></button><button type=\"button\" data-voice-persona=\"james\" aria-pressed=\"false\"><b>Measured sample</b><small>Hosted preview</small></button><button type=\"button\" data-voice-persona=\"ananya\" aria-pressed=\"false\"><b>Bright sample</b><small>Hosted preview</small></button><button type=\"button\" data-voice-persona=\"leo\" aria-pressed=\"false\"><b>Expressive sample</b><small>Hosted preview</small></button></div><p class=\"demo-script\" id=\"creativeScript\">“The best stories don't just reach people. They make people feel something.”</p><div class=\"demo-voice-row\"><span class=\"demo-avatar\">M</span><span><b id=\"creativeVoiceName\">Helpful assistant</b><small id=\"creativeVoiceDescription\">Warm storyteller · OpenRouter speech</small></span><button class=\"demo-play\" data-action=\"creative-preview\" aria-label=\"Play hosted voice preview\">▶</button></div><canvas class=\"demo-wave-canvas\" id=\"creativeWaveCanvas\" aria-label=\"Animated speech preview waveform\"></canvas><input class=\"creative-scrubber\" id=\"creativeScrubber\" type=\"range\" min=\"0\" max=\"8\" step=\"0.1\" value=\"0\" aria-label=\"Preview position\"><div class=\"demo-audio-meta\"><span id=\"creativeElapsed\">00:00</span><span id=\"creativeDuration\">00:08</span></div></div>\n      </div>\n    </div>\n    <div class=\"product-panel\" id=\"hub-panel-agents\" role=\"tabpanel\" aria-labelledby=\"product-tab-agents\" data-hub-panel=\"agents\" hidden>\n      <div class=\"product-copy\"><div class=\"panel-index\">02 / CONVERSE</div><h3>Build conversations<br>that feel <em>natural.</em></h3><p>Prototype voice agents, test dialogue and design helpful experiences for customers and teams.</p><div class=\"product-link-row\"><button class=\"dark-cta\" data-page=\"agents\">Explore voice agents <span>↗</span></button><span class=\"product-note\">Voice agents · Realtime · Audio Native</span></div></div>\n      <div class=\"agent-demo\">\n        <div class=\"demo-window-top\"><span class=\"demo-window-title\"><i></i> AGENT PLAYGROUND</span><span class=\"demo-window-status\">SIMULATED</span></div>\n        <div class=\"agent-chat-log\" id=\"agentChatLog\"><div class=\"agent-message bot\"><span>OV</span><p>Hi there. Welcome to OpenVoice. What would you like to create today?</p></div><div class=\"agent-message user\"><p>I'd like to make a voiceover for my video.</p></div><div class=\"agent-message bot\"><span>OV</span><p>Absolutely. We can start with your script and find a voice that fits your story.</p></div></div>\n        <div class=\"agent-chat-compose\"><input id=\"agentDemoInput\" type=\"text\" maxlength=\"180\" placeholder=\"Write a message to the demo agent…\"><button data-action=\"agent-demo-send\" aria-label=\"Send message\">↑</button></div><div class=\"agent-demo-foot\">Live OpenRouter conversation · public demo</div>\n      </div>\n    </div>\n    <div class=\"product-panel\" id=\"hub-panel-api\" role=\"tabpanel\" aria-labelledby=\"product-tab-api\" data-hub-panel=\"api\" hidden>\n      <div class=\"product-copy\"><div class=\"panel-index\">03 / BUILD</div><h3>Bring voice into<br>your <em>products.</em></h3><p>Explore a developer-first API surface for speech, music and sound generation. Start with a simple request.</p><div class=\"product-link-row\"><button class=\"dark-cta\" data-page=\"api\">Explore developer tools <span>↗</span></button><span class=\"product-note\">TypeScript · REST · Webhooks</span></div></div>\n      <div class=\"api-demo\" id=\"api-legacy-panel\">\n        <div class=\"demo-window-top\"><span class=\"demo-window-title\"><i></i> API QUICKSTART</span><span class=\"demo-window-status\">CODE PREVIEW</span></div>\n        <div class=\"api-code-tabs\"><button class=\"active\" data-code-tab=\"text\">Text-to-speech</button><button data-code-tab=\"music\">Agent chat</button><button data-code-tab=\"sound\">Voice catalog</button></div>\n        <div class=\"code-card\"><div class=\"code-top\"><span><i></i><i></i><i></i></span><small>TypeScript</small><button data-action=\"api-copy\">Copy</button></div><pre id=\"apiCodeSample\"><code>const idToken = await firebase.auth().currentUser.getIdToken();\nconst response = await fetch(\n  \"https://openvoicelabs-api.onrender.com/api/v1/tts/generate\",\n  {\n    method: \"POST\",\n    headers: {\n      Authorization: \"Bearer \" + idToken,\n      \"Content-Type\": \"application/json\"\n    },\n    body: JSON.stringify({ text: \"Hello from OpenVoiceLabs\", language: \"en\", provider: \"auto\" })\n  }\n);\nconst audioBlob = await response.blob();</code></pre></div>\n        <div class=\"api-run-row\"><span><i></i> Example request · preview only</span><button data-action=\"api-run\">Run example <b>▶</b></button></div>\n      </div>\n    </div>\n  </section>\n<section class=\"agents-feature-section\" id=\"agents\">\n  <article class=\"agents-feature-card\">\n    <div class=\"agents-feature-copy\">\n      <div class=\"agents-product-label\"><span class=\"agents-product-icon\"><span class=\"agents-mini-orb\"></span></span><strong>OpenVoice Agents</strong></div>\n      <h2>Conversations with<br>a little more <em>life.</em></h2>\n      <p>Use Voice to drive the orb with your microphone — audio stays on this device and is never uploaded. Switch to Chat for OpenRouter responses and hosted speech replies.</p>\n    </div>\n    <div class=\"agents-demo-card\">\n      <div class=\"agents-demo-stage\">\n        <div class=\"agents-voice-view\" id=\"agentsVoiceView\">\n          <div class=\"agents-orb-aura\"></div>\n          <div class=\"agents-orb\" id=\"agentsDemoOrb\" aria-label=\"Animated fluid voice orb\"><canvas class=\"agents-orb-canvas\" id=\"agentsOrbCanvas\" aria-hidden=\"true\"></canvas></div>\n          <button type=\"button\" class=\"agents-call-button\" id=\"agentsCallButton\" data-action=\"agent-call\" aria-label=\"Start voice demo\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7.2 3.8 9.8 7a1.7 1.7 0 0 1-.1 2.3l-1.4 1.4a14.3 14.3 0 0 0 5 5l1.4-1.4a1.7 1.7 0 0 1 2.3-.1l3.2 2.6a1.7 1.7 0 0 1 .4 2.1l-.8 1.5a2.1 2.1 0 0 1-2.2 1.1C9.8 20.4 3.6 14.2 2.5 6.4a2.1 2.1 0 0 1 1.1-2.2l1.5-.8a1.7 1.7 0 0 1 2.1.4Z\"></path></svg><span id=\"agentsCallButtonLabel\">Start voice preview</span></button>\n          <p class=\"agents-voice-caption\" id=\"agentsVoiceCaption\">Idle visualizer · microphone off · audio stays on this device</p>\n        </div>\n        <div class=\"agents-chat-view\" id=\"agentsChatView\" hidden>\n          <div class=\"agents-chat-avatar\"><span class=\"agents-mini-orb\"></span></div>\n          <div class=\"agents-chat-messages\" id=\"agentsChatMessages\" aria-live=\"polite\"></div>\n          <div class=\"agents-chat-status\" id=\"agentsChatStatus\" data-state=\"ready\"><i></i><span id=\"agentsChatStatusText\">Ready to chat</span><small id=\"agentsChatStatusDetail\">OpenRouter chat · hosted speech replies · sign-in required</small></div>\n          <div class=\"agent-chat-voice-options\"><label>Model<select id=\"agentChatModel\"><option value=\"openrouter/free\" selected>Auto · OpenRouter free routing</option></select><small id=\"agentsChatModelStatus\">Free models load automatically after sign-in.</small></label><label>Speech model<select id=\"agentSpeechModel\"><option value=\"auto\" selected>Auto · best available</option><option value=\"chatterbox\">Chatterbox Multilingual</option><option value=\"svara\">Svara TTS</option><option value=\"indicf5\">AI4Bharat IndicF5</option></select></label><div class=\"agent-speech-model-options\" id=\"agentSpeechModelOptions\" hidden></div><label>Reply language<select id=\"agentChatLanguage\"></select></label><label>Voice style<select id=\"agentChatVoiceType\"><option value=\"default\">Model default</option><option value=\"Female\">Female · Svara</option><option value=\"Male\">Male · Svara</option><option value=\"reference\">Use my permitted recording</option></select></label><label class=\"agent-auto-speak\"><input id=\"agentChatAutoSpeak\" type=\"checkbox\" checked> Speak replies</label><label class=\"agent-chat-sample\">Voice sample<input id=\"agentChatVoiceSample\" type=\"file\" accept=\"audio/*\"><small id=\"agentChatVoiceSampleName\">Optional for Chatterbox</small></label><label class=\"agent-chat-sample agent-chat-permission\"><input id=\"agentChatVoiceConsent\" type=\"checkbox\"> I have permission to use this voice</label><label id=\"agentChatReferenceTextWrap\" hidden>Sample transcript<textarea id=\"agentChatReferenceText\" rows=\"2\" placeholder=\"Exact words in the uploaded recording\"></textarea></label></div><form class=\"agents-chat-form\" id=\"agentsChatForm\"><input id=\"agentsChatInput\" type=\"text\" maxlength=\"240\" placeholder=\"Type a message...\" autocomplete=\"off\" aria-label=\"Type a message\"><button type=\"submit\" aria-label=\"Send message\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 12h13M12 5l7 7-7 7\"></path></svg></button></form>\n        </div>\n      </div>\n      <div class=\"agents-demo-controls\">\n        <div class=\"agents-persona-wrap\">\n          <button type=\"button\" class=\"agents-persona\" data-action=\"agent-persona\" aria-expanded=\"false\"><span class=\"agents-persona-avatar\"><span class=\"agents-mini-orb\"></span></span><span class=\"agents-persona-name\" id=\"agentsPersonaName\">OpenVoice agent</span><span class=\"agents-chevron\">⌄</span></button>\n          <div class=\"agents-persona-menu\" id=\"agentsPersonaMenu\" hidden><button type=\"button\" data-agent-persona-choice=\"OpenVoice agent\">OpenVoice agent <small>Balanced · Multilingual</small></button><button type=\"button\" data-agent-persona-choice=\"Helpful assistant\">Helpful assistant <small>Warm · Conversational</small></button><button type=\"button\" data-agent-persona-choice=\"Clear assistant\">Clear assistant <small>Clear · Thoughtful</small></button></div>\n        </div>\n        <div class=\"agents-mode-switch\" role=\"group\" aria-label=\"Demo mode\"><button type=\"button\" class=\"active\" data-agent-mode=\"voice\" aria-pressed=\"true\">Voice</button><button type=\"button\" data-agent-mode=\"chat\" aria-pressed=\"false\">Chat</button></div>\n      </div>\n    </div>\n  </article>\n</section>\n<section class=\"api-feature-section\" id=\"developers\">\n  <article class=\"api-feature-card\" id=\"elevenapi\">\n    <div class=\"api-feature-copy\">\n      <div class=\"api-product-label\"><span class=\"api-product-icon\">⌘</span><strong>OpenVoice API</strong></div>\n      <h2>Give your product<br>a <em>voice.</em></h2>\n      <p>Build with multilingual speech and OpenRouter-powered voice agents. Use the authenticated TTS, agent-chat and model-catalog routes from your signed-in app.</p>\n      <div class=\"api-capability-tags\"><span>Text to speech</span><span>Voice agents</span><span>Language catalog</span></div>\n    </div>\n    <div class=\"api-playground-card\">\n      <div class=\"api-playground-top\"><div><span class=\"api-live-dot\"></span><strong>API QUICKSTART</strong></div><span>CODE PREVIEW</span></div>\n      <div class=\"api-playground-controls\">\n        <div class=\"api-kind-tabs\" role=\"group\" aria-label=\"API example\">\n          <button class=\"active\" type=\"button\" data-api-kind=\"text\" aria-pressed=\"true\">Text-to-speech</button>\n          <button type=\"button\" data-api-kind=\"music\" aria-pressed=\"false\">Agent chat</button>\n          <button type=\"button\" data-api-kind=\"sound\" aria-pressed=\"false\">Voice catalog</button>\n        </div>\n        <div class=\"api-language-tabs\" role=\"group\" aria-label=\"SDK language\">\n          <button class=\"active\" type=\"button\" data-api-language=\"typescript\" aria-pressed=\"true\">TypeScript</button>\n          <button type=\"button\" data-api-language=\"python\" aria-pressed=\"false\">Python</button>\n        </div>\n      </div>\n      <div class=\"api-editor\">\n        <div class=\"api-editor-top\"><span><i></i><i></i><i></i></span><small id=\"apiLanguageLabel\">TypeScript</small><button type=\"button\" data-action=\"api-copy\">Copy code</button></div>\n        <pre class=\"api-editor-code\"><code id=\"openVoiceApiCode\">const idToken = await firebase.auth().currentUser.getIdToken();\nconst response = await fetch(\"https://openvoicelabs-api.onrender.com/api/v1/tts/generate\", {\n  method: \"POST\",\n  headers: {\n    Authorization: \"Bearer \" + idToken,\n    \"Content-Type\": \"application/json\"\n  },\n  body: JSON.stringify({ text: \"Hello from OpenVoiceLabs\", language: \"en\", provider: \"auto\" })\n});\nconst audioBlob = await response.blob();</code></pre>\n      </div>\n      <div class=\"api-playground-footer\"><span><i></i> Sign in to run · OpenRouter-backed routes</span><div><button type=\"button\" data-action=\"api-copy\">Copy example</button><button type=\"button\" class=\"api-run-button\" data-action=\"api-run\">Run example ↗</button></div></div><div class=\"api-run-result\" id=\"apiRunResult\" role=\"status\" aria-live=\"polite\"></div>\n    </div>\n  </article>\n</section>\n  <section class=\"capability-section\" id=\"features\">\n    <div class=\"capability-heading\"><div><div class=\"marketing-eyebrow light\"><i></i> MADE FOR THE WAY YOU WORK</div><h2>Not just speech.<br><em>A whole sound palette.</em></h2></div><p>From a single line of dialogue to a complete audio experience, every tool works together.</p></div>\n    <div class=\"capability-grid\">\n      <article class=\"capability-card capability-large\"><div class=\"capability-kicker\">01 — CREATE</div><div class=\"capability-art voice-art\"><div class=\"mini-orb\"></div><div class=\"mini-wave\"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div><h3>Voices with character.</h3><p>Build natural speech, design vocal styles and bring every script to life.</p><button data-page=\"text\">Explore voice creation ↗</button></article>\n      <article class=\"capability-card\"><div class=\"capability-kicker\">02 — LOCALIZE</div><div class=\"localize-demo\"><div class=\"localize-language-tabs\" role=\"group\" aria-label=\"Preview language\"><button class=\"active\" type=\"button\" data-localize-lang=\"en\" aria-pressed=\"true\">Original · EN</button><button type=\"button\" data-localize-lang=\"ta\" aria-pressed=\"false\">தமிழ்</button><button type=\"button\" data-localize-lang=\"es\" aria-pressed=\"false\">Español</button></div><p id=\"localizePreviewText\">Your story deserves to be heard everywhere.</p><div class=\"localize-demo-footer\"><small id=\"localizePreviewStatus\">OpenRouter speech preview</small><button type=\"button\" data-action=\"localize-preview-play\">▶ Play</button></div></div><h3>Speak every language.</h3><p>Compare a short brand line across languages using free OpenRouter speech models.</p><button data-page=\"dubbing\">Explore dubbing ↗</button></article>\n      <article class=\"capability-card\"><div class=\"capability-kicker\">03 — BUILD</div><div class=\"capability-art code-art\"><span>const voice =</span><b> await</b><span> openVoice()</span><i>▍</i></div><h3>Made for makers.</h3><p>Connect voice experiences to your apps with a developer-first workflow.</p><button data-page=\"api\">Explore the API ↗</button></article>\n    </div>\n  </section>\n  <section class=\"pricing-section\" id=\"pricing\">\n    <div class=\"pricing-heading\"><div class=\"marketing-eyebrow light\"><i></i> PLANS THAT GROW WITH YOU</div><h2>Make room for<br><em>what's next.</em></h2><p>Start exploring, then choose the space your ideas need.</p><div class=\"pricing-toggle\" role=\"group\" aria-label=\"Billing period\"><button data-pricing=\"monthly\">Monthly</button><button class=\"active\" data-pricing=\"yearly\">Yearly <span>2 months free</span></button></div><small class=\"pricing-disclaimer\">Illustrative plan preview based on the supplied structure · billing is not connected yet</small></div>\n    <div class=\"pricing-grid\">\n      <article class=\"price-card\"><div class=\"price-top\"><span>STARTER</span><small>For independent creators</small></div><div class=\"price-amount\"><strong data-plan-price data-monthly=\"$6\" data-yearly=\"$5\">$5</strong><del data-plan-original>$6</del><span data-billing-copy>/ month · billed yearly</span></div><p class=\"price-description\">30,000 monthly credits for everyday creation.</p><button class=\"price-button secondary\" data-action=\"upgrade\">Choose Starter</button><div class=\"price-divider\"></div><b>Included</b><ul><li>30,000 monthly credits</li><li>Voice generation essentials</li><li>Personal projects</li><li>First-month introductory offer</li></ul></article>\n      <article class=\"price-card featured\"><div class=\"popular-label\">MOST POPULAR</div><div class=\"price-top\"><span>CREATOR</span><small>For people who make things</small></div><div class=\"price-amount\"><strong data-plan-price data-monthly=\"$22\" data-yearly=\"$18.33\">$18.33</strong><del data-plan-original>$22</del><span data-billing-copy>/ month · billed yearly</span></div><p class=\"price-description\">121,000 monthly credits for a growing creative workflow.</p><button class=\"price-button primary\" data-action=\"upgrade\">Choose Creator</button><div class=\"price-divider\"></div><b>Everything in Starter, plus</b><ul><li>121,000 monthly credits</li><li>Expanded voice and language options</li><li>Commercial-use options</li><li>First-month introductory offer</li></ul></article>\n      <article class=\"price-card\"><div class=\"price-top\"><span>PRO</span><small>For teams and builders</small></div><div class=\"price-amount\"><strong data-plan-price data-monthly=\"$99\" data-yearly=\"$82.50\">$82.50</strong><del data-plan-original>$99</del><span data-billing-copy>/ month · billed yearly</span></div><p class=\"price-description\">600,000 monthly credits for demanding production workflows.</p><button class=\"price-button secondary\" data-action=\"upgrade\">Choose Pro</button><div class=\"price-divider\"></div><b>Everything in Creator, plus</b><ul><li>600,000 monthly credits</li><li>Developer API workflows</li><li>Advanced voice-cloning tiers</li><li>Team and production controls</li></ul></article>\n    </div>\n    <div class=\"pricing-extra-row\"><article class=\"pricing-extra-card\"><div><b>FREE</b><small>Start exploring with no subscription.</small></div><button type=\"button\" data-action=\"create\">Join free <span>↗</span></button></article><article class=\"pricing-extra-card\"><div><b>SCALE / BUSINESS</b><small>Custom volumes, concurrency and enterprise workflows.</small></div><button type=\"button\" data-action=\"sales\">Talk to sales <span>↗</span></button></article></div>\n  </section>\n  <section class=\"faq-section\">\n    <div class=\"faq-heading\"><div class=\"marketing-eyebrow light\"><i></i> GOOD QUESTIONS</div><h2>Curious? <em>Good.</em></h2><p>A few quick answers to help you get started.</p></div>\n    <div class=\"faq-list\">\n      <details><summary>What can I create with OpenVoice Labs?<span>+</span></summary><p>Explore text-to-speech, voice design, dubbing, audio tools and conversational agent experiences in one workspace.</p></details>\n      <details><summary>Can I use my own voice recordings?<span>+</span></summary><p>Audio upload interfaces are available in the workspace. Processing and voice cloning require the relevant backend service and appropriate rights or consent.</p></details>\n      <details><summary>Does the live orb send my microphone audio anywhere?<span>+</span></summary><p>No. The orb uses local browser audio analysis to estimate volume and animate the visual. It does not record or upload microphone audio.</p></details>\n      <details><summary>Which API routes are live?<span>+</span></summary><p>The signed-in app currently uses Firebase-authenticated routes for multilingual speech generation, OpenRouter agent chat and the speech-model catalog. Public developer API keys, transcription and realtime streaming are not enabled yet.</p></details>\n      <details><summary>Does the landing-page voice preview use the hosted models?<span>+</span></summary><p>The homepage creative and language previews are generated by the hosted Chatterbox and Svara speech models through the Render backend. The signed-in Text-to-speech workspace also connects to the hosted speech providers.</p></details>\n      <details><summary>Can I use the workspace on my phone?<span>+</span></summary><p>Yes. The interface is responsive and can be explored in a modern mobile browser. Some production workflows still need their backend integrations.</p></details>\n      <details><summary>Does the marketing agent demo provide live streaming?<span>+</span></summary><p>The marketing demo is scripted and its orb is local. The Voice view uses microphone input only to animate the orb locally; it does not upload microphone audio. The Chat view sends text to OpenRouter and can generate hosted speech replies after sign-in. Full-duplex live streaming and phone integrations are not enabled.</p></details>\n      <details><summary>Can I connect my own API key?<span>+</span></summary><p>The code playground shows an example request shape. Secure key storage, server-side proxying and a production API endpoint must be added before sending real requests.</p></details>\n      <details><summary>Are the displayed plan prices active subscriptions?<span>+</span></summary><p>No. Prices are illustrative previews only. Checkout, subscription management and payment processing are not connected yet.</p></details>\n    </div>\n  </section>\n  <section class=\"closing-cta\"><div class=\"closing-cta-copy\"><span class=\"closing-cta-kicker\">MAKE THE FIRST MOVE</span><h2>Your next idea<br>sounds like <em>you.</em></h2><p>Explore the creative workspace and see what you can build.</p></div><div class=\"closing-cta-actions\"><button class=\"marketing-cta large\" data-action=\"create\">Start creating <span>↗</span></button><button class=\"closing-sales\" data-action=\"sales\">Talk to sales</button></div></section>\n  <footer class=\"marketing-footer\"><a class=\"marketing-brand\" href=\"/\" data-page=\"home\"><span class=\"marketing-brand-lockup\"><img class=\"brand-logo-symbol\" src=\"/openvoicelabs-icon-64.png\" width=\"34\" height=\"34\" alt=\"\"><span class=\"brand-wordmark\">OpenVoice<span class=\"brand-labs\">Labs</span></span></span></a><span>Voice, audio and conversations — all in one place.</span><div><a href=\"/\" data-scroll=\"platform\">Platform</a><a href=\"/\" data-scroll=\"pricing\">Pricing</a><a href=\"/\" data-scroll=\"developers\">Developers</a></div><small>© 2026 OpenVoice Labs · Frontend preview</small></footer>\n</div>";
  }


  const APP_HOME_PROMOS = [
    {eyebrow:"VOICE TRANSFORMATION",title:"A new voice for every idea.",description:"Transform a recording and explore a fresh delivery with Voice Changer.",button:"Try Voice Changer",page:"changer",tone:"rose"},
    {eyebrow:"EXPRESSIVE SPEECH",title:"Bring your words to life.",description:"Create natural voiceovers from a script in the OpenVoice speech workspace.",button:"Create speech",page:"text",tone:"violet"}
  ];
  let appHomePromoTimer=null;
  function updateAppHomePromo(index){
    const next=((Number(index)||0)%APP_HOME_PROMOS.length+APP_HOME_PROMOS.length)%APP_HOME_PROMOS.length;
    state.homeCarouselIndex=next;
    const promo=APP_HOME_PROMOS[next],card=$("#ovlHomePromoCard");
    if(!card)return;
    card.classList.remove("is-switching");void card.offsetWidth;
    card.className="ovl-promo-card "+promo.tone+" is-switching";
    $("#ovlPromoEyebrow").textContent=promo.eyebrow;
    $("#ovlPromoTitle").textContent=promo.title;
    $("#ovlPromoDescription").textContent=promo.description;
    $("#ovlPromoPrimary").textContent=promo.button;
    $("#ovlPromoPrimary").dataset.page=promo.page;
    $("#ovlPromoLearn").dataset.page=promo.page;
    document.querySelectorAll("[data-action='home-slide']").forEach((dot,i)=>{
      const active=i===next;dot.classList.toggle("active",active);dot.setAttribute("aria-pressed",active?"true":"false");
    });
  }
  function startAppHomePromoRotation(){
    if(appHomePromoTimer)clearInterval(appHomePromoTimer);
    appHomePromoTimer=window.setInterval(()=>{
      if(state.page!=="apphome"){clearInterval(appHomePromoTimer);appHomePromoTimer=null;return;}
      updateAppHomePromo((state.homeCarouselIndex+1)%APP_HOME_PROMOS.length);
    },6500);
  }

  function appHomePage() {
    const accountName = (authUser?.displayName || authUser?.email?.split("@")[0] || "there").trim();
    const firstName = accountName.split(/[\s._-]+/)[0] || "there";
    const promos = APP_HOME_PROMOS;
    const promo = promos[state.homeCarouselIndex % promos.length];
    const quickstarts = [
      ["text","Text to speech","Turn a script into expressive speech.","waveform"],
      ["dubbing","Dub a video","Localize spoken content for new audiences.","captions"],
      ["clone","Create a voice clone","Build a voice from audio you have rights to use.","clone"],
      ["music","Generate music","Explore a soundtrack or musical idea.","music"],
      ["soundfx","Create sound effects","Shape audio from a written description.","megaphone"],
      ["changer","Change a voice","Transform an existing voice recording.","waveform"],
      ["media","Create an image","Prepare a visual concept or campaign.","image"],
      ["agents","Build a voice agent","Prototype a conversational voice experience.","messages"]
    ];
    return '<div class="ovl-home">' +
      '<section class="ovl-home-intro">' +
        '<div class="ovl-home-kicker">YOUR CREATIVE WORKSPACE</div>' +
        '<h1>How can OpenVoice help you, ' + escapeHtml(firstName) + '?</h1>' +
        '<form class="ovl-prompt-card" id="homePromptForm">' +
          '<label class="sr-only" for="homePrompt">Describe what you want to create</label>' +
          '<textarea id="homePrompt" rows="2" placeholder="Create a product ad with voiceover..." maxlength="5000"></textarea>' +
          '<input id="homeAttachment" type="file" accept="audio/*,video/*,image/*,.txt,.pdf" hidden>' +
          '<div class="ovl-prompt-tools">' +
            '<div class="ovl-prompt-left"><button class="ovl-add-file" type="button" data-action="home-attach" aria-label="Attach a file">+</button><span class="ovl-prompt-file-name" id="homeFileName"></span></div>' +
            '<div class="ovl-prompt-right">' +
              '<div class="ovl-mode-select" data-home-mode-select>' +
                '<span class="sr-only" id="homePromptModeDescription">Choose what you want to create</span>' +
                '<button type="button" class="ovl-mode-trigger" data-home-mode-toggle aria-haspopup="menu" aria-expanded="false" aria-controls="homePromptModeMenu" aria-describedby="homePromptModeDescription">' +
                  '<span class="ovl-mode-trigger-icon" id="homePromptModeIcon">'+ttsIcon("waveform",17)+'</span><span class="ovl-mode-trigger-label" id="homePromptModeLabel">Speech</span><span class="ovl-mode-trigger-chevron" aria-hidden="true">⌄</span>' +
                '</button>' +
                '<select id="homePromptTool" class="ovl-home-mode-source" data-compact-select="true" tabindex="-1" aria-hidden="true">' +
                  '<option value="text">Speech</option><option value="music">Music</option><option value="clone">Voice Clone</option><option value="image">Image</option><option value="video">Video</option><option value="dubbing">Dubbing</option><option value="agents">Avatar / Agent</option>' +
                '</select>' +
                '<div class="ovl-home-mode-menu" id="homePromptModeMenu" role="menu" aria-label="Choose creation type" hidden>' +
                  '<div class="ovl-home-mode-menu-heading"><span>CREATE WITH OPENVOICE</span><small>CHOOSE A MODE</small></div>' +
                  '<button type="button" role="menuitemradio" aria-checked="true" class="is-selected" data-home-tool-option="text"><span class="ovl-home-mode-item-icon is-lilac">'+ttsIcon("waveform",18)+'</span><span class="ovl-home-mode-item-copy"><b>Speech</b><small>Natural, expressive voice</small></span><span class="ovl-home-mode-check">✓</span></button>' +
                  '<button type="button" role="menuitemradio" aria-checked="false" data-home-tool-option="music"><span class="ovl-home-mode-item-icon is-mint">'+ttsIcon("music",18)+'</span><span class="ovl-home-mode-item-copy"><b>Music</b><small>Create a soundtrack or track</small></span><span class="ovl-home-mode-check">✓</span></button>' +
                  '<button type="button" role="menuitemradio" aria-checked="false" data-home-tool-option="clone"><span class="ovl-home-mode-item-icon is-blue">'+ttsIcon("clone",18)+'</span><span class="ovl-home-mode-item-copy"><b>Voice Clone</b><small>Build a voice from a sample</small></span><span class="ovl-home-mode-check">✓</span></button>' +
                  '<button type="button" role="menuitemradio" aria-checked="false" data-home-tool-option="image"><span class="ovl-home-mode-item-icon is-coral">'+ttsIcon("image",18)+'</span><span class="ovl-home-mode-item-copy"><b>Image</b><small>Generate a visual concept</small></span><span class="ovl-home-mode-check">✓</span></button>' +
                  '<button type="button" role="menuitemradio" aria-checked="false" data-home-tool-option="video"><span class="ovl-home-mode-item-icon is-lilac">'+ttsIcon("video",18)+'</span><span class="ovl-home-mode-item-copy"><b>Video</b><small>Shape a moving scene</small></span><span class="ovl-home-mode-check">✓</span></button>' +
                  '<button type="button" role="menuitemradio" aria-checked="false" data-home-tool-option="dubbing"><span class="ovl-home-mode-item-icon is-blue">'+ttsIcon("captions",18)+'</span><span class="ovl-home-mode-item-copy"><b>Dubbing</b><small>Adapt speech across languages</small></span><span class="ovl-home-mode-check">✓</span></button>' +
                  '<button type="button" role="menuitemradio" aria-checked="false" data-home-tool-option="agents"><span class="ovl-home-mode-item-icon is-mint">'+ttsIcon("messages",18)+'</span><span class="ovl-home-mode-item-copy"><b>Avatar / Agent</b><small>Build a talking assistant</small></span><span class="ovl-home-mode-check">✓</span></button>' +
                '</div>' +
              '</div>' +
              '<button class="ovl-mic-button" type="button" data-action="home-voice" aria-label="Dictate prompt"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="12" rx="3"></rect><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M9 21.5h6"></path></svg></button>' +
              '<button class="ovl-send-button" type="submit" aria-label="Start creating"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"></path></svg></button>' +
            '</div>' +
          '</div>' +
        '</form>' +
        '<div class="ovl-home-shortcuts">' +
          '<button class="ovl-shortcut" data-page="text"><span class="ovl-shortcut-icon ovl-shortcut-speech">'+ttsIcon("waveform",22)+'</span><span>Speech</span></button>' +
          '<button class="ovl-shortcut" data-page="music"><span class="ovl-shortcut-icon">'+ttsIcon("music",22)+'</span><span>Music</span></button>' +
          '<button class="ovl-shortcut" data-page="clone"><span class="ovl-shortcut-icon">'+ttsIcon("clone",22)+'</span><span>Voice Clone</span></button>' +
          '<button class="ovl-shortcut" data-page="media"><span class="ovl-shortcut-icon">'+ttsIcon("image",22)+'</span><span>Image</span></button>' +
          '<button class="ovl-shortcut" data-page="media"><span class="ovl-shortcut-icon">'+ttsIcon("video",22)+'</span><span>Video</span></button>' +
          '<button class="ovl-shortcut" data-page="dubbing"><span class="ovl-shortcut-icon">'+ttsIcon("captions",22)+'</span><span>Dubbing</span></button>' +
          '<button class="ovl-shortcut" data-page="agents"><span class="ovl-shortcut-icon">'+ttsIcon("messages",22)+'</span><span>Avatar</span></button>' +
          '<button class="ovl-shortcut ovl-shortcut-more" type="button" data-action="home-more" aria-expanded="false"><span class="ovl-shortcut-icon">'+ttsIcon("more",22)+'</span><span>More</span></button>' +
        '</div>' +
        '<div class="ovl-home-more" id="homeMoreMenu" hidden>' +
          '<button data-page="transcribe">'+ttsIcon("captions",14)+' Transcribe</button><button data-page="audionative">'+ttsIcon("messages",14)+' Audio Native</button><button data-page="changer">'+ttsIcon("waveform",14)+' Voice Changer</button><button data-page="soundfx">'+ttsIcon("megaphone",14)+' Sound Effects</button><button data-page="isolator">'+ttsIcon("music",14)+' Voice Isolator</button><button data-page="studio">'+ttsIcon("layers",14)+' Productions</button><button data-page="apps">'+ttsIcon("grid",14)+' All apps</button>' +
        '</div>' +
      '</section>' +
      '<section class="ovl-promo-section" aria-label="Featured tools">' +
        '<article class="ovl-promo-card ' + promo.tone + '" id="ovlHomePromoCard">' +
          '<div class="ovl-promo-copy"><span id="ovlPromoEyebrow">' + promo.eyebrow + '</span><h2 id="ovlPromoTitle">' + promo.title + '</h2><p id="ovlPromoDescription">' + promo.description + '</p><div><button type="button" id="ovlPromoPrimary" data-page="' + promo.page + '">' + promo.button + '</button><button class="ovl-promo-learn" id="ovlPromoLearn" type="button" data-page="' + promo.page + '">Learn more</button></div></div>' +
          '<div class="ovl-promo-art" aria-hidden="true"><div class="ovl-promo-orb"></div><div class="ovl-promo-wave"></div></div>' +
        '</article>' +
        '<div class="ovl-promo-dots">' + promos.map((item,index)=>'<button type="button" class="' + (index===state.homeCarouselIndex?'active':'') + '" data-action="home-slide" data-slide="' + index + '" aria-label="Show featured item ' + (index+1) + '" aria-pressed="' + (index===state.homeCarouselIndex?'true':'') + '"></button>').join("") + '</div>' +
      '</section>' +
      '<section class="ovl-home-library">' +
        '<div class="ovl-home-tabs" role="tablist" aria-label="Your workspace">' +
          '<button type="button" role="tab" data-action="home-tab" data-tab="recents" aria-selected="' + (state.homeTab==="recents"?'true':'false') + '" class="' + (state.homeTab==="recents"?'active':'') + '">Recents</button>' +
          '<button type="button" role="tab" data-action="home-tab" data-tab="quickstarts" aria-selected="' + (state.homeTab==="quickstarts"?'true':'false') + '" class="' + (state.homeTab==="quickstarts"?'active':'') + '">Quickstarts</button>' +
        '</div>' +
        (state.homeTab==="recents" ?
          '<div class="ovl-recent-empty"><div class="ovl-empty-icon">◷</div><h3>Your recent work will appear here</h3><p>Start a creation and you will find your projects here when saved.</p><button type="button" data-page="projects">Open projects</button></div>' :
          '<div class="ovl-quickstarts-panel"><label class="ovl-quick-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg><input id="homeQuickSearch" type="search" placeholder="Search quickstarts..." aria-label="Search quickstarts"></label><div class="ovl-quickstart-grid">' +
          quickstarts.map(item=>'<button class="ovl-quickstart-card" type="button" data-page="' + item[0] + '" data-quickstart><span class="ovl-quickstart-icon">' + ttsIcon(item[3],19) + '</span><span><strong>' + item[1] + '</strong><small>' + item[2] + '</small></span><b>↗</b></button>').join("") +
          '</div><p class="ovl-quick-empty" id="homeQuickEmpty" hidden>No quickstarts match that search.</p></div>') +
      '</section>' +
    '</div>';
  }

  function bindAppHomePage() {
    const form=$("#homePromptForm");
    form?.addEventListener("submit",event=>{
      event.preventDefault();
      const prompt=$("#homePrompt")?.value.trim()||"";
      const kind=$("#homePromptTool")?.value||"text";
      const routes={text:"text",music:"music",clone:"clone",image:"media",video:"media",dubbing:"dubbing",agents:"agents"};
      const target=routes[kind]||"text";
      if(!prompt && kind!=="clone"){toast("Describe what you would like to create first.");$("#homePrompt")?.focus();return;}
      navigate(target);
      const field=$("#ttsText")||$("#workspacePrompt")||$("#mediaPrompt")||$("#agentInstructions");
      if(field && prompt){field.value=prompt;field.dispatchEvent(new Event("input",{bubbles:true}));}
      if(kind==="video"){const video=document.querySelector('[data-media-mode="video"]');video?.click();}
      if(state.homeAttachment){toast("Your file is selected. Add it in the upload area of the opened tool.");}
    });
    $("#homeAttachment")?.addEventListener("change",event=>{
      const file=event.target.files?.[0];
      if(file){$("#homeFileName").textContent=file.name;state.homeAttachment=file;state.toolFile=file;toast("File selected: "+file.name);}
    });
    $("#homeQuickSearch")?.addEventListener("input",event=>{
      const query=event.target.value.trim().toLowerCase();let count=0;
      $$(".ovl-quickstart-card").forEach(card=>{const show=!query||card.textContent.toLowerCase().includes(query);card.hidden=!show;if(show)count++;});
      const empty=$("#homeQuickEmpty");if(empty)empty.hidden=count>0;
    });
    $("#homePrompt")?.addEventListener("input",event=>{
      event.target.style.height="auto";event.target.style.height=Math.min(event.target.scrollHeight,112)+"px";
    });
  }

  function appShell(content) {
    const user=authUser||firebaseAuth?.currentUser||null;
    const fullName=user?.displayName||user?.email?.split("@")[0]||"OpenVoice member";
    const email=user?.email||"Signed-in workspace";
    const initial=(fullName.trim().charAt(0)||"O").toUpperCase();
    const navIconNames={"Text to Speech":"waveform","Voice Creation":"sparkle","Sound Effects":"megaphone","Image & Video":"image","Voice Isolator":"waveform","Voice Changer":"waveform","Music":"music","Speech to Text":"captions","Dubbing":"captions","Templates & Apps":"grid","Audio Native":"messages","Productions":"layers","Agents":"messages","Voice Cloning":"clone","Voice Library":"clone","Projects":"clock","MCP and API":"settings"};
    const nav=(page,label,icon)=>'<button type="button" class="ovl-nav-link ' + (state.page===page?'active':'') + '" data-page="' + page + '" ' + (state.page===page?'aria-current="page"':'') + '><span class="ovl-nav-icon">' + (navIconNames[label]?ttsIcon(navIconNames[label],17):icon) + '</span><span>' + label + '</span></button>';
    return '<div class="ovl-app-layout">' +
      '<button class="ovl-sidebar-scrim" id="ovlSidebarScrim" type="button" data-action="sidebar-close" aria-label="Close navigation" hidden></button>' +
      '<aside class="ovl-sidebar" id="ovlSidebar" aria-label="Main navigation">' +
        '<div class="ovl-sidebar-head"><a href="/home/apps/" data-page="apphome" class="ovl-brand"><img class="ovl-brand-logo" src="/openvoicelabs-icon-64.png" alt=""><strong>OpenVoice<span class="brand-labs">Labs</span></strong></a><button type="button" class="ovl-sidebar-close" data-action="sidebar-close" aria-label="Close navigation">×</button></div>' +
        '<div class="ovl-workspace-switch"><span class="ovl-workspace-avatar">' + escapeHtml(initial) + '</span><span><b>Personal workspace</b><small>Free plan</small></span><span class="ovl-workspace-chevron">⌄</span></div>' +
        '<div class="ovl-side-label">PINNED</div><nav class="ovl-side-nav">' +
          nav("text","Text to Speech","≋")+nav("voicedesign","Voice Creation","♩")+nav("soundfx","Sound Effects","✳")+nav("media","Image & Video","▧")+nav("isolator","Voice Isolator","◌")+nav("changer","Voice Changer","◉")+nav("music","Music","♫")+nav("transcribe","Speech to Text","▤")+nav("dubbing","Dubbing","文")+
          '<button type="button" class="ovl-nav-link ovl-more-nav" data-action="sidebar-more" aria-expanded="' + (state.sidebarMoreOpen?'true':'false') + '"><span class="ovl-nav-icon">' + ttsIcon("more",17) + '</span><span>More tools</span><b>' + (state.sidebarMoreOpen?'⌃':'›') + '</b></button>' +
          '<div class="ovl-side-subnav" id="ovlMoreLinks" ' + (state.sidebarMoreOpen?'':'hidden') + '>' + nav("apps","Templates & Apps","✣")+nav("audionative","Audio Native","◈")+nav("studio","Productions","▤")+nav("agents","Agents","✧")+nav("clone","Voice Cloning","◉")+nav("voices","Voice Library","♧")+nav("projects","Projects","▣") + '</div>' +
        '</nav>' +
        '<div class="ovl-sidebar-bottom"><div class="ovl-invite-card"><span class="ovl-invite-icon">➤</span><b>Invite team members</b><p>Bring your team together to create and share.</p><button type="button" data-action="invite-team">Invite team</button></div>' +
          nav("api","MCP and API","▣") +
          '<button type="button" class="ovl-account-row" data-action="app-profile"><span class="ovl-account-avatar">' + escapeHtml(initial) + '</span><span><b>' + escapeHtml(fullName) + '</b><small>' + escapeHtml(email) + '</small></span><i>···</i></button>' +
        '</div>' +
      '</aside>' +
      '<section class="ovl-app-stage">' +
        '<a class="tts-skip-app-link" href="#mainContent">Skip to content</a>' +
        '<header class="ovl-topbar"><div class="ovl-topbar-left"><button type="button" class="ovl-mobile-menu" data-action="sidebar-toggle" aria-label="Open navigation" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"></rect><path d="M9 4v16"></path></svg></button>' + (state.page==="apphome"?'<a href="/home/apps/" data-page="apphome" class="ovl-topbar-brand"><img src="/openvoicelabs-icon-64.png" alt=""><strong>OpenVoice<span class="brand-labs">Labs</span></strong></a>':'<span class="ovl-current-page">' + escapeHtml(pageNames[state.page]||"Home") + '</span>') + '</div>' +
          '<div class="ovl-topbar-actions"><button type="button" class="ovl-notify-button" data-action="app-notifications" aria-label="Notifications"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"></path></svg></button><button type="button" class="ovl-top-avatar" data-action="app-profile" aria-label="Open account menu">' + escapeHtml(initial) + '</button></div></header>' +
        '<div class="ovl-floating-panel ovl-notifications-panel" id="ovlNotifications" hidden><b>Notifications</b><p>You are all caught up.</p><small>New workspace updates will appear here.</small></div>' +
        '<div class="ovl-floating-panel ovl-profile-panel" id="ovlProfileMenu" hidden><div class="ovl-profile-identity"><span class="ovl-profile-avatar">' + escapeHtml(initial) + '</span><span><b>' + escapeHtml(fullName) + '</b><small>' + escapeHtml(email) + '</small></span></div><div class="ovl-profile-workspace"><small>WORKSPACE</small><b>Personal workspace</b><span>Free plan</span></div><button data-page="settings">Settings <span>↗</span></button><button data-page="usage">Subscription & usage <span>↗</span></button><button data-page="pronunciation">Pronunciation dictionaries <span>↗</span></button><button class="ovl-profile-signout" data-action="auth-signout">Sign out <span>↗</span></button></div>' +
        '<main class="ovl-page-content" id="mainContent">' + content + '</main>' +
      '</section>' +
    '</div>';
  }

  function ttsIcon(name,size=18){
    const paths={
      menu:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
      bell:'<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
      waveform:'<path d="M3 10v4M7 6v12M11 3v18M15 7v10M19 9v6M23 11v2"/>',
      megaphone:'<path d="m3 11 13-5v12L3 14zM16 10h3a2 2 0 0 1 0 4h-3M6 15l2 5h4l-2-6"/>',
      heart:'<path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11a4.8 4.8 0 0 1 8.8-2.4 4.8 4.8 0 0 1 8.8 2.4Z"/><path d="m9 10 2 2 4-4"/>',
      smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.4 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
      phone:'<path d="M5 4h4l2 5-2.5 2a15 15 0 0 0 4.5 4.5l2-2.5 5 2v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4Z"/>',
      mic:'<rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M9 21.5h6"/>',
      music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
      clone:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12a4 4 0 0 1 8 0M10 12a2 2 0 0 1 4 0M12 12v5"/>',
      image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/>',
      video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>',
      captions:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 10h4M7 14h3M14 10h3M14 14h3"/>',
      more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
      layers:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
      grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
      moon:'<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.7 8.7 0 1 0 20.5 14.2Z"/>',
      messages:'<path d="M4 5h13a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-4l-4 3v-3H4a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z"/><path d="M7 9h7M7 12h5"/>',
      settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.2 2.1-2 2-2.2-1.2a8 8 0 0 1-2 .8L14 21h-4l-.5-2.2a8 8 0 0 1-2-.8l-2.2 1.2-2-2 1.2-2.1a8 8 0 0 1-.8-2L1.5 12l.2-2 2.2-.5a8 8 0 0 1 .8-2L3.5 5.4l2-2 2.1 1.2a8 8 0 0 1 2-.8L10 1.5h4l.5 2.3a8 8 0 0 1 2 .8l2.1-1.2 2 2-1.2 2.1a8 8 0 0 1 .8 2l2.3.5v4l-2.3.5a8 8 0 0 1-.8 2Z" transform="translate(1.1 1) scale(.91)"/>',
      clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
      plus:'<path d="M12 5v14M5 12h14"/>',
      trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"/>',
      up:'<path d="m6 14 6-6 6 6"/>',
      down:'<path d="m6 10 6 6 6-6"/>',
      search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
      download:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
      sparkle:'<path d="m12 2 1.8 7.2L21 12l-7.2 1.8L12 21l-1.8-7.2L3 12l7.2-2.8z"/>',
      close:'<path d="m6 6 12 12M18 6 6 18"/>',
      chevron:'<path d="m6 9 6 6 6-6"/>',
      play:'<path d="m8 5 11 7-11 7z"/>',
      pause:'<path d="M8 5v14M16 5v14"/>'
    };
    return '<svg class="tts-icon tts-icon-'+escapeHtml(name)+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.sparkle)+'</svg>';
  }
  function textPage() {
    const selectedStyle=selectedTtsVoiceStyle();
    return `
      <div class="tts-workspace tts-workspace-neo tts-classic-layout" id="ttsWorkspace" data-tts-engine="fish-audio/s3-pro:free">
        <div class="tts-classic-toolbar">
          <button type="button" class="tts-voice-pill" data-action="tts-open-voices" aria-label="Selected voice style: ${escapeHtml(selectedStyle.name)}. Explore voices and delivery styles." aria-haspopup="dialog" title="Explore voices and delivery styles">
            <span class="tts-voice-avatar">${ttsIcon("waveform",17)}</span>
            <span class="tts-voice-pill-copy"><strong>${escapeHtml(selectedStyle.name)}</strong><small>Voice style</small></span>
            <span class="tts-pill-chevron">${ttsIcon("chevron",13)}</span>
          </button>
          <span class="tts-classic-engine-note"><i></i> Language auto-detect</span>
        </div>
        <div class="tts-classic-editor" id="ttsDialogueEditor">${renderTtsDialogueEditor()}</div>
        <div class="tts-classic-editor-meta"><span>Use natural wording and expressive tags such as <code>[laughs]</code> or <code>[whispers]</code>.</span><span id="charCount">${getTtsCharacterCount().toLocaleString()} / 5,000</span></div>
        <div class="tts-add-speaker-row" id="ttsAddSpeakerRow"><span></span><button type="button" data-action="tts-add-speaker"><b>${ttsIcon("plus",15)}</b><span>${state.ttsTurns.length?"Add dialogue turn":"Turn this into a dialogue"}</span></button><span></span></div>
        <div class="tts-prompt-presets" id="ttsPromptPresets" aria-label="Writing prompts" aria-busy="${state.ttsPromptGenerating?"true":"false"}">${renderTtsPromptPresetButtons()}</div>
        <div class="tts-generation-list" id="ttsGenerationList" ${state.ttsHistory.length?"":"hidden"}>${renderTtsGenerationCards()}</div>
        <div class="tts-classic-dock tts-dock-stack">
          <div class="tts-bottom-tools">
            <div class="tts-auto-tag-wrap">
              <button type="button" class="tts-auto-tag-button" data-action="tts-auto-tag"><span>${ttsIcon("sparkle",15)}</span> Auto-tag emotion</button>
              <button type="button" class="tts-auto-tag-chevron" data-action="tts-auto-tag-menu" aria-label="Auto-tag options" aria-expanded="${state.ttsAutoTagMenuOpen?"true":"false"}">${ttsIcon("chevron",15)}</button>
              <div class="tts-auto-tag-menu" id="ttsAutoTagMenu" ${state.ttsAutoTagMenuOpen?"":"hidden"}>
                <button type="button" data-action="tts-auto-tag-mode" data-mode="subtle">Subtle expression</button>
                <button type="button" data-action="tts-auto-tag-mode" data-mode="balanced">Balanced expression</button>
                <button type="button" data-action="tts-auto-tag-mode" data-mode="expressive">Expressive performance</button>
              </div>
            </div>
            <div class="tts-bottom-tool-actions">
              <button type="button" class="tts-icon-button" data-action="tts-open-settings" aria-label="Speech options" title="Speech options">${ttsIcon("settings",17)}</button>
              <button type="button" class="tts-icon-button" data-action="tts-open-history" aria-label="Generation history" title="Generation history">${ttsIcon("clock",17)}</button>
            </div>
          </div>
          <div class="tts-generate-dock">
            <button class="tts-generate-button" id="ttsGenerateButton" type="button" data-action="generate" disabled aria-busy="false">Generate speech <span>${ttsIcon("sparkle",15)}</span></button>
          </div>
          <div class="tts-output-status" id="ttsOutputStatus" role="status" aria-live="polite" hidden></div>
        </div>
        <select id="ttsProvider" hidden aria-hidden="true" tabindex="-1"></select>
        <div id="ttsOpenRouterControls" hidden></div><p id="ttsOpenRouterCatalogStatus" hidden></p>
      </div>`;
  }

  function OPENVOICE_API_FREE_TTS_FALLBACK(){
    return (state.ttsOpenRouterModels||[]).find(item=>item.id==="fish-audio/s3-pro:free"&&item.isFree===true)||OPENROUTER_VERIFIED_FREE_TTS_FALLBACKS.find(item=>item.id==="fish-audio/s3-pro:free")||OPENROUTER_VERIFIED_FREE_TTS_FALLBACKS[0];
  }

  function renderTtsDialogueEditor(){
    if(!state.ttsTurns.length){
      return '<section class="tts-script-section" aria-label="Speech editor">'+
        '<div class="tts-editor-stack">'+
          '<div class="tts-editor-backdrop" id="ttsEditorBackdrop" aria-hidden="true">'+renderTtsTagBackdrop(state.ttsText)+'</div>'+
          '<textarea class="tts-editor-input" id="ttsText" maxlength="5000" aria-label="Text to speak" spellcheck="false">'+escapeHtml(state.ttsText||"")+'</textarea>'+
          '<span class="tts-editor-placeholder" id="ttsEditorPlaceholder" '+(state.ttsText?"hidden":"")+'>Type your text with audio tags like <span>[laughs]</span> to turn into expressive speech…</span>'+
        '</div>'+
        '<div class="tts-editor-meta">'+
          '<button type="button" class="tts-clear-button" data-action="clear-text" aria-label="Clear script" title="Clear script" '+(state.ttsText?"":"hidden")+'>'+ttsIcon("trash",15)+'</button>'+
        '</div>'+
      '</section>';
    }
    return '<div class="tts-dialogue-turns" id="ttsDialogueTurns">'+renderTtsSpeakerTurns()+'</div>';
  }

  function renderTtsSpeakerTurns(){
    return state.ttsTurns.map((turn,index)=>{
      const options=ttsVoiceStyles.map(style=>
        '<option value="'+escapeHtml(style.id)+'" '+(turn.style===style.id?'selected':'')+'>'+escapeHtml(style.name)+'</option>'
      ).join("");
      const speakerNumber=Number(turn.speaker||((index%2)+1));
      return '<section class="tts-speaker-turn" data-turn-id="'+escapeHtml(turn.id)+'">'+
        '<div class="tts-speaker-turn-head">'+
          '<span class="tts-speaker-dot speaker-'+speakerNumber+'"></span><strong>Speaker '+speakerNumber+'</strong>'+
          '<label class="tts-turn-style-wrap"><span class="sr-only">Delivery style</span><select class="tts-turn-style" data-tts-turn-style aria-label="Speaker '+speakerNumber+' delivery style">'+options+'</select></label>'+
          '<div class="tts-turn-actions">'+
            (index>0?'<button type="button" data-action="tts-move-speaker" data-turn-id="'+escapeHtml(turn.id)+'" data-direction="-1" aria-label="Move turn up">'+ttsIcon("up",14)+'</button>':'')+
            (index<state.ttsTurns.length-1?'<button type="button" data-action="tts-move-speaker" data-turn-id="'+escapeHtml(turn.id)+'" data-direction="1" aria-label="Move turn down">'+ttsIcon("down",14)+'</button>':'')+
            '<button type="button" data-action="tts-remove-speaker" data-turn-id="'+escapeHtml(turn.id)+'" aria-label="Remove turn">'+ttsIcon("close",15)+'</button>'+
          '</div>'+
        '</div>'+
        '<div class="tts-turn-editor-stack"><div class="tts-turn-editor-backdrop" data-tts-turn-backdrop aria-hidden="true">'+renderTtsTagBackdrop(turn.text)+'</div>'+
        '<textarea class="tts-turn-input" data-tts-turn-text data-turn-id="'+escapeHtml(turn.id)+'" maxlength="5000" aria-label="Speaker '+speakerNumber+' dialogue" placeholder="Write this speaker’s line…">'+escapeHtml(turn.text||"")+'</textarea></div>'+
      '</section>';
    }).join("");
  }

  function renderTtsTagBackdrop(value){
    const safe=escapeHtml(value||"");
    return safe.replace(/\[[^\]\n]{1,48}\]/g,tag=>'<span class="tts-inline-tag">'+tag+'</span>').replace(/\n/g,"<br>");
  }

  function selectedTtsVoiceStyle(id){
    return ttsVoiceStyles.find(style=>style.id===(id||state.ttsVoiceStyle))||ttsVoiceStyles[0];
  }
  function shuffleTtsPromptPresetIds(){
    const ids=ttsPromptPresets.map(item=>item.id);
    for(let index=ids.length-1;index>0;index--){
      const swap=Math.floor(Math.random()*(index+1));
      [ids[index],ids[swap]]=[ids[swap],ids[index]];
    }
    return ids;
  }
  function renderTtsPromptPresetButtons(){
    if(!Array.isArray(state.ttsPromptPresetOrder)||state.ttsPromptPresetOrder.length!==ttsPromptPresets.length){
      state.ttsPromptPresetOrder=shuffleTtsPromptPresetIds();
    }
    return state.ttsPromptPresetOrder.map(id=>{
      const item=ttsPromptPresets.find(preset=>preset.id===id);
      if(!item)return "";
      return '<button type="button" data-tts-preset="'+item.id+'" '+(state.ttsPromptGenerating?'disabled':'')+' title="Generate a fresh AI script: '+escapeHtml(item.label)+'">'+
        ttsIcon(item.icon,16)+'<span>'+escapeHtml(item.label)+'</span></button>';
    }).join("");
  }
  function refreshTtsPromptPresetButtons(){
    const host=$("#ttsPromptPresets");
    if(host){
      host.innerHTML=renderTtsPromptPresetButtons();
      host.setAttribute("aria-busy",state.ttsPromptGenerating?"true":"false");
    }
  }
  function renderTtsGenerationCards(){
    const items=state.ttsHistory||[];
    if(!items.length)return "";
    return items.map((item,index)=>{
      const stamp=new Date(item.createdAt||Date.now()).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
      const peaks=Array.isArray(item.peaks)&&item.peaks.length?item.peaks:null;
      const bars=peaks
        ?peaks.map(value=>'<i style="--bar-height:'+Math.max(4,Math.min(100,value))+'%"></i>').join("")
        :Array.from({length:44},()=>'<i class="tts-wave-pending"></i>').join("");
      const waveformNote=item.waveformUnavailable
        ?'<span class="tts-wave-analysis">Waveform preview unavailable on this device</span>'
        :"";
      return '<article class="tts-generation-card" data-generation-id="'+escapeHtml(item.id)+'">'+
        '<div class="tts-generation-head"><strong>Generation '+(items.length-index)+'</strong><span>'+escapeHtml(stamp)+'</span></div>'+
        '<p>'+escapeHtml((item.text||"").slice(0,180))+'</p>'+
        '<div class="tts-wave-player">'+
          '<audio class="tts-wave-audio" preload="metadata" src="'+escapeHtml(item.url)+'"></audio>'+
          '<button type="button" class="tts-wave-play" data-tts-play aria-label="Play generation">'+ttsIcon("play",15)+'</button>'+
          '<div class="tts-wave-track"><div class="tts-wave-bars '+(peaks?"is-ready":"is-loading")+'" aria-label="'+(peaks?"Audio waveform":"Analysing audio waveform")+'" aria-hidden="true">'+bars+'</div>'+
            '<input class="tts-wave-seek" type="range" min="0" max="100" step="0.1" value="0" data-tts-seek aria-label="Seek audio">'+
            '<span class="tts-wave-time" data-tts-time>0:00</span>'+waveformNote+'</div>'+
          '<a class="tts-wave-download" href="'+escapeHtml(item.url)+'" download="'+escapeHtml(item.filename||"OpenVoiceLabs-Audio.mp3")+'" aria-label="Download audio" title="Download audio">'+ttsIcon("download",18)+'</a>'+
        '</div>'+
        '<div class="tts-generation-actions">'+
          '<button type="button" class="tts-continue-trigger" data-action="tts-toggle-handoff" data-generation-id="'+escapeHtml(item.id)+'" aria-expanded="false">Continue in… '+ttsIcon("chevron",14)+'</button>'+
          '<div class="tts-continue-menu" data-generation-menu="'+escapeHtml(item.id)+'" hidden>'+
            '<button type="button" data-action="tts-handoff" data-target="dubbing" data-generation-id="'+escapeHtml(item.id)+'">Dubbing</button>'+
            '<button type="button" data-action="tts-handoff" data-target="isolator" data-generation-id="'+escapeHtml(item.id)+'">Voice isolator</button>'+
            '<button type="button" data-action="tts-handoff" data-target="changer" data-generation-id="'+escapeHtml(item.id)+'">Voice changer</button>'+
            '<button type="button" data-action="tts-handoff" data-target="transcribe" data-generation-id="'+escapeHtml(item.id)+'">Speech to text</button>'+
          '</div>'+
        '</div>'+
      '</article>';
    }).join("");
  }
    function formatTtsTime(seconds){
    const value=Number.isFinite(Number(seconds))?Math.max(0,Math.floor(Number(seconds))):0;
    return Math.floor(value/60)+":"+String(value%60).padStart(2,"0");
  }
  async function extractTtsWaveformPeaks(blob,count=44){
    const AudioContextCtor=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextCtor||!blob||blob.size>12*1024*1024)return null;
    let context=null;
    try{
      context=new AudioContextCtor();
      const decoded=await context.decodeAudioData(await blob.arrayBuffer());
      if(!decoded.length||decoded.length>12000000)return null;
      const channels=Array.from({length:decoded.numberOfChannels},(_,index)=>decoded.getChannelData(index));
      const peaks=[];
      for(let bucket=0;bucket<count;bucket++){
        const from=Math.floor(bucket*decoded.length/count);
        const to=Math.max(from+1,Math.floor((bucket+1)*decoded.length/count));
        const stride=Math.max(1,Math.floor((to-from)/6000));
        let sum=0,samples=0;
        for(const channel of channels){
          for(let offset=from;offset<to;offset+=stride){
            const value=channel[offset]||0;
            sum+=value*value;samples++;
          }
        }
        peaks.push(Math.sqrt(sum/Math.max(1,samples)));
      }
      const maximum=Math.max(...peaks,0.00001);
      return peaks.map(value=>Math.round(7+Math.pow(value/maximum,0.68)*88));
    }catch(error){
      console.warn("TTS waveform analysis was unavailable:",error?.message||error);
      return null;
    }finally{
      if(context&&context.state!=="closed")try{await context.close();}catch(_){}
    }
  }
  function attachTtsAudioPlayers(root=document){
    root.querySelectorAll(".tts-generation-card").forEach(card=>{
      if(card.dataset.ttsPlayerBound==="true")return;
      const audio=card.querySelector(".tts-wave-audio");
      const play=card.querySelector("[data-tts-play]");
      const seek=card.querySelector("[data-tts-seek]");
      const time=card.querySelector("[data-tts-time]");
      const bars=[...(card.querySelectorAll(".tts-wave-bars i"))];
      if(!audio||!play||!seek)return;
      card.dataset.ttsPlayerBound="true";
      const refresh=()=>{
        const duration=Number.isFinite(audio.duration)?audio.duration:0;
        const ratio=duration>0?Math.max(0,Math.min(1,audio.currentTime/duration)):0;
        seek.value=String(ratio*100);
        const active=Math.floor(ratio*bars.length);
        bars.forEach((bar,index)=>bar.classList.toggle("played",index<active));
        if(time)time.textContent=duration>0?formatTtsTime(audio.currentTime)+" / "+formatTtsTime(duration):formatTtsTime(audio.currentTime);
        play.innerHTML=audio.paused?ttsIcon("play",15):ttsIcon("pause",15);
        play.setAttribute("aria-label",audio.paused?"Play generation":"Pause generation");
      };
      play.addEventListener("click",async()=>{
        if(audio.paused){
          document.querySelectorAll(".tts-wave-audio").forEach(other=>{if(other!==audio)other.pause();});
          try{await audio.play();}catch(_){toast("This audio could not be played in the browser.");}
        }else audio.pause();
        refresh();
      });
      audio.addEventListener("timeupdate",refresh);
      audio.addEventListener("loadedmetadata",refresh);
      audio.addEventListener("play",refresh);
      audio.addEventListener("pause",refresh);
      audio.addEventListener("ended",()=>{audio.currentTime=0;refresh();});
      seek.addEventListener("input",()=>{
        if(Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=(Number(seek.value)/100)*audio.duration;
      });
      refresh();
    });
  }
  function composeTtsTurns(){
    if(state.ttsTurns.length)return state.ttsTurns.map((turn,index)=>({
      text:String(turn.text||"").trim(),
      style:turn.style||"natural",
      speaker:Number(turn.speaker||((index%2)+1))
    })).filter(turn=>turn.text);
    const text=String(state.ttsText||"").trim();
    return text?[{text,style:state.ttsVoiceStyle||"natural",speaker:1}]:[];
  }
  function refreshTtsDialogueEditor(focusId=""){
    const host=$("#ttsDialogueEditor");
    if(host){host.innerHTML=renderTtsDialogueEditor();enhanceCompactSelects(host);}
    const addLabel=$("#ttsAddSpeakerRow button span");
    if(addLabel)addLabel.textContent=state.ttsTurns.length?"Add dialogue turn":"Add speaker";
    updateTtsEditor();
    if(focusId)document.querySelector('[data-tts-turn-text][data-turn-id="'+CSS.escape(focusId)+'"]')?.focus();
  }
  function beginTtsDialogue(){
    if(!state.ttsTurns.length){
      const firstText=String(state.ttsText||"");
      state.ttsTurns=[
        {id:"turn-"+Date.now()+"-1",text:firstText,style:state.ttsVoiceStyle||"natural",speaker:1},
        {id:"turn-"+Date.now()+"-2",text:"",style:"warm",speaker:2}
      ];
      state.ttsText="";
      return state.ttsTurns[1].id;
    }
    if(state.ttsTurns.length>=5){toast("You can add up to five dialogue turns.");return "";}
    const last=state.ttsTurns[state.ttsTurns.length-1];
    const speaker=Number(last.speaker)===1?2:1;
    const id="turn-"+Date.now()+"-"+Math.random().toString(36).slice(2,6);
    state.ttsTurns.push({id,text:"",style:speaker===1?(state.ttsVoiceStyle||"natural"):"warm",speaker});
    return id;
  }
  function moveTtsTurn(id,direction){
    const from=state.ttsTurns.findIndex(turn=>turn.id===id),to=from+Number(direction);
    if(from<0||to<0||to>=state.ttsTurns.length)return;
    const [turn]=state.ttsTurns.splice(from,1);state.ttsTurns.splice(to,0,turn);
    refreshTtsDialogueEditor();
  }
  function showTtsUndoStatus(){
    const status=$("#ttsOutputStatus");if(!status)return;
    status.hidden=false;status.replaceChildren(document.createTextNode("Script cleared. "));
    const undo=document.createElement("button");undo.type="button";undo.className="tts-undo-button";
    undo.dataset.action="tts-undo-clear";undo.textContent="Undo";status.append(undo);
  }
  function selectTtsLanguage(code){
    const item=fishS3LanguageCatalog.find(language=>language.code===code);
    if(!item){toast("That language is not available. Search again.");return;}
    state.ttsLanguage=code;
    state.ttsLanguageSearch="";
    state.ttsRecentLanguages=[code,...(state.ttsRecentLanguages||[]).filter(value=>value!==code)].slice(0,8);
    try{localStorage.setItem("ovl-tts-recent-languages",JSON.stringify(state.ttsRecentLanguages));}catch(_){}
    const workspace=$("#ttsWorkspace");
    const label=workspace?.querySelector(".tts-language-pill-label");
    if(label){
      label.textContent=item.name;
      label.title=item.name;
      label.hidden=false;
    }
    const trigger=workspace?.querySelector('[data-action="tts-open-languages"]');
    if(trigger){
      trigger.setAttribute("aria-label","Speech language: "+item.name+". Change language.");
      trigger.setAttribute("title","Selected language: "+item.name);
      trigger.dataset.selectedLanguage=code;
    }
    closeModal();
  }
  function bindTtsViewport(){
    if(window.__ovlTtsViewportBound)return;
    window.__ovlTtsViewportBound=true;
    const editorSelector="#ttsText,[data-tts-turn-text]";
    let expandedViewportHeight=Math.max(
      window.innerHeight||0,
      window.visualViewport?.height||0
    );
    const currentViewportHeight=()=>Math.max(
      0,
      window.visualViewport?.height||window.innerHeight||0
    );
    const update=()=>{
      const focused=!!document.activeElement?.matches?.(editorSelector);
      const viewportHeight=currentViewportHeight();
      if(!focused){
        expandedViewportHeight=Math.max(expandedViewportHeight,viewportHeight);
        document.body.classList.remove("tts-keyboard-open");
        return;
      }
      // Do not equate editor focus with an open keyboard. Android keeps the
      // textarea focused after the IME is dismissed; the old condition left
      // the compact/blank editor layout stuck on screen.
      const keyboardThreshold=Math.max(120,expandedViewportHeight*0.16);
      const keyboardOpen=viewportHeight<expandedViewportHeight-keyboardThreshold;
      document.body.classList.toggle("tts-keyboard-open",keyboardOpen);
      if(!keyboardOpen)expandedViewportHeight=Math.max(expandedViewportHeight,viewportHeight);
    };
    document.addEventListener("focusin",event=>{
      if(event.target.matches?.(editorSelector))window.setTimeout(update,100);
    });
    document.addEventListener("focusout",event=>{
      if(event.target.matches?.(editorSelector))window.setTimeout(update,140);
    });
    window.visualViewport?.addEventListener("resize",update);
    window.addEventListener("resize",update);
    window.addEventListener("orientationchange",()=>{
      window.setTimeout(()=>{
        if(!document.activeElement?.matches?.(editorSelector)){
          expandedViewportHeight=currentViewportHeight();
        }
        update();
      },250);
    });
    update();
  }
  function getTtsCharacterCount(){
    return composeTtsTurns().reduce((sum,turn)=>sum+turn.text.length,0);
  }
  function updateTtsEditor(){
    const input=$("#ttsText"),backdrop=$("#ttsEditorBackdrop"),placeholder=$("#ttsEditorPlaceholder");
    if(input){
      if(input.value!==state.ttsText)input.value=state.ttsText||"";
      if(backdrop){backdrop.innerHTML=renderTtsTagBackdrop(input.value);backdrop.scrollTop=input.scrollTop;backdrop.scrollLeft=input.scrollLeft;}
      if(placeholder)placeholder.hidden=!!input.value;
      const clear=document.querySelector('[data-action="clear-text"]');if(clear)clear.hidden=!input.value;
    }
    document.querySelectorAll("[data-turn-id]").forEach(card=>{
      const textarea=card.querySelector("[data-tts-turn-text]"),overlay=card.querySelector("[data-tts-turn-backdrop]");
      if(textarea&&overlay){overlay.innerHTML=renderTtsTagBackdrop(textarea.value);overlay.scrollTop=textarea.scrollTop;overlay.scrollLeft=textarea.scrollLeft;}
    });
    const characterCount=getTtsCharacterCount();
    const count=$("#charCount");if(count){count.textContent=characterCount.toLocaleString()+" / 5,000";count.classList.toggle("over-limit",characterCount>5000);}
    const button=$("#ttsGenerateButton");
    if(button){button.disabled=!composeTtsTurns().length||characterCount>5000||state.ttsGenerating||state.ttsAutoTagging||state.ttsPromptGenerating;button.setAttribute("aria-busy",state.ttsGenerating||state.ttsAutoTagging||state.ttsPromptGenerating?"true":"false");}
    const add=$("#ttsAddSpeakerRow button span");
    if(add)add.textContent=state.ttsTurns.length?"Add dialogue turn":"Add speaker";
    const prompts=$("#ttsPromptPresets");
    if(prompts){
      prompts.setAttribute("aria-busy",state.ttsPromptGenerating?"true":"false");
      prompts.querySelectorAll("[data-tts-preset]").forEach(button=>{
        button.disabled=state.ttsPromptGenerating||state.ttsGenerating||state.ttsAutoTagging;
      });
    }
  }
  function renderTtsHistoryIntoPage(){
    const list=$("#ttsGenerationList");
    if(list){list.innerHTML=renderTtsGenerationCards();list.hidden=!(state.ttsHistory||[]).length;attachTtsAudioPlayers(list);}
  }
  function renderTtsVoiceStyleList(){
    const tab=state.ttsVoiceTab||"explore",saved=state.ttsSavedVoiceStyles||[],query=String(state.ttsVoiceSearch||"").trim().toLowerCase();
    const source=tab==="myvoices"?ttsVoiceStyles.filter(style=>saved.includes(style.id)):ttsVoiceStyles;
    const filtered=source.filter(style=>!query||(style.name+" "+style.description).toLowerCase().includes(query));
    if(!filtered.length)return '<div class="tts-empty-history"><strong>'+(tab==="myvoices"?"No saved voices yet":"No matching voices")+'</strong><p>'+(tab==="myvoices"?"Save a voice style to keep it in your collection.":"Try another search.")+'</p></div>';
    return filtered.map(style=>'<button type="button" class="tts-voice-style-option '+(state.ttsVoiceStyle===style.id?"selected":"")+'" data-tts-voice-style="'+escapeHtml(style.id)+'"><span class="tts-voice-style-avatar">'+escapeHtml(style.name==="Auto-select voice"?"◉":style.name.charAt(0))+'</span><span class="tts-voice-style-copy"><strong>'+escapeHtml(style.name)+'</strong><small>'+escapeHtml(style.description)+'</small></span><span class="tts-voice-style-check">'+(state.ttsVoiceStyle===style.id?"✓":"")+'</span></button>').join("");
  }
  function renderTtsLanguageList(){
    const query=String(state.ttsLanguageSearch||"").trim().toLowerCase();
    const recent=(state.ttsRecentLanguages||[]).filter(code=>fishS3LanguageCatalog.some(item=>item.code===code));
    const quick=recent.slice(0,6).map(code=>fishS3LanguageCatalog.find(item=>item.code===code)).filter(Boolean);
    const filtered=fishS3LanguageCatalog.filter(item=>
      !query||(item.name+" "+item.code+" "+(item.tier||"")).toLowerCase().includes(query)
    );
    const quickMarkup=!query&&quick.length
      ?'<section class="tts-language-quick-section"><div class="tts-language-section-label">RECENT</div><div class="tts-language-quick">'+
        quick.map(item=>'<button type="button" data-tts-language="'+escapeHtml(item.code)+'" aria-pressed="'+(state.ttsLanguage===item.code?'true':'false')+'" class="'+(state.ttsLanguage===item.code?"active":"")+'">'+escapeHtml(item.name)+'</button>').join("")+
        '</div></section>'
      :"";
    if(!filtered.length){
      return quickMarkup+'<div class="tts-language-empty"><span>'+ttsIcon("search",22)+'</span><strong>No languages found</strong><p>Try another language name or language code.</p><button type="button" data-action="tts-clear-language-search">Clear search</button></div>';
    }
    return quickMarkup+'<div class="tts-language-section-label tts-language-all-label">'+(query?"SEARCH RESULTS":"ALL LANGUAGES")+' <span>'+filtered.length+'</span></div>'+
      '<div class="tts-language-list" role="listbox" aria-label="Available languages">'+filtered.map(item=>
        '<button type="button" role="option" aria-selected="'+(state.ttsLanguage===item.code?'true':'false')+'" class="tts-language-option '+(state.ttsLanguage===item.code?"selected":"")+'" data-tts-language="'+escapeHtml(item.code)+'">'+
          '<span class="tts-language-name"><strong>'+escapeHtml(item.name)+'</strong><small>'+escapeHtml(item.tier||"Available")+'</small></span>'+
          '<span class="tts-language-code">'+escapeHtml(item.code.toUpperCase())+'</span>'+
          (state.ttsLanguage===item.code?'<span class="tts-language-check" aria-hidden="true">✓</span>':"")+
        '</button>'
      ).join("")+'</div>';
  }
  function renderTtsModelList(){
    const query=String(state.ttsModelSearch||"").trim().toLowerCase();
    const models=(state.ttsOpenRouterModels||[])
      .filter(model=>model.isFree===true&&openRouterPricingStatus(model)==="free")
      .filter(model=>!query||(publicSpeechModelName(model)+" "+model.id+" "+(model.providers||[]).join(" ")).toLowerCase().includes(query))
      .sort((a,b)=>publicSpeechModelName(a).localeCompare(publicSpeechModelName(b)));
    if(!models.length)return '<div class="tts-model-empty"><strong>No free models found</strong><p>Try a different model name. Paid models are intentionally excluded.</p></div>';
    const current=selectedOpenRouterSpeechModel()?.id||"";
    return models.map((model,index)=>{
      const selected=model.id===current;
      const provider=(model.providers||["OpenRouter"]).join(" · ");
      const voiceNote=model.voiceMode==="prompt"?"Prompt-driven voice":(model.voiceCount||model.voices?.length||0)+" voice options";
      return '<button type="button" class="tts-model-option '+(selected?"selected":"")+'" data-action="tts-select-model" data-model-id="'+escapeHtml(model.id)+'" aria-pressed="'+(selected?"true":"false")+'">'+
        '<span class="tts-model-option-mark">'+(selected?"✓":String(index+1).padStart(2,"0"))+'</span>'+
        '<span class="tts-model-option-copy"><strong>'+escapeHtml(publicSpeechModelName(model))+'</strong><small>'+escapeHtml(provider)+' · '+escapeHtml(voiceNote)+'</small><em>'+escapeHtml(model.description||"Free text-to-speech model")+'</em></span>'+
        '<span class="tts-model-free-tag">FREE · $0</span></button>';
    }).join("");
  }

  function openTtsDrawer(kind="voices"){
    const body=$("#modalBody"),backdrop=$("#modalBackdrop"),modal=$("#modalBackdrop .modal");
    if(!body||!backdrop||!modal)return;
    backdrop.classList.add("tts-sheet-backdrop");modal.classList.add("tts-sheet-modal");
    modal.classList.toggle("tts-language-modal",kind==="languages");
    modal.classList.toggle("tts-model-modal",kind==="models");
    if(kind==="voices"){
      const tab=state.ttsVoiceTab||"explore";
      body.innerHTML='<div class="tts-drawer-content"><div class="tts-drawer-grabber"></div>'+
        '<div class="tts-drawer-header"><div><span class="tts-drawer-kicker">VOICE LIBRARY</span><h2>Explore voices</h2></div><button type="button" data-action="close-modal" aria-label="Close">×</button></div>'+
        '<div class="tts-drawer-tabs"><button type="button" data-tts-voice-tab="explore" class="'+(tab==="explore"?"active":"")+'">Explore</button><button type="button" data-tts-voice-tab="myvoices" class="'+(tab==="myvoices"?"active":"")+'">My Voices</button></div>'+
        '<label class="tts-voice-search"><span>'+ttsIcon("search",19)+'</span><input id="ttsVoiceSearch" type="search" value="'+escapeHtml(state.ttsVoiceSearch||"")+'" placeholder="Search voice styles…"></label>'+
        '<div class="tts-voice-filter-row"><span>Voice styles</span><span>'+(tab==="myvoices"?(state.ttsSavedVoiceStyles||[]).length+" saved":"Explore delivery styles")+'</span></div>'+
        '<div class="tts-voice-style-list" id="ttsVoiceStyleList">'+renderTtsVoiceStyleList()+'</div>'+
        '<div class="tts-drawer-footer"><button type="button" class="tts-drawer-secondary" data-action="tts-save-voice">＋ Save current style</button><button type="button" class="tts-drawer-primary" data-action="close-modal">Done</button></div></div>';
      $("#ttsVoiceSearch")?.addEventListener("input",event=>{state.ttsVoiceSearch=event.target.value;const list=$("#ttsVoiceStyleList");if(list)list.innerHTML=renderTtsVoiceStyleList();});
    }else if(kind==="languages"){
      body.innerHTML='<div class="tts-drawer-content tts-language-drawer"><div class="tts-drawer-grabber"></div>'+
        '<div class="tts-drawer-header"><div><span class="tts-drawer-kicker">LANGUAGE</span><h2>Choose a language</h2></div><button type="button" data-action="close-modal" aria-label="Close">×</button></div>'+
        '<label class="tts-voice-search"><span>'+ttsIcon("search",19)+'</span><input id="ttsLanguageSearch" type="search" value="'+escapeHtml(state.ttsLanguageSearch||"")+'" placeholder="Search '+fishS3LanguageCatalog.filter(item=>item.code!=="auto").length+' languages…"></label>'+
        '<div class="tts-language-results" id="ttsLanguageResults">'+renderTtsLanguageList()+'</div></div>';
      $("#ttsLanguageSearch")?.addEventListener("input",event=>{state.ttsLanguageSearch=event.target.value;const list=$("#ttsLanguageResults");if(list)list.innerHTML=renderTtsLanguageList();});
    }else if(kind==="models"){
      state.ttsModelSearch="";
      body.innerHTML='<div class="tts-drawer-content tts-model-drawer"><div class="tts-drawer-grabber"></div>'+
        '<div class="tts-drawer-header"><div><span class="tts-drawer-kicker">FREE MODEL LIBRARY</span><h2>Choose a speech model</h2><p>Only models with a confirmed $0 cost are shown.</p></div><button type="button" data-action="close-modal" aria-label="Close">×</button></div>'+
        '<label class="tts-voice-search"><span>'+ttsIcon("search",19)+'</span><input id="ttsModelSearch" type="search" placeholder="Search free speech models…"></label>'+
        '<div class="tts-model-library-meta"><span>OPENROUTER CATALOGUE</span><b>'+((state.ttsOpenRouterModels||[]).filter(model=>model.isFree===true&&openRouterPricingStatus(model)==="free").length)+' FREE MODELS</b></div>'+
        '<div class="tts-model-list" id="ttsModelList">'+renderTtsModelList()+'</div>'+
        '<div class="tts-model-drawer-foot"><span><i></i> Free-only catalogue</span><button type="button" data-action="close-modal">Done</button></div></div>';
      $("#ttsModelSearch")?.addEventListener("input",event=>{state.ttsModelSearch=event.target.value;const list=$("#ttsModelList");if(list)list.innerHTML=renderTtsModelList();});
    }else if(kind==="history"){
      body.innerHTML='<div class="tts-drawer-content"><div class="tts-drawer-grabber"></div>'+
        '<div class="tts-drawer-header"><div><span class="tts-drawer-kicker">YOUR WORK</span><h2>Generation history</h2></div><button type="button" data-action="close-modal" aria-label="Close">×</button></div>'+
        '<div class="tts-history-drawer-list">'+(state.ttsHistory.length?renderTtsGenerationCards():'<div class="tts-empty-history"><span>'+ttsIcon("clock",25)+'</span><strong>No generations yet</strong><p>Your completed audio will appear here.</p></div>')+'</div></div>';
      attachTtsAudioPlayers($("#modalBody"));
    }else{
      const model=selectedOpenRouterSpeechModel()||OPENROUTER_VERIFIED_FREE_TTS_FALLBACKS.find(item=>item.id==="fish-audio/s2.1-pro-free:free");
      const formats=model?.formats?.length?model.formats:["mp3"];
      const formatOptions=formats.map(format=>'<option value="'+escapeHtml(format)+'" '+(format===state.ttsOpenRouterFormat?'selected':'')+'>'+escapeHtml(format.toUpperCase())+'</option>').join("");
      body.innerHTML='<div class="tts-drawer-content"><div class="tts-drawer-grabber"></div>'+
        '<div class="tts-drawer-header"><div><span class="tts-drawer-kicker">PREFERENCES</span><h2>Speech options</h2></div><button type="button" data-action="close-modal" aria-label="Close">×</button></div>'+
        '<section class="tts-setting-section"><div class="tts-setting-title"><strong>Output format</strong><small>Audio file format</small></div><select class="select tts-drawer-select" id="ttsOpenRouterFormat">'+formatOptions+'</select></section>'+
        '<section class="tts-setting-section"><div class="tts-setting-title"><strong>Additional direction</strong><small>Optional pronunciation or delivery guidance.</small></div><textarea class="textarea tts-direction-input" id="ttsOpenRouterInstructions" rows="3" maxlength="800" placeholder="For example: pronounce names carefully and keep the delivery relaxed…">'+escapeHtml(state.ttsOpenRouterInstructions||"")+'</textarea></section>'+
        '<div class="tts-drawer-footer"><button type="button" class="tts-drawer-secondary" data-action="tts-open-voices">Explore voices</button><button type="button" class="tts-drawer-primary" data-action="close-modal">Done</button></div></div>';
      $("#ttsOpenRouterFormat")?.addEventListener("change",event=>state.ttsOpenRouterFormat=event.target.value);
      $("#ttsOpenRouterInstructions")?.addEventListener("input",event=>state.ttsOpenRouterInstructions=event.target.value);
    }
    backdrop.classList.add("open");backdrop.setAttribute("aria-hidden","false");
  }
  function saveTtsVoiceStyle(){
    const id=state.ttsVoiceStyle||"natural",saved=state.ttsSavedVoiceStyles||[];
    if(!saved.includes(id))saved.push(id);
    state.ttsSavedVoiceStyles=saved;
    try{localStorage.setItem("ovl-tts-saved-voice-styles",JSON.stringify(saved));}catch(_){}
    toast("Voice style saved.");
    if($("#ttsVoiceStyleList"))$("#ttsVoiceStyleList").innerHTML=renderTtsVoiceStyleList();
  }
  function buildTtsInstructions(styleId,extra="",speakerNumber=null){
    const style=selectedTtsVoiceStyle(styleId),language=fishS3LanguageCatalog.find(item=>item.code===state.ttsLanguage)?.name||"";
    const languageDirection=state.ttsLanguage==="auto"
      ?"Detect the language used in the script and speak naturally in that same language. Do not translate the text."
      :language?"Speak in "+language+".":"";
    const speakerDirection=speakerNumber
      ?"This is Speaker "+speakerNumber+" in an ordered dialogue. Keep this speaker's delivery consistent within their turns and clearly distinct in performance from the other speaker."
      :"";
    return [languageDirection,speakerDirection,style.instructions,String(extra||"").trim()].filter(Boolean).join(" ");
  }
  async function autoTagTtsText(){
    if(state.ttsGenerating||state.ttsAutoTagging||state.ttsPromptGenerating)return;
    const isDialogue=state.ttsTurns.length>0;
    const sourceTurns=isDialogue
      ?state.ttsTurns.map(turn=>({id:turn.id,text:String(turn.text||"").trim()})).filter(turn=>turn.text)
      :[{id:"primary",text:String($("#ttsText")?.value||state.ttsText||"").trim()}].filter(turn=>turn.text);
    if(!sourceTurns.length){toast("Write your script before adding expression tags.");$("#ttsText")?.focus();return;}
    const status=$("#ttsOutputStatus"),button=document.querySelector('[data-action="tts-auto-tag"]');
    state.ttsAutoTagging=true;
    if(button){button.disabled=true;button.innerHTML=ttsIcon("sparkle",16)+" Adding tags…";}
    updateTtsEditor();
    if(status){status.hidden=false;status.textContent="Adding expressive cues…";}
    try{
      const user=firebaseAuth?.currentUser||authUser;
      if(!user)throw new Error("Please sign in to use Auto-tag.");
      if(!OPENVOICE_API_BASE)throw new Error("The speech service is unavailable right now.");
      const token=await user.getIdToken();
      const tagged=[];
      for(let index=0;index<sourceTurns.length;index++){
        if(status)status.textContent=isDialogue?"Adding expression to turn "+(index+1)+" of "+sourceTurns.length+"…":"Adding expressive cues…";
        const response=await fetch(OPENVOICE_API_BASE+"/api/v1/tts/auto-tag",{
          method:"POST",
          headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},
          body:JSON.stringify({text:sourceTurns[index].text,language:"auto-detect",mode:state.ttsAutoTagMode}),
          signal:AbortSignal.timeout(75000)
        });
        const data=await response.json().catch(()=>({}));
        if(!response.ok)throw new Error(data.message||"Auto-tag could not update this script.");
        tagged.push({id:sourceTurns[index].id,text:String(data.taggedText||sourceTurns[index].text).slice(0,5000)});
      }
      if(isDialogue){
        tagged.forEach(result=>{const turn=state.ttsTurns.find(item=>item.id===result.id);if(turn)turn.text=result.text;});
        refreshTtsDialogueEditor();
      }else{
        state.ttsText=tagged[0]?.text||sourceTurns[0].text;
        updateTtsEditor();
      }
      if(status){status.hidden=false;status.textContent="Expression cues added. Review your script before generating.";}
      toast("Expression tags added.");
    }catch(error){
      const message=error?.message||"Auto-tag is unavailable right now.";
      if(status){status.hidden=false;status.textContent=message;}
      toast(message);
    }finally{
      state.ttsAutoTagging=false;
      if(button){button.disabled=false;button.innerHTML='<span>'+ttsIcon("sparkle",16)+'</span> Auto-tag';}
      updateTtsEditor();
    }
  }

  function detectTtsPromptLanguage(text){
    const value=String(text||"");
    const scripts=[
      [/[஀-௿]/,"Tamil"],[/[ऀ-ॿ]/,"Hindi"],[/[ఀ-౿]/,"Telugu"],
      [/[ഀ-ൿ]/,"Malayalam"],[/[ಀ-೿]/,"Kannada"],[/[ঀ-৿]/,"Bengali"],
      [/[਀-੿]/,"Punjabi"],[/[઀-૿]/,"Gujarati"],[/଀-୿/,"Odia"],
      [/[؀-ۿ]/,"Arabic"],[/[぀-ヿ]/,"Japanese"],[/[가-힯]/,"Korean"],
      [/[一-鿿]/,"Chinese"]
    ];
    return scripts.find(([pattern])=>pattern.test(value))?.[1]||"";
  }
  async function generateTtsPrompt(presetId,trigger){
    if(state.ttsGenerating||state.ttsAutoTagging||state.ttsPromptGenerating)return;
    const preset=ttsPromptPresets.find(item=>item.id===presetId);
    if(!preset)return;
    const focusedTurn=document.activeElement?.closest("[data-turn-id]");
    const activeTurn=focusedTurn?state.ttsTurns.find(turn=>turn.id===focusedTurn.dataset.turnId):null;
    const referenceText=activeTurn?.text||state.ttsTurns.map(turn=>turn.text).filter(Boolean).join("\n")||state.ttsText||$("#ttsText")?.value||"";
    const languageHint=detectTtsPromptLanguage(referenceText);
    const status=$("#ttsOutputStatus");
    state.ttsPromptGenerating=true;
    if(trigger){
      trigger.disabled=true;
      trigger.innerHTML=ttsIcon("sparkle",15)+'<span>Writing…</span>';
    }
    if(status){status.hidden=false;status.textContent="Writing your script…";}
    try{
      updateTtsEditor();
      const user=firebaseAuth?.currentUser||authUser;
      if(!user){const error=new Error("Please sign in again to continue.");error.status=401;throw error;}
      if(!OPENVOICE_API_BASE)throw new Error("The script writer is temporarily unavailable.");
      const token=await user.getIdToken();
      const response=await fetch(OPENVOICE_API_BASE+"/api/v1/tts/prompt",{
        method:"POST",
        headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},
        body:JSON.stringify({preset:presetId,referenceText:referenceText.slice(0,2400),languageHint}),
        signal:AbortSignal.timeout(110000)
      });
      const data=await response.json().catch(()=>({}));
      if(!response.ok){
        const error=new Error(data.message||"We couldn't write your script just now. Please try again.");
        error.status=response.status;
        throw error;
      }
      if(presetId==="overlap"){
        if(!Array.isArray(data.turns)||data.turns.length!==2)throw new Error("We couldn't prepare the two-speaker dialogue. Please try again.");
        state.ttsText="";
        state.ttsTurns=data.turns.map((turn,index)=>({
          id:"turn-"+Date.now()+"-"+(index+1)+"-"+Math.random().toString(36).slice(2,5),
          text:String(turn.text||"").trim(),
          style:ttsVoiceStyles.some(style=>style.id===turn.style)?turn.style:(index===0?"energetic":"professional"),
          speaker:index+1
        }));
        if(state.ttsTurns.some(turn=>turn.text.length<8))throw new Error("We couldn't prepare the two-speaker dialogue. Please try again.");
        refreshTtsDialogueEditor(state.ttsTurns[0]?.id||"");
      }else{
        const script=String(data.script||"").trim();
        if(!script)throw new Error("We couldn't write your script just now. Please try again.");
        if(state.ttsTurns.length){
          const target=activeTurn||state.ttsTurns[0];
          target.text=script;
          refreshTtsDialogueEditor(target.id);
        }else{
          state.ttsText=script;
          updateTtsEditor();
        }
        $("#ttsText")?.focus({preventScroll:true});
      }
      state.ttsPromptPresetOrder=shuffleTtsPromptPresetIds();
      if(status){status.hidden=false;status.textContent="Your script is ready. You can edit it now.";}
      toast("Your script is ready.");
    }catch(error){
      const timedOut=error?.name==="TimeoutError"||error?.name==="AbortError";
      const message=error?.status===401
        ?"Please sign in again to continue."
        :error?.status===429
          ?"The script writer is busy. Please try again shortly."
          :timedOut
            ?"This is taking longer than usual. Please try again."
            :"We couldn't write your script just now. Please try again.";
      if(status){status.hidden=false;status.textContent=message;}
      toast(message);
    }finally{
      state.ttsPromptGenerating=false;
      refreshTtsPromptPresetButtons();
      updateTtsEditor();
    }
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
        <section class="editor-panel ${type==="transcribe"?"speech-recognition-panel":""}"><div class="editor-title"><h3>Start with a recording</h3><small>Private workspace</small></div>
          <label class="dropzone ${type==="transcribe"?"speech-recognition-dropzone":""}" for="toolFile"><span class="upload-icon" aria-hidden="true">${type==="transcribe"?ttsIcon("captions",25):cfg.icon}</span><strong id="toolFileName">${cfg.title}</strong><small>Drag and drop or <u>browse files</u><br>${cfg.hint}</small><input id="toolFile" type="file" accept="audio/*,video/*"></label>
          ${type==="changer"?'<div class="field-label">Target voice</div><button class="voice-select" data-action="choose-voice"><span class="voice-avatar">A</span><span class="voice-meta"><strong>Bright sample</strong><small>Friendly presenter · Indian</small></span><span>⌄</span></button>':""}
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
      const searchable=(v.name+" "+v.code+" "+v.provider+" "+v.role+" "+(v.providers||[]).join(" ")+" "+(v.tags||[]).join(" ")).toLowerCase();
      const matches=!query||searchable.includes(query);
      const filter=state.voiceFilter;
      return matches&&(filter==="All languages"||
        (filter==="Chatterbox"&&v.providers.includes("chatterbox"))||
        (filter==="IndicF5"&&v.providers.includes("indicf5"))||
        (filter==="Svara TTS"&&v.providers.includes("svara"))||
        (filter==="OpenRouter TTS"&&v.providers.includes("openrouter")));
    });
    if(!list.length)return '<div class="empty-state">No supported languages match your search.</div>';
    return list.map(v=>{
      const models=v.providers.map(id=>id==="svara"?"Svara":id==="indicf5"?"IndicF5":id==="openrouter"?"OpenRouter TTS":"Chatterbox").join(" · ");
      const voiceType=v.providers.includes("openrouter")?"Model-specific voice IDs · see Text to speech"
        :v.providers.includes("svara")?"Male / Female styles"
          :v.providers.includes("indicf5")?"Reference recording required":"Built-in voice · optional reference";
      return '<article class="voice-card ovl-language-card"><div class="voice-card-top">'+voiceAvatar(v)+'<span class="voice-provider-pill">'+models+'</span></div><h3>'+escapeHtml(v.name)+'</h3><p>'+escapeHtml(v.desc)+'</p><div class="voice-tags"><span>'+v.code.toUpperCase()+'</span><span>'+escapeHtml(voiceType)+'</span></div><div class="voice-card-bottom"><small>Auto-detect from your script</small><button class="text-link" data-action="choose-language" data-language-code="'+v.code+'">Try in TTS ↗</button></div></article>';
    }).join("");
  }
  function voicesPage() {
    const filters=["All languages","Chatterbox","Svara TTS","IndicF5","OpenRouter TTS"];
    const globalLanguageCount=ttsLanguageCatalog.filter(item=>item.providers.includes("openrouter")).length;
    return `
      ${pageHeading("VOICE DISCOVERY","Voice library","Browse real language options from the speech models connected to OpenVoiceLabs.",button("Create speech","text","primary-btn"))}
      <div class="filter-row">${filters.map(f=>'<button class="filter-chip '+(state.voiceFilter===f?"active":"")+'" data-filter="'+f+'">'+f+'</button>').join("")}<label class="search-inline"><input id="voiceSearch" placeholder="Search languages or models…" value="${escapeHtml(state.voiceSearch)}"></label></div>
      <div class="voice-grid" id="voiceGrid">${voiceCards()}</div>
      <div class="notice">The library includes Chatterbox, Svara and IndicF5 language options, plus ${globalLanguageCount} languages detected from currently available free OpenRouter speech models. Model coverage can change, and not every model supports every language.</div>`;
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

  function appsPage() {
    const groups = [
      {title:"Create",desc:"Make speech, music and creative audio.",items:[["text","Text to speech","Turn a script into natural-sounding speech.","TTS","voice"],["dialogue","Text to dialogue","Build conversations with multiple speakers.","DIALOGUE","dialogue"],["dubbing","Dubbing","Localize video and audio into other languages.","DUB","dubbing"],["studio","Studio","Arrange and refine complete audio projects.","STUDIO","studio"],["soundfx","Sound effects","Create sound ideas from a written prompt.","SFX","sound"],["music","Music","Explore original music and soundtrack workflows.","MUSIC","music"],["media","Image & video","Shape visual concepts alongside your voice work.","VISUAL","media"]]},
      {title:"Voice",desc:"Design, transform and manage voice identities.",items:[["changer","Voice changer","Transform a recording with another vocal style.","CHANGE","voice"],["transcribe","Speech to text","Turn spoken audio into readable text.","STT","transcribe"],["isolator","Voice isolator","Separate speech from background sound.","ISOLATE","audio"],["voicedesign","Voice design","Describe and shape a new voice profile.","DESIGN","voice"],["clone","Voice cloning","Create a voice from recordings you have rights to use.","CLONE","voice"],["voices","Voice library","Browse available voice profiles.","LIBRARY","voice"],["myvoices","My voices","Manage your saved voice profiles.","MY VOICES","voice"],["remix","Voice remix","Explore alternate delivery and voice treatments.","REMIX","voice"],["pronunciation","Pronunciation","Manage pronunciation rules and guidance.","SPEAK","voice"]]},
      {title:"Build",desc:"Prototype agents and developer workflows.",items:[["agents","Agents","Design and test conversational voice agents.","AGENTS","agent"],["realtime","Realtime playground","Explore low-latency voice interaction flows.","REALTIME","agent"],["audionative","Audio Native","Prepare audio experiences for content.","AUDIO","audio"],["api","API keys","Explore developer integration settings.","API","code"],["align","Forced alignment","Align words and timestamps to audio.","ALIGN","audio"],["projects","Projects","Review your saved creative work.","PROJECTS","projects"]]}
    ];
    return '<div class="apps-page"><div class="apps-heading"><div><span class="apps-eyebrow">OPENVOICE LABS · APPS</span><h1>What would you like to create?</h1><p>Choose a tool to start a new voice, audio or agent workflow.</p></div><label class="apps-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg><input id="appsSearch" type="search" placeholder="Search apps" aria-label="Search apps"></label></div>' +
      groups.map(group => '<section class="apps-group"><div class="apps-group-heading"><h2>' + group.title + '</h2><p>' + group.desc + '</p></div><div class="apps-grid">' +
        group.items.map(item => '<button class="app-tile" type="button" data-page="' + item[0] + '" data-app-card><span class="app-tile-icon">' + item[3] + '</span><span class="app-tile-copy"><strong>' + item[1] + '</strong><small>' + item[2] + '</small></span><span class="app-tile-arrow">↗</span></button>').join("") +
      '</div></section>').join("") +
      '<p class="apps-empty" id="appsEmpty" hidden>No apps match that search.</p></div>'; 
  }
  function bindAppsPage() {
    const input = $("#appsSearch");
    if (!input) return;
    input.addEventListener("input", () => {
      const query = input.value.trim().toLowerCase();
      let visible = 0;
      $$(".app-tile").forEach(tile => {
        const show = !query || tile.textContent.toLowerCase().includes(query);
        tile.hidden = !show;
        if (show) visible++;
      });
      $$(".apps-group").forEach(group => { group.hidden = !group.querySelector(".app-tile:not([hidden])"); });
      const empty = $("#appsEmpty"); if (empty) empty.hidden = visible > 0;
    });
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
      api:{k:"DEVELOPER PLATFORM",t:"API connections",d:"Use the authenticated speech and agent routes from your signed-in OpenVoiceLabs app.",mode:"API connection",prompt:"The current app API uses Firebase ID tokens. Public API keys and third-party access are not enabled yet.",primary:"View API examples",fields:["Text-to-speech","OpenRouter agent chat","Speech catalog","Firebase authentication"],note:"Live app routes use Firebase ID-token authentication. Public API-key management, transcription and realtime streaming are not enabled yet."},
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
      type==="api" ? '<div class="integration-card"><div class="integration-head"><strong>Text-to-speech</strong><span class="integration-status connected">Connected</span></div><code>POST /api/v1/tts/generate</code><p>Generate speech with Chatterbox, Svara, IndicF5 or live OpenRouter TTS models.</p></div><div class="integration-card"><div class="integration-head"><strong>OpenRouter agent chat</strong><span class="integration-status connected">Connected</span></div><code>POST /api/v1/agents/chat</code><p>Generate natural replies for voice agents.</p></div><div class="integration-card"><div class="integration-head"><strong>Speech catalog</strong><span class="integration-status connected">Connected</span></div><code>GET /api/v1/tts/catalog</code><p>Read built-in language and provider options.</p></div><div class="integration-card"><div class="integration-head"><strong>OpenRouter speech models</strong><span class="integration-status connected">Live catalogue</span></div><code>GET /api/v1/tts/openrouter-models</code><p>Load current OpenRouter TTS models, published voices and supported output formats.</p></div><div class="notice">All app routes require a Firebase ID token. Public API keys, transcription and realtime streaming are not enabled.</div>' :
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



  const agentTemplates={
    support:{name:"Customer support",voice:"Female",language:"en",greeting:"Hello! Thanks for contacting us. How can I help today?",instructions:"You are a calm, helpful customer support agent. Understand the issue, ask one question at a time, give concise steps, and never invent policies or account details. If you cannot help, explain that a human teammate should take over."},
    sales:{name:"Sales assistant",voice:"default",language:"en",greeting:"Hi! What are you looking to achieve today?",instructions:"You are a friendly product consultant. Ask about the customer's goals, explain relevant benefits clearly, and never pressure the customer or invent prices, discounts, or product capabilities."},
    booking:{name:"Appointment assistant",voice:"default",language:"en",greeting:"Hello! I can help you prepare an appointment request.",instructions:"You are an efficient appointment assistant. Collect the preferred service, date, time and contact details one at a time. Confirm details before submitting. Do not claim a booking is complete unless a booking system confirms it."}
  };
  function readAgentDrafts(){try{return JSON.parse(localStorage.getItem("ovl-agent-drafts")||"[]")}catch(_){return []}}
  function agentsWorkspacePage(){
    const drafts=readAgentDrafts();
    const cards=drafts.map((a,i)=>`<button class="agent-saved-card" type="button" data-agent-load="${i}"><span class="agent-saved-icon">◎</span><span><b>${escapeHtml(a.name)}</b><small>${escapeHtml(a.voice)} · ${escapeHtml(a.language)}</small></span><i>↗</i></button>`).join("");
    return `
      ${pageHeading("OPENVOICE AGENTS","Build a voice agent","Create a conversational assistant for support, sales, bookings and more.",'<button class="secondary-btn" data-action="agent-new">＋ New agent</button>')}
      <section class="agents-builder">
        <div class="agents-builder-main">
          <div class="agents-builder-intro"><div><span class="agents-builder-kicker">AGENT CONFIGURATION</span><h2>Give your agent a <em>purpose.</em></h2><p>Define how it speaks, what it knows and how it should help.</p></div><span class="agents-draft-status"><i></i> LOCAL DRAFT</span></div>
          <div class="agents-template-row"><span>START WITH A TEMPLATE</span><div><button type="button" data-agent-template="support">Customer support</button><button type="button" data-agent-template="sales">Sales assistant</button><button type="button" data-agent-template="booking">Appointment booking</button></div></div>
          <div class="agents-form-grid">
            <label class="agent-field agent-field-wide"><span>Agent name</span><input id="agentName" maxlength="60" value="My voice assistant" placeholder="e.g. Support assistant"></label>
            <label class="agent-field"><span>Voice identity</span><select id="agentVoice"><option value="default">Natural model default</option><option value="Female">Female voice style · Svara</option><option value="Male">Male voice style · Svara</option><option value="reference">Use my permitted recording</option></select></label>
            <label class="agent-field"><span>Response language</span><select id="agentLanguage">${ttsLanguageCatalog.map(item=>'<option value="'+item.code+'" '+(item.code==="en"?"selected":"")+'>'+escapeHtml(item.name)+'</option>').join("")}</select></label>
            <section class="agent-models-section agent-field-wide" aria-labelledby="agentModelsHeading">
              <div class="agent-models-heading">
                <div><span class="agents-builder-kicker">MODEL CONFIGURATION</span><h3 id="agentModelsHeading">Models</h3><p>Choose the AI model for replies and the speech model for voice output. Free models load automatically.</p></div>
                <span class="agent-models-live"><i></i> LIVE CATALOG</span>
              </div>
              <div class="agent-models-grid">
                <label class="agent-field"><span>Conversation model</span><select id="agentChatModel"><option value="openrouter/free" selected>Auto · OpenRouter free routing</option></select><small>Free text models only · OpenRouter</small></label>
                <label class="agent-field"><span>Speech model</span><select id="agentSpeechModel"><option value="auto" selected>Auto · best available for language</option><option value="chatterbox">Chatterbox Multilingual</option><option value="svara">Svara TTS</option><option value="indicf5">AI4Bharat IndicF5</option></select><small>Free OpenRouter speech models are added automatically.</small></label>
              </div>
              <div class="agent-speech-model-options" id="agentSpeechModelOptions" hidden></div>
              <p class="agent-models-status" id="agentModelsStatus" role="status" aria-live="polite">Loading free OpenRouter models when the agent builder opens…</p>
            </section>

            <label class="agent-field agent-field-wide"><span>Reference voice sample · your recording or a voice you have permission to use</span><input id="agentVoiceSample" type="file" accept="audio/*"><small id="agentVoiceSampleName">Optional for Chatterbox; required for IndicF5 languages.</small></label><label class="agent-field agent-field-wide"><span><input id="agentVoiceConsent" type="checkbox"> I own this recording or have explicit permission to use this voice.</span></label>
            <label class="agent-field agent-field-wide" id="agentReferenceTextWrap" hidden><span>Exact transcript of the reference recording</span><textarea id="agentReferenceText" rows="3" placeholder="Write exactly what is spoken in your uploaded voice sample…"></textarea></label>
            <label class="agent-field agent-field-wide"><span>First message</span><input id="agentGreeting" maxlength="220" value="Hi! I’m your OpenVoice assistant. How can I help you today?" placeholder="What should the agent say first?"></label>
            <label class="agent-field agent-field-wide"><span>Agent instructions</span><textarea id="agentInstructions" rows="7" maxlength="4000" placeholder="Describe the agent's role, tone, rules and how it should respond...">You are a helpful, friendly assistant. Listen carefully, answer clearly, and ask one question at a time. If you do not know something, say so instead of guessing.</textarea><small>Be specific about the agent’s role, tone, boundaries and escalation rules.</small></label>
          </div>
          <div class="agents-builder-footer"><span>Drafts are saved in this browser only.</span><button class="primary-btn" type="button" data-action="agent-save">Save agent <span>↗</span></button></div>
        </div>
        <aside class="agents-builder-side">
          <div class="agent-test-head"><span class="agents-builder-kicker">LIVE PREVIEW</span><span class="agent-preview-pill"><i></i> LOCAL TEST</span></div>
          <div class="agent-preview-orb"><span class="agents-mini-orb"></span></div>
          <h3 id="agentPreviewName">My voice assistant</h3><p id="agentPreviewMeta">Natural model voice · English</p>
          <div class="agent-preview-greeting" id="agentPreviewGreeting">“Hi! I’m your OpenVoice assistant. How can I help you today?”</div>
          <div class="agent-test-log" id="agentTestLog" aria-live="polite"><div class="agent-test-message agent-test-bot">Your agent preview is ready. Send a message or use the microphone if your browser supports speech recognition.</div></div>
          <form class="agent-test-compose" id="agentTestForm"><input id="agentTestInput" maxlength="240" placeholder="Type a test message…" autocomplete="off" aria-label="Test message"><button type="submit" aria-label="Send test message">↑</button></form>
          <div class="agent-test-actions"><button type="button" data-action="agent-mic">♩ Talk to agent</button><button type="button" data-action="agent-speak-greeting">▶ Hear greeting</button></div>
          <p class="agent-preview-disclaimer">Connected workflow: OpenRouter generates the response; your selected speech model creates the spoken reply. Live streaming microphone transport is not enabled.</p>
        </aside>
      </section>
      <section class="agents-library-section"><div class="agents-library-heading"><div><span class="agents-builder-kicker">YOUR WORKSPACE</span><h2>Saved agents</h2></div><span>${drafts.length} saved</span></div><div class="agents-saved-grid">${cards||'<div class="agents-empty-card"><span>◎</span><b>No saved agents yet</b><p>Choose a template, configure your agent and save your first draft.</p></div>'}</div></section>
    `;
  }
  function escapeHtml(value){return String(value||"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]))}
  function initAgentsWorkspace(){
    ["agentName","agentVoice","agentLanguage","agentGreeting"].forEach(id=>$("#"+id)?.addEventListener("input",updateAgentPreview));
    $("#agentLanguage")?.addEventListener("change",()=>{updateAgentVoiceRequirements();updateAgentPreview();});
    $("#agentVoice")?.addEventListener("change",()=>{updateAgentVoiceRequirements();updateAgentPreview();});
    $("#agentVoiceSample")?.addEventListener("change",async e=>{
      const file=e.target.files?.[0];if(!file)return;
      try{
        state.agentReferenceAudioBase64=await readAudioDataUrl(file);
        state.agentReferenceAudioName=file.name;
        if($("#agentVoiceSampleName"))$("#agentVoiceSampleName").textContent=file.name+" · ready";
      }catch(error){e.target.value="";toast(error.message);}
    });
    $("#agentReferenceText")?.addEventListener("input",e=>state.agentReferenceText=e.target.value);
    $("#agentVoiceConsent")?.addEventListener("change",e=>state.agentVoiceConsent=e.target.checked);
    $("#agentTestForm")?.addEventListener("submit",e=>{e.preventDefault();sendAgentTestMessage()});
    updateAgentPreview();updateAgentVoiceRequirements();
    loadOpenRouterAgentModels();
    loadOpenRouterSpeechModels();
  }
  function updateAgentModelsStatus(){
    const status=$("#agentModelsStatus")||$("#agentsChatModelStatus");
    if(!status)return;
    const chatCount=state.agentChatModels.length;
    const speechCount=state.ttsOpenRouterModels.length;
    const chatLabel=state.agentChatModelsLoaded?chatCount+" free AI models":"AI model list loading";
    const speechLabel=state.ttsOpenRouterLoaded?speechCount+" free speech models":"speech model list loading";
    const errors=[state.agentModelsError,state.ttsOpenRouterError].filter(Boolean);
    status.textContent=chatLabel+" · "+speechLabel+" loaded automatically."+(errors.length?" "+errors.join(" "):"");
  }
  async function loadOpenRouterAgentModels(){
    if(state.agentChatModelsLoaded||state.agentChatModelsLoading)return;
    state.agentChatModelsLoading=true;
    const status=$("#agentModelsStatus")||$("#agentsChatModelStatus");
    if(status)status.textContent="Fetching verified-free OpenRouter chat models…";
    try{
      const user=firebaseAuth?.currentUser;
      if(!user)throw new Error("Sign in to load your free OpenRouter models.");
      if(!OPENVOICE_API_BASE)throw new Error("The Render backend URL is not configured.");
      const token=await user.getIdToken();
      const response=await fetch(OPENVOICE_API_BASE+"/api/v1/agents/models",{
        headers:{Authorization:"Bearer "+token},
        signal:AbortSignal.timeout(25000)
      });
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.message||"Free OpenRouter chat models could not be loaded.");
      state.agentChatModels=Array.isArray(data.models)?data.models.filter(model=>model.isFree===true):[];
      state.agentChatModelsLoaded=true;
      state.agentModelsError="";
      syncAgentChatModelOptions();
      updateAgentModelsStatus();
    }catch(error){
      state.agentModelsError=error.message||"Could not load OpenRouter models.";
      state.agentChatModelsLoaded=true;
      updateAgentModelsStatus();
    }finally{
      state.agentChatModelsLoading=false;
    }
  }
  function syncAgentChatModelOptions(){
    const select=$("#agentChatModel");
    if(!select)return;
    const current=state.agentChatModelId||"openrouter/free";
    select.innerHTML='<option value="openrouter/free">Auto · OpenRouter free routing</option>'+
      (state.agentChatModels.length?'<optgroup label="Verified free chat models">'+state.agentChatModels.map(model=>'<option value="'+escapeHtml(model.id)+'">'+escapeHtml(model.name)+' · FREE</option>').join("")+'</optgroup>':'');
    if(current!=="openrouter/free"&&state.agentChatModels.some(model=>model.id===current))select.value=current;
    else {state.agentChatModelId="openrouter/free";select.value="openrouter/free";}
    select.dispatchEvent(new Event("change",{bubbles:true}));
    enhanceCompactSelects(select.parentElement||select);
  }
  function syncAgentSpeechModelOptions(){
    const select=$("#agentSpeechModel");
    if(!select)return;
    const current=state.agentSpeechModelId||"auto";
    const base='<option value="auto">Auto · best available for language</option>'+
      '<option value="chatterbox">Chatterbox Multilingual</option>'+
      '<option value="svara">Svara TTS</option>'+
      '<option value="indicf5">AI4Bharat IndicF5</option>';
    const models=(state.ttsOpenRouterModels||[]).filter(model=>model.isFree===true&&openRouterPricingStatus(model)==="free");
    select.innerHTML=base+(models.length?'<optgroup label="OpenRouter · verified free speech models">'+models.map(model=>'<option value="openrouter:'+escapeHtml(model.id)+'">'+escapeHtml(model.name)+' · FREE</option>').join("")+'</optgroup>':'');
    if(current.startsWith("openrouter:")&&models.some(model=>"openrouter:"+model.id===current))select.value=current;
    else if(["auto","chatterbox","svara","indicf5"].includes(current))select.value=current;
    else {state.agentSpeechModelId="auto";select.value="auto";}
    state.agentSpeechModelId=select.value;
    state.agentOpenRouterModelId=select.value.startsWith("openrouter:")?select.value.slice(10):"";
    select.dispatchEvent(new Event("change",{bubbles:true}));
    enhanceCompactSelects(select.parentElement||select);
  }
  function updateAgentVoiceRequirements(){
    const code=$("#agentLanguage")?.value||"en";
    const info=ttsLanguageCatalog.find(item=>item.code===code)||ttsLanguageCatalog[4];
    const voiceSelect=$("#agentVoice");
    const speechSelect=$("#agentSpeechModel");
    const speechChoice=speechSelect?.value&&speechSelect.value!=="auto"
      ?speechSelect.value
      :state.agentSpeechModelId||speechSelect?.value||"auto";
    state.agentSpeechModelId=speechChoice;
    const openRouter=speechChoice.startsWith("openrouter:");
    const provider=openRouter?"openrouter":speechChoice==="auto"
      ?(info.providers.includes("svara")?"svara":info.providers.includes("chatterbox")?"chatterbox":"indicf5")
      :speechChoice;
    const hasSvara=provider==="svara";
    const canReference=provider==="chatterbox"||provider==="indicf5";
    if(voiceSelect){
      const options=[...voiceSelect.options];
      options.filter(option=>option.value==="Female"||option.value==="Male").forEach(option=>option.disabled=!hasSvara);
      const referenceOption=options.find(option=>option.value==="reference");
      if(referenceOption)referenceOption.disabled=!canReference;
      const defaultOption=options.find(option=>option.value==="default");
      if(defaultOption)defaultOption.disabled=provider==="indicf5";
      if(!hasSvara&&voiceSelect.value!=="reference")voiceSelect.value=provider==="indicf5"?"reference":"default";
      if(hasSvara&&!["Female","Male"].includes(voiceSelect.value))voiceSelect.value="Female";
      if(voiceSelect.selectedOptions[0]?.disabled)voiceSelect.value=hasSvara?"Female":canReference?"reference":"default";
    }
    const reference=voiceSelect?.value==="reference";
    const transcript=$("#agentReferenceTextWrap");
    if(transcript)transcript.hidden=!(reference&&provider==="indicf5");
    const help=$("#agentVoiceSampleName");
    if(help&&!state.agentReferenceAudioName){
      help.textContent=provider==="openrouter"
        ?"Choose a published voice in Models below."
        :provider==="indicf5"
          ?"IndicF5 requires your permitted voice recording, transcript and consent."
          :provider==="svara"
            ?"Svara includes built-in Male/Female speaker styles."
            :reference
              ?"Upload a recording you own or have permission to use."
              :"Chatterbox uses its built-in speaker; a permitted reference recording is optional.";
    }
    renderAgentSpeechModelOptions();
  }
  function renderAgentSpeechModelOptions(){
    const container=$("#agentSpeechModelOptions");
    const choice=$("#agentSpeechModel")?.value||state.agentSpeechModelId||"auto";
    const openRouter=choice.startsWith("openrouter:");
    if(!container)return;
    const models=(state.ttsOpenRouterModels||[]).filter(model=>model.isFree===true&&openRouterPricingStatus(model)==="free");
    const modelId=openRouter?choice.slice(10):"";
    const selectedModel=models.find(model=>model.id===modelId)||null;
    container.hidden=!openRouter;
    if(!openRouter){container.innerHTML="";return;}
    if(!state.ttsOpenRouterLoaded){
      container.innerHTML='<small>Loading verified-free OpenRouter speech voices…</small>';
      loadOpenRouterSpeechModels();
      return;
    }
    if(!selectedModel){
      container.innerHTML='<small>No verified-free OpenRouter speech model is currently available. Choose Auto, Chatterbox, Svara or IndicF5.</small>';
      return;
    }
    const voices=Array.isArray(selectedModel.voices)?selectedModel.voices:[];
    const formats=Array.isArray(selectedModel.formats)&&selectedModel.formats.length?selectedModel.formats:["mp3"];
    if(voices.length&&!voices.includes(state.agentOpenRouterVoiceName))state.agentOpenRouterVoiceName=voices[0];
    if(!voices.length)state.agentOpenRouterVoiceName="";
    if(!formats.includes(state.agentOpenRouterFormat))state.agentOpenRouterFormat=formats.includes("mp3")?"mp3":formats.includes("wav")?"wav":formats[0];
    const query=(state.agentOpenRouterVoiceSearch||"").trim().toLowerCase();
    const shownVoices=voices.filter(voice=>!query||voice.toLowerCase().includes(query));
    container.innerHTML=
      '<div class="agent-speech-model-inline">'+
        '<div><span class="agent-model-subtitle">VOICE OPTIONS</span><p>'+(selectedModel.voiceCount||voices.length)+' published voice options · '+escapeHtml((selectedModel.providers||[]).join(" · ")||"OpenRouter")+'</p></div>'+
        (voices.length
          ?'<label class="agent-field"><span>Search voice IDs</span><input class="input" id="agentOpenRouterVoiceSearch" type="search" value="'+escapeHtml(state.agentOpenRouterVoiceSearch)+'" placeholder="Search voice names or IDs"><select class="select" id="agentOpenRouterVoice">'+shownVoices.map(voice=>'<option value="'+escapeHtml(voice)+'" '+(voice===state.agentOpenRouterVoiceName?"selected":"")+'>'+escapeHtml(voice)+'</option>').join("")+'</select></label>'
          :'<p class="agent-model-inline-note">'+(selectedModel.voiceMode==="prompt"?"This speech model uses prompt-driven voice direction. Add delivery instructions to your script.":"This model does not publish preset voice IDs; its provider default is used.")+'</p>')+
        '<label class="agent-field"><span>Audio format</span><select class="select" id="agentOpenRouterFormat">'+formats.map(format=>'<option value="'+escapeHtml(format)+'" '+(format===state.agentOpenRouterFormat?"selected":"")+'>'+escapeHtml(format.toUpperCase())+'</option>').join("")+'</select></label>'+
      '</div>';
    $("#agentOpenRouterVoiceSearch")?.addEventListener("input",event=>{
      state.agentOpenRouterVoiceSearch=event.target.value;
      const value=state.agentOpenRouterVoiceSearch.trim().toLowerCase();
      const voiceSelect=$("#agentOpenRouterVoice");
      [...(voiceSelect?.options||[])].forEach(option=>{option.hidden=!!value&&!option.value.toLowerCase().includes(value);});
    });
    $("#agentOpenRouterVoice")?.addEventListener("change",event=>{
      state.agentOpenRouterVoiceName=event.target.value;
      updateAgentPreview();
    });
    $("#agentOpenRouterFormat")?.addEventListener("change",event=>state.agentOpenRouterFormat=event.target.value);
    enhanceCompactSelects(container);
  }
  function languageName(code){return ttsLanguageCatalog.find(item=>item.code===code)?.name||code||"English";}
  function updateAgentPreview(){
    const name=$("#agentName")?.value.trim()||"My voice assistant",choice=$("#agentVoice")?.value||"default";
    const selectedSpeech=state.agentSpeechModelId||"auto";
    const selectedModel=state.ttsOpenRouterModels.find(item=>item.id===state.agentOpenRouterModelId);
    const voice=choice==="reference"?"Your reference voice":choice==="Male"?"Male Svara voice":choice==="Female"?"Female Svara voice":"Natural model default";
    const speechLabel=selectedSpeech.startsWith("openrouter:")?(selectedModel?.name||"OpenRouter free speech"):selectedSpeech==="auto"?"Auto speech":selectedSpeech;
    const chatModelLabel=state.agentChatModelId==="openrouter/free"?"Auto free AI":(state.agentChatModels.find(item=>item.id===state.agentChatModelId)?.name||state.agentChatModelId);
    const language=$("#agentLanguage")?.value||"en",greeting=$("#agentGreeting")?.value.trim()||"Hello!";
    if($("#agentPreviewName"))$("#agentPreviewName").textContent=name;
    if($("#agentPreviewMeta"))$("#agentPreviewMeta").textContent=voice+" · "+speechLabel+" · "+chatModelLabel+" · "+languageName(language);
    if($("#agentPreviewGreeting"))$("#agentPreviewGreeting").textContent="“"+greeting+"”";
  }
  function applyAgentTemplate(key){
    const t=agentTemplates[key];if(!t)return;
    $("#agentName").value=t.name;$("#agentVoice").value=t.voice||"Female";$("#agentLanguage").value=t.language;$("#agentGreeting").value=t.greeting;$("#agentInstructions").value=t.instructions;updateAgentVoiceRequirements();updateAgentPreview();
    toast("Template loaded. Customize it and save your agent.");
  }
  function saveAgentDraft(){
    const agent={name:$("#agentName")?.value.trim()||"Untitled agent",voice:$("#agentVoice")?.value||"default",chatModel:state.agentChatModelId||"openrouter/free",speechModelSelection:state.agentSpeechModelId||"auto",speechModel:state.agentOpenRouterModelId||"",speechVoice:state.agentOpenRouterVoiceName||"",speechFormat:state.agentOpenRouterFormat||"mp3",language:$("#agentLanguage")?.value||"en",greeting:$("#agentGreeting")?.value.trim()||"Hello!",instructions:$("#agentInstructions")?.value.trim()||"",updatedAt:new Date().toISOString()};
    if(!agent.instructions){toast("Add instructions before saving.");return}
    const drafts=readAgentDrafts();const existing=drafts.findIndex(a=>a.name.toLowerCase()===agent.name.toLowerCase());
    if(existing>=0)drafts[existing]=agent;else drafts.unshift(agent);
    try{localStorage.setItem("ovl-agent-drafts",JSON.stringify(drafts.slice(0,20)));toast("Agent draft saved in this browser.");render()}catch(_){toast("Could not save this draft in browser storage.")}
  }
  function loadAgentDraft(index){
    const a=readAgentDrafts()[index];if(!a)return;
    $("#agentName").value=a.name;$("#agentVoice").value=["default","Female","Male","reference"].includes(a.voice)?a.voice:"default";
    state.agentChatModelId=a.chatModel||"openrouter/free";
    state.agentSpeechModelId=a.speechModelSelection||(a.voice==="openrouter"&&a.speechModel?"openrouter:"+a.speechModel:"auto");
    state.agentOpenRouterModelId=state.agentSpeechModelId.startsWith("openrouter:")?state.agentSpeechModelId.slice(10):"";
    state.agentOpenRouterVoiceName=a.speechVoice||"";
    state.agentOpenRouterFormat=a.speechFormat||"mp3";
    if($("#agentChatModel")){
      const chatSelect=$("#agentChatModel");
      if(state.agentChatModelId!=="openrouter/free"&&!chatSelect.querySelector('option[value="'+CSS.escape(state.agentChatModelId)+'"]')&&!state.agentChatModelsLoaded){
        const pending=document.createElement("option");pending.value=state.agentChatModelId;pending.textContent="Saved model · checking free availability…";chatSelect.append(pending);
      }
      if([...chatSelect.options].some(option=>option.value===state.agentChatModelId))chatSelect.value=state.agentChatModelId;
    }
    if($("#agentSpeechModel")){
      const speechSelect=$("#agentSpeechModel");
      if(state.agentSpeechModelId.startsWith("openrouter:")&&!speechSelect.querySelector('option[value="'+CSS.escape(state.agentSpeechModelId)+'"]')&&!state.ttsOpenRouterLoaded){
        const pending=document.createElement("option");pending.value=state.agentSpeechModelId;pending.textContent="Saved free speech model · checking availability…";speechSelect.append(pending);
      }
      if([...speechSelect.options].some(option=>option.value===state.agentSpeechModelId))speechSelect.value=state.agentSpeechModelId;
    }
    $("#agentLanguage").value=ttsLanguageCatalog.some(item=>item.code===a.language)?a.language:(ttsLanguageCatalog.find(item=>item.name===a.language)?.code||"en");$("#agentGreeting").value=a.greeting;$("#agentInstructions").value=a.instructions;updateAgentVoiceRequirements();updateAgentPreview();toast("Agent draft loaded.");
  }
  async function sendAgentTestMessage(){
    const input=$("#agentTestInput"),log=$("#agentTestLog"),message=input?.value.trim();if(!message||!log)return;
    const user=document.createElement("div");user.className="agent-test-message agent-test-user";user.textContent=message;log.appendChild(user);input.value="";
    const reply=document.createElement("div");reply.className="agent-test-message agent-test-bot";reply.textContent="Thinking with OpenRouter…";log.appendChild(reply);log.scrollTop=log.scrollHeight;
    const language=$("#agentLanguage")?.value||"en";
    const agent={name:$("#agentName")?.value.trim()||"My voice assistant",greeting:$("#agentGreeting")?.value.trim()||"Hello!",instructions:$("#agentInstructions")?.value.trim()||""};
    try{
      activeAgentSession=null;await ensureAgentSession(agent);
      const history=state.agentTestConversation.slice(-20);
      const data=await openVoiceApi("/api/v1/agents/chat",{message,agent,sessionId:activeAgentSession,language:languageName(language),history,model:state.agentChatModelId||"openrouter/free"});
      state.agentTestConversation.push({role:"user",content:message},{role:"assistant",content:data.reply});
      reply.textContent=data.reply;
      const selectedSpeech=state.agentSpeechModelId||"auto";
      const openRouterSpeech=selectedSpeech.startsWith("openrouter:");
      const voiceMode=$("#agentVoice")?.value==="reference"?"reference":openRouterSpeech?"openrouter":"default";
      const speechProvider=["chatterbox","svara","indicf5"].includes(selectedSpeech)?selectedSpeech:"";
      await attachAgentSpeech(reply,data.reply,language,state.agentReferenceAudioBase64,state.agentReferenceText,state.agentVoiceConsent,$("#agentVoice")?.value==="Male"?"Male":"Female","neutral",voiceMode,{
        provider:speechProvider,model:openRouterSpeech?selectedSpeech.slice(10):"",voice:state.agentOpenRouterVoiceName,responseFormat:state.agentOpenRouterFormat
      });
    }catch(error){reply.textContent=error.message||"The backend could not answer. Please try again.";}
    log.scrollTop=log.scrollHeight;
  }
  async function speakAgentText(text){
    const target=document.querySelector(".agent-test-actions");
    if(!target){toast("Open the agent builder to play its greeting.");return}
    const voiceMode=$("#agentVoice")?.value||"default";
    await attachAgentSpeech(target,text,$("#agentLanguage")?.value||"en",state.agentReferenceAudioBase64,state.agentReferenceText,state.agentVoiceConsent,$("#agentVoice")?.value==="Male"?"Male":"Female","neutral",voiceMode,{
      model:state.agentOpenRouterModelId,voice:state.agentOpenRouterVoiceName,responseFormat:state.agentOpenRouterFormat
    });
  }
  function startAgentRecognition(){
    const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Recognition){toast("Speech recognition is not available in this browser. Type a message to test instead.");return}
    const recognition=new Recognition();const code=$("#agentLanguage")?.value||"en";recognition.lang=({ta:"ta-IN",hi:"hi-IN",te:"te-IN",ml:"ml-IN",kn:"kn-IN",bn:"bn-IN",mr:"mr-IN"}[code]||"en-IN");recognition.interimResults=false;recognition.maxAlternatives=1;
    toast("Listening… speak after the microphone prompt.");
    recognition.onresult=e=>{const input=$("#agentTestInput");if(input)input.value=e.results[0][0].transcript;sendAgentTestMessage()};
    recognition.onerror=()=>toast("Microphone recognition failed. Check browser permission and try again.");
    recognition.start();
  }

  function mediaStudioPage() {
    return `
      ${pageHeading("HIGGSFIELD CREATIVE WORKSPACE","Image & video studio","Create campaign visuals, product imagery and cinematic video concepts alongside your voice workflow.",'<button class="secondary-btn" data-action="media-connect">Connect generation</button>')}
      <section class="media-studio-shell">
        <div class="media-studio-heading"><div><span class="media-kicker">OPENVOICE VISUAL LAB</span><h2>From a thought to a <em>visual story.</em></h2><p>Shape the brief, choose a format and prepare a generation. Your creative controls are ready; live generation activates after secure server setup.</p></div><div class="media-provider-pill"><i></i><span><b>HIGGSFIELD</b><small>Provider connection pending</small></span></div></div>
        <div class="media-workspace-grid">
          <section class="media-controls-card">
            <div class="media-mode-switch" role="tablist" aria-label="Media type"><button class="active" data-media-mode="image" role="tab" aria-selected="true">▧ &nbsp; Image</button><button data-media-mode="video" role="tab" aria-selected="false">▶ &nbsp; Video</button></div>
            <label class="media-field-label" for="mediaPrompt">Describe your idea <span>Be specific</span></label>
            <textarea id="mediaPrompt" class="media-prompt" maxlength="1800" placeholder="A premium product campaign with soft studio lighting, elegant composition and a cinematic atmosphere…"></textarea>
            <div class="media-preset-row"><button type="button" data-media-preset="product">Product campaign</button><button type="button" data-media-preset="editorial">Editorial</button><button type="button" data-media-preset="cinematic">Cinematic</button></div>
            <div class="media-field-label">Canvas ratio</div>
            <div class="media-ratio-grid"><button class="active" data-media-ratio="16:9">16:9 <small>Landscape</small></button><button data-media-ratio="1:1">1:1 <small>Square</small></button><button data-media-ratio="9:16">9:16 <small>Portrait</small></button><button data-media-ratio="4:5">4:5 <small>Social</small></button></div>
            <div class="media-options-row"><label>Visual direction<select id="mediaStyle" class="select"><option>Premium minimal</option><option>Cinematic commercial</option><option>Editorial photography</option><option>Dreamlike 3D</option><option>Product advertising</option></select></label><label id="mediaDurationWrap" hidden>Clip length<select id="mediaDuration" class="select"><option>5 seconds</option><option>8 seconds</option><option>10 seconds</option></select></label></div>
            <label class="media-upload-zone" for="mediaReference"><span>＋</span><b>Add a reference image or video</b><small>Optional · choose a file from your device</small><input id="mediaReference" type="file" accept="image/*,video/*"></label>
            <div class="media-generate-row"><div><b>Ready to create?</b><small>No credits are used in preview mode.</small></div><button class="primary-btn" data-action="media-generate">Prepare generation <span>✦</span></button></div>
            <p class="media-security-note"><span>♢</span> Higgsfield API key stays server-side. Generation is disabled until a secure backend is connected.</p>
          </section>
          <section class="media-preview-card">
            <div class="media-preview-top"><div><span class="media-kicker">CREATIVE CANVAS</span><b id="mediaCanvasTitle">Image concept</b></div><span class="media-preview-badge">VISUAL PREVIEW</span></div>
            <div class="media-preview-art" id="mediaPreviewArt"><div class="media-art-orbit orbit-one"></div><div class="media-art-orbit orbit-two"></div><div class="media-art-core"></div><div class="media-art-caption"><small>OPENVOICE / VISUAL LAB</small><strong>Make an idea<br><em>impossible to ignore.</em></strong></div></div>
            <div class="media-preview-meta"><div><small>OUTPUT</small><b id="mediaOutputType">Image · 16:9</b></div><div><small>STYLE</small><b id="mediaOutputStyle">Premium minimal</b></div><div><small>STATUS</small><b><i></i> Preview only</b></div></div>
            <div class="media-gallery-head"><b>Creative directions</b><span>Explore a starting point</span></div>
            <div class="media-direction-grid"><button class="media-direction direction-amber" data-media-preset="editorial"><span>01 / EDITORIAL</span><b>Warm, tactile<br>storytelling</b></button><button class="media-direction direction-blue" data-media-preset="cinematic"><span>02 / CINEMATIC</span><b>Light in<br>motion</b></button><button class="media-direction direction-mint" data-media-preset="product"><span>03 / PRODUCT</span><b>Objects with<br>presence</b></button></div>
          </section>
        </div>
      </section>
      <section class="media-capabilities"><div><span class="media-kicker">ONE CREATIVE WORKSPACE</span><h2>More than a prompt box.</h2></div><div class="media-capability-grid"><article><span>01</span><b>Campaign imagery</b><p>Build polished product shots, brand visuals and social-ready creative directions.</p></article><article><span>02</span><b>Cinematic video</b><p>Prepare text-to-video and image-to-video concepts with clear creative controls.</p></article><article><span>03</span><b>Voice meets visuals</b><p>Bring your visual concepts into the same workspace as voiceovers and localization.</p></article></div></section>`;
  }

  function updateAgentChatVoiceChoices(){
    const select=$("#agentChatVoiceType");
    if(!select)return;
    const language=$("#agentChatLanguage")?.value||state.agentChatLanguage||"en";
    const info=ttsLanguageCatalog.find(item=>item.code===language)||ttsLanguageCatalog[4];
    const speechChoice=state.agentSpeechModelId||"auto";
    const provider=speechChoice.startsWith("openrouter:")?"openrouter":speechChoice==="auto"
      ?(info.providers.includes("svara")?"svara":info.providers.includes("chatterbox")?"chatterbox":"indicf5")
      :speechChoice;
    const hasSvara=provider==="svara";
    const hasBuiltIn=provider==="chatterbox"||provider==="svara"||provider==="openrouter";
    const hasReference=provider==="indicf5"||provider==="chatterbox";
    [...select.options].forEach(option=>{
      if(option.value==="default")option.disabled=!hasBuiltIn;
      if(option.value==="Female"||option.value==="Male")option.disabled=!hasSvara;
      if(option.value==="reference")option.disabled=!hasReference;
    });
    let choice=state.agentChatVoiceType||"default";
    const wanted=[...select.options].find(option=>option.value===choice);
    if(!wanted||wanted.disabled)choice=hasSvara?"Female":hasBuiltIn?"default":"reference";
    select.value=choice;
    state.agentChatVoiceType=choice;
    if(!select.dataset.openVoiceBound){
      select.dataset.openVoiceBound="true";
      select.addEventListener("change",event=>{state.agentChatVoiceType=event.target.value;updateAgentChatVoiceChoices();});
    }
    const transcript=$("#agentChatReferenceTextWrap");
    if(transcript)transcript.hidden=!(choice==="reference"&&provider==="indicf5");
    const sampleName=$("#agentChatVoiceSampleName");
    if(sampleName&&!state.agentChatReferenceAudioName)sampleName.textContent=choice==="reference"
      ?(provider==="indicf5"?"Reference recording + exact transcript required":"Reference recording required")
      :hasSvara?"Svara Male/Female voice style"
        :provider==="openrouter"?"Choose a free OpenRouter voice in Models."
          :"Built-in model voice; optional reference styling";
  }

  let openCompactSelect = null;
  function closeCompactSelect(){
    if(!openCompactSelect)return;
    openCompactSelect.panel.remove();
    openCompactSelect.button.setAttribute("aria-expanded","false");
    openCompactSelect=null;
  }
  function enhanceCompactSelects(root=document){
    root.querySelectorAll("select:not([data-compact-select]):not([multiple]):not([size])").forEach(select=>{
      if(!select.options.length)return;
      select.dataset.compactSelect="true";
      const wrapper=document.createElement("div");
      wrapper.className="ovl-compact-select";
      const button=document.createElement("button");
      button.type="button";button.className="ovl-compact-select-trigger";
      button.setAttribute("aria-haspopup","listbox");button.setAttribute("aria-expanded","false");
      const label=document.createElement("span");label.className="ovl-compact-select-value";
      const chevron=document.createElement("span");chevron.className="ovl-compact-select-chevron";chevron.textContent="⌄";
      button.append(label,chevron);
      const originalParent=select.parentNode;
      originalParent.insertBefore(wrapper,select);
      wrapper.append(button,select);
      select.classList.add("ovl-compact-select-source");
      const syncLabel=()=>{const option=select.options[select.selectedIndex];label.textContent=option?.textContent?.trim()||"Choose an option";button.disabled=select.disabled;button.setAttribute("aria-label",label.textContent);};
      const open=()=>{
        if(select.disabled)return;
        if(openCompactSelect?.select===select){closeCompactSelect();return}
        closeCompactSelect();
        const panel=document.createElement("div");panel.className="ovl-compact-select-panel";panel.setAttribute("role","listbox");
        const options=[...select.options].map(option=>{
          const item=document.createElement("button");item.type="button";item.className="ovl-compact-select-option";
          item.textContent=option.textContent.trim();item.disabled=option.disabled||option.parentElement?.disabled||!option.value;
          item.setAttribute("role","option");item.setAttribute("aria-selected",String(option.value===select.value));
          if(option.value===select.value)item.classList.add("is-selected");
          item.addEventListener("click",()=>{
            if(item.disabled)return;
            select.value=option.value;
            select.dispatchEvent(new Event("change",{bubbles:true}));
            syncLabel();closeCompactSelect();button.focus();
          });
          return item;
        });
        const needsSearch=options.length>9;
        if(needsSearch){
          const search=document.createElement("input");search.type="search";search.className="ovl-compact-select-search";search.placeholder="Search options…";search.setAttribute("aria-label","Search options");
          search.addEventListener("input",()=>options.forEach((item,index)=>{item.hidden=!item.textContent.toLowerCase().includes(search.value.toLowerCase())}));
          panel.append(search);
        }
        const list=document.createElement("div");list.className="ovl-compact-select-list";
        options.forEach(item=>list.append(item));panel.append(list);
        wrapper.append(panel);openCompactSelect={select,panel,button};
        button.setAttribute("aria-expanded","true");
        const selected=panel.querySelector(".is-selected");if(selected)selected.scrollIntoView({block:"nearest"});
        if(needsSearch)panel.querySelector("input")?.focus();
      };
      button.addEventListener("click",open);
      select.addEventListener("change",syncLabel);
      syncLabel();
    });
  }
  document.addEventListener("pointerdown",event=>{
    if(openCompactSelect&&!event.target.closest(".ovl-compact-select"))closeCompactSelect();
  });
  document.addEventListener("keydown",event=>{
    if(event.key!=="Escape")return;
    closeCompactSelect();
    const menu=$("#homePromptModeMenu");
    if(menu&&!menu.hidden){menu.hidden=true;$("[data-home-mode-toggle]")?.setAttribute("aria-expanded","false");}
  });
  let neoMotionObserver = null;
  function initNeoMotion() {
    const roots = [document.querySelector(".neo-brutal-home"), document.querySelector("body.workspace-home-screen")].filter(Boolean);
    if (!roots.length || !("IntersectionObserver" in window)) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    if (!neoMotionObserver) {
      neoMotionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("neo-motion-visible");
          neoMotionObserver.unobserve(entry.target);
        });
      }, {threshold:0.12,rootMargin:"0px 0px -36px 0px"});
    }
    const selectors = ".section-intro,.product-panel.active,.agents-feature-card,.api-feature-card,.capability-card,.price-card,.faq-list details,.closing-cta,.ovl-home-intro,.ovl-promo-card,.ovl-home-library,.ovl-quickstart-card";
    roots.forEach(root => root.querySelectorAll(selectors).forEach((element,index) => {
      if (element.dataset.neoMotionReady) return;
      element.dataset.neoMotionReady = "true";
      element.classList.add("neo-motion-ready");
      element.style.setProperty("--neo-motion-delay",Math.min(index%5,4)*55+"ms");
      neoMotionObserver.observe(element);
    }));
  }

  let memberIdCardPending=false;
  function maybeShowMemberIdCard(){
    if(memberIdCardPending||!isProtectedPage(state.page))return;
    let raw="";try{raw=sessionStorage.getItem("ovl-member-id-card")||"";}catch(_){}
    if(!raw)return;
    let payload=null;try{payload=JSON.parse(raw);}catch(_){}
    const user=authUser||firebaseAuth?.currentUser||null;
    if(!payload||!user||payload.uid!==user.uid)return;
    try{sessionStorage.removeItem("ovl-member-id-card");}catch(_){}
    memberIdCardPending=true;
    window.requestAnimationFrame(()=>presentMemberIdCard(user,payload.variant==="new"));
  }
  function presentMemberIdCard(user,isNewMember){
    const name=String(user?.displayName||user?.email?.split("@")[0]||"OpenVoice Member").trim();
    const email=String(user?.email||"—");
    const joinedDate=user?.metadata?.creationTime?new Date(user.metadata.creationTime):new Date();
    const joined=Number.isNaN(joinedDate.getTime())?"—":new Intl.DateTimeFormat("en-IN",{day:"2-digit",month:"short",year:"numeric"}).format(joinedDate);
    const issuedYear=joinedDate.getFullYear()||new Date().getFullYear();
    const memberId="OVL-"+String(user?.uid||"member").slice(-8).toUpperCase();
    const root=document.createElement("div");
    root.className="ovl-member-intro-overlay "+(isNewMember?"is-first-join":"is-returning");
    root.id="ovlMemberIntroOverlay";root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-label","Your OpenVoice Labs member ID card");
    root.innerHTML='<div class="ovl-id-card-stage"><div class="ovl-id-create-status" id="ovlIdCreateStatus"><span class="ovl-id-status-dot"></span><span>'+(isNewMember?"CREATING YOUR OPENVOICE ID":"WELCOME BACK · YOUR MEMBER ID")+'</span></div>'+
      '<article class="ovl-member-id-card" role="button" tabindex="0" aria-label="Tap the ID card to enter your studio"><div class="ovl-id-card-top"><span class="ovl-id-brand"><img src="/openvoicelabs-icon-64.png" alt=""><b>OpenVoice<span>Labs</span></b></span><span class="ovl-id-card-type">MEMBER IDENTITY<br><strong>'+issuedYear+' / OVL</strong></span></div>'+
      '<div class="ovl-id-card-main"><div class="ovl-id-avatar">'+escapeHtml(name.charAt(0).toUpperCase())+'</div><div class="ovl-id-member-copy"><small>MEMBER NAME</small><h2>'+escapeHtml(name)+'</h2><span>'+escapeHtml(email)+'</span></div></div>'+
      '<div class="ovl-id-card-details"><div><small>DATE OF JOIN</small><b>'+escapeHtml(joined)+'</b></div><div><small>MEMBER ID</small><b>'+escapeHtml(memberId)+'</b></div><div><small>MEMBERSHIP</small><b>CREATOR · FREE</b></div></div>'+
      '<div class="ovl-id-card-footer"><span>MAKE SOMETHING PEOPLE CAN HEAR.</span><b>IDENTITY VERIFIED <i>✳</i></b></div><div class="ovl-id-card-scan"></div></article>'+
      '<div class="ovl-id-created-caption" id="ovlIdCreatedCaption">'+(isNewMember?"YOUR ID CARD IS READY":"YOUR OPENVOICE ID")+'</div><div class="ovl-id-create-progress"><i></i></div><div class="ovl-id-tap-hint" aria-hidden="true"><span class="ovl-id-tap-hand">☝</span><span>TAP THE ID CARD</span></div></div>';
    document.body.appendChild(root);
    const status=root.querySelector("#ovlIdCreateStatus"),caption=root.querySelector("#ovlIdCreatedCaption");
    const card=root.querySelector(".ovl-member-id-card");
    const enterStudio=()=>{
      if(!root.isConnected||!root.classList.contains("is-ready")||root.dataset.dismissRequested==="true")return;
      root.dataset.dismissRequested="true";
      root.classList.add("is-exiting");
      window.setTimeout(()=>{root.remove();memberIdCardPending=false;navigate("apphome",{replace:true});},520);
    };
    card?.addEventListener("click",enterStudio);
    card?.addEventListener("keydown",event=>{
      if(event.key==="Enter"||event.key===" "){event.preventDefault();enterStudio();}
    });
    if(isNewMember){
      window.setTimeout(()=>{
        if(!root.isConnected)return;
        root.classList.add("is-ready");
        if(status)status.innerHTML='<span class="ovl-id-status-dot"></span><span>YOUR MEMBER ID HAS BEEN CREATED</span>';
        if(caption)caption.textContent="YOUR ID CARD IS READY";
      },1750);
    }else{
      root.classList.add("is-ready");
    }
  }

  function render() {
    document.body.classList.toggle("marketing-home",state.page==="home");
    document.body.classList.toggle("auth-screen",state.page==="signin"||state.page==="signup");
    document.body.classList.toggle("workspace-screen",isProtectedPage(state.page));
    document.body.classList.toggle("workspace-home-screen",state.page==="apphome");
    document.body.classList.toggle("speech-recognition-screen",state.page==="transcribe");
    const pages={signin:authPage,signup:authPage,home:homePage,apphome:appHomePage,apps:appsPage,studio:()=>workspacePage("studio"),text:textPage,dialogue:()=>workspacePage("dialogue"),dubbing:dubbingPage,soundfx:()=>workspacePage("soundfx"),music:()=>workspacePage("music"),changer:()=>uploadPage("changer"),transcribe:()=>uploadPage("transcribe"),isolator:()=>uploadPage("isolator"),voicedesign:()=>workspacePage("voicedesign"),clone:()=>workspacePage("clone"),voices:voicesPage,myvoices:myVoicesPage,agents:agentsWorkspacePage,projects:projectsPage,api:()=>workspacePage("api"),usage:()=>workspacePage("usage"),settings:()=>workspacePage("settings"),media:mediaStudioPage,align:()=>workspacePage("align"),remix:()=>workspacePage("remix"),pronunciation:()=>workspacePage("pronunciation"),realtime:()=>workspacePage("realtime"),audionative:()=>workspacePage("audionative")};
    let content=(pages[state.page]||homePage)();
    const appPage=isProtectedPage(state.page);
    if(state.ttsHandoffAudioBlob&&["dubbing","changer","transcribe","isolator"].includes(state.page)){
      content='<section class="tts-handoff-banner"><div class="tts-handoff-icon">'+ttsIcon("waveform",20)+'</div><div class="tts-handoff-copy"><strong>Voiceover attached</strong><span>'+escapeHtml(state.ttsHandoffAudioName||"Generated audio")+' · Ready to use in this workflow</span><audio controls preload="none" src="'+escapeHtml(state.ttsHandoffAudioUrl||"")+'"></audio></div><button type="button" data-action="tts-clear-handoff" aria-label="Remove attached audio">'+ttsIcon("close",16)+'</button></section>'+content;
    }
    $("#pageContent").innerHTML=appPage?appShell(content):content;
    initNeoMotion();
    maybeShowMemberIdCard();
    const agentChatLanguage=$("#agentChatLanguage");
    if(agentChatLanguage){agentChatLanguage.innerHTML=ttsLanguageCatalog.map(item=>'<option value="'+item.code+'">'+escapeHtml(item.name)+'</option>').join("");agentChatLanguage.value=state.agentChatLanguage||"en";updateAgentChatVoiceChoices();agentChatLanguage.addEventListener("change",e=>{state.agentChatLanguage=e.target.value;updateAgentChatVoiceChoices();});
      const chatSample=$("#agentChatVoiceSample");
      if(chatSample&&!chatSample.dataset.openVoiceBound){chatSample.dataset.openVoiceBound="true";chatSample.addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{state.agentChatReferenceAudioBase64=await readAudioDataUrl(file);state.agentChatReferenceAudioName=file.name;const label=$("#agentChatVoiceSampleName");if(label)label.textContent=file.name+" · ready";}catch(error){e.target.value="";toast(error.message);}});}
      const chatConsent=$("#agentChatVoiceConsent");
      if(chatConsent&&!chatConsent.dataset.openVoiceBound){chatConsent.dataset.openVoiceBound="true";chatConsent.addEventListener("change",e=>state.agentChatVoiceConsent=e.target.checked);}
      const chatTranscript=$("#agentChatReferenceText");
      if(chatTranscript&&!chatTranscript.dataset.openVoiceBound){chatTranscript.dataset.openVoiceBound="true";chatTranscript.addEventListener("input",e=>state.agentChatReferenceText=e.target.value);}}
    const agentChatModel=$("#agentChatModel");
    if(agentChatModel){
      agentChatModel.value=state.agentChatModelId||"openrouter/free";
      if(!agentChatModel.dataset.openVoiceBound){
        agentChatModel.dataset.openVoiceBound="true";
        agentChatModel.addEventListener("change",event=>{
          state.agentChatModelId=event.target.value||"openrouter/free";
          updateAgentPreview();
        });
      }
      if(state.agentChatModelsLoaded)syncAgentChatModelOptions();
      else if((authUser||firebaseAuth?.currentUser)&&!state.agentChatModelsLoading)loadOpenRouterAgentModels();
    }
    const agentSpeechModel=$("#agentSpeechModel");
    if(agentSpeechModel){
      if(!agentSpeechModel.dataset.openVoiceBound){
        agentSpeechModel.dataset.openVoiceBound="true";
        agentSpeechModel.addEventListener("change",event=>{
          state.agentSpeechModelId=event.target.value||"auto";
          state.agentOpenRouterModelId=state.agentSpeechModelId.startsWith("openrouter:")?state.agentSpeechModelId.slice(10):"";
          if($("#agentVoice"))updateAgentVoiceRequirements();
          else {updateAgentChatVoiceChoices();renderAgentSpeechModelOptions();}
          updateAgentPreview();
        });
      }
      if(state.ttsOpenRouterLoaded)syncAgentSpeechModelOptions();
      else if((authUser||firebaseAuth?.currentUser)&&!state.ttsOpenRouterLoading)loadOpenRouterSpeechModels();
    }
    const agentChatForm=$("#agentsChatForm");
    if(agentChatForm&&!agentChatForm.dataset.openVoiceBound){agentChatForm.dataset.openVoiceBound="true";agentChatForm.addEventListener("submit",sendAgentChat);}
    syncAgentsChatStatus();
    if(state.page==="home"){initAgentOrbShader();updatePricing("yearly");updateHeroProductPreview("creative");updateApiCode()}else{destroyAgentOrbShader();stopHomePreviewAudio()}
    if($("#pageCrumb"))$("#pageCrumb").textContent=pageNames[state.page]||"Home";
    $$(".nav-item[data-page]").forEach(el=>el.classList.toggle("active",el.dataset.page===state.page));
    $("#pageContent").focus({preventScroll:true});
    if(state.page==="signin"||state.page==="signup") bindAuthPage();
    if(state.page==="apphome"){bindAppHomePage();startAppHomePromoRotation();}
    else if(appHomePromoTimer){clearInterval(appHomePromoTimer);appHomePromoTimer=null;}
    if(state.page==="apps") bindAppsPage();
    if(state.page==="text") bindTextPage();
    if(state.page==="dubbing") bindDubbingPage();
    if(["changer","transcribe","isolator"].includes(state.page)) bindUploadPage();
    if(state.page==="voices") bindVoiceSearch();
    if(state.page==="agents") initAgentsWorkspace();
    if(state.page==="projects") bindProjectSearch();
    enhanceCompactSelects($("#pageContent"));
    if(authReady || !appPage) document.body.classList.remove("app-booting");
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
  async function sendAgentDemo() {
    const input=$("#agentDemoInput"),log=$("#agentChatLog"),button=document.querySelector('[data-action="agent-demo-send"]');
    const message=input?.value.trim();if(!message||!log)return;
    if(!OPENVOICE_API_BASE){toast("The OpenVoice backend URL is not configured.");return;}
    const user=document.createElement("div");user.className="agent-message user";
    const bubble=document.createElement("p");bubble.textContent=message;user.appendChild(bubble);log.appendChild(user);input.value="";
    const reply=document.createElement("div");reply.className="agent-message bot";
    const avatar=document.createElement("span");avatar.textContent="OV";
    const answer=document.createElement("p");answer.textContent="Connecting to OpenRouter…";
    reply.append(avatar,answer);log.appendChild(reply);log.scrollTop=log.scrollHeight;
    if(button)button.disabled=true;
    state.homeAgentConversation.push({role:"user",content:message});
    try{
      const response=await fetch(OPENVOICE_API_BASE+"/api/v1/agents/demo",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({message,history:state.homeAgentConversation.slice(0,-1).slice(-8)}),
        signal:AbortSignal.timeout(35000)
      });
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.message||"The live OpenVoice agent could not reply.");
      answer.textContent=data.reply||"I couldn't prepare a reply. Please try again.";
      if(data.reply)state.homeAgentConversation.push({role:"assistant",content:data.reply});
    }catch(error){answer.textContent=error.message||"The OpenRouter agent is temporarily unavailable.";state.homeAgentConversation.pop();}
    finally{if(button)button.disabled=false;log.scrollTop=log.scrollHeight;}
  }
  const homeProductPreviews={
    creative:{kicker:"CREATIVE · HOSTED VOICE PREVIEW",title:"Warm delivery — hosted speech preview",description:"Choose a delivery preset and audition audio generated by the free OpenRouter speech model."},
    agents:{kicker:"AGENTS · LOCAL ORB + CONNECTED BUILDER",title:"AI responses with a voice",description:"The builder connects OpenRouter chat to hosted speech generation. The orb itself stays local; low-latency streaming is not enabled."},
    api:{kicker:"API · PRIVATE APP BACKEND",title:"Authenticated speech + agent routes",description:"The backend exposes Firebase-authenticated TTS and OpenRouter agent-chat routes. Public developer API keys are not enabled."}
  };
  const localizationSamples={
    en:{text:"Your story deserves to be heard everywhere.",lang:"en-US"},
    ta:{text:"உங்கள் கதை எல்லா இடங்களிலும் கேட்கப்பட வேண்டும்.",lang:"ta-IN"},
    es:{text:"Tu historia merece ser escuchada en todas partes.",lang:"es-ES"}
  };
  function updateHeroProductPreview(key){
    const data=homeProductPreviews[key];if(!data)return;
    const panel=$("#heroProductPreview");if(panel){panel.classList.remove("is-changing");void panel.offsetWidth;panel.classList.add("is-changing")}
    if($("#heroPreviewKicker"))$("#heroPreviewKicker").textContent=data.kicker;
    if($("#heroPreviewTitle"))$("#heroPreviewTitle").textContent=data.title;
    if($("#heroPreviewDescription"))$("#heroPreviewDescription").textContent=data.description;
  }
  const creativeVoiceProfiles={
    maya:{name:"Warm sample",description:"Warm delivery · OpenRouter speech preview"},
    james:{name:"Deep sample",description:"Measured delivery · OpenRouter speech preview"},
    ananya:{name:"Bright sample",description:"Bright delivery · OpenRouter speech preview"},
    leo:{name:"Expressive sample",description:"Expressive delivery · OpenRouter speech preview"}
  };
  let creativeSpeechRaf=0,creativeSpeechActive=false;
  let homePreviewAudio=null,homePreviewObjectUrl="",homePreviewActiveButton=null,homePreviewRequestId=0;

  function formatPreviewTime(seconds){
    const value=Math.max(0,Math.floor(Number(seconds)||0));
    return String(Math.floor(value/60)).padStart(2,"0")+":"+String(value%60).padStart(2,"0");
  }
  function resetHomePreviewButton(button){
    if(!button)return;
    button.disabled=false;
    button.classList.remove("is-playing");
    if(button.dataset.action==="creative-preview"){
      button.textContent="▶";
      button.setAttribute("aria-label","Play hosted voice preview");
    }else{
      button.textContent="▶ Play";
      button.setAttribute("aria-label","Play hosted language preview");
    }
  }
  function stopCreativeWave(){
    creativeSpeechActive=false;
    if(creativeSpeechRaf)cancelAnimationFrame(creativeSpeechRaf);
    creativeSpeechRaf=0;
    const canvas=$("#creativeWaveCanvas");
    if(canvas){const ctx=canvas.getContext("2d");if(ctx)ctx.clearRect(0,0,canvas.width,canvas.height)}
    const scrubber=$("#creativeScrubber"),elapsed=$("#creativeElapsed");
    if(scrubber)scrubber.value="0";
    if(elapsed)elapsed.textContent="00:00";
    resetHomePreviewButton($(".demo-play"));
  }
  function stopHomePreviewAudio(){
    homePreviewRequestId++;
    if(homePreviewAudio){
      homePreviewAudio.pause();
      homePreviewAudio.removeAttribute("src");
      homePreviewAudio.load();
      homePreviewAudio=null;
    }
    if(homePreviewObjectUrl){
      URL.revokeObjectURL(homePreviewObjectUrl);
      homePreviewObjectUrl="";
    }
    resetHomePreviewButton(homePreviewActiveButton);
    homePreviewActiveButton=null;
    stopCreativeWave();
    const localizeStatus=$("#localizePreviewStatus");
    if(localizeStatus)localizeStatus.textContent="OpenRouter speech preview";
  }
  function updateHostedPreviewProgress(audio){
    if(!audio)return;
    const duration=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:8;
    const current=Math.max(0,audio.currentTime||0);
    const scrubber=$("#creativeScrubber"),elapsed=$("#creativeElapsed"),total=$("#creativeDuration");
    if(scrubber){scrubber.max=String(duration);scrubber.value=String(Math.min(duration,current))}
    if(elapsed)elapsed.textContent=formatPreviewTime(current);
    if(total)total.textContent=formatPreviewTime(duration);
  }
  function animateCreativeWave(){
    const canvas=$("#creativeWaveCanvas");
    if(!canvas||!creativeSpeechActive||!homePreviewAudio)return;
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);
    const width=Math.max(1,Math.round(rect.width*dpr)),height=Math.max(1,Math.round(rect.height*dpr));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    const ctx=canvas.getContext("2d");
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,rect.width,rect.height);
    const duration=Number.isFinite(homePreviewAudio.duration)&&homePreviewAudio.duration>0?homePreviewAudio.duration:8;
    const seconds=homePreviewAudio.currentTime||0,progress=Math.min(1,seconds/duration);
    const bars=54,gap=3,bw=Math.max(1,(rect.width-(bars-1)*gap)/bars);
    for(let i=0;i<bars;i++){
      const wave=Math.abs(Math.sin(i*.39+seconds*5.4)*.45+Math.sin(i*.17-seconds*3.1)*.3+Math.cos(i*.07+seconds*2.4)*.2);
      const amplitude=Math.max(3,4+wave*(rect.height*.72)),x=i*(bw+gap),y=(rect.height-amplitude)/2;
      const played=i/bars<progress;
      ctx.fillStyle=played?"#202a25":"#9bb4a9";
      ctx.globalAlpha=played?.96:.68;
      ctx.fillRect(x,y,bw,amplitude);
    }
    ctx.globalAlpha=1;
    updateHostedPreviewProgress(homePreviewAudio);
    creativeSpeechRaf=requestAnimationFrame(animateCreativeWave);
  }
  async function playHostedHomePreview(preset,button,creative=false){
    if(!OPENVOICE_API_BASE){
      const status=creative?$("#creativeVoiceDescription"):$("#localizePreviewStatus");
      if(status)status.textContent="Hosted speech service is not configured.";
      return;
    }
    if(homePreviewAudio&&homePreviewActiveButton===button){
      if(homePreviewAudio.paused){
        try{await homePreviewAudio.play()}catch(_){const status=creative?$("#creativeVoiceDescription"):$("#localizePreviewStatus");if(status)status.textContent="Tap the audio controls to resume the OpenRouter preview."}
      }else{
        homePreviewAudio.pause();
        if(creative)stopCreativeWave();
        resetHomePreviewButton(button);
        if(creative&&$("#creativeVoiceDescription"))$("#creativeVoiceDescription").textContent="OpenRouter speech preview paused";
        if(!creative&&$("#localizePreviewStatus"))$("#localizePreviewStatus").textContent="OpenRouter preview paused";
      }
      return;
    }

    stopHomePreviewAudio();
    const requestId=homePreviewRequestId;
    homePreviewActiveButton=button;
    button.disabled=true;
    button.textContent="…";
    const status=creative?$("#creativeVoiceDescription"):$("#localizePreviewStatus");
    if(status)status.textContent="Connecting to OpenRouter speech…";
    try{
      const response=await fetch(OPENVOICE_API_BASE+"/api/v1/tts/demo",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify(creative?{sample:"creative",profile:preset}:{sample:"localization",language:preset}),
        signal:AbortSignal.timeout(90000)
      });
      if(!response.ok){
        const error=await response.json().catch(()=>({}));
        throw new Error(error.message||"The hosted voice preview could not be generated.");
      }
      const contentType=(response.headers.get("content-type")||"").toLowerCase();
      if(!contentType.startsWith("audio/"))throw new Error("The hosted voice service returned an invalid audio response.");
      const blob=await response.blob();
      if(requestId!==homePreviewRequestId)return;
      if(!blob.size)throw new Error("The hosted voice service returned an empty audio file.");

      homePreviewObjectUrl=URL.createObjectURL(blob);
      const audio=new Audio(homePreviewObjectUrl);
      audio.preload="auto";
      homePreviewAudio=audio;
      const provider=(response.headers.get("x-tts-provider")||"Hosted TTS").replace(/^./,letter=>letter.toUpperCase());
      const language=(response.headers.get("x-tts-language")||preset||"en").toUpperCase();
      if(status)status.textContent=creative
        ?(creativeVoiceProfiles[preset]?.name||"Hosted voice")+" · "+provider+" model"
        :provider+" hosted voice · "+language;
      button.disabled=false;
      button.textContent=creative?"▶":"▶ Play";
      audio.addEventListener("play",()=>{
        button.textContent=creative?"Ⅱ":"Ⅱ Pause";
        button.classList.add("is-playing");
        button.setAttribute("aria-label","Pause hosted voice preview");
        if(creative){
          creativeSpeechActive=true;
          if(creativeSpeechRaf)cancelAnimationFrame(creativeSpeechRaf);
          creativeSpeechRaf=requestAnimationFrame(animateCreativeWave);
        }
      });
      audio.addEventListener("pause",()=>{
        if(creative)stopCreativeWave();
        resetHomePreviewButton(button);
      });
      audio.addEventListener("timeupdate",()=>{if(creative)updateHostedPreviewProgress(audio)});
      audio.addEventListener("loadedmetadata",()=>{if(creative)updateHostedPreviewProgress(audio)});
      audio.addEventListener("ended",()=>{
        if(creative)stopCreativeWave();
        resetHomePreviewButton(button);
        if(!creative&&$("#localizePreviewStatus"))$("#localizePreviewStatus").textContent=provider+" hosted voice preview complete";
        if(homePreviewAudio===audio){
          homePreviewAudio=null;
          if(homePreviewObjectUrl)URL.revokeObjectURL(homePreviewObjectUrl);
          homePreviewObjectUrl="";
          homePreviewActiveButton=null;
        }
      });
      audio.addEventListener("error",()=>{
        if(creative)stopCreativeWave();
        resetHomePreviewButton(button);
        if(status)status.textContent="Hosted voice playback failed. Please try again.";
        if(homePreviewAudio===audio)homePreviewAudio=null;
        if(homePreviewObjectUrl){URL.revokeObjectURL(homePreviewObjectUrl);homePreviewObjectUrl="";}
        homePreviewActiveButton=null;
      });
      try{
        await audio.play();
      }catch(_){
        button.textContent=creative?"▶":"▶ Play";
        if(status)status.textContent="Hosted audio is ready. Tap play again to listen.";
      }
    }catch(error){
      if(requestId!==homePreviewRequestId)return;
      resetHomePreviewButton(button);
      homePreviewActiveButton=null;
      if(status)status.textContent=error.message||"Hosted voice preview failed. Please try again.";
    }
  }
  function playCreativePreview(){
    const selected=document.querySelector("[data-voice-persona].active")?.dataset.voicePersona||"maya";
    const button=$(".demo-play");
    if(button)playHostedHomePreview(selected,button,true);
  }
  function playLocalizationPreview(){
    const key=document.querySelector("[data-localize-lang].active")?.dataset.localizeLang||"en";
    const button=document.querySelector('[data-action="localize-preview-play"]');
    if(button)playHostedHomePreview(key,button,false);
  }
    function updatePricing(period) {
    document.body.classList.toggle("billing-monthly",period==="monthly");
    document.querySelectorAll("[data-pricing]").forEach(button=>{const active=button.dataset.pricing===period;button.classList.toggle("active",active);button.setAttribute("aria-pressed",active?"true":"false")});
    document.querySelectorAll("[data-plan-price]").forEach(price=>price.textContent=price.dataset[period]);
    document.querySelectorAll("[data-plan-original]").forEach(price=>price.textContent=price.parentElement.querySelector("[data-plan-price]")?.dataset.monthly||"");
    document.querySelectorAll("[data-billing-copy]").forEach(label=>label.textContent=period==="yearly"?"/ month · billed yearly":"/ month");
  }
  function selectCodeTab(kind) {
    const token='const idToken = await firebase.auth().currentUser.getIdToken();';
    const samples={
      text:[
        token,
        'const response = await fetch("https://openvoicelabs-api.onrender.com/api/v1/tts/generate", {',
        '  method: "POST",',
        '  headers: { Authorization: "Bearer " + idToken, "Content-Type": "application/json" },',
        '  body: JSON.stringify({ text: "Hello from OpenVoiceLabs", language: "auto", provider: "openrouter", model: "fish-audio/s2.1-pro-free:free" })',
        '});',
        'const audioBlob = await response.blob();'
      ].join("\n"),
      music:[
        token,
        'const response = await fetch("https://openvoicelabs-api.onrender.com/api/v1/agents/chat", {',
        '  method: "POST",',
        '  headers: { Authorization: "Bearer " + idToken, "Content-Type": "application/json" },',
        '  body: JSON.stringify({ message: "Hello, OpenVoiceLabs", language: "English", history: [] })',
        '});',
        'const result = await response.json();',
        'console.log(result.reply);'
      ].join("\n"),
      sound:[
        token,
        'const response = await fetch("https://openvoicelabs-api.onrender.com/api/v1/tts/openrouter-models", {',
        '  headers: { Authorization: "Bearer " + idToken }',
        '});',
        'const catalog = await response.json();',
        'console.log(catalog.providers, catalog.languages);'
      ].join("\n")
    };
    const sample=$("#apiCodeSample");
    if(sample)sample.textContent=samples[kind]||samples.text;
    document.querySelectorAll("[data-code-tab]").forEach(button=>button.classList.toggle("active",button.dataset.codeTab===kind));
  }

  function navigate(page, options = {}) {
    if (!pageNames[page]) return;
    if (isProtectedPage(page) && !(authUser || firebaseAuth?.currentUser) && !options.skipAuth) {
      try { sessionStorage.setItem("ovl-pending-auth-route", page); } catch (_) {}
      return navigate("signin", {replace:true, skipAuth:true});
    }
    const previousPage = state.page;
    const target = routePaths[page] || "/";
    if (page !== "home") { stopOrbCapture(); stopAgentDemo(); destroyAgentOrbShader(); }
    if (page === "dubbing") state.dubStep = 1;
    $("#sidebar")?.classList.remove("open");
    try {
      const rawState = history.state && typeof history.state === "object" ? history.state : {};
      // Clean legacy duplicate entries created by the earlier TTS Back guard.
      const {ovlTtsBackGuard,backGuard,...currentState} = rawState;
      if (options.replace) {
        history.replaceState({ovlRoute:true,page,scrollY:0},"",target);
      } else if (previousPage !== page || window.location.pathname !== target) {
        history.replaceState(
          {...currentState,ovlRoute:true,page:previousPage,scrollY:window.scrollY||0},
          "",
          window.location.href
        );
        history.pushState({ovlRoute:true,page,scrollY:0},"",target);
      } else if (!currentState.ovlRoute || currentState.page !== page || ovlTtsBackGuard || backGuard) {
        history.replaceState(
          {...currentState,ovlRoute:true,page,scrollY:window.scrollY||0},
          "",
          target
        );
      }
    } catch (_) {}
    state.page = page;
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
  function closeModal(){
    $("#modalBackdrop").classList.remove("open","tts-sheet-backdrop");
    $("#modalBackdrop").setAttribute("aria-hidden","true");
    $("#modalBackdrop .modal")?.classList.remove("tts-sheet-modal","tts-language-modal");
  }
  function readAudioDataUrl(file){
    return new Promise((resolve,reject)=>{
      if(!file)return resolve("");
      if(file.size>4*1024*1024)return reject(new Error("Voice samples must be smaller than 4 MB."));
      if(file.type&&!file.type.startsWith("audio/"))return reject(new Error("Choose an audio recording for the voice sample."));
      const reader=new FileReader();
      reader.onload=()=>resolve(String(reader.result||""));
      reader.onerror=()=>reject(new Error("Could not read that audio file."));
      reader.readAsDataURL(file);
    });
  }
  function selectedOpenRouterSpeechModel(){
    if(!state.ttsProvider.startsWith("openrouter:"))return null;
    const id=state.ttsProvider.slice("openrouter:".length);
    return state.ttsOpenRouterModels.find(model=>model.id===id)||null;
  }
  function selectedSpeechProvider(){
    return "openrouter";
  }
  function syncOpenRouterLanguages(models){
    const selects=["#ttsLanguage","#agentLanguage","#agentChatLanguage"].map(selector=>$(selector)).filter(Boolean);
    const names=typeof Intl!=="undefined"&&Intl.DisplayNames?new Intl.DisplayNames(["en"],{type:"language"}):null;
    const added=[];
    (models||[]).forEach(model=>{
      (Array.isArray(model.languages)?model.languages:[]).forEach(rawCode=>{
        const code=String(rawCode||"").trim();
        if(!code||code.length>32)return;
        const existing=ttsLanguageCatalog.find(item=>item.code.toLowerCase()===code.toLowerCase());
        if(existing){
          if(!existing.providers.includes("openrouter"))existing.providers.push("openrouter");
          if(!existing.tags.includes("OpenRouter TTS"))existing.tags.push("OpenRouter TTS");
          return;
        }
        let name=code;
        try{name=names?.of(code)||code}catch(_){}
        if(name===code&&code.includes("-"))name=code;
        const index=ttsLanguageCatalog.length;
        const entry={
          code,name,provider:"openrouter",providers:["openrouter"],role:"Global OpenRouter speech model",
          desc:"Language advertised by an OpenRouter speech model",tags:["OpenRouter TTS"],
          initial:name.charAt(0),tone:["tone-a","tone-b","tone-c","tone-d","tone-e","tone-f"][index%6]
        };
        ttsLanguageCatalog.push(entry);
        added.push(entry);
        selects.forEach(select=>{
          if([...select.options].some(option=>option.value.toLowerCase()===code.toLowerCase()))return;
          const option=document.createElement("option");
          option.value=code;
          option.textContent=name+" ("+code.toUpperCase()+") · OpenRouter";
          select.append(option);
        });
      });
    });
    return added.length;
  }
  function openRouterPricingStatus(model){
    return model?.pricingStatus|| (model?.isFree===true?"free":"unlisted");
  }
  function publicSpeechModelName(model){
    return String(model?.name||model?.id||"")
      .replace(/^Fish Audio(?:\s*:\s*|\s+)/i,"")
      .replace(/\s*\(free\)\s*$/i,"")
      .replace(/\s+Free$/i,"")
      .trim();
  }
  function renderOpenRouterModelOptions(){
    const select=$("#ttsProvider");
    if(!select)return;
    const allModels=(state.ttsOpenRouterModels||[])
      .filter(model=>model.isFree===true&&openRouterPricingStatus(model)==="free")
      .slice().sort((a,b)=>publicSpeechModelName(a).localeCompare(publicSpeechModelName(b)));
    const query=String(state.ttsModelSearch||"").trim().toLowerCase();
    const models=allModels.filter(model=>(publicSpeechModelName(model)+" "+model.id).toLowerCase().includes(query));
    if(!models.length){
      select.innerHTML='<option value="">'+(query?"No matching models":"No models available")+'</option>';
      return;
    }
    const current=state.ttsProvider||"openrouter:fish-audio/s2.1-pro-free:free";
    select.innerHTML=models.map(model=>'<option value="openrouter:'+escapeHtml(model.id)+'">'+escapeHtml(publicSpeechModelName(model))+'</option>').join("");
    if(models.some(model=>"openrouter:"+model.id===current))select.value=current;
    else if(!query){
      const preferred=allModels.find(model=>model.id==="fish-audio/s3-pro:free")||allModels[0];
      state.ttsProvider="openrouter:"+preferred.id;select.value=state.ttsProvider;
    }
    updateTtsModelHints();
  }
  function updateAgentVoiceRequirementsIfVisible(){
    if($("#agentVoice"))updateAgentVoiceRequirements();
  }
  function renderOpenRouterSpeechControls(){
    const container=$("#ttsOpenRouterControls");
    if(!container)return;
    const model=selectedOpenRouterSpeechModel();
    if(!model){container.innerHTML="";return;}
    const voices=Array.isArray(model.voices)?model.voices:[];
    const formats=Array.isArray(model.formats)&&model.formats.length?model.formats:["mp3"];
    if(voices.length&&!voices.includes(state.ttsOpenRouterVoice))state.ttsOpenRouterVoice=voices[0];
    if(!voices.length)state.ttsOpenRouterVoice="";
    if(!formats.includes(state.ttsOpenRouterFormat))state.ttsOpenRouterFormat=formats.includes("mp3")?"mp3":formats.includes("wav")?"wav":formats[0];
    if(model.speedRange){
      const min=Number(model.speedRange.min),max=Number(model.speedRange.max);
      if(!Number.isFinite(state.ttsOpenRouterSpeed)||state.ttsOpenRouterSpeed<min||state.ttsOpenRouterSpeed>max)state.ttsOpenRouterSpeed=Math.min(max,Math.max(min,1));
    }
    const languageText=Array.isArray(model.languages)&&model.languages.length
      ?"Languages: "+model.languages.slice(0,12).join(", ")+(model.languages.length>12?" +"+(model.languages.length-12)+" more":"")
      :"Language list not published for this model; check its description and provider support.";
    const voiceSearch=(state.ttsOpenRouterVoiceSearch||"").trim().toLowerCase();
    const shownVoices=voices.filter(voice=>!voiceSearch||voice.toLowerCase().includes(voiceSearch));
    const voiceOptions=shownVoices.map(voice=>'<option value="'+escapeHtml(voice)+'" '+(voice===state.ttsOpenRouterVoice?"selected":"")+'>'+escapeHtml(voice)+'</option>').join("");
    const pricingLabel="FREE · confirmed $0 model pricing";
    const voiceNote=model.voiceMode==="prompt"
      ?"Prompt-driven voice: this model does not use a fixed preset list. Describe the speaker and delivery at the start of your script."
      :voices.length
        ?(model.voiceCount||voices.length)+" published voice options. Search by voice ID or name."
        :"This model does not publish preset voice IDs. Its provider default or prompt behavior will be used.";
    container.innerHTML='<div class="editor-title"><h3>Voice settings</h3><small>'+escapeHtml((model.providers||[]).join(" · ")||"OpenRouter")+' · '+pricingLabel+'</small></div>'+
      '<div class="tts-openrouter-model-description">'+escapeHtml(model.description||"")+'</div>'+
      '<div class="tts-openrouter-model-meta"><span>'+escapeHtml(languageText)+'</span><span>'+(model.voiceCount||voices.length)+' voices</span><span>'+formats.map(value=>escapeHtml(value.toUpperCase())).join(" / ")+'</span></div>'+
      '<div class="field-row">'+
        (voices.length?'<label><span class="field-label">Search voices ('+voices.length+')</span><input class="input" id="ttsOpenRouterVoiceSearch" type="search" value="'+escapeHtml(state.ttsOpenRouterVoiceSearch)+'" placeholder="Search names or voice IDs"><select class="select" id="ttsOpenRouterVoice">'+voiceOptions+'</select><small class="tts-openrouter-result-count" id="ttsOpenRouterVoiceCount">Showing '+shownVoices.length+' of '+voices.length+' voices</small></label>':'<div><div class="field-label">Voice selection</div><div class="notice">'+escapeHtml(voiceNote)+'</div></div>')+
        '<label><span class="field-label">Audio format</span><select class="select" id="ttsOpenRouterFormat">'+formats.map(format=>'<option value="'+escapeHtml(format)+'" '+(format===state.ttsOpenRouterFormat?"selected":"")+'>'+escapeHtml(format.toUpperCase())+'</option>').join("")+'</select></label>'+
      '</div>'+
      (model.voiceMode==="prompt"&&model.supportsInstructions?'<p class="tts-reference-note">'+escapeHtml(voiceNote)+'</p>':'')+
      (model.speedRange?'<div class="setting-row"><div><strong>Speaking speed</strong><small>Supported range '+model.speedRange.min+'–'+model.speedRange.max+'</small></div><span class="slider-value" id="ttsOpenRouterSpeedValue">'+Number(state.ttsOpenRouterSpeed).toFixed(2)+'</span></div><input class="range" id="ttsOpenRouterSpeed" type="range" min="'+model.speedRange.min+'" max="'+model.speedRange.max+'" step="0.05" value="'+state.ttsOpenRouterSpeed+'">':'')+
      (model.supportsInstructions?'<label class="tts-openrouter-instructions"><span class="field-label">Delivery instructions</span><textarea class="textarea" id="ttsOpenRouterInstructions" rows="3" maxlength="1200" placeholder="Warm, natural, friendly delivery…">'+escapeHtml(state.ttsOpenRouterInstructions)+'</textarea></label>':'')+
      '<p class="tts-reference-note">Choose a model and one of its supported voices. Model availability, language coverage and pricing differ by provider.</p>';
    $("#ttsOpenRouterVoiceSearch")?.addEventListener("input",event=>{
      state.ttsOpenRouterVoiceSearch=event.target.value;
      const query=state.ttsOpenRouterVoiceSearch.trim().toLowerCase();
      let count=0;
      const select=$("#ttsOpenRouterVoice");
      [...(select?.options||[])].forEach(option=>{
        const visible=!query||option.value.toLowerCase().includes(query);
        option.hidden=!visible;
        if(visible)count++;
      });
      const result=$("#ttsOpenRouterVoiceCount");
      if(result)result.textContent="Showing "+count+" of "+voices.length+" voices";
    });
    $("#ttsOpenRouterVoice")?.addEventListener("change",event=>state.ttsOpenRouterVoice=event.target.value);
    $("#ttsOpenRouterFormat")?.addEventListener("change",event=>state.ttsOpenRouterFormat=event.target.value);
    $("#ttsOpenRouterSpeed")?.addEventListener("input",event=>{
      state.ttsOpenRouterSpeed=Number(event.target.value);
      const value=$("#ttsOpenRouterSpeedValue");if(value)value.textContent=state.ttsOpenRouterSpeed.toFixed(2);
    });
    $("#ttsOpenRouterInstructions")?.addEventListener("input",event=>state.ttsOpenRouterInstructions=event.target.value);
  }
  async function loadOpenRouterSpeechModels(){
    if(state.ttsOpenRouterLoaded||state.ttsOpenRouterLoading)return;
    if(state.ttsOpenRouterLastAttemptAt&&Date.now()-state.ttsOpenRouterLastAttemptAt<15000)return;
    state.ttsOpenRouterLoading=true;
    state.ttsOpenRouterLastAttemptAt=Date.now();
    const status=$("#ttsOpenRouterCatalogStatus");
    // Always paint verified free models first; the live catalogue enriches this list.
    renderOpenRouterModelOptions();
    if(status)status.textContent="Showing "+state.ttsOpenRouterModels.length+" verified free models · syncing live OpenRouter catalogue…";
    try{
      const user=firebaseAuth?.currentUser||authUser;
      // Do not mark the catalogue as loaded before Firebase restores the signed-in user.
      if(!user){
        if(status)status.textContent="Verified free OpenRouter models are shown below. Live catalogue will sync after sign-in.";
        return;
      }
      if(!OPENVOICE_API_BASE)throw new Error("The Render backend URL is not configured.");
      const token=await user.getIdToken();
      const response=await fetch(OPENVOICE_API_BASE+"/api/v1/tts/openrouter-models",{
        headers:{Authorization:"Bearer "+token},
        signal:AbortSignal.timeout(25000)
      });
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.message||"OpenRouter speech models could not be loaded.");
      const merged=new Map(OPENROUTER_VERIFIED_FREE_TTS_FALLBACKS.map(model=>[model.id,{...model}]));
      (Array.isArray(data.models)?data.models:[])
        .filter(model=>model.isFree===true&&openRouterPricingStatus(model)==="free")
        .forEach(model=>merged.set(model.id,{...merged.get(model.id),...model}));
      state.ttsOpenRouterModels=[...merged.values()]
        .filter(model=>model.isFree===true&&openRouterPricingStatus(model)==="free")
        .sort((a,b)=>String(a.name||a.id).localeCompare(String(b.name||b.id)));
      state.ttsOpenRouterLoaded=true;
      state.ttsOpenRouterError="";
      syncOpenRouterLanguages(state.ttsOpenRouterModels);
      renderOpenRouterModelOptions();
      const select=$("#ttsProvider");
      if(select&&state.ttsProvider.startsWith("openrouter:"))select.value=state.ttsProvider;
      if(status)status.textContent=state.ttsOpenRouterModels.length?"Speech models are ready.":"Speech models are temporarily unavailable.";
      updateTtsModelHints();
      syncAgentSpeechModelOptions();
      updateAgentVoiceRequirementsIfVisible();
      updateAgentModelsStatus();
      if(state.page==="voices")render();
    }catch(error){
      state.ttsOpenRouterError=error.message||"Could not load OpenRouter models.";
      // Keep the verified fallback choices visible and selectable even if the live API is down.
      state.ttsOpenRouterModels=OPENROUTER_VERIFIED_FREE_TTS_FALLBACKS.map(model=>({...model}));
      state.ttsOpenRouterLoaded=false;
      renderOpenRouterModelOptions();
      if(status)status.textContent=state.ttsOpenRouterModels.length?"Available speech models are ready.":"Speech models are temporarily unavailable.";
      syncAgentSpeechModelOptions();
      updateAgentVoiceRequirementsIfVisible();
      updateAgentModelsStatus();
    }finally{
      state.ttsOpenRouterLoading=false;
    }
  }
  function updateTtsModelHints(){
    const selected=selectedOpenRouterSpeechModel()||OPENVOICE_API_FREE_TTS_FALLBACK();
    const label=$("#ttsModelChipName");
    if(label)label.textContent=publicSpeechModelName(selected)||"Automatic";
    const meta=$("#ttsModelChipMeta");
    if(meta)meta.textContent=((selected?.providers||["OpenRouter"]).join(" · ").toUpperCase())+" · $0";
    const select=$("#ttsProvider");
    if(select&&selected&&select.value!=="openrouter:"+selected.id)select.value="openrouter:"+selected.id;
  }
  function bindTextPage(){
    const input=$("#ttsText");
    if(input&&!input.dataset.openVoiceBound){
      input.dataset.openVoiceBound="true";
      input.addEventListener("input",()=>{state.ttsText=input.value;updateTtsEditor();});
      input.addEventListener("scroll",()=>{
        const backdrop=$("#ttsEditorBackdrop");
        if(backdrop){backdrop.scrollTop=input.scrollTop;backdrop.scrollLeft=input.scrollLeft;}
      });
    }
    const turnWrap=$("#ttsDialogueEditor");
    if(turnWrap&&!turnWrap.dataset.openVoiceBound){
      turnWrap.dataset.openVoiceBound="true";
      turnWrap.addEventListener("input",event=>{
        if(event.target.id==="ttsText"){state.ttsText=event.target.value;updateTtsEditor();return;}
        const textarea=event.target.closest("[data-tts-turn-text]");
        if(!textarea)return;
        const card=textarea.closest(".tts-speaker-turn");
        if(!card)return;
        const turn=state.ttsTurns.find(item=>item.id===card.dataset.turnId);
        if(turn)turn.text=textarea.value;
        const overlay=textarea.parentElement.querySelector("[data-tts-turn-backdrop]");
        if(overlay){
          overlay.innerHTML=renderTtsTagBackdrop(textarea.value);
          overlay.scrollTop=textarea.scrollTop;
          overlay.scrollLeft=textarea.scrollLeft;
        }
        updateTtsEditor();
      });
      turnWrap.addEventListener("scroll",event=>{
        const textarea=event.target.closest("[data-tts-turn-text]");
        if(!textarea)return;
        const overlay=textarea.parentElement.querySelector("[data-tts-turn-backdrop]");
        if(overlay){overlay.scrollTop=textarea.scrollTop;overlay.scrollLeft=textarea.scrollLeft;}
      },true);
      turnWrap.addEventListener("change",event=>{
        const card=event.target.closest("[data-turn-id]");
        const turn=card&&state.ttsTurns.find(item=>item.id===card.dataset.turnId);
        if(turn&&event.target.matches("[data-tts-turn-style]"))turn.style=event.target.value;
      });
    }
    updateTtsEditor();
    attachTtsAudioPlayers($("#ttsGenerationList")||document);
    renderOpenRouterModelOptions();
    updateTtsModelHints();
    loadOpenRouterSpeechModels();
  }
  function bindDubbingPage(){
    const f=$("#dubFile");
    if(f&&state.dubbingFileObject){
      try{const transfer=new DataTransfer();transfer.items.add(state.dubbingFileObject);f.files=transfer.files;}catch(_){}
      const name=f.closest("label")?.querySelector("strong");if(name)name.textContent=state.dubbingFileObject.name;
    }
    f?.addEventListener("change",()=>{state.dubbingFileObject=f.files?.[0]||null;state.dubbingFile=f.files?.[0]?.name||"";});
    $("#sourceLanguage")?.addEventListener("change",e=>state.sourceLang=e.target.value);
    $("#targetLanguage")?.addEventListener("change",e=>state.targetLang=e.target.value);
  }
  function bindUploadPage(){
    const f=$("#toolFile");
    if(f&&state.toolFile){try{const transfer=new DataTransfer();transfer.items.add(state.toolFile);f.files=transfer.files;}catch(_){}const name=$("#toolFileName");if(name)name.textContent=state.toolFile.name;}
    f?.addEventListener("change",()=>{state.toolFile=f.files?.[0]||null;$("#toolFileName").textContent=state.toolFile?.name||"Upload audio to process"});
    const dz=$(".dropzone");dz?.addEventListener("dragover",e=>{e.preventDefault();dz.classList.add("dragover")});
    dz?.addEventListener("dragleave",()=>dz.classList.remove("dragover"));
    dz?.addEventListener("drop",e=>{e.preventDefault();dz.classList.remove("dragover");const file=e.dataTransfer.files?.[0];if(file){state.toolFile=file;$("#toolFileName").textContent=file.name}});
  }
  function bindVoiceSearch(){
    $("#voiceSearch")?.addEventListener("input",e=>{state.voiceSearch=e.target.value;const grid=$("#voiceGrid");if(grid)grid.innerHTML=voiceCards()});
    loadOpenRouterSpeechModels();
  }
  function bindProjectSearch(){
    $("#projectSearch")?.addEventListener("input",e=>{state.projectSearch=e.target.value;const pos=e.target.selectionStart;render();const field=$("#projectSearch");field?.focus();field?.setSelectionRange(pos,pos)});
  }
  async function previewTtsAudio(){
    const audio=$("#ttsGeneratedAudio");
    if(audio && state.ttsAudioUrl){
      audio.currentTime=0;
      try{await audio.play();}catch(_){toast("Tap the audio player's play control to listen.");}
      return;
    }
    const sampleByLanguage={ta:"வணக்கம்! OpenVoiceLabs மூலம் உங்கள் சொற்களை இயல்பான குரலாக மாற்றலாம்.",hi:"नमस्ते! OpenVoiceLabs में आपका स्वागत है।",en:"Hello! Welcome to OpenVoiceLabs. Let your ideas speak naturally."};
    const sample=sampleByLanguage[state.ttsLanguage]||"Hello! Welcome to OpenVoiceLabs.";
    const text=$("#ttsText")?.value.trim()||sample;
    await generateTtsSpeech(text,{autoPlay:true});
  }

  function currentTtsSettings(){
    const model=(state.ttsOpenRouterModels||[]).find(item=>item.id==="fish-audio/s3-pro:free"&&item.isFree===true)||OPENROUTER_VERIFIED_FREE_TTS_FALLBACKS.find(item=>item.id==="fish-audio/s3-pro:free");
    const extra=String(state.ttsOpenRouterInstructions||"").trim();
    const sourceTurns=composeTtsTurns();
    const turns=sourceTurns.map(turn=>({
      text:turn.text,
      instructions:buildTtsInstructions(turn.style,extra,state.ttsTurns.length?turn.speaker:null)
    }));
    return {
      language:"auto",
      provider:"openrouter",
      model:model?.id||"fish-audio/s3-pro:free",
      voice:"",
      responseFormat:state.ttsOpenRouterFormat||"mp3",
      speed:Number(state.ttsOpenRouterSpeed||1),
      instructions:buildTtsInstructions(sourceTurns[0]?.style||state.ttsVoiceStyle,extra),
      turns:state.ttsTurns.length?turns:[],
      exaggeration:0.5,
      pace:0.5,
      temperature:0.8,
      referenceAudioBase64:"",
      voiceConsent:false,
      gender:"Female",
      emotion:"neutral",
      referenceText:""
    };
  }

  async function generateTtsSpeech(text,{autoPlay=false,settings=null}={}){
    if(state.ttsGenerating||state.ttsAutoTagging||state.ttsPromptGenerating)return;
    const button=$("#ttsGenerateButton"),status=$("#ttsOutputStatus");
    const options=settings||currentTtsSettings();
    if(!options.model){toast("Choose a speech model in Settings.");return;}
    state.ttsGenerating=true;
    updateTtsEditor();
    if(button){button.disabled=true;button.innerHTML='Creating audio <span class="tts-button-spinner"></span>';}
    if(status){status.hidden=false;status.textContent="Creating your audio…";}
    try{
      const blob=await openVoiceAudio(text,options);
      const nextUrl=URL.createObjectURL(blob);
      state.ttsAudioUrl=nextUrl;
      const audioExtension=blob.type.includes("mpeg")?"mp3":blob.type.includes("wav")?"wav":blob.type.includes("pcm")?"pcm":"mp3";
      const item={id:"tts-"+Date.now()+"-"+Math.random().toString(36).slice(2,8),text,blob,url:nextUrl,filename:"OpenVoiceLabs-Audio."+audioExtension,createdAt:new Date().toISOString()};
      state.ttsHistory.unshift(item);
      if(state.ttsHistory.length>12){
        const removed=state.ttsHistory.splice(12);
        removed.forEach(entry=>{if(entry.url&&entry.blob!==state.ttsHandoffAudioBlob)URL.revokeObjectURL(entry.url);});
      }
      if(status){status.hidden=false;status.textContent="Audio created. Analysing its waveform…";}
      item.peaks=await extractTtsWaveformPeaks(blob);
      item.waveformUnavailable=!item.peaks;
      renderTtsHistoryIntoPage();
      const player=$("#ttsGenerationList article:first-child audio");
      if(autoPlay&&player){try{await player.play();}catch(_){toast("Your audio is ready. Press play to listen.");}}
      if(status){status.hidden=false;status.textContent="Your audio is ready.";} 
      toast("Speech generated successfully.");
    }catch(error){
      const raw=String(error?.message||"");
      const message=/429|rate.?limit|busy/i.test(raw)?"The service is busy right now. Please try again in a moment."
        :/402|credit|payment/i.test(raw)?"This model is temporarily unavailable. Try again later."
        :/timeout/i.test(raw)?"Generation took too long. Try a shorter script."
        :raw||"We couldn’t create this audio. Please try again.";
      if(status){status.hidden=false;status.textContent=message;}
      toast(message);
    }finally{
      state.ttsGenerating=false;
      if(button)button.innerHTML='Generate speech <span>'+ttsIcon("sparkle",15)+'</span>';
      updateTtsEditor();
    }
  }

  async function attachAgentSpeech(container,text,language="en",referenceAudioBase64="",referenceText="",voiceConsent=false,gender="Female",emotion="neutral",voiceMode="default",openRouterConfig=null){
    const wrap=document.createElement("div");wrap.className="agent-reply-audio";
    const player=document.createElement("audio");player.controls=true;player.preload="none";
    const status=document.createElement("small");status.textContent="Preparing voice reply…";
    wrap.append(player,status);container.append(wrap);
    try{
      const info=ttsLanguageCatalog.find(v=>v.code===language)||ttsLanguageCatalog[4];
      const provider=voiceMode==="openrouter"?"openrouter":voiceMode==="reference"
        ?(openRouterConfig?.provider==="indicf5"?"indicf5":openRouterConfig?.provider==="chatterbox"?"chatterbox":info.providers.includes("indicf5")?"indicf5":info.providers.includes("chatterbox")?"chatterbox":null)
        :(openRouterConfig?.provider||info.provider||"chatterbox");
      if(!provider)throw new Error("This language has no reference-voice model. Choose a built-in Svara voice style.");
      if(voiceMode==="openrouter"&&(!openRouterConfig?.model||!state.ttsOpenRouterModels.some(model=>model.id===openRouterConfig.model)))throw new Error("Choose an OpenRouter speech model before testing this agent.");
      if(voiceMode==="reference"&&!referenceAudioBase64)throw new Error("Upload a voice sample before choosing Reference recording.");
      if(voiceMode==="reference"&&!voiceConsent)throw new Error("Confirm that you own this recording or have permission to use it.");
      const voiceAudio=voiceMode==="reference"?referenceAudioBase64:"";
      const blob=await openVoiceAudio(text,{
        language,provider,exaggeration:0.5,pace:0.5,temperature:0.8,
        model:voiceMode==="openrouter"?openRouterConfig.model:"",
        voice:voiceMode==="openrouter"?openRouterConfig.voice:"",
        responseFormat:voiceMode==="openrouter"?openRouterConfig.responseFormat:"mp3",
        referenceAudioBase64:voiceAudio,referenceText:voiceMode==="reference"?referenceText:"",
        voiceConsent:voiceMode==="reference"&&voiceConsent,gender,emotion
      });
      player.src=URL.createObjectURL(blob);status.textContent="Voice response ready";
      try{await player.play();}catch(_){status.textContent="Tap play to hear the voice response";}
    }catch(error){status.textContent=error.message||"Voice generation failed. Use text reply above.";}
  }



  let agentOrbTargetVolume=0,agentOrbState=0,agentOrbPalette=0;
  function destroyAgentOrbShader(){
    const orb=$("#agentsDemoOrb");
    if(orb)orb.classList.remove("has-fluid-canvas");
  }
  function initAgentOrbShader(){
    const orb=$("#agentsDemoOrb");if(!orb)return;
    orb.classList.add("has-css-orb");
    orb.classList.remove("has-fluid-canvas","has-webgl");
    orb.style.setProperty("--agent-level",".02");
    setAgentOrbPalette(["OpenVoice agent","Helpful assistant","Clear assistant"][agentOrbPalette]||"OpenVoice agent");
  }
  function setAgentOrbPalette(name){
    agentOrbPalette=name==="Helpful assistant"?1:name==="Clear assistant"?2:0;
    const orb=$("#agentsDemoOrb");if(!orb)return;
    const palettes=[
      ["#b7c9a0","#62b9b0","#347f9d"],
      ["#c4d9b7","#69c9b3","#328b9e"],
      ["#b4d6dc","#62b9c5","#405fa8"]
    ];
    const colors=palettes[agentOrbPalette];
    orb.style.setProperty("--orb-color-a",colors[0]);
    orb.style.setProperty("--orb-color-b",colors[1]);
    orb.style.setProperty("--orb-color-c",colors[2]);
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
    if(caption)caption.textContent="Microphone off · idle visualizer";
    if($("#agentsCallButtonLabel"))$("#agentsCallButtonLabel").textContent="Start voice preview";
  }
  async function startAgentDemo(){
    const orb=$("#agentsDemoOrb"),btn=$("#agentsCallButton"),caption=$("#agentsVoiceCaption");
    if(!orb)return;if(agentDemoActive){stopAgentDemo();return}
    if(!navigator.mediaDevices?.getUserMedia){toast("Microphone access requires a secure browser connection.");return}
    if(caption)caption.textContent="Requesting microphone access…";
    try{
      agentDemoStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      const AudioContextClass=window.AudioContext||window.webkitAudioContext;
      if(!AudioContextClass)throw new Error("Audio input analysis is not supported in this browser.");
      agentDemoContext=new AudioContextClass();if(agentDemoContext.state==="suspended")await agentDemoContext.resume();
      const source=agentDemoContext.createMediaStreamSource(agentDemoStream),analyser=agentDemoContext.createAnalyser();analyser.fftSize=256;source.connect(analyser);
      const samples=new Uint8Array(analyser.fftSize);agentDemoActive=true;agentOrbState=1;orb.classList.add("is-listening");btn?.classList.add("is-active");btn?.setAttribute("aria-label","End voice demo");
      if(caption)caption.textContent="Microphone active · orb reacts on-device · audio is not uploaded";
      if($("#agentsCallButtonLabel"))$("#agentsCallButtonLabel").textContent="Stop voice preview";
      const tick=()=>{if(!agentDemoActive||!agentDemoContext)return;analyser.getByteTimeDomainData(samples);let energy=0;for(let i=0;i<samples.length;i++){const v=(samples[i]-128)/128;energy+=v*v}const rms=Math.sqrt(energy/samples.length);agentOrbTargetVolume=Math.min(1,Math.max(0,rms*6));orb.style.setProperty("--agent-level",Math.min(.9,Math.max(.02,rms*5)).toFixed(3));agentDemoFrame=requestAnimationFrame(tick)};tick();
    }catch(error){
      stopAgentDemo();
      const message=error?.name==="NotAllowedError"
        ?"Microphone permission was denied. Allow access to run the local visualizer."
        :(error?.message||"Could not start the voice visualizer.");
      if(caption)caption.textContent=message;
      toast(message);
    }
  }
  function setAgentMode(mode){
    stopAgentDemo();agentOrbState=0;agentOrbTargetVolume=0;const voice=$("#agentsVoiceView"),chat=$("#agentsChatView");
    if(voice)voice.hidden=mode!=="voice";if(chat)chat.hidden=mode!=="chat";
    document.querySelectorAll("[data-agent-mode]").forEach(button=>{const active=button.dataset.agentMode===mode;button.classList.toggle("active",active);button.setAttribute("aria-pressed",active?"true":"false")});
    if(mode==="chat")setTimeout(()=>$("#agentsChatInput")?.focus(),40);
  }

  const apiCodeSamples={
    text:{
      typescript:`const idToken = await firebase.auth().currentUser.getIdToken();
const response = await fetch("https://openvoicelabs-api.onrender.com/api/v1/tts/generate", {
  method: "POST",
  headers: {
    Authorization: "Bearer " + idToken,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    text: "Hello from OpenVoiceLabs",
    language: "auto",
    provider: "openrouter",
    model: "fish-audio/s2.1-pro-free:free"
  })
});
const audioBlob = await response.blob();`,
      python:`import requests

firebase_id_token = "<Firebase ID token from your signed-in app>"
response = requests.post(
    "https://openvoicelabs-api.onrender.com/api/v1/tts/generate",
    headers={"Authorization": f"Bearer {firebase_id_token}"},
    json={"text": "Hello from OpenVoiceLabs", "language": "auto", "provider": "openrouter", "model": "fish-audio/s2.1-pro-free:free"},
)
response.raise_for_status()
audio = response.content
`
    },
    music:{
      typescript:`const idToken = await firebase.auth().currentUser.getIdToken();
const response = await fetch("https://openvoicelabs-api.onrender.com/api/v1/agents/chat", {
  method: "POST",
  headers: {
    Authorization: "Bearer " + idToken,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    message: "Help me plan a product launch",
    language: "English",
    history: []
  })
});
const data = await response.json();
console.log(data.reply);`,
      python:`import requests

firebase_id_token = "<Firebase ID token from your signed-in app>"
response = requests.post(
    "https://openvoicelabs-api.onrender.com/api/v1/agents/chat",
    headers={"Authorization": f"Bearer {firebase_id_token}"},
    json={"message": "Help me plan a product launch", "language": "English", "history": []},
)
response.raise_for_status()
print(response.json()["reply"])
`
    },
    sound:{
      typescript:`const idToken = await firebase.auth().currentUser.getIdToken();
const response = await fetch("https://openvoicelabs-api.onrender.com/api/v1/tts/openrouter-models", {
  headers: { Authorization: "Bearer " + idToken }
});
const catalog = await response.json();
console.log(catalog.models);`,
      python:`import requests

firebase_id_token = "<Firebase ID token from your signed-in app>"
response = requests.get(
    "https://openvoicelabs-api.onrender.com/api/v1/tts/openrouter-models",
    headers={"Authorization": f"Bearer {firebase_id_token}"},
)
response.raise_for_status()
print(response.json()["models"])
`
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
  const OPENVOICE_API_BASE = (window.OPENVOICELABS_API_URL || "").replace(/\/$/, "");
  let activeAgentSession = null;
  async function openVoiceApi(path, body){
    const user=firebaseAuth?.currentUser;
    if(!user)throw new Error("Please sign in before using your voice agent.");
    if(!OPENVOICE_API_BASE)throw new Error("Backend URL is not configured yet. Add your Render service URL to OPENVOICELABS_API_URL.");
    const token=await user.getIdToken();
    const response=await fetch(OPENVOICE_API_BASE+path,{
      method:"POST",
      headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},
      body:JSON.stringify(body||{})
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.message||"The OpenVoice backend request failed.");
    return data;
  }
  async function openVoiceAudio(text,options={}){
    const user=firebaseAuth?.currentUser;
    if(!user)throw new Error("Please sign in before generating speech.");
    if(!OPENVOICE_API_BASE)throw new Error("Backend URL is not configured. Check the Render API URL in index.html.");
    const token=await user.getIdToken();
    const payload={
      text,
      language:options.language||"en",
      provider:options.provider||"auto",
      model:options.model||"fish-audio/s2.1-pro-free:free",
      voice:options.voice||"",
      turns:Array.isArray(options.turns)?options.turns:[],
      responseFormat:options.responseFormat||"mp3",
      speed:Number(options.speed??1),
      instructions:options.instructions||"",
      exaggeration:Number(options.exaggeration??0.5),
      pace:Number(options.pace??0.5),
      temperature:Number(options.temperature??0.8),
      seed:Number(options.seed??0),
      referenceAudioBase64:options.referenceAudioBase64||"",
      referenceText:options.referenceText||"",
      voiceConsent:options.voiceConsent===true,
      gender:options.gender||"Female",
      emotion:options.emotion||"neutral"
    };
    const response=await fetch(OPENVOICE_API_BASE+"/api/v1/tts/generate",{
      method:"POST",
      headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},
      body:JSON.stringify(payload),
      signal:AbortSignal.timeout(100000)
    });
    if(!response.ok){
      const data=await response.json().catch(()=>({}));
      throw new Error(data.message||"Speech generation failed with HTTP "+response.status+".");
    }
    const contentType=(response.headers.get("content-type")||"").split(";")[0].toLowerCase();
    if(!contentType.startsWith("audio/"))throw new Error("The speech service returned an invalid audio response. Please retry.");
    const blob=await response.blob();
    if(!blob.size)throw new Error("The speech provider returned an empty audio file.");
    return blob;
  }
  async function runApiPlaygroundExample(){
    const host=$("#apiRunResult");
    const show=message=>{if(host)host.textContent=message;else toast(message);};
    const kind=document.querySelector("[data-api-kind].active")?.dataset.apiKind||
      document.querySelector("[data-code-tab].active")?.dataset.codeTab||"text";
    if(!(authUser||firebaseAuth?.currentUser)){show("Sign in to run this authenticated example.");navigate("signin");return;}
    if(!OPENVOICE_API_BASE){show("The Render backend URL is not configured.");return;}
    const buttons=[...document.querySelectorAll('[data-action="api-run"]')];
    buttons.forEach(button=>{button.disabled=true;button.textContent="Running…";});
    if(host)host.replaceChildren(document.createTextNode("Connecting to OpenVoice…"));
    try{
      if(kind==="text"){
        const blob=await openVoiceAudio("Hello from OpenVoiceLabs. Your ideas deserve a voice.",{
          language:"auto",provider:"openrouter",model:"fish-audio/s2.1-pro-free:free",responseFormat:"mp3",
          instructions:"Speak naturally in the language of the text, with a warm, clear and friendly delivery."
        });
        const url=URL.createObjectURL(blob);
        if(host){host.replaceChildren();const p=document.createElement("p");p.textContent="OpenRouter speech generated successfully.";const audio=document.createElement("audio");audio.controls=true;audio.src=url;audio.preload="metadata";const download=document.createElement("a");download.href=url;download.download="openvoicelabs-api-demo.mp3";download.textContent="Download audio";host.append(p,audio,download);}
        else show("Speech generated successfully.");
      }else if(kind==="music"){
        const data=await openVoiceApi("/api/v1/agents/chat",{message:"Introduce OpenVoiceLabs and explain how the voice studio can help me create a short voiceover.",language:"English",history:[]});
        if(host){host.replaceChildren();const p=document.createElement("p");p.textContent=data.reply||"The agent returned an empty reply.";host.append(p);}else show(data.reply||"Agent reply received.");
      }else{
        const user=firebaseAuth?.currentUser,token=await user.getIdToken();
        const response=await fetch(OPENVOICE_API_BASE+"/api/v1/tts/openrouter-models",{headers:{Authorization:"Bearer "+token},signal:AbortSignal.timeout(25000)});
        const data=await response.json().catch(()=>({}));
        if(!response.ok)throw new Error(data.message||"The speech model catalogue could not be loaded.");
        const models=(data.models||[]).filter(model=>model.isFree===true);
        if(host){host.replaceChildren();const p=document.createElement("p");p.textContent=models.length+" verified free speech models found.";const ul=document.createElement("ul");models.slice(0,8).forEach(model=>{const li=document.createElement("li");li.textContent=model.name||model.id;ul.append(li)});host.append(p,ul);}else show(models.length+" free speech models found.");
      }
    }catch(error){show(error.message||"The OpenVoice API request failed.");if(host)host.classList.add("is-error");toast(error.message||"The OpenVoice API request failed.");}
    finally{buttons.forEach(button=>{button.disabled=false;button.innerHTML="Run example ↗";});}
  }

  async function ensureAgentSession(agent){
    if(activeAgentSession)return activeAgentSession;
    const data=await openVoiceApi("/api/v1/agents/session",agent);
    activeAgentSession=data.sessionId;
    return activeAgentSession;
  }
    function setAgentsChatStatus(label,detail,stateName="ready"){
    const status=$("#agentsChatStatus");
    if(!status)return;
    status.dataset.state=stateName;
    const text=$("#agentsChatStatusText"),meta=$("#agentsChatStatusDetail");
    if(text)text.textContent=label;
    if(meta)meta.textContent=detail;
  }
  function syncAgentsChatStatus(){
    const signedIn=!!(authUser||firebaseAuth?.currentUser);
    setAgentsChatStatus(
      signedIn?"Ready · account connected":"Sign in to start",
      signedIn?"OpenRouter chat · hosted TTS replies":"OpenRouter chat · hosted speech replies require sign-in",
      signedIn?"ready":"needs-auth"
    );
  }
async function sendAgentChat(event){
    event?.preventDefault();const input=$("#agentsChatInput"),messages=$("#agentsChatMessages"),value=input?.value.trim();if(!value||!messages)return;
    setAgentsChatStatus("Connecting to OpenRouter…","Sending your message to the hosted agent backend","loading");
    const user=document.createElement("div");user.className="agents-chat-bubble user";user.textContent=value;messages.appendChild(user);input.value="";
    const pending=document.createElement("div");pending.className="agents-chat-bubble assistant";pending.textContent="Thinking with OpenRouter…";messages.appendChild(pending);messages.scrollTop=messages.scrollHeight;
    agentOrbState=2;
    try{
      const language=$("#agentChatLanguage")?.value||"en";
      const agent={name:$("#agentsPersonaName")?.textContent||"OpenVoice agent",instructions:"You are a helpful, friendly, concise OpenVoiceLabs conversational assistant. Respond naturally and clearly."};
      await ensureAgentSession(agent);
      const history=state.agentConversation.slice(-20);
      const selectedModel=state.agentChatModelId||"openrouter/free";
      const data=await openVoiceApi("/api/v1/agents/chat",{message:value,agent,sessionId:activeAgentSession,language:languageName(language),history,model:selectedModel});
      setAgentsChatStatus("OpenRouter replied",$("#agentChatAutoSpeak")?.checked?"Preparing hosted speech…":"Reply ready · tap Speak reply for audio","connected");
      state.agentConversation.push({role:"user",content:value},{role:"assistant",content:data.reply});
      pending.textContent=data.reply;
      const speechChoice=state.agentSpeechModelId||"auto";
      const openRouterSpeech=speechChoice.startsWith("openrouter:");
      const speechProvider=["chatterbox","svara","indicf5"].includes(speechChoice)?speechChoice:"";
      const voiceMode=$("#agentChatVoiceType")?.value==="reference"?"reference":openRouterSpeech?"openrouter":"default";
      const speechConfig={
        provider:speechProvider,
        model:openRouterSpeech?speechChoice.slice(10):"",
        voice:state.agentOpenRouterVoiceName,
        responseFormat:state.agentOpenRouterFormat
      };
      const speakReply=()=>attachAgentSpeech(
        pending,data.reply,language,state.agentChatReferenceAudioBase64,state.agentChatReferenceText,
        state.agentChatVoiceConsent,($("#agentChatVoiceType")?.value==="Male"?"Male":"Female"),
        "neutral",voiceMode,speechConfig
      );
      if($("#agentChatAutoSpeak")?.checked)await speakReply();
      else{
        const play=document.createElement("button");play.type="button";play.className="agent-speak-button";play.textContent="▶ Speak reply";
        play.addEventListener("click",speakReply);
        pending.append(play);
      }
    }catch(error){
      const message=error.message||"The agent could not respond. Please try again.";
      pending.textContent=message;
      const needsAuth=/sign in|session/i.test(message);
      setAgentsChatStatus(needsAuth?"Sign in to continue":"Connection failed",message,needsAuth?"needs-auth":"error");
    }
    finally{messages.scrollTop=messages.scrollHeight;window.setTimeout(()=>{if(!agentDemoActive)agentOrbState=0},650);}
  }
  function toggleAgentPersona(){
    const menu=$("#agentsPersonaMenu"),button=$(".agents-persona");if(!menu||!button)return;
    menu.hidden=!menu.hidden;button.setAttribute("aria-expanded",menu.hidden?"false":"true");
  }
  function handleAction(action,el){
    switch(action){
      case "create":openModal("create");break;
      case "media-connect":toast("Add the Higgsfield API key to a secure server secret and deploy the generation backend. Never paste it into this page.");break;
      case "media-generate":{const prompt=$("#mediaPrompt")?.value.trim();if(!prompt){toast("Describe the image or video you want to create first.");break}toast("Creative brief saved in this preview. Live Higgsfield generation is not enabled until the secure backend is connected.");break;}
      case "orb-start":startOrbCapture();break;
      case "orb-stop":stopOrbCapture();break;
      case "orb-demo":runOrbDemo();break;
      case "agent-demo-send":sendAgentDemo();break;
      case "agent-call":startAgentDemo();break;
      case "agent-persona":toggleAgentPersona();break;
      case "sales":toast("Talk to sales: sales contact details will be added here.");break;
      case "api-run":runApiPlaygroundExample();break;
      case "api-copy":{const code=$("#openVoiceApiCode")?.textContent||$("#apiCodeSample")?.textContent||"";if(navigator.clipboard?.writeText)navigator.clipboard.writeText(code).then(()=>toast("Code copied.")).catch(()=>toast("Select and copy the code manually."));else toast("Clipboard access is unavailable in this browser.");break;}
      case "creative-preview":playCreativePreview();break;
      case "localize-preview-play":playLocalizationPreview();break;
      case "close-modal":closeModal();break;
      case "choose-voice":navigate("voices");break;
      case "choose-language":{
        const code=el.dataset.languageCode;
        if(ttsLanguageCatalog.some(item=>item.code===code)){
          state.ttsLanguage="auto";
          state.ttsProvider="openrouter:fish-audio/s3-pro:free";
          navigate("text");
        }
        break;
      }
      case "use-voice":closeModal();navigate("voices");break;
      case "preview":previewTtsAudio();break;
      case "generate":{
        const turns=composeTtsTurns();
        if(!turns.length){toast("Write your script before generating.");$("#ttsText")?.focus();break;}
        const payload=currentTtsSettings();
        const script=turns.map(turn=>turn.text).join("\n\n");
        generateTtsSpeech(script,{settings:payload});
        break;
      }
      case "tts-open-voices":openTtsDrawer("voices");break;
      case "tts-open-models":openTtsDrawer("models");break;
      case "tts-select-model":{
        const model=(state.ttsOpenRouterModels||[]).find(item=>item.id===el.dataset.modelId&&item.isFree===true&&openRouterPricingStatus(item)==="free");
        if(!model){toast("That speech model is not currently verified as free.");break;}
        state.ttsProvider="openrouter:"+model.id;
        state.ttsOpenRouterVoiceSearch="";
        renderOpenRouterModelOptions();
        updateTtsModelHints();
        renderOpenRouterSpeechControls();
        closeModal();
        toast(publicSpeechModelName(model)+" selected.");
        break;
      }
      case "tts-open-settings":openTtsDrawer("settings");break;
      case "tts-open-history":openTtsDrawer("history");break;
      case "tts-open-languages":state.ttsLanguageSearch="";openTtsDrawer("languages");break;
      case "tts-clear-language-search":{
        state.ttsLanguageSearch="";
        const search=$("#ttsLanguageSearch");if(search)search.value="";
        const results=$("#ttsLanguageResults");if(results)results.innerHTML=renderTtsLanguageList();
        search?.focus();break;
      }
      case "tts-save-voice":saveTtsVoiceStyle();break;
      case "tts-add-speaker":{
        const focusId=beginTtsDialogue();if(focusId)refreshTtsDialogueEditor(focusId);break;
      }
      case "tts-remove-speaker":{
        state.ttsTurns=state.ttsTurns.filter(turn=>turn.id!==el.dataset.turnId);
        if(!state.ttsTurns.length)state.ttsText="";
        refreshTtsDialogueEditor();break;
      }
      case "tts-move-speaker":moveTtsTurn(el.dataset.turnId,el.dataset.direction);break;
      case "tts-undo-clear":{
        if(state.ttsUndoText!==null){state.ttsText=state.ttsUndoText;state.ttsUndoText=null;updateTtsEditor();const status=$("#ttsOutputStatus");if(status){status.hidden=true;status.textContent="";}$("#ttsText")?.focus();}
        break;
      }
      case "tts-toggle-handoff":{
        const menu=document.querySelector('[data-generation-menu="'+CSS.escape(el.dataset.generationId)+'"]');
        const shouldOpen=!!menu&&menu.hidden;
        document.querySelectorAll(".tts-continue-menu").forEach(other=>{other.hidden=true;});
        document.querySelectorAll(".tts-continue-trigger").forEach(trigger=>trigger.setAttribute("aria-expanded","false"));
        if(menu){menu.hidden=!shouldOpen;el.setAttribute("aria-expanded",shouldOpen?"true":"false");}
        break;
      }
      case "tts-handoff":{
        const item=state.ttsHistory.find(entry=>entry.id===el.dataset.generationId);
        if(!item?.blob){toast("This audio is no longer available in the current session.");break;}
        const target=el.dataset.target||"";
        if(!["dubbing","changer","transcribe","isolator"].includes(target)){
          toast("That tool cannot accept an audio handoff yet.");
          break;
        }
        const file=new File([item.blob],item.filename||"OpenVoiceLabs-Voiceover.mp3",{type:item.blob.type||"audio/mpeg"});
        state.ttsHandoffAudioBlob=item.blob;
        state.ttsHandoffAudioName=file.name;
        state.ttsHandoffAudioUrl=item.url;
        state.ttsHandoffTarget=target;
        if(target==="dubbing"){state.dubbingFile=file.name;state.dubbingFileObject=file;}
        else state.toolFile=file;
        closeModal();
        navigate(target);
        toast("Generated audio attached to "+(pageNames[target]||"the next tool")+".");
        break;
      }
      case "tts-clear-handoff":{
        state.ttsHandoffAudioBlob=null;state.ttsHandoffAudioName="";state.ttsHandoffAudioUrl="";state.ttsHandoffTarget="";state.dubbingFileObject=null;
        if(["changer","transcribe","isolator"].includes(state.page))state.toolFile=null;
        if(state.page==="dubbing"){state.dubbingFile="";}
        render();break;
      }
      case "tts-auto-tag":autoTagTtsText();break;
      case "tts-auto-tag-menu":{
        state.ttsAutoTagMenuOpen=!state.ttsAutoTagMenuOpen;
        const menu=$("#ttsAutoTagMenu");if(menu)menu.hidden=!state.ttsAutoTagMenuOpen;
        break;
      }
      case "tts-auto-tag-mode":{
        state.ttsAutoTagMode=el.dataset.mode||"balanced";
        state.ttsAutoTagMenuOpen=false;
        const menu=$("#ttsAutoTagMenu");if(menu)menu.hidden=true;
        autoTagTtsText();break;
      }
      case "clear-text":{
        state.ttsUndoText=state.ttsText;
        state.ttsText="";
        if($("#ttsText"))$("#ttsText").value="";
        updateTtsEditor();showTtsUndoStatus();break;
      }
      case "sample-text":state.ttsText="Every great story deserves to be heard. Let your ideas travel further with a voice that feels clear, expressive and natural.";updateTtsEditor();$("#ttsText")?.focus();break;
      case "dub-next":
        if(state.dubStep===1&&!state.dubbingFile){toast("Choose an audio or video file first.");break}
        if(state.dubStep<3){state.dubStep++;render()}else toast("Dubbing API connection point is ready.");break;
      case "dub-back":state.dubStep=Math.max(1,state.dubStep-1);render();break;
      case "tool-process":{const file=$("#toolFile")?.files?.[0]||state.toolFile;if(!file){toast("Upload a file first to continue.");break}toast("File selected. Connect the processing API to run this tool.");break}
      case "favorite":{const name=el.dataset.voice;if(state.favorites.includes(name))state.favorites=state.favorites.filter(x=>x!==name);else state.favorites.push(name);if(state.page==="voices")render();break}
      case "use-voice":closeModal();navigate("voices");break;
      case "upgrade":openModal("upgrade");break;
      case "profile":if(authUser||firebaseAuth?.currentUser){navigate("apphome")}else{navigate("signin")}break;
      case "sidebar-toggle":{const side=$("#ovlSidebar"),scrim=$("#ovlSidebarScrim");const open=!side?.classList.contains("open");side?.classList.toggle("open",open);if(scrim){scrim.hidden=!open;scrim.classList.toggle("visible",open);}const toggle=document.querySelector(".ovl-mobile-menu");if(toggle)toggle.setAttribute("aria-expanded",String(open));break;}
      case "sidebar-close":$("#ovlSidebar")?.classList.remove("open");if($("#ovlSidebarScrim")){$("#ovlSidebarScrim").hidden=true;$("#ovlSidebarScrim").classList.remove("visible");}document.querySelector(".ovl-mobile-menu")?.setAttribute("aria-expanded","false");break;
      case "sidebar-more":state.sidebarMoreOpen=!state.sidebarMoreOpen;{const links=$("#ovlMoreLinks");if(links)links.hidden=!state.sidebarMoreOpen;const trigger=document.querySelector('[data-action="sidebar-more"]');if(trigger){trigger.setAttribute("aria-expanded",String(state.sidebarMoreOpen));const arrow=trigger.querySelector("b");if(arrow)arrow.textContent=state.sidebarMoreOpen?"⌃":"›";}}break;
      case "app-profile":{
        $("#ovlSidebar")?.classList.remove("open");
        const scrim=$("#ovlSidebarScrim");if(scrim){scrim.hidden=true;scrim.classList.remove("visible");}
        document.querySelector(".ovl-mobile-menu")?.setAttribute("aria-expanded","false");
        const panel=$("#ovlProfileMenu");if(panel)panel.hidden=!panel.hidden;
        if($("#ovlNotifications"))$("#ovlNotifications").hidden=true;
        break;
      }
      case "app-notifications":{const panel=$("#ovlNotifications");if(panel)panel.hidden=!panel.hidden;if($("#ovlProfileMenu"))$("#ovlProfileMenu").hidden=true;break;}
      case "home-more":{const panel=$("#homeMoreMenu");if(panel)panel.hidden=!panel.hidden;el.setAttribute("aria-expanded",String(!panel?.hidden));break;}
      case "home-slide":updateAppHomePromo(Number(el.dataset.slide)||0);break;
      case "home-tab":state.homeTab=el.dataset.tab==="recents"?"recents":"quickstarts";render();break;
      case "home-attach":$("#homeAttachment")?.click();break;
      case "home-voice":{const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Recognition){toast("Voice input is not supported in this browser.");break;}const recognition=new Recognition();recognition.lang="en-IN";recognition.interimResults=false;recognition.onresult=event=>{const transcript=event.results?.[0]?.[0]?.transcript||"";const field=$("#homePrompt");if(field){field.value=(field.value.trim()?field.value.trim()+" ":"")+transcript;field.dispatchEvent(new Event("input",{bubbles:true}));}};recognition.onerror=()=>toast("Voice input could not start. Check microphone permission.");recognition.start();break;}
      case "invite-team":toast("Team invitations will be available when workspace collaboration is connected.");break;
      case "auth-signout":if(firebaseAuth)firebaseAuth.signOut().then(()=>navigate("home",{replace:true})).catch(error=>toast(authErrorText(error)));else navigate("home",{replace:true});break;
      case "auth-forgot":sendAuthPasswordReset();break;
      case "auth-google":startGoogleAuth();break;
      case "auth-switch":authRedirectError="";navigate(el.dataset.mode==="signup"?"signup":"signin");break;
      case "auth-signup":if(authUser||firebaseAuth?.currentUser)navigate("apphome");else navigate("signup");break;
      case "auth-legal":toast("OpenVoice Labs legal documents are being prepared for publication.");break;
      case "auth-toggle-password":{const input=$("#authPassword");if(input){input.type=input.type==="password"?"text":"password";el.setAttribute("aria-label",input.type==="password"?"Show password":"Hide password")}break;}
      case "help":case "notifications":case "privacy":case "status":toast("This workspace section will be connected in a later release.");break;
      case "filter-projects":toast("Project filters will be available when project data is connected.");break;
      case "explore-tools":$(".suite-heading")?.scrollIntoView({behavior:"smooth",block:"start"});break;
      case "studio-add-track":toast("Timeline layout is ready. Connect the production engine to add media tracks.");break;
      case "agent-test":toast("Agent testing requires a connected realtime model.");break;
      case "agent-save":saveAgentDraft();break;
      case "agent-new":if($("#agentName")){$("#agentName").value="New voice agent";$("#agentVoice").value="default";$("#agentVoiceSample").value="";$("#agentVoiceConsent").checked=false;state.agentReferenceAudioName="";if($("#agentVoiceSampleName"))$("#agentVoiceSampleName").textContent="Built-in voice. Choose a reference option to upload audio.";$("#agentLanguage").value="en";state.agentReferenceAudioBase64="";state.agentReferenceText="";state.agentVoiceConsent=false;state.agentTestConversation=[];$("#agentGreeting").value="Hello! How can I help you today?";$("#agentInstructions").value="You are a helpful, friendly voice assistant. Answer clearly, ask one question at a time, and never invent information.";$("#agentTestLog").innerHTML="";updateAgentVoiceRequirements();updateAgentPreview();}break;
      case "agent-mic":startAgentRecognition();break;
      case "agent-speak-greeting":speakAgentText($("#agentGreeting")?.value.trim()||"Hello!");break;
      case "realtime-start":toast("Realtime sessions require a secure server-issued token.");break;
      case "workspace-generate":{const kind=el.dataset.kind;const prompt=$("#workspacePrompt")?.value.trim();if(["clone","align","media","remix"].includes(kind)&&!$("#workspaceFile")?.files?.length){toast("Add a source file first.");break}if(kind==="clone"&&!$("#cloneConsent")?.checked){toast("Confirm you have permission to clone this voice.");break}if(["soundfx","music","voicedesign","dialogue","agents","align","media","remix","realtime","audionative"].includes(kind)&&!prompt){toast("Add the required prompt or content first.");break}toast("Your "+(pageNames[kind]||"workspace")+" is configured. Connect the backend to run this action.");break;}
    }
  }
  document.addEventListener("click",e=>{
    const homeModeMenu=$("#homePromptModeMenu");
    const homeModeWrap=e.target.closest("[data-home-mode-select]");
    if(homeModeMenu&&!homeModeWrap){
      homeModeMenu.hidden=true;
      $("[data-home-mode-toggle]")?.setAttribute("aria-expanded","false");
    }
    const homeModeToggle=e.target.closest("[data-home-mode-toggle]");
    if(homeModeToggle){
      e.preventDefault();
      const menu=$("#homePromptModeMenu");
      if(menu){menu.hidden=!menu.hidden;homeModeToggle.setAttribute("aria-expanded",String(!menu.hidden));}
      return;
    }
    const homeModeChoice=e.target.closest("[data-home-tool-option]");
    if(homeModeChoice){
      const value=homeModeChoice.dataset.homeToolOption||"text";
      const select=$("#homePromptTool");
      const options={
        text:{label:"Speech",icon:"waveform"},
        music:{label:"Music",icon:"music"},
        clone:{label:"Voice Clone",icon:"clone"},
        image:{label:"Image",icon:"image"},
        video:{label:"Video",icon:"video"},
        dubbing:{label:"Dubbing",icon:"captions"},
        agents:{label:"Avatar / Agent",icon:"messages"}
      };
      const chosen=options[value]||options.text;
      if(select){select.value=value;select.dispatchEvent(new Event("change",{bubbles:true}));}
      const label=$("#homePromptModeLabel"),icon=$("#homePromptModeIcon"),menu=$("#homePromptModeMenu");
      if(label)label.textContent=chosen.label;
      if(icon)icon.innerHTML=ttsIcon(chosen.icon,17);
      document.querySelectorAll("[data-home-tool-option]").forEach(option=>{
        const active=option.dataset.homeToolOption===value;
        option.classList.toggle("is-selected",active);
        option.setAttribute("aria-checked",active?"true":"false");
      });
      if(menu)menu.hidden=true;
      $("[data-home-mode-toggle]")?.setAttribute("aria-expanded","false");
      return;
    }
    const autoTagMenu=$("#ttsAutoTagMenu");
    if(autoTagMenu&&!e.target.closest(".tts-auto-tag-wrap")){
      autoTagMenu.hidden=true;
      state.ttsAutoTagMenuOpen=false;
      document.querySelector('[data-action="tts-auto-tag-menu"]')?.setAttribute("aria-expanded","false");
    }
    const scrollLink=e.target.closest("[data-scroll]");
    if(scrollLink){
      e.preventDefault();
      const target=document.getElementById(scrollLink.dataset.scroll);
      if(target)target.scrollIntoView({behavior:"smooth",block:"start"});
      return;
    }
    const page=e.target.closest("[data-page]");
    if(page){e.preventDefault();closeModal();navigate(page.dataset.page);return}
    const mediaMode=e.target.closest("[data-media-mode]");
    if(mediaMode){
      document.querySelectorAll("[data-media-mode]").forEach(x=>{const active=x===mediaMode;x.classList.toggle("active",active);x.setAttribute("aria-selected",active?"true":"false")});
      const video=mediaMode.dataset.mediaMode==="video";
      const title=$("#mediaCanvasTitle"),type=$("#mediaOutputType"),duration=$("#mediaDurationWrap"),prompt=$("#mediaPrompt"),button=document.querySelector('[data-action="media-generate"]');
      if(title)title.textContent=video?"Video concept":"Image concept";
      if(type)type.textContent=(video?"Video":"Image")+" · "+(document.querySelector("[data-media-ratio].active")?.dataset.mediaRatio||"16:9");
      if(duration)duration.hidden=!video;
      if(prompt)prompt.placeholder=video?"A slow cinematic camera move around a sculptural product, soft reflections and atmospheric light…":"A premium product campaign with soft studio lighting, elegant composition and a cinematic atmosphere…";
      if(button)button.innerHTML=video?"Prepare video <span>✦</span>":"Prepare image <span>✦</span>";
      $("#mediaPreviewArt")?.classList.toggle("is-video",video);
      return;
    }
    const mediaRatio=e.target.closest("[data-media-ratio]");
    if(mediaRatio){document.querySelectorAll("[data-media-ratio]").forEach(x=>x.classList.toggle("active",x===mediaRatio));const type=document.querySelector("[data-media-mode].active")?.dataset.mediaMode||"image";if($("#mediaOutputType"))$("#mediaOutputType").textContent=(type==="video"?"Video":"Image")+" · "+mediaRatio.dataset.mediaRatio;return;}
    const mediaPreset=e.target.closest("[data-media-preset]");
    if(mediaPreset){
      const presets={
        product:"A premium product campaign photographed in a refined studio, sculptural composition, tactile materials, soft directional lighting, confident negative space and a polished commercial finish.",
        editorial:"An editorial creative direction with warm natural light, tactile surfaces, thoughtful composition, subtle imperfections and a premium magazine-art direction.",
        cinematic:"A cinematic scene with expressive camera movement, atmospheric depth, dramatic yet natural lighting, rich tonal contrast and a beautifully composed focal subject."
      };
      if($("#mediaPrompt"))$("#mediaPrompt").value=presets[mediaPreset.dataset.mediaPreset]||"";
      document.querySelectorAll("[data-media-preset]").forEach(x=>x.classList.toggle("selected",x===mediaPreset));
      return;
    }
    const homeTab=e.target.closest("[data-home-tab]");
    if(homeTab){
      const key=homeTab.dataset.homeTab;
      document.querySelectorAll("[data-home-tab]").forEach(x=>{const active=x.dataset.homeTab===key;x.classList.toggle("active",active);x.setAttribute("aria-selected",active?"true":"false")});
      document.querySelectorAll("[data-hub-panel]").forEach(panel=>{panel.hidden=panel.dataset.hubPanel!==key;panel.classList.toggle("active",!panel.hidden)});
      updateHeroProductPreview(key);return;
    }
    const agentTemplate=e.target.closest("[data-agent-template]");if(agentTemplate){applyAgentTemplate(agentTemplate.dataset.agentTemplate);return;}
    const savedAgent=e.target.closest("[data-agent-load]");if(savedAgent){loadAgentDraft(Number(savedAgent.dataset.agentLoad));return;}
    const agentMode=e.target.closest("[data-agent-mode]");
    if(agentMode){setAgentMode(agentMode.dataset.agentMode);return}
    const personaChoice=e.target.closest("[data-agent-persona-choice]");
    if(personaChoice){$("#agentsPersonaName").textContent=personaChoice.dataset.agentPersonaChoice;setAgentOrbPalette(personaChoice.dataset.agentPersonaChoice);$("#agentsPersonaMenu").hidden=true;$(".agents-persona")?.setAttribute("aria-expanded","false");return}
    const codeTab=e.target.closest("[data-code-tab]");
    if(codeTab){selectCodeTab(codeTab.dataset.codeTab);return}
    const apiKind=e.target.closest("[data-api-kind]");
    const apiLanguage=e.target.closest("[data-api-language]");
    if(apiKind||apiLanguage){updateApiCode();return}
    const persona=e.target.closest("[data-voice-persona]");
    if(persona){
      stopHomePreviewAudio();
      document.querySelectorAll("[data-voice-persona]").forEach(button=>{const active=button===persona;button.classList.toggle("active",active);button.setAttribute("aria-pressed",active?"true":"false")});
      const profile=creativeVoiceProfiles[persona.dataset.voicePersona]||creativeVoiceProfiles.maya;
      if($("#creativeVoiceName"))$("#creativeVoiceName").textContent=profile.name;
      if($("#creativeVoiceDescription"))$("#creativeVoiceDescription").textContent=profile.description;
      return;
    }
    const localize=e.target.closest("[data-localize-lang]");
    if(localize){
      stopHomePreviewAudio();
      const key=localize.dataset.localizeLang;
      document.querySelectorAll("[data-localize-lang]").forEach(button=>{const active=button===localize;button.classList.toggle("active",active);button.setAttribute("aria-pressed",active?"true":"false")});
      if($("#localizePreviewText"))$("#localizePreviewText").textContent=(localizationSamples[key]||localizationSamples.en).text;
      if($("#localizePreviewStatus"))$("#localizePreviewStatus").textContent="OpenRouter speech preview";
      return;
    }
    const pricing=e.target.closest("[data-pricing]");
    if(pricing){updatePricing(pricing.dataset.pricing);return}
    const preset=e.target.closest("[data-prompt]");if(preset){const field=$("#workspacePrompt");if(field)field.value=preset.dataset.prompt;return}
    const tab=e.target.closest("[data-tab]");
    if(tab){const parent=tab.closest(".workspace-tabs");parent?.querySelectorAll(".workspace-tab").forEach(x=>x.classList.toggle("active",x===tab));toast(tab.dataset.tab==="create"?"Create workspace selected":tab.dataset.tab==="history"?"History will appear when projects are connected":"Workspace settings selected");return}
    const voiceTab=e.target.closest("[data-tts-voice-tab]");
    if(voiceTab){state.ttsVoiceTab=voiceTab.dataset.ttsVoiceTab;state.ttsVoiceSearch="";openTtsDrawer("voices");return;}
    const languageChoice=e.target.closest("[data-tts-language]");
    if(languageChoice){selectTtsLanguage(languageChoice.dataset.ttsLanguage);return;}
    const voiceStyle=e.target.closest("[data-tts-voice-style]");
    if(voiceStyle){
      state.ttsVoiceStyle=voiceStyle.dataset.ttsVoiceStyle;
      closeModal();
      const pill=document.querySelector(".tts-voice-pill"),style=selectedTtsVoiceStyle();
      if(pill){pill.querySelector(".tts-voice-pill-copy strong").textContent=style.name;pill.querySelector(".tts-voice-avatar").textContent=style.name==="Auto-select voice"?"◉":style.name.charAt(0);}
      return;
    }
    const promptPreset=e.target.closest("[data-tts-preset]");
    if(promptPreset){generateTtsPrompt(promptPreset.dataset.ttsPreset,promptPreset);return;}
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
  $("#mobileMenu")?.addEventListener("click",()=>$("#sidebar")?.classList.toggle("open"));
  $("#globalSearch")?.addEventListener("keydown",e=>{
    if(e.key==="Enter"){const q=e.target.value.toLowerCase();if(q.includes("dub"))navigate("dubbing");else if(q.includes("voice"))navigate("voices");else if(q.includes("project"))navigate("projects");else if(q.includes("speech")||q.includes("text"))navigate("text");else toast("Try searching for voices, dubbing or projects.");}
  });
  document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="agentDemoInput"){e.preventDefault();sendAgentDemo()}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#globalSearch")?.focus()}if(e.key==="Escape")closeModal()});
  $("#creativeScrubber")?.addEventListener("input",e=>{const v=Number(e.target.value)||0;const m=Math.floor(v/60).toString().padStart(2,"0"),sec=Math.floor(v%60).toString().padStart(2,"0");$("#creativeElapsed").textContent=m+":"+sec});
  document.addEventListener("click",e=>{if(!e.target.closest(".agents-persona-wrap")){const menu=$("#agentsPersonaMenu");if(menu)menu.hidden=true;$(".agents-persona")?.setAttribute("aria-expanded","false")}});
  document.addEventListener("contextmenu",e=>{
    if(e.target.closest("[data-protected-logo]"))e.preventDefault();
  },{capture:true});
  document.addEventListener("dragstart",e=>{
    if(e.target.closest("[data-protected-logo]"))e.preventDefault();
  },{capture:true});

  if (isProtectedPage(state.page)) document.body.classList.add("app-booting");
  if (isProtectedPage(state.page) && !firebaseAuth) state.page = "signin";
  try{
    const saved=JSON.parse(localStorage.getItem("ovl-tts-saved-voice-styles")||"[]");
    if(Array.isArray(saved))state.ttsSavedVoiceStyles=saved.filter(id=>ttsVoiceStyles.some(style=>style.id===id));
    const recent=JSON.parse(localStorage.getItem("ovl-tts-recent-languages")||"[]");
    if(Array.isArray(recent))state.ttsRecentLanguages=recent.filter(code=>fishS3LanguageCatalog.some(item=>item.code===code)).slice(0,8);
  }catch(_){}
  bindTtsViewport();
  render();
  initFirebaseAuth();
  window.addEventListener("pageshow",event=>{
    if(!event.persisted)return;
    const restoredPage=resolvePageFromPath(window.location.pathname);
    state.page=restoredPage;
    authUser=firebaseAuth?.currentUser||authUser||null;
    authReady=!!authUser||!isProtectedPage(restoredPage)||!firebaseAuth;
    if(isProtectedPage(restoredPage)&&!authUser&&firebaseAuth){
      navigate("signin",{replace:true,skipAuth:true});
      return;
    }
    render();
  });
  window.addEventListener("popstate", event => {
    const currentPage = state.page;
    const active = document.activeElement;
    const editorFocused = currentPage === "text" && !!active?.matches?.("#ttsText, [data-tts-turn-text]");
    const viewportHeight = window.visualViewport?.height || window.innerHeight || 0;
    const keyboardVisible = editorFocused && (
      document.body.classList.contains("tts-keyboard-open") ||
      (window.screen?.height && window.screen.height - viewportHeight > 120)
    );
    const nextPage = event.state?.ovlRoute && pageNames[event.state.page]
      ? event.state.page
      : resolvePageFromPath(window.location.pathname);

    // Let Android dismiss the IME first. If a browser emits popstate while the
    // keyboard is visibly open, restore this route once, blur the editor, and
    // let the following Back navigate normally.
    if (keyboardVisible) {
      if (nextPage !== currentPage) {
        try {
          history.pushState(
            {ovlRoute:true,page:currentPage,scrollY:window.scrollY||0},
            "",
            routePaths[currentPage]
          );
        } catch (_) {}
      }
      active.blur?.();
      document.body.classList.remove("tts-keyboard-open");
      return;
    }

    // Skip stale same-page entries left by the old TTS guard. A single Back
    // press should reach the actual previous screen, not appear to do nothing.
    if (nextPage === currentPage) {
      if (history.length > 1) history.back();
      return;
    }

    if (isProtectedPage(nextPage) && !(authUser || firebaseAuth?.currentUser)) {
      state.page = nextPage;
      navigate("signin",{replace:true,skipAuth:true});
      return;
    }

    state.page = nextPage;
    render();
    const restoreY = Number(event.state?.scrollY);
    requestAnimationFrame(() => window.scrollTo(0,Number.isFinite(restoreY)?restoreY:0));
  });
})();