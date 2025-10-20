(function (App) {
  const chat = document.getElementById("chat");
  const input = document.getElementById("in");
  const send  = document.getElementById("send");
  const mic   = document.getElementById("mic");

  function push(who, html){
    const div = document.createElement("div");
    div.className = `msg ${who}`;
    div.innerHTML = html;
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
  }

  push("bot", "Faça perguntas específicas e eu respondo <em>só aquele trecho</em> do prontuário. Exemplos: <em>quantos anos tem?</em> / <em>natural de onde?</em> / <em>estado civil?</em> / <em>tem filhos?</em> / <em>onde reside?</em> / <em>mora com quem?</em> / <em>idade dos filhos?</em>");

  function handle(){
    const q = input.value.trim();
    if (!q) return;
    push("usr", q);
    input.value = "";

    const out = App.Router.respond(q);
    if (out) { push("bot", out); return; }

    push("bot","Não identifiquei o ponto específico. Exemplos: <em>idade</em>, <em>natural de onde</em>, <em>estado civil</em>, <em>tem filhos/quantos filhos</em>, <em>onde reside</em>, <em>mora com quem</em>, <em>idade dos filhos</em>.");
  }

  send.addEventListener("click", handle);
  input.addEventListener("keydown", (e)=>{ if(e.key==="Enter") handle(); });

  let rec = null, listening = false;
  if ('webkitSpeechRecognition' in window) {
    const SR = window.webkitSpeechRecognition;
    rec = new SR();
    rec.lang = 'pt-BR';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart  = ()=>{ mic.classList.add('rec'); mic.textContent = "⏺️"; mic.title = "Gravando… clique para parar"; };
    rec.onend    = ()=>{ mic.classList.remove('rec'); mic.textContent = "🎙️"; mic.title = "Falar"; listening=false; };
    rec.onerror  = ()=>{ mic.classList.remove('rec'); listening=false; };
    rec.onresult = (ev)=>{ input.value = ev.results[0][0].transcript; handle(); };
  } else {
    mic.disabled = true;
    mic.title = "Speech-to-Text não suportado neste navegador (use Chrome/Edge ou digite).";
  }
  mic.addEventListener('click', ()=>{
    if (!rec) return;
    if (!listening){ try{ rec.start(); listening=true; }catch{} }
    else { rec.stop(); }
  });
})(window.App);
