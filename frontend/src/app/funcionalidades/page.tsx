'use client';

import { useMemo, useState } from 'react';
import { SETTINGS, SETTING_CATEGORIES, SettingInfo } from '@/lib/settingsCatalog';

// What each part of the panel does, in plain words.
const PANEL_SECTIONS: { title: string; items: [string, string][] }[] = [
  {
    title: 'General',
    items: [
      ['RustDesk Version', 'Versão do RustDesk usada no build. Versões antigas salvas em perfis continuam abrindo, marcadas como "(versão antiga)".'],
      ['Configuration Name / Output Filename', 'Nome do perfil e nome dos arquivos gerados (sem espaços).'],
      ['Application Name', 'Nome do app: aparece no título, sob o ícone e nas permissões do macOS/Android. Vazio = "rustdesk".'],
      ['Android App ID', 'Só Android: identidade do app instalado (ex.: br.com.empresa.suporte). Com ID próprio o app não conflita com o RustDesk oficial.'],
      ['Connection Type', 'Incoming = só recebe acesso (cliente final). Outgoing = só acessa (técnico). Bidirectional = os dois.'],
      ['Disable Installation / Disable Settings', 'Esconde o instalador / trava a página de configurações.'],
      ['Fix connection delay', 'Corrige o atraso de conexão quando se usa servidor de API de terceiros.'],
    ],
  },
  {
    title: 'Server',
    items: [
      ['Host / Key', 'Servidor de ID (hbbs) e chave pública. O cliente já sai apontando para o servidor de vocês.'],
      ['API Server', 'Servidor de API (login, catálogo, auditoria).'],
      ['Intervalo do heartbeat da API', '1.5.4+: de quanto em quanto tempo o cliente parado avisa a API (15–300 s).'],
      ['Custom URL (links / updates)', 'Troca os links para rustdesk.com e o link de download de atualização.'],
      ['Company Name / Nome no aviso de conexão', 'Nome no "Sobre" e no instalador; nome em destaque na janela de conexão (Windows, macOS, Linux).'],
    ],
  },
  {
    title: 'Security',
    items: [
      ['Approve Mode', 'Aceitar por senha, por clique ou pelos dois.'],
      ['Password verification method', 'Quais senhas valem: as duas, só a permanente ou só a de uso único.'],
      ['Permanent Password', 'Senha permanente já no build (acesso sem ninguém na frente).'],
      ['Deny LAN discovery / Enable direct IP', 'Esconde da rede local / aceita conexão direta por IP.'],
      ['Auto close inactive', 'Encerra a sessão após inatividade.'],
      ['Hide connection window', 'Esconde a janela de sessão no computador remoto (exige senha permanente).'],
    ],
  },
  {
    title: 'Permissions',
    items: [
      ['Mode', 'Override trava as permissões (vale também para máquinas já configuradas). Default é só o valor inicial.'],
      ['Type', 'Full Access, View Only ou Custom (libera as caixas abaixo).'],
      ['12 permissões', 'Teclado/mouse, área de transferência, arquivos, áudio, túnel TCP, reiniciar, gravar, bloquear entrada, alterar configuração, impressora, câmera, terminal.'],
    ],
  },
  {
    title: 'Code Changes',
    items: [
      ['Cycle monitors button', 'Botão para alternar entre monitores na sessão.'],
      ['X for offline devices', 'Mostra um X nos dispositivos offline do catálogo.'],
      ['Remove version notif', 'Tira o aviso de versão nova do RustDesk.'],
    ],
  },
  {
    title: 'Visual',
    items: [
      ['Ícone, logo, tela de privacidade', 'Imagens PNG da marca.'],
      ['Theme + Mode', 'Claro/escuro/sistema; Default deixa o usuário trocar, Override fixa.'],
      ['Theme colors', 'Destaque, fundo claro, fundo escuro e cor do ID. Windows 64, macOS, Linux e Android (não Windows 32-bit).'],
    ],
  },
  {
    title: 'Display / Other',
    items: [
      ['Qualidade, FPS, codec, modo de exibição, GPU', 'Padrões de imagem das sessões.'],
      ['Peer Tabs Visibility', 'Quais abas aparecem: Recentes, Favoritos, Descobertos, Catálogo, Meu Grupo.'],
      ['Remove wallpaper', 'Remove o papel de parede durante a sessão recebida.'],
      ['Default Settings / Override Settings', 'Qualquer opção do catálogo abaixo, uma por linha (chave=valor). Override trava; Default é o valor inicial.'],
    ],
  },
];

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1200);
        });
      }}
      className="text-xs px-2 py-0.5 rounded border border-gray-600 text-gray-300 hover:border-blue-400 hover:text-white"
      title={`Copiar "${text}" para colar em ${label} Settings`}
    >
      {done ? 'copiado' : label}
    </button>
  );
}

