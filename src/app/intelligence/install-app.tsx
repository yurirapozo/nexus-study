'use client';
import { useEffect, useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import css from './intelligence.module.css';

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};
export default function InstallApp() {
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(display-mode: standalone)');
    const check = () => setInstalled(query.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
    const receive = (e: Event) => { e.preventDefault(); setPrompt(e as InstallEvent); };
    const complete = () => { setInstalled(true); setPrompt(null); setHelp(false); };
    check();
    query.addEventListener('change', check);
    window.addEventListener('beforeinstallprompt', receive);
    window.addEventListener('appinstalled', complete);
    return () => {
      query.removeEventListener('change', check);
      window.removeEventListener('beforeinstallprompt', receive);
      window.removeEventListener('appinstalled', complete);
    };
  }, []);
  async function install() {
    if (!prompt) { setHelp(v => !v); return; }
    setBusy(true);
    try { await prompt.prompt(); await prompt.userChoice; }
    catch { setHelp(true); }
    finally { setPrompt(null); setBusy(false); }
  }
  if (installed) return <div className={css.installNote}><Smartphone size={17}/> Modo aplicativo ativo</div>;
  return <div className={css.installBox}>
    <button className={css.navItem} type="button" disabled={busy} aria-expanded={help} onClick={install}><Download size={19}/><span>Instalar NEXUS</span></button>
    {help && <div className={css.installHelp} role="status">
      <p><strong>iPhone / iPad:</strong> no Safari, abra Compartilhar → Adicionar à Tela de Início. Se aparecer, ative Abrir como App da Web.</p>
      <p><strong>Android / computador:</strong> no Chrome ou Edge, abra o menu e procure Instalar app ou Adicionar à tela inicial.</p>
      <p>É necessário ter internet para usar os agentes e a memória na nuvem.</p>
    </div>}
  </div>;
}
