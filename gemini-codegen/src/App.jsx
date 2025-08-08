import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const LANGS = ["", "Python", "JavaScript", "TypeScript", "Java", "C#", "Go", "Rust", "SQL", "Bash"];

export default function App(){
  const [question, setQuestion] = useState("");
  const [language, setLanguage] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [chars, setChars] = useState(0);

  const taRef = useRef(null);

  useEffect(()=>{
    setChars(question.trim().length);
  },[question]);

  const canSend = useMemo(()=> question.trim().length > 5 && !loading, [question, loading]);

  const onAsk = useCallback(async ()=>{
    if(!canSend) return;
    setLoading(true);
    setError("");
    setCode("");
    try{
      const res = await fetch("/generate-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, language: language || null })
      });
      if(!res.ok){
        const t = await res.text().catch(()=> "");
        throw new Error(`Falha ${res.status} ${res.statusText} ${t}`.trim());
      }
      const data = await res.json();
      setCode(data.code || "");
    }catch(e){
      setError(String(e?.message || e));
    }finally{
      setLoading(false);
    }
  },[question, language, canSend]);

  useEffect(()=>{
    const handler = (e)=>{
      if((e.ctrlKey || e.metaKey) && e.key === "Enter"){
        e.preventDefault();
        onAsk();
      }
    };
    window.addEventListener("keydown", handler);
    return ()=> window.removeEventListener("keydown", handler);
  },[onAsk]);

  const copy = useCallback(async ()=>{
    try{
      await navigator.clipboard.writeText(code);
      showToast("Código copiado");
    }catch{
      showToast("Falha ao copiar");
    }
  },[code]);

  const downloadTxt = useCallback(()=>{
    const blob = new Blob([code ?? ""], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = suggestFileName(language);
    a.click();
    URL.revokeObjectURL(url);
  },[code, language]);

  return (
    <div className="container">
      <header className="header">
        <div className="brand">
          <div className="logo" />
          <div>
            <div className="title">Gerador de Código com Gemini</div>
            <div className="sub">Faça uma pergunta, escolha a linguagem e receba apenas o código</div>
          </div>
        </div>
        <div className="kbd">Ctrl+Enter para enviar</div>
      </header>

      <section className="grid">
        <div className="card">
          <div className="card-body">
            <h3 className="card-title">Entrada</h3>
            <p className="card-help">Descreva a tarefa com clareza. Exemplo: Criar endpoint FastAPI que retorna Fibonacci</p>

            <div className="row">
              <textarea
                ref={taRef}
                className="textarea"
                placeholder="Explique o que você precisa que o código faça"
                value={question}
                onChange={(e)=> setQuestion(e.target.value)}
              />

              <div className="controls">
                <select className="select" value={language} onChange={(e)=> setLanguage(e.target.value)}>
                  {LANGS.map(l => <option key={l} value={l}>{l || "Linguagem opcional"}</option>)}
                </select>

                <button className="btn" onClick={onAsk} disabled={!canSend}>
                  {loading ? <span style={{display:"inline-flex",gap:8,alignItems:"center"}}><span className="spinner" /> Gerando</span> : "Gerar código"}
                </button>

                <span className="meta">{chars} caracteres</span>
              </div>

              {error && <div className="alert">Erro ao gerar. Detalhes: {error}</div>}

              <div className="footer">
                Dica: quanto mais específica a pergunta, melhor o código retornado
              </div>
            </div>
          </div>
        </div>

        <div className="card result">
          <div className="card-body">
            <h3 className="card-title">Resultado</h3>
            <p className="card-help">O código aparece abaixo sem markdown</p>

            <div className="toolbar">
              <div className="actions">
                <button className="btn btn-secondary" onClick={copy} disabled={!code}>Copiar</button>
                <button className="btn btn-secondary" onClick={downloadTxt} disabled={!code}>Baixar</button>
                <button className="btn btn-ghost" onClick={()=> setCode("")} disabled={!code}>Limpar</button>
              </div>
              <span className="meta">{code ? countLines(code) + " linhas" : "Sem saída ainda"}</span>
            </div>

            <pre className="code" aria-live="polite">{code || "Aguarde o código aqui..."}</pre>
          </div>
        </div>
      </section>
    </div>
  );
}

function showToast(msg){
  if(!("Notification" in window)) return;
  try{
    if(Notification.permission === "granted"){
      new Notification(msg);
    }
  }catch{
  }
}

function suggestFileName(language){
  const base = "gemini_code";
  const ext = extFromLang(language);
  const now = new Date();
  const stamp = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}`;
  return `${base}_${stamp}${ext}`;
}

function extFromLang(lang){
  const m = (lang || "").trim().toLowerCase();
  if(m.includes("python") || m === "py") return ".py";
  if(m.includes("javascript") || m === "js") return ".js";
  if(m.includes("typescript") || m === "ts") return ".ts";
  if(m === "java") return ".java";
  if(m === "c#") return ".cs";
  if(m === "c++" || m === "cpp") return ".cpp";
  if(m === "c") return ".c";
  if(m === "go" || m === "golang") return ".go";
  if(m === "rust") return ".rs";
  if(m === "sql") return ".sql";
  if(m === "bash" || m === "shell" || m === "sh") return ".sh";
  if(m === "php") return ".php";
  if(m === "ruby") return ".rb";
  if(m === "kotlin") return ".kt";
  if(m === "swift") return ".swift";
  return ".txt";
}

function pad(n){ return String(n).padStart(2,"0"); }
function countLines(s){ return (s || "").split("\n").length; }
