'use client';

import { BuildConfig, API_HEARTBEAT_MIN, API_HEARTBEAT_MAX, supportsApiHeartbeatInterval } from '@/types';

interface ServerSectionProps {
  config: BuildConfig;
  onChange: (updates: Partial<BuildConfig>) => void;
}

export default function ServerSection({ config, onChange }: ServerSectionProps) {
  return (
    <div className="section">
      <h2 className="section-title">
        <i className="fas fa-server text-sm"></i>
        Custom Server
      </h2>

      <label className="input-label">Host (Rendezvous Server)</label>
      <input
        type="text"
        value={config.host}
        onChange={(e) => onChange({ host: e.target.value })}
        className="input-field"
        placeholder="rustdesk.example.com"
      />

      <label className="input-label">Key (Public Key)</label>
      <input
        type="text"
        value={config.key}
        onChange={(e) => onChange({ key: e.target.value })}
        className="input-field"
        placeholder="YOUR_PUBLIC_KEY_BASE64"
      />

      <label className="input-label">API Server</label>
      <input
        type="text"
        value={config.apiServer}
        onChange={(e) => onChange({ apiServer: e.target.value })}
        className="input-field"
        placeholder="https://rustdesk.example.com:21114"
      />

      {supportsApiHeartbeatInterval(config.version) && (
        <>
          <label className="input-label mt-3">Intervalo do heartbeat da API (segundos)</label>
          <input
            type="number"
            min={API_HEARTBEAT_MIN}
            max={API_HEARTBEAT_MAX}
            step={1}
            value={config.apiHeartbeatInterval || ''}
            onChange={(e) => onChange({ apiHeartbeatInterval: e.target.value.replace(/\D/g, '') })}
            className="input-field"
            placeholder="15 (padrão do RustDesk)"
          />
          <p className="text-xs text-gray-500 mt-1">
            Com que frequência o cliente avisa o API Server quando não há sessão aberta ({API_HEARTBEAT_MIN} a {API_HEARTBEAT_MAX} s).
            Em sessão ativa continua a cada 3 s. Vazio = 15 s. Só a partir da versão 1.5.4.
          </p>
        </>
      )}

      <label className="input-label">Custom URL (links)</label>
      <input
        type="text"
        value={config.urlLink}
        onChange={(e) => onChange({ urlLink: e.target.value })}
        className="input-field"
        placeholder="https://rustdesk.com"
      />

      <label className="input-label">Custom URL (updates)</label>
      <input
        type="text"
        value={config.downloadLink}
        onChange={(e) => onChange({ downloadLink: e.target.value })}
        className="input-field"
        placeholder="https://rustdesk.com/download"
      />

      <label className="input-label">Company Name</label>
      <input
        type="text"
        value={config.companyName}
        onChange={(e) => onChange({ companyName: e.target.value })}
        className="input-field"
        placeholder="ex.: Next Core TI Ltda."
      />
      <p className="text-xs text-gray-500 mt-1">
        Aparece em Sobre, nas propriedades do programa e no instalador. Prefira só o nome, sem endereço.
      </p>

      <label className="input-label mt-3">Nome no aviso de conexão</label>
      <input
        type="text"
        value={config.supportName || ''}
        onChange={(e) => onChange({ supportName: e.target.value })}
        className="input-field"
        placeholder="ex.: Suporte Next Core TI"
        maxLength={40}
      />
      <p className="text-xs text-gray-500 mt-1">
        Fica em destaque na janela que o cliente vê quando alguém conecta, com o nome do técnico menor embaixo.
        O fundo dessa janela segue a cor de destaque (Visual). Windows, macOS e Linux.
      </p>

      <label className="checkbox-label mt-4">
        <input
          type="checkbox"
          checked={!!config.remoteBranding}
          onChange={(e) => onChange({ remoteBranding: e.target.checked })}
        />
        <span>Branding pelo RMM (um executável para todas as empresas)</span>
      </label>
      {config.remoteBranding && (
        <>
          <label className="input-label mt-2">Servidor do RMM</label>
          <input
            type="text"
            list="rmm-domains"
            value={config.rmmDomain || ''}
            onChange={(e) => onChange({ rmmDomain: e.target.value })}
            className="input-field"
            placeholder="ex.: hml-rmm.suporte.net.br"
          />
          <datalist id="rmm-domains">
            <option value="hml-rmm.suporte.net.br">Homologação</option>
          </datalist>
          <p className="text-xs text-gray-500 mt-1">
            Só o domínio; o caminho <code>/api/rustdesk-branding.php</code> é o mesmo em todo RMM.
            O cliente busca a marca do tenant (nome, logo e contatos) da empresa gravada no computador com{' '}
            <code>rustdesk --option nc-company &lt;uuid&gt;</code> (pelo RMM). O nome acima vira o reserva.
            O RMM só responde para computadores cadastrados nessa empresa. Windows, macOS e Linux. Com Disable Settings, inclua{' '}
            <code>allow-command-line-settings-when-settings-disabled=Y</code> em Override Settings.
          </p>
        </>
      )}
    </div>
  );
}
