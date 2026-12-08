import React, { useEffect, useState } from "react";
import {
  Home as HomeIcon, BookOpen, Gamepad2, Trophy, UserRound, Coins, Zap, Flame, Star,
  Lock, CheckCircle2, ChevronRight, ChevronLeft, Play, Sparkles, Menu, X,
  Target, Award, RotateCcw, ShieldCheck, Medal, BookMarked, Lightbulb, CircleHelp,
  Crown, Compass, ArrowRight, PartyPopper, Volume2
} from "lucide-react";
import { levels, totalQuestions } from "./curriculum.js";

const KEY = "madinati-progress-v1";
const freshProfile = () => ({
  name: "Sahabat Madinati", xp: 0, coins: 30, completed: [], streak: 1,
  lastVisit: new Date().toDateString(), dailyXp: 0, dailyRewarded: false, badges: []
});
function loadProfile() {
  try { return { ...freshProfile(), ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; }
  catch { return freshProfile(); }
}
function rankName(xp) {
  if (xp >= 5000) return "Ustaz Muda";
  if (xp >= 2500) return "Penjelajah";
  if (xp >= 1000) return "Cendekia";
  if (xp >= 400) return "Pembelajar";
  return "Pemula";
}
function playerLevel(xp) { return Math.floor(xp / 250) + 1; }
function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const nav = [
  ["home", "Beranda", HomeIcon], ["levels", "Jalur Belajar", Compass],
  ["games", "Mini-game", Gamepad2], ["leaderboard", "Peringkat", Trophy],
  ["profile", "Profil", UserRound]
];

export default function App() {
  const [profile, setProfile] = useState(loadProfile);
  const [view, setView] = useState("home");
  const [activeLevel, setActiveLevel] = useState(1);
  const [quiz, setQuiz] = useState(null);
  const [result, setResult] = useState(null);
  const [match, setMatch] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(profile)); }, [profile]);
  useEffect(() => {
    const today = new Date().toDateString();
    if (profile.lastVisit !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      setProfile(p => ({ ...p, streak: p.lastVisit === yesterday ? p.streak + 1 : 1, lastVisit: today, dailyXp: 0, dailyRewarded: false }));
    }
  }, []);

  const doneCount = profile.completed.length;
  const nextId = Math.min(50, doneCount + 1);
  const level = levels[activeLevel - 1];
  const xpProgress = profile.xp % 250;
  const dateText = new Intl.DateTimeFormat("id-ID", { weekday:"long", day:"numeric", month:"long", year:"numeric" }).format(new Date());

  function go(v) { setView(v); setMenuOpen(false); }
  function openLevel(id) {
    if (id > 1 && !profile.completed.includes(id - 1)) return;
    setActiveLevel(id); go("lesson");
  }
  function startQuiz(mode = "level") {
    const selected = mode === "level" ? level : levels[nextId - 1];
    setActiveLevel(selected.id);
    setQuiz({
      mode, levelId:selected.id,
      questions: mode === "level" ? selected.questions : shuffle(selected.questions).slice(0, 10),
      index:0, correct:0, selected:null, isCorrect:null
    });
    setResult(null); go("quiz");
  }
  function chooseAnswer(index) {
    if (!quiz || quiz.selected !== null) return;
    const ok = index === quiz.questions[quiz.index].answer;
    setQuiz(q => ({ ...q, selected:index, isCorrect:ok, correct:q.correct + (ok ? 1 : 0) }));
  }
  function finishQuiz() {
    const total = quiz.questions.length;
    const xp = quiz.mode === "level" ? 25 + quiz.correct * 10 : quiz.correct * 6;
    const coins = quiz.mode === "level" ? 10 + quiz.correct * 3 : quiz.correct * 2;
    setProfile(p => {
      const completed = quiz.mode === "level" ? [...new Set([...p.completed, quiz.levelId])].sort((a,b)=>a-b) : p.completed;
      const badges = [...p.badges];
      if (completed.length >= 1 && !badges.includes("first")) badges.push("first");
      if (completed.length >= 5 && !badges.includes("five")) badges.push("five");
      if (completed.length >= 10 && !badges.includes("ten")) badges.push("ten");
      if (quiz.correct === total && !badges.includes("perfect")) badges.push("perfect");
      const dailyXp = p.dailyXp + xp;
      const dailyReward = !p.dailyRewarded && p.dailyXp < 50 && dailyXp >= 50;
      return { ...p, xp:p.xp+xp, coins:p.coins+coins+(dailyReward?10:0), dailyXp, dailyRewarded:p.dailyRewarded||dailyReward, completed, badges };
    });
    setResult({ mode:quiz.mode, levelId:quiz.levelId, correct:quiz.correct, total, xp, coins });
    go("result");
  }
  function nextQuestion() {
    if (quiz.index === quiz.questions.length - 1) finishQuiz();
    else setQuiz(q => ({ ...q, index:q.index+1, selected:null, isCorrect:null }));
  }
  function startMatch() {
    const selected = levels[nextId - 1];
    const pairs = selected.vocab.map((w, id) => ({ id, ar:w[0], idn:w[1] }));
    setActiveLevel(selected.id);
    setMatch({ levelId:selected.id, pairs, arabic:shuffle(pairs), meanings:shuffle(pairs), selected:null, matched:[], mistakes:0, rewarded:false });
    go("match");
  }
  function selectArabic(id) {
    if (match.matched.includes(id)) return;
    setMatch(m => ({ ...m, selected:id }));
  }
  function selectMeaning(id) {
    if (match.selected === null || match.matched.includes(id)) return;
    if (match.selected === id) {
      const matched = [...match.matched, id];
      const finished = matched.length === match.pairs.length;
      setMatch(m => ({ ...m, matched, selected:null, rewarded:finished }));
      if (finished && !match.rewarded) setProfile(p => {
        const dailyXp = p.dailyXp + 30;
        const dailyReward = !p.dailyRewarded && p.dailyXp < 50 && dailyXp >= 50;
        return { ...p, xp:p.xp+30, coins:p.coins+15+(dailyReward?10:0), dailyXp, dailyRewarded:p.dailyRewarded||dailyReward };
      });
    } else setMatch(m => ({ ...m, selected:null, mistakes:m.mistakes+1 }));
  }
  function saveName() {
    const clean = nameDraft.trim().slice(0,24);
    if (clean) setProfile(p => ({ ...p, name:clean }));
    setEditing(false);
  }
  function resetProgress() {
    if (window.confirm("Hapus seluruh progres MADINATI yang tersimpan di browser ini?")) {
      setProfile({ ...freshProfile(), lastVisit:new Date().toDateString() });
      go("home");
    }
  }

  const activeNav = ["lesson","quiz","result"].includes(view) ? "levels" : view === "match" ? "games" : view;
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
      <div className="brand"><div className="brand-symbol">م<span>✦</span></div><div><b>MADINATI</b><small>Jelajahi Bahasa Arab</small></div><button className="close-menu" onClick={()=>setMenuOpen(false)}><X size={19}/></button></div>
      <div className="side-label">MENU UTAMA</div>
      <nav>{nav.map(([id,label,Icon])=><button key={id} className={`nav-item ${activeNav===id?"active":""}`} onClick={()=>go(id)}><Icon size={18}/><span>{label}</span>{id==="levels"&&<small>50</small>}</button>)}</nav>
      <div className="sidebar-spacer"/>
      <div className="daily-side"><div className="daily-side-icon"><Target size={18}/></div><b>Misi harian</b><p>Kumpulkan 50 XP hari ini untuk menjaga semangat belajarmu.</p><div className="thin-progress"><span style={{width:`${Math.min(100,profile.dailyXp/50*100)}%`}}/></div><small>{Math.min(50,profile.dailyXp)}/50 XP</small></div>
      <div className="sidebar-foot"><ShieldCheck size={14}/> Belajar santai, tumbuh setiap hari</div>
    </aside>
    {menuOpen&&<button className="scrim" onClick={()=>setMenuOpen(false)} aria-label="Tutup menu"/>}
    <main className="main">
      <header className="topbar">
        <button className="hamburger" onClick={()=>setMenuOpen(true)}><Menu size={21}/></button>
        <div className="crumb"><span>Ruang Belajar</span><ChevronRight size={14}/><b>{nav.find(n=>n[0]===activeNav)?.[1] || "MADINATI"}</b></div>
        <div className="top-right">
          <div className="top-metric"><i className="xp-icon"><Zap size={14} fill="currentColor"/></i><b>{profile.xp.toLocaleString("id-ID")}</b><small>XP</small></div>
          <div className="top-metric"><i className="coin-icon"><Coins size={14}/></i><b>{profile.coins.toLocaleString("id-ID")}</b></div>
          <button className="top-user" onClick={()=>go("profile")}><span>{profile.name.slice(0,1).toUpperCase()}</span><div><b>{profile.name}</b><small>{rankName(profile.xp)}</small></div></button>
        </div>
      </header>
      <div className="content">
        {view==="home"&&<Home profile={profile} doneCount={doneCount} nextId={nextId} dateText={dateText} onContinue={()=>openLevel(nextId)} onGo={go} onOpen={openLevel}/>}
        {view==="levels"&&<Levels profile={profile} onOpen={openLevel}/>}
        {view==="lesson"&&<Lesson level={level} done={profile.completed.includes(level.id)} onBack={()=>go("levels")} onStart={()=>startQuiz("level")}/>}
        {view==="quiz"&&quiz&&<Quiz quiz={quiz} onAnswer={chooseAnswer} onNext={nextQuestion}/>}
        {view==="result"&&result&&<Result result={result} onContinue={()=>result.mode==="level"?openLevel(Math.min(50,result.levelId+1)):go("games")} onLevels={()=>go("levels")}/>}
        {view==="games"&&<Games profile={profile} onMatch={startMatch} onQuick={()=>startQuiz("quick")}/>}
        {view==="match"&&match&&<Match game={match} onArabic={selectArabic} onMeaning={selectMeaning} onBack={()=>go("games")}/>}
        {view==="leaderboard"&&<Leaderboard profile={profile}/>}
        {view==="profile"&&<Profile profile={profile} level={playerLevel(profile.xp)} xpProgress={xpProgress} editing={editing} setEditing={setEditing} nameDraft={nameDraft} setNameDraft={setNameDraft} onSave={saveName} onReset={resetProgress}/>}
      </div>
      <footer className="footer"><span>© 2026 MADINATI</span><span>Ilmu adalah perjalanan · خُطْوَةٌ بِخُطْوَةٍ</span></footer>
    </main>
    <nav className="mobile-nav">{nav.slice(0,4).map(([id,label,Icon])=><button key={id} className={activeNav===id?"active":""} onClick={()=>go(id)}><Icon size={19}/><span>{label}</span></button>)}</nav>
  </div>;
}