function suggested(s: SettingInfo): string {
  if (s.example) return s.example;
  if (s.values === 'Y, N') return s.def === 'Y' ? 'N' : 'Y';
  return s.def || '';
}

export default function FuncionalidadesPage() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return SETTINGS.filter((s) => (!cat || s.cat === cat) && (!t ||
      [s.key, s.what, s.when, s.values, s.panel, s.platform].some((x) => (x || '').toLowerCase().includes(t))));
  }, [q, cat]);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Funcionalidades</h1>
            <p className="text-gray-400">O que cada opção do gerador faz e quando usar</p>
          </div>
          <a href="/" className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded text-sm">Voltar ao Gerador</a>
        </div>

        <div className="bg-gray-800 rounded-lg p-4 mb-6 text-sm text-gray-300 space-y-1">
          <p><b>Default</b>: valor inicial; o usuário pode mudar depois e máquinas que já tinham o RustDesk mantêm o que estava salvo.</p>
          <p><b>Override</b>: valor travado; o usuário não muda e vale também para máquinas já configuradas.</p>
          <p>Opções sem campo próprio no painel vão em <b>Other → Default Settings</b> ou <b>Override Settings</b>, uma por linha, no formato <code className="text-blue-300">chave=valor</code>. Os botões &quot;Default&quot;/&quot;Override&quot; copiam a linha pronta.</p>
          <p className="text-gray-500">Chaves conferidas no código do RustDesk 1.5.5. Opções que só funcionam com o RustDesk Server Pro não estão listadas.</p>
        </div>

        <h2 className="text-xl font-semibold mb-3">Seções do painel</h2>
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {PANEL_SECTIONS.map((sec) => (
            <div key={sec.title} className="bg-gray-800 rounded-lg p-4">
              <h3 className="font-semibold text-blue-300 mb-2">{sec.title}</h3>
              <dl className="space-y-1.5 text-sm">
                {sec.items.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-gray-200 font-medium">{k}</dt>
                    <dd className="text-gray-400">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>

        <h2 className="text-xl font-semibold mb-3">Opções avançadas ({list.length})</h2>
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar: senha, gravação, android, hide..."
            className="flex-1 bg-gray-800 rounded px-3 py-2 text-sm"
          />
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="bg-gray-800 rounded px-3 py-2 text-sm">
            <option value="">Todas as categorias</option>
            {SETTING_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {SETTING_CATEGORIES.filter((c) => list.some((s) => s.cat === c)).map((c) => (
          <div key={c} className="mb-6">
            <h3 className="text-lg font-semibold text-blue-300 mb-2">{c}</h3>
            <div className="space-y-2">
              {list.filter((s) => s.cat === c).map((s) => {
                const line = `${s.key}=${suggested(s)}`;
                return (
                  <div key={s.key} id={s.key} className="bg-gray-800 rounded-lg p-3">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <code className="text-blue-300 font-mono text-sm">{s.key}</code>
                      {s.since && <span className="text-xs bg-purple-900 text-purple-200 px-1.5 rounded">{s.since}+</span>}
                      {s.platform && <span className="text-xs bg-gray-700 text-gray-300 px-1.5 rounded">{s.platform}</span>}
                      {s.panel && <span className="text-xs bg-green-900 text-green-200 px-1.5 rounded">campo no painel: {s.panel}</span>}
                      <span className="flex-1" />
                      <CopyButton text={line} label="Default" />
                      <CopyButton text={line} label="Override" />
                    </div>
                    <p className="text-sm text-gray-200">{s.what}</p>
                    {s.when && <p className="text-sm text-gray-400 mt-0.5"><b>Quando usar:</b> {s.when}</p>}
                    <p className="text-xs text-gray-500 mt-1">
                      Valores: <span className="font-mono">{s.values}</span>
                      {s.def && <> · padrão: <span className="font-mono">{s.def}</span></>}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {list.length === 0 && <p className="text-gray-400">Nenhuma opção encontrada.</p>}
      </div>
    </div>
  );
}
