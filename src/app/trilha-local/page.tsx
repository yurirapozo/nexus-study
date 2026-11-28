"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import MemoryProvider from "../intelligence/memory-provider";
import {
  ArrowRight, ArrowUpRight, BarChart3, BookOpen, BrainCircuit, CalendarDays,
  Check, ChevronRight, Circle, Clock3, GraduationCap, LayoutDashboard, Menu,
  Sparkles, Target, X,
} from "lucide-react";

const chapters = [
  { id: 9, title: "Produtos Notáveis e fatoração", tags: "Álgebra · Simplificação", color: "#a78bfa" },
  { id: 10, title: "Equações do Segundo Grau", tags: "Álgebra · Raízes", color: "#818cf8" },
  { id: 11, title: "Funções", tags: "Álgebra · Gráficos", color: "#60a5fa" },
  { id: 12, title: "Ângulos na Circunferência", tags: "Geometria · Ângulos", color: "#38bdf8" },
  { id: 13, title: "Estatística", tags: "Dados · Média, moda e mediana", color: "#34d399" },
  { id: 14, title: "Pesquisa e Porcentagem", tags: "Dados · Porcentagem", color: "#2dd4bf" },
  { id: 15, title: "Proporcionalidade com Mais de Duas Grandezas", tags: "Grandezas · Regra de três", color: "#fbbf24" },
  { id: 16, title: "Volumes", tags: "Geometria espacial · Sólidos", color: "#fb923c" },
];
const stages = ["Teoria", "Exemplos", "Exercícios", "Avaliação", "Revisão"];
const exams = [
  { name: "Prova de matemática", subject: "Matemática · 9º ano", date: "2026-12-01", label: "01 DEZ", icon: Target, color: "violet" },
  { name: "Prova de bolsa", subject: "Português e matemática", date: "2026-12-04", label: "04 DEZ", icon: GraduationCap, color: "blue" },
];
const plan = [
  { date: "27/11", day: "Sexta", task: "Produtos notáveis e equações", ids: [9, 10] },
  { date: "28/11", day: "Sábado", task: "Funções e circunferência", ids: [11, 12] },
  { date: "29/11", day: "Domingo", task: "Estatística, porcentagem, proporcionalidade e volumes", ids: [13, 14, 15, 16] },
  { date: "30/11", day: "Segunda", task: "Simulado completo e revisão de erros", ids: [] },
  { date: "01/12", day: "Terça", task: "Prova de matemática e português", ids: [] },
  { date: "02/12", day: "Quarta", task: "Português e matemática", ids: [] },
  { date: "03/12", day: "Quinta", task: "Simulado de bolsa e revisão", ids: [] },
  { date: "04/12", day: "Sexta", task: "Prova de bolsa", ids: [] },
];
const navigation = [
  { id: "inicio", label: "Visão geral", icon: LayoutDashboard },
  { id: "trilha", label: "Minha trilha", icon: BookOpen },
  { id: "planejamento", label: "Planejamento", icon: CalendarDays },
  { id: "desempenho", label: "Desempenho", icon: BarChart3 },
] as const;
type View = (typeof navigation)[number]["id"];
type Progress = Record<number, boolean[]>;
type Notes = Record<number, string>;
const STORAGE_KEY = "nexus-study-dashboard-v1";

function daysUntil(date: string, now: Date | null) {
  if (!now) return null;
  const [year, month, day] = date.split("-").map(Number);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((Date.UTC(year, month - 1, day) - today) / 86400000);
}
function countdown(days: number | null) {
  if (days === null) return "—";
  if (days < 0) return "Encerrada";
  if (days === 0) return "Hoje";
  return `${days} ${days === 1 ? "dia" : "dias"}`;
}

