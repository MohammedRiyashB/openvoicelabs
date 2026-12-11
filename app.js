(() => {
  "use strict";
  const root = document.getElementById("app");
  if (!root) return;
  const routes = {welcome:"/",home:"/app/home",create:"/app/create",explore:"/app/explore",library:"/app/library",signin:"/app/sign-in",signup:"/app/sign-up"};
  const pageFor = p => Object.keys(routes).find(k => routes[k] === p) || "welcome";
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const initials = v => String(v || "U").trim().split(/[\s@._-]+/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase() || "U";
  const readDrafts = () => { try { return JSON.parse(localStorage.getItem("ovl_music_drafts") || "[]"); } catch (_) { return []; } };
  const s = {page:pageFor(location.pathname.replace(/\/+$/,"") || "/"),user:null,authReady:false,prompt:"",title:"",lyrics:"",lyricsMode:"auto",genre:"Pop",mood:"Hopeful",language:"English",vocals:"With vocals",mobile:false,search:"",drafts:readDrafts(),musicStatus:'',musicBusy:false,musicAudioUrl:'',musicAudioName:'openvoicelabs-music.mp3'};
  const auth = (() => { try { return window.firebase?.apps?.length ? window.firebase.auth() : null; } catch (_) { return null; } })();
  s.authReady=!auth;
  function toast(msg) {
    let n=document.querySelector(".toast");
    if(!n){n=document.createElement("div");n.className="toast";document.body.appendChild(n);}
    n.textContent=msg;n.classList.add("show");clearTimeout(s.toastTimer);s.toastTimer=setTimeout(()=>n.classList.remove("show"),3200);
  }
  function go(page){if(!routes[page])return;if(["home","create","explore","library"].includes(page)&&!s.user){s.nextPage=page;page="signin";}s.page=page;s.mobile=false;history.pushState({page},"",routes[page]);render();window.scrollTo({top:0,behavior:"instant"});}
  function brand(){return '<a class="brand" href="/" data-page="welcome"><span class="brand-mark">♫</span><span><span class="brand-name">OpenVoice<span>Labs</span></span><small class="brand-sub">MUSIC STUDIO</small></span></a>';}
  function shell(content){
    const name=s.user?.displayName||s.user?.email||"Guest creator";
    const nav=[["home","⌂","Home"],["create","✳","Create a song"],["explore","◉","Explore"],["library","▤","My library"]];
    const links=nav.map(x=>'<button class="nav-link '+(s.page===x[0]?"active":"")+'" data-page="'+x[0]+'"><span class="nav-icon">'+x[1]+'</span>'+x[2]+'</button>').join("");
    const user=s.user?'<button class="top-avatar" data-action="account">'+esc(initials(name))+'</button>':'<button class="pill" data-page="signin">Sign in</button>';
    return '<div class="music-app"><aside class="sidebar '+(s.mobile?"open":"")+'">'+brand()+'<div class="side-label">Workspace</div><nav class="nav-list">'+links+'</nav><div class="nav-spacer"></div><div class="sidebar-note"><b>Make it yours.</b><p>Describe a feeling, a story, or a sound. Shape it into your next song.</p></div><button class="profile-btn" data-action="account"><span class="avatar">'+esc(initials(name))+'</span><span class="profile-copy"><b>'+esc(name)+'</b><small>'+(s.user?"Your account":"Sign in to sync your work")+'</small></span><span>↗</span></button></aside><div class="mobile-overlay '+(s.mobile?"show":"")+'" data-action="close-menu"></div><div class="stage"><header class="topbar"><div class="top-left"><button class="mobile-menu" data-action="mobile-menu">☰</button><div><div class="page-label">'+({home:"Home",create:"Create",explore:"Explore",library:"My library"}[s.page])+'</div><div class="top-kicker">OPENVOICELABS / MUSIC</div></div></div><div class="top-actions"><button class="pill" data-page="create">＋ New song</button>'+user+'</div></header><main class="content">'+content+'<footer class="footer"><span>OPENVOICELABS MUSIC · CREATIVE SPACE</span><span>Built for the sound in your head.</span></footer></main></div></div>';
  }
  function artwork(title,desc,cls,glyph){return '<article class="track-card"><div class="cover '+cls+'"><div class="cover-art">'+glyph+'</div></div><div class="track-meta"><b>'+esc(title)+'</b><span>'+esc(desc)+'</span><div class="track-footer"><span class="tag">IDEA / PREVIEW</span><span>↗</span></div></div></article>';}
  function experience(){return '<div class="experience-page"><header class="experience-nav">'+brand()+'<div class="experience-nav-actions"><button class="text-button" data-page="signin">Sign in</button><button class="btn dark small" data-page="signup">Create account ↗</button></div></header><main><section class="experience-hero"><div class="experience-copy"><span class="eyebrow">A new way to make music</span><h1>Your idea.<br><span>Your sound.</span><br>Your song.</h1><p>Turn a feeling, a memory, or a few words into your next musical idea. Shape the genre, mood, language and lyrics in one creative studio.</p><div class="experience-actions"><button class="btn dark" data-page="signup">Start creating free <span>↗</span></button><button class="btn light" data-page="signin">I already have an account</button></div><div class="experience-proof"><span>✦ Prompt-led creation</span><span>♫ Your creative workspace</span><span>◉ Multiple styles & moods</span></div></div><div class="experience-visual"><div class="experience-orbit orbit-one"></div><div class="experience-orbit orbit-two"></div><div class="experience-vinyl"><div class="vinyl-center">OVL<br><small>MUSIC</small></div></div><div class="float-note note-a">♫ <b>Make it yours</b></div><div class="float-note note-b">✦ FIND YOUR SOUND</div></div></section><section class="experience-features"><div class="experience-section-title"><span class="eyebrow">Inside the studio</span><h2>From a thought to a music brief.</h2><p>A simple creative flow that keeps the important choices in your hands.</p></div><div class="experience-feature-grid"><article class="experience-feature feature-lilac"><span>01 / IDEA</span><div>✳</div><h3>Describe your song</h3><p>Start with a story, a feeling, or the sound you imagine.</p></article><article class="experience-feature feature-blue"><span>02 / STYLE</span><div>♫</div><h3>Shape your sound</h3><p>Choose genre, mood, language and vocal direction.</p></article><article class="experience-feature feature-green"><span>03 / LYRICS</span><div>✎</div><h3>Make it personal</h3><p>Start with an idea for lyrics or bring your own words.</p></article></div></section><section class="experience-cta"><div><span class="eyebrow">Your next song starts here</span><h2>Ready to make something you can feel?</h2><p>Step into OpenVoiceLabs Music Studio and build your first song idea.</p></div><button class="btn dark" data-page="signup">Enter the studio ↗</button></section></main><footer class="experience-footer"><span>OPENVOICELABS MUSIC STUDIO</span><span>Make something you can feel.</span></footer></div>';}
  function home(){
    return '<section class="hero"><div class="hero-copy"><span class="eyebrow">Your music playground</span><h1>Turn the feeling into a song.</h1><p>Start with a simple idea. Choose a sound, set the mood, and shape a track that feels like yours.</p><button class="btn dark" data-page="create">✳ Create your first song <span>↗</span></button></div><div class="hero-art"><div class="record"><span class="record-label">OVL</span></div><span class="hero-sticker">MAKE SOME NOISE ✦</span></div></section><section class="section"><div class="section-head"><div><h2>Start creating</h2><p>Pick a starting point. You can change everything later.</p></div></div><div class="quick-grid"><button class="quick-card" data-action="preset" data-prompt="An uplifting pop song about starting again after a difficult season, with a memorable chorus and bright instrumentation."><span class="quick-icon">✦</span><b>Start with a prompt</b><small>Describe your idea in your own words.</small></button><button class="quick-card" data-action="preset" data-prompt="A cinematic instrumental soundtrack that slowly builds from quiet piano into an emotional orchestral finale."><span class="quick-icon">♫</span><b>Make an instrumental</b><small>Build a soundscape with no vocals.</small></button><button class="quick-card" data-action="preset" data-prompt="A heartfelt Tamil melody about missing home, warm acoustic guitar, gentle percussion and expressive vocals."><span class="quick-icon">♡</span><b>Write a story</b><small>Turn a memory into a melody.</small></button></div></section><section class="section"><div class="section-head"><div><h2>Explore the sound</h2><p>A few directions to spark your next idea.</p></div><button class="text-button" data-page="explore">Explore all ↗</button></div><div class="mini-grid">'+artwork("Neon afterglow","Dream pop · atmospheric","c1","✧")+artwork("Sunday sunlight","Indie folk · warm","c2","☼")+artwork("Green horizon","Ambient · cinematic","c3","◌")+artwork("Midnight letters","R&B · mellow","c4","♡")+'</div></section>';
  }
  function chips(list,selected,action){return '<div class="chip-row">'+list.map(x=>'<button class="chip '+(x===selected?"active":"")+'" data-action="'+action+'" data-value="'+esc(x)+'">'+esc(x)+'</button>').join("")+'</div>';}
  function create(){
    const genres=["Pop","Hip-hop","R&B","Rock","Electronic","Lo-fi","Indie","Cinematic","Folk","Classical","Devotional","K-pop"];
    const moods=["Hopeful","Dreamy","Happy","Melancholic","Energetic","Romantic","Dark","Peaceful","Epic"];
    const langs=["English","Tamil","Hindi","Telugu","Malayalam","Kannada","Bengali","Marathi","Spanish","French","Japanese","Korean","Arabic","Instrumental / No language"];
    const options=langs.map(x=>'<option '+(s.language===x?"selected":"")+'>'+x+'</option>').join("");
    const lyrics=s.lyricsMode==="manual"?'<div class="field"><label for="song-lyrics">Your lyrics</label><textarea id="song-lyrics" placeholder="Verse 1&#10;Write your words here...">'+esc(s.lyrics)+'</textarea></div>':'<div class="info-note"><strong>Auto lyrics selected.</strong> Your song concept will guide the lyric direction. You can switch to custom lyrics at any time.</div>';
    return '<div class="page-title-row"><div><span class="eyebrow">Song workshop</span><h1>Create a song</h1><p>Describe the sound you want to hear. Make it personal.</p></div><button class="btn light small" data-action="save">Save draft</button></div><div class="create-layout"><div><section class="panel"><div class="panel-head"><h3>01 / Your idea</h3><small>THE STARTING POINT</small></div><div class="field"><label for="song-prompt">Describe your song</label><textarea id="song-prompt" placeholder="A soulful Tamil pop song about a late-night drive through the city, nostalgic synths, gentle beat and a huge emotional chorus...">'+esc(s.prompt)+'</textarea><span class="field-hint">Describe the story, instruments, energy and the kind of chorus you imagine.</span></div><div class="field"><label for="song-title">Song title <span class="field-hint">(optional)</span></label><input id="song-title" value="'+esc(s.title)+'" placeholder="Give your track a name"></div></section><section class="panel"><div class="panel-head"><h3>02 / Sound & style</h3><small>SHAPE YOUR VIBE</small></div><div class="field"><label>Genre</label>'+chips(genres,s.genre,"genre")+'</div><div class="field"><label>Mood</label>'+chips(moods,s.mood,"mood")+'</div><div class="two-col"><div class="field"><label for="song-language">Language</label><select id="song-language">'+options+'</select></div><div class="field"><label>Vocal style</label><div class="segmented"><button class="'+(s.vocals==="With vocals"?"active":"")+'" data-action="vocals" data-value="With vocals">With vocals</button><button class="'+(s.vocals==="Instrumental"?"active":"")+'" data-action="vocals" data-value="Instrumental">Instrumental</button></div></div></div></section><section class="panel"><div class="panel-head"><h3>03 / Lyrics</h3><small>WORDS OR MUSIC ONLY</small></div><div class="field"><label>Lyrics mode</label><div class="segmented"><button class="'+(s.lyricsMode==="auto"?"active":"")+'" data-action="lyrics-mode" data-value="auto">Generate lyrics from my idea</button><button class="'+(s.lyricsMode==="manual"?"active":"")+'" data-action="lyrics-mode" data-value="manual">I will write my own</button></div></div>'+lyrics+'</section></div><aside class="sticky-side"><section class="panel"><div class="panel-head"><h3>Song preview</h3><small>YOUR BRIEF</small></div><div class="preview-art"><div class="preview-disc"></div></div><div class="preview-copy"><b>'+esc(s.title||"Untitled song")+'</b><p>'+esc(s.genre)+' · '+esc(s.mood)+' · '+esc(s.language)+'</p></div><div class="info-note"><strong>ACE-Step 1.5 · Hugging Face ZeroGPU</strong> Your song is submitted through the OpenVoiceLabs API and generated by the connected public Space.</div><button class="btn dark" style="width:100%;margin-top:14px" data-action="generate">✳ Generate song <span>→</span></button><div class="status-box show" id="generation-status" role="status"></div><div id="generated-audio"></div></section><section class="panel"><div class="panel-head"><h3>Quick guide</h3></div><div class="muted" style="font-size:10px">Try describing:<br><br>• Genre and instruments<br>• Mood and energy<br>• Story or lyrical theme<br>• Vocal character<br>• How the chorus should feel</div></section></aside></div>';
  }
  function explore(){return '<div class="page-title-row"><div><span class="eyebrow">Find your next direction</span><h1>Explore sounds</h1><p>Browse styles and creative starting points.</p></div><button class="btn small" data-page="create">＋ Create a song</button></div><div class="mini-grid">'+artwork("Neon afterglow","Dream pop · atmospheric","c1","✧")+artwork("Sunday sunlight","Indie folk · warm","c2","☼")+artwork("Green horizon","Ambient · cinematic","c3","◌")+artwork("Midnight letters","R&B · mellow","c4","♡")+artwork("City heartbeat","Hip-hop · energetic","c2","⌁")+artwork("Quiet morning","Lo-fi · peaceful","c3","☁")+artwork("Velvet skies","Soul · romantic","c4","✿")+artwork("Last light","Cinematic · epic","c1","✦")+'</div><div class="section"><div class="info-note"><strong>Discover feed placeholder.</strong> Real community tracks can appear here after a music catalog is connected.</div></div>';}
  function library(){
    const rows=s.drafts.filter(x=>(String(x.title)+" "+String(x.prompt)+" "+String(x.genre)).toLowerCase().includes(s.search.toLowerCase()));
    const cards=rows.map((x,i)=>'<article class="track-card"><div class="cover c'+(i%4+1)+'"><div class="cover-art">♫</div></div><div class="track-meta"><b>'+esc(x.title)+'</b><span>'+esc(x.genre)+' · '+esc(x.mood)+'</span><div class="track-footer"><span class="tag">DRAFT</span><button class="text-button" data-action="open-draft" data-id="'+esc(x.id)+'">Open ↗</button></div></div></article>').join("");
    return '<div class="page-title-row"><div><span class="eyebrow">Your workspace</span><h1>My library</h1><p>Your saved song ideas and drafts live here.</p></div><button class="btn small" data-page="create">＋ New song</button></div><div class="library-tools"><input class="search-input" id="library-search" value="'+esc(s.search)+'" placeholder="Search your drafts..." aria-label="Search drafts"><span class="field-hint">'+rows.length+' saved draft'+(rows.length===1?"":"s")+'</span></div>'+(rows.length?'<div class="mini-grid">'+cards+'</div>':'<div class="empty-state"><div class="empty-icon">♫</div><h3>Your library is waiting.</h3><p>Save a song idea to keep it here. Drafts are stored locally in this browser for now.</p><button class="btn" data-page="create">Create a song ↗</button></div>');
  }
  function authPage(mode){
    const signup=mode==="signup";
    return '<div class="auth-screen"><section class="auth-art">'+brand()+'<div><span class="eyebrow">OpenVoiceLabs Music</span><h1>Good ideas deserve a soundtrack.</h1><p>Sign in to keep your creative workspace close and return to the ideas you love.</p></div><div class="auth-record"></div><div class="brand-sub">MAKE SOMETHING YOU CAN FEEL.</div></section><section class="auth-form-wrap"><div class="auth-card"><span class="eyebrow">'+(signup?"Join the studio":"Welcome back")+'</span><h2>'+(signup?"Create your account":"Sign in")+'</h2><p>'+(signup?"Set up your creator account and start shaping your next song.":"Pick up where your ideas left off.")+'</p><form class="auth-form" id="auth-form" data-mode="'+mode+'">'+(signup?'<div><label for="auth-name">Your name</label><input class="auth-input" id="auth-name" name="name" autocomplete="name" placeholder="Creator name"></div>':'')+'<div><label for="auth-email">Email address</label><input class="auth-input" id="auth-email" name="email" type="email" autocomplete="email" required placeholder="you@example.com"></div><div><label for="auth-password">Password</label><input class="auth-input" id="auth-password" name="password" type="password" autocomplete="'+(signup?"new-password":"current-password")+'" minlength="6" required placeholder="At least 6 characters"></div>'+(signup?'':'<div style="text-align:right;margin-top:-5px"><button class="text-button" type="button" data-action="forgot">Forgot password?</button></div>')+'<button class="btn dark" type="submit">'+(signup?"Create account →":"Sign in →")+'</button></form><div class="divider">OR CONTINUE WITH</div><button class="google-btn" data-action="google">◉ &nbsp; Continue with Google</button><div class="auth-foot">'+(signup?"Already have an account?":"New to the studio?")+' <button data-page="'+(signup?"signin":"signup")+'">'+(signup?"Sign in":"Create an account")+'</button></div><div class="auth-foot"><button data-page="welcome">← Back to experience page</button></div></div></section></div>';
  }
  function render(){
    document.body.classList.toggle("auth-mode",s.page==="signin"||s.page==="signup");
    if(["home","create","explore","library"].includes(s.page)&&!s.user){if(s.authReady){s.page="welcome";history.replaceState({page:"welcome"},"",routes.welcome);}else{s.page="welcome";}}
    root.innerHTML=s.page==="welcome"?experience():(s.page==="signin"||s.page==="signup")?authPage(s.page):shell(s.page==="create"?create():s.page==="explore"?explore():s.page==="library"?library():home());
    if(s.musicStatus){const status=document.getElementById("generation-status");if(status){status.textContent=s.musicStatus;status.classList.add("show");}}
    if(s.musicAudioUrl){const slot=document.getElementById("generated-audio");if(slot){slot.innerHTML='<div class="field" style="margin-top:14px"><audio controls preload="metadata" style="width:100%" src="'+esc(s.musicAudioUrl)+'"></audio><a class="btn light small" style="display:inline-flex;margin-top:10px" href="'+esc(s.musicAudioUrl)+'" download="'+esc(s.musicAudioName)+'">Download audio ↓</a></div>';}}
  }
  function capture(){
    const p=document.getElementById("song-prompt"),t=document.getElementById("song-title"),l=document.getElementById("song-lyrics");
    if(p)s.prompt=p.value;if(t)s.title=t.value;if(l)s.lyrics=l.value;
  }
  function save(){
    capture();if(!s.prompt.trim()&&!s.title.trim()){toast("Add a song idea or title before saving.");return;}
    s.drafts.unshift({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),title:s.title.trim()||"Untitled song",prompt:s.prompt.trim(),lyrics:s.lyrics,lyricsMode:s.lyricsMode,genre:s.genre,mood:s.mood,language:s.language,vocals:s.vocals,savedAt:new Date().toISOString()});
    try{localStorage.setItem("ovl_music_drafts",JSON.stringify(s.drafts));}catch(_){}
    toast("Draft saved to My Library on this device.");
  }
  function setMusicStatus(message){
    s.musicStatus=message;
    const box=document.getElementById("generation-status");
    if(box){box.textContent=message;box.classList.add("show");}
  }
  async function generateMusic(){
    capture();
    if(s.musicBusy)return;
    if(!s.prompt.trim()){toast("Describe your song idea first.");document.getElementById("song-prompt")?.focus();return;}
    if(!auth?.currentUser){toast("Please sign in before generating.");go("signin");return;}
    s.musicBusy=true;s.musicAudioUrl="";s.musicStatus="Connecting to OpenVoiceLabs…";
    const button=document.querySelector('[data-action="generate"]');
    if(button){button.disabled=true;button.textContent="Queuing song…";}
    setMusicStatus("Submitting your song to the generation queue…");
    try{
      const token=await auth.currentUser.getIdToken(true);
      const languageCodes={English:"en",Tamil:"ta",Hindi:"hi",Telugu:"te",Malayalam:"ml",Kannada:"kn",Bengali:"bn",Marathi:"mr",Spanish:"es",French:"fr",Japanese:"ja",Korean:"ko",Arabic:"ar"};
      const prompt=[s.prompt.trim(),"Genre: "+s.genre,"Mood: "+s.mood,"Vocal direction: "+s.vocals,s.vocals==="Instrumental"?"Instrumental only; no singing or vocals.":""].filter(Boolean).join(". ");
      const base=(window.OPENVOICELABS_API_URL||"https://openvoicelabs-api.onrender.com");
      const response=await fetch(base+"/api/v1/music/jobs",{
        method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},
        body:JSON.stringify({prompt,lyrics:s.lyricsMode==="manual"?s.lyrics:"",audio_duration:45,thinking:true,instrumental:s.vocals==="Instrumental",vocal_language:languageCodes[s.language]||"en",audio_format:"mp3"})
      });
      const created=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(created.message||created.error||"Could not create a music job.");
      const jobId=created.jobId;
      if(!jobId)throw new Error("The backend did not return a job ID.");
      setMusicStatus("Song queued. Waiting for a free Hugging Face ZeroGPU slot…");
      const started=Date.now();
      while(Date.now()-started<30*60*1000){
        await new Promise(resolve=>setTimeout(resolve,2500));
        const statusResponse=await fetch(base+"/api/v1/music/jobs/"+encodeURIComponent(jobId),{headers:{"Authorization":"Bearer "+token}});
        const statusData=await statusResponse.json().catch(()=>({}));
        if(!statusResponse.ok)throw new Error(statusData.message||statusData.error||"Could not read generation status.");
        if(statusData.status==="failed")throw new Error(statusData.error||"Music generation failed.");
        if(statusData.status==="succeeded"){
          setMusicStatus("Generation complete. Loading your audio…");
          const audioResponse=await fetch(base+"/api/v1/music/jobs/"+encodeURIComponent(jobId)+"/audio",{headers:{"Authorization":"Bearer "+token}});
          if(!audioResponse.ok)throw new Error("The song finished, but the audio download failed.");
          const blob=await audioResponse.blob();
          s.musicAudioUrl=URL.createObjectURL(blob);
          s.musicAudioName=(s.title.trim()||"openvoicelabs-music").replace(/[^a-z0-9-_]+/gi,"-")+".mp3";
          setMusicStatus("Your song is ready. Play it or download the MP3 below.");
          render();
          return;
        }
        setMusicStatus(statusData.status==="running"?"ACE-Step 1.5 is generating your song on Hugging Face ZeroGPU…":"Song queued. Waiting for a free Hugging Face ZeroGPU slot…");
      }
      throw new Error("Generation is taking longer than 30 minutes. Check your library or try again.");
    }catch(error){
      setMusicStatus(error.message||"Music generation failed.");
      toast(error.message||"Music generation failed.");
    }finally{
      s.musicBusy=false;
      const btn=document.querySelector('[data-action="generate"]');
      if(btn){btn.disabled=false;btn.innerHTML='✳ Generate song <span>→</span>';}
    }
  }
  function authMessage(e){
    const m={"auth/invalid-email":"Enter a valid email address.","auth/user-not-found":"No account was found for this email.","auth/wrong-password":"The password is incorrect.","auth/invalid-credential":"Email or password is incorrect.","auth/email-already-in-use":"An account already exists with this email.","auth/weak-password":"Choose a stronger password with at least 6 characters.","auth/too-many-requests":"Too many attempts. Please try again later.","auth/popup-closed-by-user":"Google sign-in was closed.","auth/unauthorized-domain":"Add this website domain to Firebase Authentication's authorized domains."};
    return m[e?.code]||e?.message||"Authentication failed. Please try again.";
  }
  async function submitAuth(form){
    if(!auth){toast("Firebase Authentication is not available in this build.");return;}
    const mode=form.dataset.mode,data=new FormData(form),email=String(data.get("email")||"").trim(),password=String(data.get("password")||"");
    try{
      if(mode==="signup"){const c=await auth.createUserWithEmailAndPassword(email,password),name=String(data.get("name")||"").trim();if(name&&c.user?.updateProfile)await c.user.updateProfile({displayName:name});}
      else await auth.signInWithEmailAndPassword(email,password);
      s.page=s.nextPage||"home";s.nextPage=null;history.pushState({page:s.page},"",routes[s.page]);render();toast(mode==="signup"?"Account created. Welcome!":"Signed in successfully.");
    }catch(e){toast(authMessage(e));}
  }
  async function googleLogin(){
    if(!auth){toast("Firebase Authentication is not available.");return;}
    try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());s.page=s.nextPage||"home";s.nextPage=null;history.pushState({page:s.page},"",routes[s.page]);render();toast("Signed in with Google.");}
    catch(e){toast(authMessage(e));}
  }
  async function forgot(){
    if(!auth){toast("Firebase Authentication is not available.");return;}
    const email=document.getElementById("auth-email")?.value?.trim();
    if(!email){toast("Enter your email address first.");document.getElementById("auth-email")?.focus();return;}
    try{await auth.sendPasswordResetEmail(email);toast("Password reset email sent. Check your inbox.");}catch(e){toast(authMessage(e));}
  }
  async function signOut(){
    try{await auth?.signOut();s.page="welcome";history.pushState({page:"welcome"},"",routes.welcome);render();toast("Signed out.");}
    catch(e){toast(authMessage(e));}
  }
  root.addEventListener("click",async e=>{
    const pg=e.target.closest("[data-page]");
    if(pg){e.preventDefault();go(pg.dataset.page);return;}
    const b=e.target.closest("[data-action]");if(!b)return;const a=b.dataset.action;
    if(a==="mobile-menu"){s.mobile=!s.mobile;render();}
    else if(a==="close-menu"){s.mobile=false;render();}
    else if(a==="account"){if(s.user){if(confirm("Sign out of OpenVoiceLabs?"))signOut();}else go("signin");}
    else if(a==="preset"){s.prompt=b.dataset.prompt||"";go("create");}
    else if(a==="genre"){s.genre=b.dataset.value;render();}
    else if(a==="mood"){s.mood=b.dataset.value;render();}
    else if(a==="vocals"){s.vocals=b.dataset.value;render();}
    else if(a==="lyrics-mode"){capture();s.lyricsMode=b.dataset.value;render();}
    else if(a==="save")save();
    else if(a==="generate"){generateMusic();}
    else if(a==="open-draft"){
      const d=s.drafts.find(x=>x.id===b.dataset.id);
      if(d){s.prompt=d.prompt||"";s.title=d.title==="Untitled song"?"":d.title;s.lyrics=d.lyrics||"";s.lyricsMode=d.lyricsMode||"auto";s.genre=d.genre||"Pop";s.mood=d.mood||"Hopeful";s.language=d.language||"English";s.vocals=d.vocals||"With vocals";go("create");}
    }
    else if(a==="google")googleLogin();
    else if(a==="forgot")forgot();
  });
  root.addEventListener("submit",e=>{if(e.target.id==="auth-form"){e.preventDefault();submitAuth(e.target);}});
  root.addEventListener("input",e=>{
    if(e.target.id==="song-prompt")s.prompt=e.target.value;
    if(e.target.id==="song-title")s.title=e.target.value;
    if(e.target.id==="song-lyrics")s.lyrics=e.target.value;
    if(e.target.id==="song-language")s.language=e.target.value;
    if(e.target.id==="library-search"){s.search=e.target.value;const pos=e.target.selectionStart;render();const el=document.getElementById("library-search");el?.focus();el?.setSelectionRange(pos,pos);}
  });
  root.addEventListener("change",e=>{if(e.target.id==="song-language")s.language=e.target.value;});
  window.addEventListener("popstate",()=>{s.page=pageFor(location.pathname.replace(/\/+$/,"")||"/");s.mobile=false;render();});
  if(auth?.onAuthStateChanged)auth.onAuthStateChanged(user=>{s.user=user||null;s.authReady=true;if(!s.user&&["home","create","explore","library"].includes(s.page)){s.page="welcome";history.replaceState({page:"welcome"},"",routes.welcome);}else if(s.user&&["signin","signup"].includes(s.page)){s.page="home";history.replaceState({page:"home"},"",routes.home);}render();});
  render();
})();