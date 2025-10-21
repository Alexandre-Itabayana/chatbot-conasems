ModuleLoader.define('Main', ['Router', 'Bootstrap'], function(Router, Bootstrap) {
  window.App = window.App || {};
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

  push("bot", "💬 <strong>Chatbot v2.0 com Compreensão Semântica!</strong><br>Pergunte de forma natural sobre o prontuário. Exemplos:<br>• <em>me fala a idade dela</em><br>• <em>de onde ela é?</em><br>• <em>onde mora?</em><br>• <em>tem filhos?</em><br>• <em>com quem ela vive?</em><br><small>O sistema agora entende sinônimos e variações!</small>");

  function handle(){
    const q = input.value.trim();
    if (!q) return;
    push("usr", q);
    input.value = "";

    const out = Router.respond(q);
    if (out) { push("bot", out); return; }

    push("bot","🤔 Não consegui identificar sobre qual informação você está perguntando. Tente perguntas sobre: <em>idade</em>, <em>naturalidade</em>, <em>estado civil</em>, <em>filhos</em>, <em>residência</em>, ou <em>com quem mora</em>.");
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

  return true;
});