function Home() {
  const [view, setView] = useState<View>("inicio");
  const [menu, setMenu] = useState(false);
  const [progress, setProgress] = useState<Progress>({});
  const [notes, setNotes] = useState<Notes>({});
  const [planDone, setPlanDone] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | "pending">("all");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const safeProgress: Progress = {};
        const safeNotes: Notes = {};
        chapters.forEach(({ id }) => {
          if (Array.isArray(saved.progress?.[id])) safeProgress[id] = stages.map((_, i) => saved.progress[id][i] === true);
          if (typeof saved.notes?.[id] === "string") safeNotes[id] = saved.notes[id];
        });
        setProgress(safeProgress);
        setNotes(safeNotes);
        if (Array.isArray(saved.planDone)) setPlanDone(saved.planDone.filter((date: unknown) => typeof date === "string" && plan.some(item => item.date === date)));
      }
    } catch { setStorageError(true); }
    setReady(true);
    setNow(new Date());
    const interval = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ progress, notes, planDone })); }
    catch { setStorageError(true); }
  }, [progress, notes, planDone, ready]);

  const completed = (id: number) => (progress[id] || []).filter(Boolean).length;
  const totalDone = chapters.reduce((sum, chapter) => sum + completed(chapter.id), 0);
  const totalStages = chapters.length * stages.length;
  const percent = Math.round(totalDone / totalStages * 100);
  const completeChapters = chapters.filter(ch => completed(ch.id) === stages.length).length;
  const startedChapters = chapters.filter(ch => completed(ch.id) > 0 && completed(ch.id) < stages.length).length;
  const next = chapters.find(ch => completed(ch.id) < stages.length);
  const active = chapters.find(ch => ch.id === selected);
  const upcoming = exams.find(exam => (daysUntil(exam.date, now) ?? 0) >= 0);
  const nextStage = next ? stages.find((_, i) => !progress[next.id]?.[i]) : null;

  function navigate(destination: View) {
    setView(destination); setMenu(false); setSelected(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openChapter(id: number) {
    setView("trilha"); setSelected(id); setMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function toggleStage(id: number, index: number) {
    setProgress(prev => ({ ...prev, [id]: stages.map((_, i) => i === index ? !prev[id]?.[i] : !!prev[id]?.[i]) }));
  }
  function togglePlan(date: string) {
    setPlanDone(prev => prev.includes(date) ? prev.filter(d => d !== date) : [...prev, date]);
  }

  function renderChapters() {
    const visible = chapters.filter(ch => filter === "all" || completed(ch.id) < stages.length);
    return <>
      <div className="section-heading">
        <div><span className="eyebrow">SEU CONTEÚDO</span><h2>Trilha de matemática</h2><p>9º ano · 8 capítulos</p></div>
        <div className="filter" aria-label="Filtrar capítulos">
          <button className={filter === "all" ? "active" : ""} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>Todos</button>
          <button className={filter === "pending" ? "active" : ""} aria-pressed={filter === "pending"} onClick={() => setFilter("pending")}>Pendentes</button>
        </div>
      </div>
      <div className="chapter-grid">
        {visible.map(ch => <button className="chapter card" key={ch.id} onClick={() => openChapter(ch.id)}>
          <div className="chapter-top"><span className="chapter-number" style={{ color: ch.color, borderColor: `${ch.color}35`, background: `${ch.color}14` }}>{ch.id.toString().padStart(2, "0")}</span><ChevronRight size={18} className="muted" /></div>
          <h3>{ch.title}</h3><p>{ch.tags}</p>
          <div className="progress-caption"><span>{completed(ch.id)}/{stages.length} etapas</span><span>{completed(ch.id) * 20}%</span></div>
          <div className="progress-track"><div style={{ width: `${completed(ch.id) * 20}%`, background: ch.color }} /></div>
        </button>)}
        {visible.length === 0 && <div className="card empty">Todos os capítulos estão concluídos!</div>}
      </div>
    </>;
  }

  function renderPlan(compact = false) {
    return <section className="card plan-card">
      <div className="section-heading inner"><div><span className="eyebrow">OPERAÇÃO BOLSA</span><h2>Plano de estudos</h2><p>{planDone.length} de {plan.length} dias marcados</p></div>{compact && <button className="text-button" onClick={() => navigate("planejamento")}>Ver tudo <ArrowRight size={15} /></button>}</div>
      <div className="plan-list">{(compact ? plan.slice(0, 4) : plan).map(item => <div className="plan-row" key={item.date}>
        <button className={`check-btn ${planDone.includes(item.date) ? "checked" : ""}`} aria-label={`Marcar ${item.day} ${item.date} ${planDone.includes(item.date) ? "como pendente" : "como concluído"}`} aria-pressed={planDone.includes(item.date)} onClick={() => togglePlan(item.date)}>{planDone.includes(item.date) ? <Check size={15}/> : <Circle size={17}/>}</button>
        <div className="plan-date"><strong>{item.date}</strong><small>{item.day}</small></div><div className={`plan-task ${planDone.includes(item.date) ? "done-text" : ""}`}>{item.task}</div>
        {item.ids.length > 0 && !compact && <button className="text-button" onClick={() => openChapter(item.ids.find(id => completed(id) < stages.length) ?? item.ids[0])}>Abrir <ChevronRight size={15}/></button>}
      </div>)}</div>
    </section>;
  }

  function renderStats() {
    return <div className="stats-grid">
      {[{ label: "Progresso da trilha", value: `${percent}%`, sub: "Etapas marcadas", icon: Target }, { label: "Capítulos concluídos", value: `${completeChapters}/${chapters.length}`, sub: "Todas as etapas", icon: BookOpen }, { label: "Em andamento", value: String(startedChapters), sub: "Capítulos iniciados", icon: Clock3 }, { label: "Etapas concluídas", value: `${totalDone}/${totalStages}`, sub: "Registro pessoal", icon: Check }].map(stat => <div key={stat.label} className="card stat"><div className="stat-head"><span>{stat.label}</span><stat.icon size={17}/></div><strong>{stat.value}</strong><p>{stat.sub}</p></div>)}
    </div>;
  }

  return <div className="app-shell">
    {menu && <button className="overlay" aria-label="Fechar menu" onClick={() => setMenu(false)}/>}
    <aside className={`sidebar ${menu ? "sidebar-open" : ""}`}>
      <button className="brand" onClick={() => navigate("inicio")}><span className="brand-icon"><BrainCircuit size={26}/></span><span><strong>NEXUS<span> STUDY</span></strong><small>LEARN. EVOLVE. MASTER.</small></span></button>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Menu principal">{navigation.map(item => <button key={item.id} onClick={() => navigate(item.id)} aria-current={view === item.id ? "page" : undefined} className={`nav-item ${view === item.id ? "nav-active" : ""}`}><item.icon size={19}/><span>{item.label}</span>{view === item.id && <span className="nav-dot"/>}</button>)}<Link href="/intelligence" className="nav-item" onClick={() => setMenu(false)}><BrainCircuit size={19}/><span>Inteligência</span><ArrowUpRight size={14} style={{ marginLeft: "auto" }}/></Link></nav>
      <div className="sidebar-bottom"><div className="mission-small"><Sparkles size={18}/><strong>Operação Bolsa</strong><p>Uma etapa de cada vez.</p><div className="progress-track"><div style={{ width: `${percent}%` }}/></div><small>{percent}% da trilha</small></div><div className="version"><span className="status-dot"/> Nexus Study · v0.1</div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumb"><button className="icon-button mobile-menu" aria-label="Abrir menu" aria-expanded={menu} onClick={() => setMenu(true)}><Menu size={22}/></button><span>Workspace</span><ChevronRight size={14}/><strong>{navigation.find(item => item.id === view)?.label}</strong></div><div className="local-status"><span className="status-dot"/>{!ready ? "Carregando…" : storageError ? "Falha no armazenamento" : "Dados neste dispositivo"}</div></header>
      <div className="content">
        {view === "inicio" && <>
          <div className="page-intro"><div><span className="eyebrow"><span className="status-dot"/> CENTRAL DE APRENDIZAGEM</span><h1>Seu próximo nível<br className="hero-break"/> começa aqui<span className="accent">.</span></h1><p>Organize seus estudos, pratique e acompanhe sua evolução.</p></div><div className="date-chip"><CalendarDays size={17}/>{now ? now.toLocaleDateString("pt-BR", { day: "numeric", month: "long" }) : "—"}</div></div>
          <div className="hero card"><div className="hero-copy"><span className="hero-tag"><Sparkles size={14}/> MISSÃO ATUAL</span><h2>{next ? "Continue evoluindo." : "Trilha concluída!"}</h2><p>{next ? `Próxima etapa sugerida: ${next.title} — ${nextStage}.` : "Você marcou todas as etapas. Volte aos conteúdos para revisar suas anotações."}</p><button className="primary" onClick={() => next ? openChapter(next.id) : navigate("trilha")}>{next ? "Continuar estudos" : "Revisar trilha"}<ArrowRight size={17}/></button></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-1"/><div className="orbit orbit-2"/><div className="orbit orbit-3"/><div className="core"><BrainCircuit size={64} strokeWidth={1.3}/></div><span className="star star-1"/><span className="star star-2"/><span className="star star-3"/></div></div>
          <div className="section-heading"><div><span className="eyebrow">PRAZOS IMPORTANTES</span><h2>Suas provas</h2></div><button className="text-button" onClick={() => navigate("planejamento")}>Planejamento <ArrowUpRight size={16}/></button></div>
          <div className="exam-grid">{exams.map(exam => <div key={exam.date} className={`card exam ${exam.color}`}><span className="exam-icon"><exam.icon size={23}/></span><div className="exam-info"><h3>{exam.name}</h3><p>{exam.subject}</p><span className="exam-date">{exam.label} · 2026</span></div><div className="exam-count"><strong>{countdown(daysUntil(exam.date, now))}</strong><small>{daysUntil(exam.date, now) !== null && daysUntil(exam.date, now)! < 0 ? "Data passada" : "para a prova"}</small></div></div>)}</div>
          <div className="section-heading"><div><span className="eyebrow">SEU PROGRESSO</span><h2>Visão geral</h2></div><button className="text-button" onClick={() => navigate("desempenho")}>Ver evolução <ArrowRight size={15}/></button></div>
          {renderStats()}{renderChapters()}{renderPlan(true)}
        </>}
        {view === "trilha" && <><div className="page-intro subpage"><div><span className="eyebrow">APRENDIZAGEM</span><h1>Minha trilha<span className="accent">.</span></h1><p>Acompanhe suas etapas e guarde suas anotações por capítulo.</p></div></div>
          {active && <section className="card detail"><div className="section-heading inner"><div><span className="eyebrow">CAPÍTULO {active.id}</span><h2>{active.title}</h2><p>Marque cada etapa depois de estudá-la.</p></div><button className="icon-button" aria-label="Fechar capítulo" onClick={() => setSelected(null)}><X size={21}/></button></div><div className="detail-stages">{stages.map((stage, i) => <label key={stage} className={`stage ${progress[active.id]?.[i] ? "stage-done" : ""}`}><input type="checkbox" checked={!!progress[active.id]?.[i]} onChange={() => toggleStage(active.id, i)}/><span>{stage}</span></label>)}</div><label className="notes-label" htmlFor="chapter-notes">Minhas anotações</label><textarea id="chapter-notes" placeholder="Fórmulas, dúvidas, erros e lembretes…" value={notes[active.id] ?? ""} onChange={event => setNotes(prev => ({ ...prev, [active.id]: event.target.value }))}/><small className="muted">Registro manual. As etapas não são uma medida automática de domínio.</small></section>}
          {renderChapters()}
        </>}
        {view === "planejamento" && <><div className="page-intro subpage"><div><span className="eyebrow">ORGANIZAÇÃO</span><h1>Planejamento<span className="accent">.</span></h1><p>{upcoming ? `Próxima prova: ${upcoming.name} · ${upcoming.label}.` : "As provas iniciais já passaram. Consulte o plano original abaixo."}</p></div></div>{renderPlan()}</>}
        {view === "desempenho" && <><div className="page-intro subpage"><div><span className="eyebrow">EVOLUÇÃO</span><h1>Desempenho<span className="accent">.</span></h1><p>Seu progresso de estudo registrado neste navegador.</p></div></div>{renderStats()}<section className="card performance"><h2>Progresso por capítulo</h2><p className="muted">Percentual de etapas que você marcou como concluídas.</p>{chapters.map(ch => <div key={ch.id} className="performance-row"><div className="progress-caption"><span>{ch.id} · {ch.title}</span><strong>{completed(ch.id)*20}%</strong></div><div className="progress-track"><div style={{width:`${completed(ch.id)*20}%`,background:ch.color}}/></div></div>)}</section></>}
        <footer>NEXUS STUDY <span>·</span> Construindo conhecimento, um dia de cada vez.</footer>
      </div>
    </main>
  </div>;
}

export default function LocalTrail(){return <MemoryProvider><Home/></MemoryProvider>;}
