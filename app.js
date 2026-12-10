const pages={
home:["Voice AI, built for creation","Create lifelike speech, design unique voices, localize audio and build conversational experiences with one flexible creative platform.","Explore the platform","Start creating",["Text to Speech","Turn written words into expressive speech with natural pacing and voice control.","Voice Design","Shape a voice for a character, brand or story.","Dubbing","Adapt audio experiences for audiences around the world.","Conversational Agents","Build voice-first experiences that can listen, reason and respond."]],
products:["One platform. Many ways to create.","A connected toolkit for speech, sound, localization and real-time voice experiences.","Explore products","Get started",["Text to Speech","Create expressive voiceovers from text.","Speech to Text","Convert spoken audio into useful text.","Voice Lab","Explore, design and manage original voices.","Sound & Music","Create soundscapes, effects and music for your projects."]],
solutions:["Voice experiences for every team","Bring natural voice interfaces and audio content into the products and workflows you already use.","Explore solutions","Talk to our team",["For creators","Produce narration, character voices and audio content.","For businesses","Scale consistent voice experiences across teams.","For developers","Build voice features with flexible APIs.","For publishers","Make written content accessible through audio."]],
"sign-in":["Welcome back","Sign in to your OpenVoiceLabs workspace.","Continue","Create account",["Workspace access","Your projects and saved work.","Voice library","Your saved voice designs.","Usage","Review your activity and usage."]],
"sign-up":["Make something people can hear","Create an OpenVoiceLabs account to explore voice tools and creative workflows.","Create account","Explore products",["Start with speech","Generate your first voice sample.","Build a voice","Create a voice identity for your project.","Ship an experience","Bring voice into your product."]]
};
const catalog={
"home":"Home","products":"Products","text-to-speech":"Text to Speech","speech-to-text":"Speech to Text","voice-cloning":"Voice Cloning","voice-design":"Voice Design","agents":"Conversational Agents","music":"Music Generation","dubbing":"Dubbing","sound-effects":"Sound Effects","solutions":"Solutions","creators":"For Creators","businesses":"For Businesses","developers":"Developers","api":"API","pricing":"Pricing","docs":"Documentation","blog":"Stories & Insights","about":"About OpenVoiceLabs","safety":"Safety","contact":"Contact","sign-in":"Log in","sign-up":"Sign up"};
const detail={
"text-to-speech":["Give every word a voice","Create expressive speech from text with adjustable delivery, pacing and character."],
"speech-to-text":["Turn audio into text","Transcribe spoken content into searchable, useful text for your workflows."],
"voice-cloning":["Build a consistent voice identity","Create authorized voice replicas for projects where consent and control matter."],
"voice-design":["Design a voice from an idea","Describe the sound you imagine and shape a voice for your creative work."],
"agents":["Build voice-first agents","Create conversational experiences that can listen, respond and help users complete tasks."],
"music":["Create music for your projects","Explore original musical ideas, moods and sound beds for your content."],
"dubbing":["Make content travel further","Localize spoken content while preserving the intent and energy of the original."],
"sound-effects":["Create the sound around the story","Generate sound concepts and effects for films, games and digital experiences."],
"developers":["Build with voice APIs","Bring speech and audio capabilities into your applications with developer-first tools."],
"api":["Voice tools for your stack","Explore API concepts, integration patterns and examples for your product."],
"pricing":["Plans that grow with your work","Choose a starting point for experimenting, creating and building at scale."],
"docs":["Learn how to build","Browse guides, API concepts and practical integration walkthroughs."],
"blog":["Ideas from the world of voice","Product updates, creative workflows and perspectives on audio technology."],
"about":["A more human way to interact","OpenVoiceLabs explores how voice can make digital experiences more natural."],
"safety":["Voice technology with responsibility","Consent, transparency and safeguards are central to how voice tools should be used."],
"contact":["Let's build something together","Reach out about product questions, partnerships or team requirements."],
"solutions":["Voice AI for real work","Explore practical ways to use speech and audio across creative and product workflows."],
"creators":["More room to create","Tools for creators who want to make high-quality audio content."],
"businesses":["Voice experiences at scale","Help teams create consistent audio experiences across products and channels."]
};
function route(){let p=location.hash.replace(/^#\/?/,"").replace(/^public\//,"")||"home";return catalog[p]?p:"home"}
function render(){const key=route(),d=pages[key]||[...(detail[key]||[catalog[key]||"OpenVoiceLabs","Explore voice and audio tools designed for creative and product workflows."]),"Explore features","Get started",["Explore the platform","Discover tools and workflows for your projects.","Designed for real work","Flexible capabilities for creators, teams and developers.","Built with care","Clear controls and responsible product practices."]];const [title,desc,cta,cta2,items]=d;const app=document.getElementById("app");app.innerHTML=`<section class="page-hero"><div class="eyebrow">OPENVOICELABS / ${(catalog[key]||"HOME").toUpperCase()}</div><h1>${title}</h1><p>${desc}</p><div class="actions"><a class="button" href="#/sign-up">${cta}</a><a class="button secondary" href="#/products">${cta2}</a></div></section><section class="feature-grid">${items.map((x,i)=>`<article class="feature"><div class="num">0${i+1} / FEATURE</div><h3>${x[0]}</h3><p>${x[1]}</p></article>`).join("")}</section>`;document.title=(catalog[key]||"Home")+" — OpenVoiceLabs";document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("active",a.hash==="#/"+key))}
window.addEventListener("hashchange",render);render();