function Stat({icon,kind,label,value,note}) {
  return <div className="stat-card"><div className={`stat-icon ${kind}`}>{icon}</div><div><small>{label}</small><strong>{value}</strong><em>{note}</em></div></div>;
}
function Home({profile,doneCount,nextId,dateText,onContinue,onGo,onOpen}) {
  const next = levels[nextId-1], pct = Math.round(doneCount/50*100);
  return <>
    <div className="welcome"><div><div className="eyebrow"><i/> RUANG BELAJAR PRIBADI</div><h1>Assalamu'alaikum, <span>{profile.name.split(" ")[0]}!</span></h1><p>Siap menjelajahi dunia Bahasa Arab hari ini? Satu langkah kecil membawamu lebih dekat pada kefasihan.</p></div><div className="date-pill">✦ {dateText}</div></div>
    <section className="hero">
      <div className="hero-copy"><div className="hero-tag"><Sparkles size={13}/> PETUALANGAN BAHASA ARAB</div><h2>Setiap kata membuka<br/><i>pintu dunia baru.</i></h2><p>Belajar Bahasa Arab jadi lebih seru melalui misi, tantangan, dan hadiah di setiap perjalanan.</p><button className="btn btn-gold" onClick={onContinue}><Play size={15} fill="currentColor"/> Lanjutkan belajar <ArrowRight size={15}/></button></div>
      <div className="hero-art"><div className="moon">☾</div><div className="star s1">✦</div><div className="star s2">✧</div><div className="minaret m1"/><div className="minaret m2"/><div className="dome d1"/><div className="dome d2"/><div className="arabic-art">مَرْحَبًا بِكَ</div></div>
      <div className="hero-note"><b>01</b><span/> PERJALANANMU DIMULAI DI SINI</div>
    </section>
    <div className="stats-grid">
      <Stat icon={<Zap size={18}/>} kind="purple" label="Total XP" value={profile.xp.toLocaleString("id-ID")} note="Pengalaman terkumpul"/>
      <Stat icon={<Coins size={18}/>} kind="gold" label="Koin Madinati" value={profile.coins.toLocaleString("id-ID")} note="Hadiah tantangan"/>
      <Stat icon={<Flame size={18}/>} kind="orange" label="Hari beruntun" value={`${profile.streak} hari`} note="Konsisten setiap hari"/>
      <Stat icon={<Trophy size={18}/>} kind="green" label="Level selesai" value={`${doneCount}/50`} note="Terus buka petualangan"/>
    </div>
    <div className="home-grid">
      <section className="panel journey"><div className="panel-head"><div><div className="eyebrow">PETA PETUALANGAN</div><h3>Perjalanan belajarmu</h3></div><button className="text-link" onClick={()=>onGo("levels")}>Semua level <ChevronRight size={14}/></button></div>
        <div className="journey-meta"><div><b>{doneCount} dari 50 level</b><small>{pct}% perjalanan selesai</small></div><strong>{pct}%</strong></div><div className="progress"><span style={{width:`${pct}%`}}/></div>
        <div className="next-level"><div className="level-badge">{String(nextId).padStart(2,"0")}<Star size={10} fill="currentColor"/></div><div><small>LEVEL SELANJUTNYA</small><b>{next.title}</b><em>{next.subtitle}</em></div><button onClick={onContinue}><ChevronRight size={20}/></button></div>
        <div className="quick-levels">{levels.slice(0,3).map(l=><button key={l.id} className={profile.completed.includes(l.id)?"done":l.id===nextId?"current":"locked"} onClick={()=>onOpen(l.id)}><span>{profile.completed.includes(l.id)?<CheckCircle2 size={14}/>:l.id>nextId?<Lock size={12}/>:l.id}</span><small>{l.title}</small></button>)}</div>
      </section>
      <section className="panel daily-panel"><div className="panel-head"><div><div className="eyebrow">TARGET HARIAN</div><h3>Misi hari ini</h3></div><div className="daily-icon"><Target size={19}/></div></div>
        <div className="daily-ring" style={{"--pct":`${Math.min(100,profile.dailyXp/50*100)}%`}}><div><b>{Math.min(50,profile.dailyXp)}</b><small>/ 50 XP</small></div></div>
        <p>{profile.dailyXp>=50?"Luar biasa! Target harianmu tercapai.":"Kumpulkan 50 XP untuk menuntaskan misi harian."}</p>
        <div className="daily-reward"><span><Coins size={15}/></span><div><b>+10 Koin</b><small>Hadiah target harian</small></div><em>{profile.dailyXp>=50?"Tercapai":"Menanti"}</em></div>
      </section>
    </div>
    <div className="feature-row"><button onClick={()=>onGo("games")}><span className="feature-ico game"><Gamepad2 size={21}/></span><div><small>BELAJAR SAMBIL BERMAIN</small><b>Masuk ke Mini-game</b><em>Asah ingatan lewat tantangan seru.</em></div><ChevronRight size={18}/></button><button onClick={()=>onGo("leaderboard")}><span className="feature-ico rank"><Crown size={21}/></span><div><small>PAPAN PERINGKAT</small><b>Lihat pencapaian</b><em>Kenali posisi belajarmu.</em></div><ChevronRight size={18}/></button></div>
  </>;
}
function PageTitle({eyebrow,title,description}) { return <div className="page-title"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>; }
function Levels({profile,onOpen}) {
  const groups=[["DASAR",1,20,"Level 01–20 · Bangun fondasi Bahasa Arab"],["MENENGAH",21,36,"Level 21–36 · Perluas kosakata dan percakapan"],["LANJUTAN",37,50,"Level 37–50 · Susun kalimat dan pahami konteks"]];
  return <><PageTitle eyebrow="PETA PEMBELAJARAN" title="Jalur petualangan" description="Selesaikan setiap misi untuk membuka gerbang berikutnya. Ada 50 level yang menantimu."/>
    <div className="level-summary"><div><Compass/><b>{profile.completed.length}/50<small>Level diselesaikan</small></b></div><div><BookOpen/><b>{totalQuestions.toLocaleString("id-ID")}<small>Total soal latihan</small></b></div><div><Award/><b>{profile.badges.length}<small>Lencana diperoleh</small></b></div></div>
    {groups.map(([name,start,end,desc])=><section className="level-group" key={name}><div className="group-title"><div><b>{name}</b><small>{desc}</small></div><span/></div><div className="level-grid">{levels.slice(start-1,end).map(l=>{
      const done=profile.completed.includes(l.id), unlocked=l.id===1||profile.completed.includes(l.id-1);
      return <button key={l.id} disabled={!unlocked} className={`level-tile ${done?"completed":unlocked?"unlocked":"locked"}`} onClick={()=>onOpen(l.id)}><div><b>{String(l.id).padStart(2,"0")}</b>{done?<CheckCircle2 size={16}/>:unlocked?<Play size={14}/>:<Lock size={14}/>}</div><strong>{l.title}</strong><small>{l.category} · 20 soal</small><em>{done?"Selesai":unlocked?"Mulai belajar":"Terkunci"} <ChevronRight size={13}/></em></button>;
    })}</div></section>)}
  </>;
}
function Lesson({level,done,onBack,onStart}) {
  return <><button className="back-link" onClick={onBack}><ChevronLeft size={15}/> Kembali ke jalur belajar</button>
    <section className="lesson-hero"><small>LEVEL {String(level.id).padStart(2,"0")} · {level.category.toUpperCase()}</small><h1>{level.title}</h1><p>{level.subtitle}. Pelajari materi singkat, pahami kosakata, lalu selesaikan tantangannya.</p><div><span><BookOpen size={14}/> 4 kosakata inti</span><span><CircleHelp size={14}/> 20 soal</span><span><Zap size={14}/> Hingga 225 XP</span></div><b className="lesson-watermark">مَدِينَتِي</b></section>
    <div className="lesson-layout"><div className="lesson-main"><section className="panel"><div className="panel-head"><div><div className="eyebrow">TUJUAN PEMBELAJARAN</div><h3>Apa yang akan kamu pelajari?</h3></div><Target className="gold-text"/></div><p className="lesson-goal">{level.goal}</p></section>
      <section className="panel"><div className="panel-head"><div><div className="eyebrow">KARTU KOSAKATA</div><h3>Kenali kata-kata baru</h3></div><small className="word-count">4 KATA</small></div><div className="vocab-grid">{level.vocab.map((w,i)=><div className="vocab-card" key={w[0]}><small>{String(i+1).padStart(2,"0")}</small><b dir="rtl">{w[0]}</b><strong>{w[1]}</strong><em>{w[2]}</em></div>)}</div></section>
      <div className="grammar"><Lightbulb/><div><small>CATATAN BAHASA</small><b>Tips memahami materi</b><p>{level.grammar}</p></div></div>
    </div><aside><div className="panel start-card"><div className="start-icon"><BookMarked size={24}/></div><small>SIAP UNTUK TANTANGAN?</small><h3>Uji pemahamanmu</h3><p>Jawab 20 soal untuk menyelesaikan level ini dan kumpulkan XP serta koin.</p><div className="reward-row"><span><Zap size={14}/> 25 XP dasar</span><span><Coins size={14}/> 10 koin dasar</span></div><button className="btn btn-primary full" onClick={onStart}><Play size={15} fill="currentColor"/>{done?"Ulangi tantangan":"Mulai tantangan"}<ArrowRight size={15}/></button>{done&&<div className="done-note"><CheckCircle2 size={14}/> Level ini sudah selesai</div>}</div><div className="tip"><Sparkles size={17}/><p><b>Tips Madinati</b><br/>Baca kosakata dengan suara pelan. Mengulang pengucapan membantu menguatkan ingatan.</p></div></aside></div>
  </>;
}
function Quiz({quiz,onAnswer,onNext}) {
  const q=quiz.questions[quiz.index];
  return <div className="quiz-wrap"><div className="quiz-meta"><b>{quiz.mode==="level"?`LEVEL ${String(quiz.levelId).padStart(2,"0")}`:"TANTANGAN KILAT"}</b><span>SOAL <strong>{String(quiz.index+1).padStart(2,"0")}</strong> / {quiz.questions.length}</span></div><div className="quiz-progress"><span style={{width:`${(quiz.index+1)/quiz.questions.length*100}%`}}/></div>
    <section className="quiz-card"><div className="question-type"><Sparkles size={13}/>{q.type}</div><h1>{q.prompt}</h1><p>Pilih satu jawaban yang paling tepat.</p><div className="options">{q.options.map((opt,i)=>{
      const selected=quiz.selected===i, correct=quiz.selected!==null&&i===q.answer, wrong=selected&&!quiz.isCorrect;
      return <button key={i} disabled={quiz.selected!==null} onClick={()=>onAnswer(i)} className={`option ${correct?"correct":""} ${wrong?"wrong":""}`}><span>{String.fromCharCode(65+i)}</span><b dir="auto">{opt}</b>{correct&&<CheckCircle2 size={18}/>}{wrong&&<X size={18}/>}</button>;
    })}</div>
    {quiz.selected!==null&&<div className={`feedback ${quiz.isCorrect?"good":"bad"}`}><b>{quiz.isCorrect?"Tepat sekali!":"Belum tepat, tetap semangat!"}</b><p>{q.explanation}</p></div>}
    <div className="quiz-actions"><small><ShieldCheck size={14}/> Tidak ada batas waktu</small><button className="btn btn-primary" disabled={quiz.selected===null} onClick={onNext}>{quiz.index===quiz.questions.length-1?"Lihat hasil":"Soal berikutnya"} <ChevronRight size={16}/></button></div></section><div className="encouragement">✦ Sedikit demi sedikit, lama-lama menjadi bisa. ✦</div>
  </div>;
}
function Result({result,onContinue,onLevels}) {
  const pct=Math.round(result.correct/result.total*100);
  return <div className="result-card"><div className="result-medal"><Trophy size={35}/></div><small className="eyebrow">TANTANGAN SELESAI</small><h1>{pct===100?"Maa syaa Allah, sempurna!":pct>=60?"Kerja bagus!":"Terus berlatih!"}</h1><p>{result.mode==="level"?`Kamu telah menyelesaikan tantangan Level ${String(result.levelId).padStart(2,"0")}.`:"Tantangan kilat berhasil kamu tuntaskan."} Setiap latihan membuatmu semakin berkembang.</p><div className="score"><b>{result.correct}<span>/{result.total}</span></b><small>Jawaban benar</small><div className="progress"><span style={{width:`${pct}%`}}/></div><strong>{pct}% akurasi</strong></div><div className="result-rewards"><div><Zap/><b>+{result.xp} XP</b><small>Pengalaman baru</small></div><div><Coins/><b>+{result.coins} koin</b><small>Hadiah tantangan</small></div></div><div className="result-buttons"><button className="btn btn-primary" onClick={onContinue}>Lanjutkan <ArrowRight size={16}/></button><button className="btn btn-outline" onClick={onLevels}>Lihat jalur belajar</button></div></div>;
}
function Games({profile,onMatch,onQuick}) {
  return <><PageTitle eyebrow="ARENA PERMAINAN" title="Belajar sambil bermain" description="Asah ingatan dan kecepatanmu melalui mini-game singkat. Setiap permainan memberi pengalaman tambahan."/>
    <div className="game-banner"><div><Gamepad2 size={27}/></div><section><small>ARENA MADINATI</small><h2>Ubah latihan jadi petualangan.</h2><p>Kumpulkan XP, raih koin, dan buktikan kemampuan Bahasa Arabmu.</p></section><aside><span><Zap size={14}/>{profile.xp} XP</span><span><Coins size={14}/>{profile.coins} koin</span></aside></div>
    <div className="game-grid"><article className="game-card"><div className="game-card-head"><small>GAME 01 · MEMORI</small><span><Coins size={13}/> +15 koin</span></div><div className="match-art"><b>كِتَابٌ</b><i>↔</i><strong>buku</strong></div><h3>Pasangkan Kata</h3><p>Hubungkan kosakata Bahasa Arab dengan arti yang tepat. Latih ingatanmu dengan empat pasangan kata.</p><div className="game-bottom"><b><Zap size={14}/> +30 XP</b><button className="btn btn-dark" onClick={onMatch}>Main sekarang <ArrowRight size={14}/></button></div></article>
      <article className="game-card"><div className="game-card-head"><small>GAME 02 · TANTANGAN</small><span><Coins size={13}/> Hingga +20 koin</span></div><div className="quick-art"><div>⚡</div><span>أ</span><span>ب</span><span>ت</span></div><h3>Tantangan Kilat</h3><p>Jawab 10 soal acak dari materi yang sedang kamu pelajari. Semakin banyak benar, semakin besar hadiahmu.</p><div className="game-bottom"><b><Zap size={14}/> Hingga +60 XP</b><button className="btn btn-dark" onClick={onQuick}>Mulai tantangan <ArrowRight size={14}/></button></div></article></div>
    <div className="game-tip"><Lightbulb size={17}/><span><b>Belajar efektif:</b> Coba mainkan Pasangkan Kata setelah membaca materi. Mengingat kembali tanpa melihat catatan membantu memperkuat hafalan.</span></div>
  </>;
}
function Match({game,onArabic,onMeaning,onBack}) {
  const done=game.matched.length===game.pairs.length;
  return <><button className="back-link" onClick={onBack}><ChevronLeft size={15}/> Kembali ke mini-game</button><div className="match-head"><div><div className="eyebrow">GAME 01 · MEMORI KOSAKATA</div><h1>Pasangkan Kata</h1><p>Pilih kata Arab di kiri, lalu pilih artinya di kanan.</p></div><div className="match-count"><b>{game.matched.length}</b><small>/ {game.pairs.length} cocok</small></div></div>
    <div className="match-board"><div className="match-column"><b>BAHASA ARAB <span>اختر الكلمة</span></b>{game.arabic.map(p=><button dir="rtl" key={p.id} disabled={game.matched.includes(p.id)} className={`match-choice arabic ${game.matched.includes(p.id)?"matched":game.selected===p.id?"chosen":""}`} onClick={()=>onArabic(p.id)}>{p.ar}{game.matched.includes(p.id)&&<CheckCircle2 size={15}/>}</button>)}</div><div className="match-column"><b>ARTI KATA <span>INDONESIA</span></b>{game.meanings.map(p=><button key={p.id} disabled={game.matched.includes(p.id)||game.selected===null} className={`match-choice ${game.matched.includes(p.id)?"matched":""}`} onClick={()=>onMeaning(p.id)}>{p.idn}{game.matched.includes(p.id)&&<CheckCircle2 size={15}/>}</button>)}</div></div>
    {done?<div className="match-complete"><PartyPopper size={24}/><h2>Semua pasangan cocok!</h2><p>Kamu mendapatkan 30 XP dan 15 koin. Hebat!</p><button className="btn btn-primary" onClick={onBack}>Kembali ke arena <ArrowRight size={15}/></button></div>:<div className="match-hint"><Lightbulb size={16}/>{game.selected===null?"Pilih salah satu kosakata Arab untuk memulai.":"Sekarang pilih arti kata yang sesuai."}<small>Salah cocok: {game.mistakes}</small></div>}
  </>;
}
function Leaderboard({profile}) {
  const players=[{name:"Aisyah Putri",xp:2480,rank:"Penjelajah"},{name:"Ahmad Fauzan",xp:2190,rank:"Cendekia"},{name:"Zahra Nabila",xp:1840,rank:"Cendekia"},{name:"Rafi Pratama",xp:1520,rank:"Cendekia"},{name:"Maryam Zahra",xp:1260,rank:"Cendekia"},{name:"Hana Safitri",xp:980,rank:"Pembelajar"},{name:profile.name,xp:profile.xp,rank:rankName(profile.xp),you:true}].sort((a,b)=>b.xp-a.xp);
  return <><PageTitle eyebrow="KOMPETISI SEHAT" title="Papan peringkat" description="Rayakan proses belajar dan jadikan pencapaian sebagai penyemangat untuk terus berkembang."/><div className="leader-banner"><Crown size={27}/><div><small>KONSISTENSI ADALAH KUNCI</small><h2>Terus belajar, terus bertumbuh.</h2><p>Setiap XP adalah bukti usaha yang kamu lakukan.</p></div><span>🏆</span></div>
    <div className="leader-layout"><section className="panel"><div className="panel-head"><div><div className="eyebrow">PERINGKAT XP</div><h3>Para penjelajah Madinati</h3></div><small className="demo-tag">● CONTOH</small></div><div className="leader-list">{players.map((p,i)=><div key={p.name} className={`leader-row ${p.you?"you":""}`}><b className={`place place-${i+1}`}>{i<3?<Medal size={18}/>:i+1}</b><span className="player-avatar">{p.name.slice(0,1)}</span><div><strong>{p.name}{p.you&&<em> (Kamu)</em>}</strong><small>{p.rank}</small></div><b className="player-xp">{p.xp.toLocaleString("id-ID")} <small>XP</small></b></div>)}</div></section>
      <aside className="panel rank-card"><div><Trophy size={22}/></div><small className="eyebrow">PERINGKATMU</small><h2>#{players.findIndex(p=>p.you)+1}</h2><p>Posisimu berdasarkan XP yang tersimpan di perangkat ini.</p><hr/><small>Belajar dengan sportif dan saling menyemangati.</small></aside></div>
    <div className="disclaimer"><Lightbulb size={15}/> Leaderboard ini masih berupa data contoh di perangkat lokal. Peringkat belum tersinkron dengan pengguna lain secara online.</div>
  </>;
}
function Profile({profile,level,xpProgress,editing,setEditing,nameDraft,setNameDraft,onSave,onReset}) {
  const badges=[["first","Langkah Pertama","Selesaikan level pertama",<Star size={19}/>],["five","Penjelajah Aktif","Selesaikan 5 level",<Compass size={19}/>],["ten","Pencari Ilmu","Selesaikan 10 level",<BookOpen size={19}/>],["perfect","Sempurna","Raih nilai 100% pada kuis",<Award size={19}/>]];
  return <><PageTitle eyebrow="IDENTITAS PEMBELAJAR" title="Profil Madinati" description="Lihat perkembangan, koleksi pencapaian, dan atur nama tampilanmu."/><div className="profile-layout"><section className="panel profile-card"><div className="profile-cover"><span>{profile.name.slice(0,1).toUpperCase()}</span></div><div className="profile-info">{editing?<div className="edit-name"><input value={nameDraft} maxLength={24} onChange={e=>setNameDraft(e.target.value)}/><button className="btn btn-primary" onClick={onSave}>Simpan</button><button className="icon-only" onClick={()=>setEditing(false)}><X size={16}/></button></div>:<><h2>{profile.name}</h2><button className="text-link" onClick={()=>{setNameDraft(profile.name);setEditing(true)}}>Ubah nama <ChevronRight size={13}/></button></>}<span className="rank-chip"><Sparkles size={12}/>{rankName(profile.xp)}</span></div><div className="profile-stats"><div><b>{profile.xp.toLocaleString("id-ID")}</b><small>Total XP</small></div><div><b>{profile.completed.length}</b><small>Level selesai</small></div><div><b>{profile.streak}</b><small>Hari beruntun</small></div></div><div className="profile-level"><div><b>Level pemain {level}</b><small>{xpProgress}/250 XP menuju level berikutnya</small></div><div className="progress"><span style={{width:`${xpProgress/250*100}%`}}/></div></div></section>
      <section className="panel badge-panel"><div className="panel-head"><div><div className="eyebrow">KOLEKSI PENCAPAIAN</div><h3>Lencana milikmu</h3></div><small className="word-count">{profile.badges.length}/4</small></div><div className="badge-grid">{badges.map(([id,title,desc,icon])=><div key={id} className={`badge-item ${profile.badges.includes(id)?"earned":""}`}><span>{icon}</span><div><b>{title}</b><small>{desc}</small></div>{profile.badges.includes(id)&&<CheckCircle2 size={15}/>}</div>)}</div></section></div>
    <div className="reset-row"><div><b>Atur ulang progres</b><small>Hapus XP, koin, level, dan lencana yang tersimpan di browser ini.</small></div><button className="btn btn-danger" onClick={onReset}><RotateCcw size={14}/> Reset progres</button></div>
  </>;
}
