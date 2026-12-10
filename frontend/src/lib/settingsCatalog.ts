// Catalog of RustDesk client options that can go in the panel's Default /
// Override Settings (custom.txt). Keys checked against the RustDesk 1.5.5
// sources (libs/base/src/config/keys.rs, src, flutter/lib); hyphen and
// underscore spellings are equivalent (src/common.rs normalizes them).
// Options that only work with RustDesk Server Pro are intentionally left out.

export interface SettingInfo {
  key: string;
  cat: string;
  what: string;          // o que faz
  when?: string;         // quando usar
  values: string;        // valores aceitos
  def?: string;          // padrão do RustDesk
  example?: string;      // valor sugerido para copiar
  since?: string;        // versão mínima
  panel?: string;        // campo dedicado no painel do RDGEN
  platform?: string;     // se vale só para uma plataforma
}

export const SETTING_CATEGORIES = [
  'Permissões',
  'Segurança',
  'Geral',
  'Gravação',
  'Conexão e rede',
  'Exibição (quem controla)',
  'Travar a interface',
  'Barra da sessão e menus',
  'Android',
  'Windows',
  'Linux',
];

const YN = 'Y, N';

export const SETTINGS: SettingInfo[] = [
  // ---------------- Permissões (lado de quem recebe o acesso)
  { key: 'access-mode', cat: 'Permissões', what: 'Conjunto de permissões das sessões recebidas.', when: 'Use "view" para só visualizar; "custom" para escolher item a item.', values: 'full, view, custom', def: 'custom', panel: 'Permissions → Type' },
  { key: 'enable-keyboard', cat: 'Permissões', what: 'Permite usar teclado e mouse na sessão.', values: YN, def: 'Y', panel: 'Permissions → Keyboard/mouse' },
  { key: 'enable-clipboard', cat: 'Permissões', what: 'Permite usar a área de transferência na sessão.', values: YN, def: 'Y', panel: 'Permissions → Clipboard' },
  { key: 'enable-file-transfer', cat: 'Permissões', what: 'Permite transferir arquivos.', values: YN, def: 'Y', panel: 'Permissions → File transfer' },
  { key: 'enable-camera', cat: 'Permissões', what: 'Permite ver a câmera do computador.', values: YN, def: 'Y', panel: 'Permissions → Camera' },
  { key: 'enable-terminal', cat: 'Permissões', what: 'Permite abrir o terminal remoto.', values: YN, def: 'Y', panel: 'Permissions → Terminal' },
  { key: 'enable-remote-printer', cat: 'Permissões', what: 'Permite imprimir na impressora do computador remoto.', values: YN, def: 'Y', platform: 'Windows', panel: 'Permissions → Printer' },
  { key: 'enable-audio', cat: 'Permissões', what: 'Envia o áudio do computador para quem controla.', values: YN, def: 'Y', panel: 'Permissions → Audio' },
  { key: 'enable-tunnel', cat: 'Permissões', what: 'Permite túnel TCP (encaminhar portas pela sessão).', when: 'Desligue se o suporte não usa túnel: reduz superfície de ataque.', values: YN, def: 'Y', panel: 'Permissions → TCP tunneling' },
  { key: 'enable-remote-restart', cat: 'Permissões', what: 'Quem controla pode reiniciar o computador.', values: YN, def: 'Y', panel: 'Permissions → Remote restart' },
  { key: 'enable-record-session', cat: 'Permissões', what: 'Permite que a sessão seja gravada por quem controla.', values: YN, def: 'Y', panel: 'Permissions → Recording' },
  { key: 'enable-block-input', cat: 'Permissões', what: 'Quem controla pode bloquear o teclado/mouse local.', values: YN, def: 'Y', platform: 'Windows', panel: 'Permissions → Block input' },
  { key: 'allow-remote-config-modification', cat: 'Permissões', what: 'Quem controla pode mudar as configurações do RustDesk deste computador.', when: 'Útil para o técnico ajustar o cliente à distância; deixe N se o cliente não deve ser alterado.', values: YN, def: 'N', panel: 'Permissions → Remote config' },
  { key: 'enable-privacy-mode', cat: 'Permissões', what: 'Permite que quem controla apague a tela local (modo privacidade).', when: 'Diferente de privacy-mode (que é o padrão de quem controla).', values: YN, def: 'Y' },

  // ---------------- Segurança
  { key: 'approve-mode', cat: 'Segurança', what: 'Como a conexão é aceita: por senha, por clique ou pelos dois.', values: 'password, click, password-click', def: 'password-click', panel: 'Security → Approve Mode' },
  { key: 'verification-method', cat: 'Segurança', what: 'Quais senhas são aceitas: só a de uso único, só a permanente ou as duas.', when: 'Esconder a janela de conexão exige "use-permanent-password".', values: 'use-temporary-password, use-permanent-password, use-both-passwords', def: 'use-both-passwords', panel: 'Security → Password verification method' },
  { key: 'temporary-password-length', cat: 'Segurança', what: 'Tamanho da senha de uso único.', values: '6, 8, 10', def: '6', example: '8' },
  { key: 'allow-hide-cm', cat: 'Segurança', what: 'Permite esconder a janela de conexão aceita no computador remoto.', when: 'Só funciona com senha permanente e verification-method=use-permanent-password.', values: YN, def: 'N', panel: 'Security → Hide connection window' },
  { key: 'enable-lan-discovery', cat: 'Segurança', what: 'Deixa outros computadores da rede local encontrarem este.', values: YN, def: 'Y', panel: 'Security → Deny LAN discovery (invertido)' },
  { key: 'direct-server', cat: 'Segurança', what: 'Aceita conexão direta por IP, sem passar pelo servidor.', when: 'Rede interna sem acesso ao servidor. Expõe a porta 21118.', values: YN, def: 'N', panel: 'Security → Enable direct IP' },
  { key: 'direct-access-port', cat: 'Segurança', what: 'Porta da conexão direta por IP.', values: 'porta', def: '21118' },
  { key: 'whitelist', cat: 'Segurança', what: 'Só estes IPs podem conectar. Vírgula sozinha = sem filtro.', when: 'Restringir o acesso à rede da empresa de suporte.', values: ', ou ip,ip / CIDR', def: ',' , example: '200.100.50.0/24' },
  { key: 'id-whitelist', cat: 'Segurança', what: 'Só estes IDs podem conectar. Não substitui a senha.', when: 'Garantir que só os computadores dos técnicos conectem.', values: ', ou id,id (aceita * e ?)', def: ',', since: '1.5.0' },
  { key: 'allow-auto-disconnect', cat: 'Segurança', what: 'Encerra a sessão recebida após inatividade.', values: YN, def: 'N', panel: 'Security → Auto close inactive' },
  { key: 'auto-disconnect-timeout', cat: 'Segurança', what: 'Minutos de inatividade até desconectar.', values: 'minutos', def: '10', example: '30' },
  { key: 'allow-only-conn-window-open', cat: 'Segurança', what: 'Só aceita conexão com a janela do RustDesk aberta.', when: 'Suporte atendido: o cliente precisa abrir o app para ser acessado.', values: YN, def: 'N' },
  { key: 'allow-logon-screen-password', cat: 'Segurança', what: 'Permite usar a senha na tela de login/bloqueio do Windows.', values: YN, def: 'N' },
  { key: 'enable-trusted-devices', cat: 'Segurança', what: 'Dispositivos confiáveis pulam a verificação em 2 etapas.', values: YN, def: 'Y' },
  { key: 'allow-remote-cm-modification', cat: 'Segurança', what: 'Quem controla pode clicar na janela de aceite (permissões, aceitar).', values: YN, def: 'N' },
  { key: 'enable-perm-change-in-accept-window', cat: 'Segurança', what: 'O usuário pode mudar as permissões na janela de aceite antes de conectar.', values: YN, def: 'Y' },
  { key: 'one-way-clipboard-redirection', cat: 'Segurança', what: 'Área de transferência só de quem controla para o computador, nunca de volta.', when: 'Evita copiar dados do cliente para a máquina do técnico.', values: YN, def: 'N' },
  { key: 'one-way-file-transfer', cat: 'Segurança', what: 'Transferência de arquivos só em um sentido (não sai do computador do cliente).', values: YN, def: 'N' },
  { key: 'password', cat: 'Segurança', what: 'Senha permanente já definida no build.', values: 'texto', panel: 'Security → Permanent Password' },
  { key: 'proxy-url', cat: 'Conexão e rede', what: 'Proxy HTTP ou SOCKS5 para sair para a internet.', values: 'http(s)://... ou socks5://...' },
  { key: 'proxy-username', cat: 'Conexão e rede', what: 'Usuário do proxy.', values: 'texto' },
  { key: 'proxy-password', cat: 'Conexão e rede', what: 'Senha do proxy.', values: 'texto' },

  // ---------------- Geral
  { key: 'conn-type', cat: 'Geral', what: 'incoming = só recebe acesso, outgoing = só acessa outros. Sem valor = os dois.', values: 'incoming, outgoing', panel: 'General → Connection Type' },
  { key: 'disable-settings', cat: 'Geral', what: 'Trava a página de configurações inteira.', values: 'Y', panel: 'General → Disable Settings' },
  { key: 'disable-installation', cat: 'Geral', what: 'Esconde o instalador dentro do app.', values: 'Y', panel: 'General → Disable Installation' },
  { key: 'app-name', cat: 'Geral', what: 'Nome mostrado no app.', values: 'texto', panel: 'General → Application Name' },
  { key: 'theme', cat: 'Geral', what: 'Tema da interface.', values: 'dark, light, system', def: 'system', panel: 'Visual → Theme' },
  { key: 'lang', cat: 'Geral', what: 'Idioma do cliente.', values: 'default, pt, en, es, ...', def: 'default', example: 'pt' },
  { key: 'display-name', cat: 'Geral', what: 'Nome de quem controla, mostrado na janela de aceite do outro lado.', when: 'No build dos técnicos: aparece o nome da empresa em vez do usuário do Windows.', values: 'texto', def: 'usuário do sistema' },
  { key: 'allow-auto-update', cat: 'Geral', what: 'Atualiza sozinho pelo GitHub do RustDesk.', when: 'Em cliente personalizado, prefira atualizar pelo RMM ou por um novo build.', values: YN, def: 'N', since: '1.4.6', platform: 'Windows' },
  { key: 'enable-confirm-closing-tabs', cat: 'Geral', what: 'Confirma antes de fechar várias abas remotas.', values: YN, def: 'Y' },
  { key: 'enable-open-new-connections-in-tabs', cat: 'Geral', what: 'Abre novas conexões em aba em vez de janela.', values: YN, def: 'Y' },
  { key: 'allow-remove-wallpaper', cat: 'Geral', what: 'Remove o papel de parede durante a sessão recebida.', values: YN, def: 'N', panel: 'Other → Remove wallpaper' },
  { key: 'peer-card-ui-type', cat: 'Geral', what: 'Layout da lista de dispositivos.', values: '0 grande, 1 pequeno, 2 lista', def: '0', example: '2' },
  { key: 'peer-sorting', cat: 'Geral', what: 'Ordenação da lista de dispositivos.', values: 'Remote ID, Remote Host, Username', def: 'Remote ID' },
  { key: 'sync-ab-with-recent-sessions', cat: 'Geral', what: 'Sincroniza o catálogo de endereços com as sessões recentes.', values: YN, def: 'N' },
  { key: 'sync-ab-tags', cat: 'Geral', what: 'Ordena as tags do catálogo.', values: YN, def: 'N' },
  { key: 'filter-ab-by-intersection', cat: 'Geral', what: 'Filtra o catálogo pela interseção das tags.', values: YN, def: 'N' },
  { key: 'allow-ask-for-note', cat: 'Geral', what: 'Pede uma anotação ao encerrar a sessão.', values: YN, def: 'N', since: '1.4.4' },
  { key: 'api-idle-heartbeat-interval-seconds', cat: 'Geral', what: 'Intervalo do aviso ao servidor de API quando não há sessão aberta.', when: 'Muitas máquinas: 120–300 alivia o servidor. Em sessão continua a cada 3 s.', values: '15–300 (segundos)', def: '15', example: '300', since: '1.5.4', panel: 'Server → Intervalo do heartbeat da API' },
  { key: 'hide-account-password-login', cat: 'Geral', what: 'Esconde o login por usuário e senha no cliente.', values: YN, def: 'N', since: '1.5.4' },
  { key: 'quit-button-text', cat: 'Geral', what: 'Texto do botão Sair no cliente que só recebe conexão.', values: 'texto', since: '1.5.4', example: 'Encerrar suporte' },

  // ---------------- Gravação
  { key: 'allow-auto-record-incoming', cat: 'Gravação', what: 'Grava automaticamente as sessões recebidas.', when: 'Auditoria do atendimento no computador do cliente.', values: YN, def: 'N' },
  { key: 'allow-auto-record-outgoing', cat: 'Gravação', what: 'Grava automaticamente as sessões feitas pelo técnico.', when: 'No build dos técnicos, para auditoria.', values: YN, def: 'N' },
  { key: 'hide-recording-button', cat: 'Gravação', what: 'Esconde o botão Gravar na sessão (a gravação automática continua).', values: YN, def: 'N' },
  { key: 'video-save-directory', cat: 'Gravação', what: 'Pasta onde as gravações são salvas.', values: 'caminho', def: 'Vídeos/app' },
  { key: 'windows-service-video-save-directory', cat: 'Gravação', what: 'Pasta das gravações quando roda como serviço no Windows.', values: 'caminho absoluto', def: 'ProgramData\\app\\recording', platform: 'Windows' },

  // ---------------- Conexão e rede
  { key: 'relay-server', cat: 'Conexão e rede', what: 'Relay (hbbr) explícito. Normalmente fica vazio e é deduzido do servidor.', values: 'host:porta' },
  { key: 'disable-udp', cat: 'Conexão e rede', what: 'Usa só TCP (não usa UDP 21116).', when: 'Redes que bloqueiam UDP.', values: YN, def: 'N' },
  { key: 'allow-https-21114', cat: 'Conexão e rede', what: 'Permite API em HTTPS na porta 21114.', values: YN, def: 'N', since: '1.3.9' },
  { key: 'allow-insecure-tls-fallback', cat: 'Conexão e rede', what: 'Ignora o certificado TLS se a verificação falhar.', when: 'Evite: só para servidor com certificado próprio em teste.', values: YN, def: 'N', since: '1.4.4' },
  { key: 'allow-hostname-as-id', cat: 'Conexão e rede', what: 'Usa o nome do computador como ID na primeira execução.', values: YN, def: 'N', since: '1.4.0' },
  { key: 'enable-abr', cat: 'Conexão e rede', what: 'Taxa de bits adaptativa.', values: YN, def: 'Y' },
  { key: 'enable-tcp-punch', cat: 'Conexão e rede', what: 'Conexão direta via TCP hole punching.', values: YN, def: 'Y', since: '1.5.0' },
  { key: 'enable-udp-punch', cat: 'Conexão e rede', what: 'Conexão direta via UDP hole punching.', values: YN, def: 'Y', since: '1.4.1' },
  { key: 'enable-ipv6-punch', cat: 'Conexão e rede', what: 'Conexão direta por IPv6.', values: YN, def: 'N em servidor próprio', since: '1.4.1' },
  { key: 'enable-webrtc', cat: 'Conexão e rede', what: 'Conexão direta por WebRTC.', values: YN, def: 'N em servidor próprio', since: '1.5.0' },
  { key: 'relay-fallback-delay', cat: 'Conexão e rede', what: 'Segundos esperando conexão direta WebRTC antes de usar o relay.', values: 'segundos', def: '2.5', since: '1.5.0' },
  { key: 'enable-hwcodec', cat: 'Conexão e rede', what: 'Codificação de vídeo por hardware (GPU).', values: YN, def: 'Y', panel: 'Display → aceleração por GPU' },
  { key: 'use-texture-render', cat: 'Conexão e rede', what: 'Renderização por textura (desktop). Desligue se a imagem falhar.', values: YN, def: 'depende do sistema' },
  { key: 'allow-always-software-render', cat: 'Conexão e rede', what: 'Sempre renderiza por software.', values: YN, def: 'N' },

  // ---------------- Exibição (padrões de quem controla)
  { key: 'view-only', cat: 'Exibição (quem controla)', what: 'Novas conexões começam só visualizando.', values: YN, def: 'N' },
  { key: 'show-monitors-toolbar', cat: 'Exibição (quem controla)', what: 'Mostra os monitores na barra da sessão.', values: YN, def: 'N' },
  { key: 'collapse-toolbar', cat: 'Exibição (quem controla)', what: 'Recolhe a barra da sessão ao conectar.', values: YN, def: 'N' },
  { key: 'show-remote-cursor', cat: 'Exibição (quem controla)', what: 'Mostra o cursor remoto.', values: YN, def: 'N' },
  { key: 'follow-remote-cursor', cat: 'Exibição (quem controla)', what: 'Segue o cursor remoto.', values: YN, def: 'N' },
  { key: 'follow-remote-window', cat: 'Exibição (quem controla)', what: 'Segue a janela em foco no remoto.', values: YN, def: 'N' },
  { key: 'zoom-cursor', cat: 'Exibição (quem controla)', what: 'Escala o cursor junto com a imagem.', values: YN, def: 'N' },
  { key: 'show-quality-monitor', cat: 'Exibição (quem controla)', what: 'Mostra o monitor de qualidade (FPS, latência).', values: YN, def: 'N' },
  { key: 'disable-audio', cat: 'Exibição (quem controla)', what: 'Silencia o áudio no lado de quem controla (diferente de enable-audio).', values: YN, def: 'N' },
  { key: 'enable-file-copy-paste', cat: 'Exibição (quem controla)', what: 'Copiar e colar arquivos na sessão.', values: YN, def: 'N', platform: 'Windows' },
  { key: 'disable-clipboard', cat: 'Exibição (quem controla)', what: 'Desliga a área de transferência de texto no lado de quem controla.', values: YN, def: 'N' },
  { key: 'sync-init-clipboard', cat: 'Exibição (quem controla)', what: 'Envia a área de transferência ao iniciar a sessão.', values: YN, def: 'N' },
  { key: 'lock-after-session-end', cat: 'Exibição (quem controla)', what: 'Bloqueia o computador remoto ao desconectar.', when: 'Recomendado em suporte: o cliente não fica com a sessão do técnico aberta.', values: YN, def: 'N', example: 'Y' },
  { key: 'privacy-mode', cat: 'Exibição (quem controla)', what: 'Novas conexões já começam em modo privacidade.', values: YN, def: 'N' },
  { key: 'i444', cat: 'Exibição (quem controla)', what: 'Cor real (4:4:4).', values: YN, def: 'N' },
  { key: 'reverse-mouse-wheel', cat: 'Exibição (quem controla)', what: 'Inverte a roda do mouse.', values: YN, def: 'N' },
  { key: 'swap-left-right-mouse', cat: 'Exibição (quem controla)', what: 'Troca os botões do mouse.', values: YN, def: 'N' },
  { key: 'displays-as-individual-windows', cat: 'Exibição (quem controla)', what: 'Cada monitor remoto em uma janela.', values: YN, def: 'N' },
  { key: 'use-all-my-displays-for-the-remote-session', cat: 'Exibição (quem controla)', what: 'Usa todos os monitores locais na sessão.', values: YN, def: 'N' },
  { key: 'view-style', cat: 'Exibição (quem controla)', what: 'Modo de exibição padrão.', values: 'original, adaptive', def: 'original', panel: 'Display → Display Mode' },
  { key: 'scroll-style', cat: 'Exibição (quem controla)', what: 'Rolagem padrão (scrolledge a partir da 1.4.4).', values: 'scrollauto, scrollbar, scrolledge', def: 'scrollauto' },
  { key: 'edge-scroll-edge-thickness', cat: 'Exibição (quem controla)', what: 'Espessura da borda quando scroll-style=scrolledge.', values: '20–150', def: '100', since: '1.4.4' },
  { key: 'image-quality', cat: 'Exibição (quem controla)', what: 'Qualidade de imagem padrão.', values: 'best, balanced, low, custom', def: 'balanced', panel: 'Display → qualidade' },
  { key: 'custom-image-quality', cat: 'Exibição (quem controla)', what: 'Qualidade quando image-quality=custom.', values: '10–2000', def: '50' },
  { key: 'custom-fps', cat: 'Exibição (quem controla)', what: 'FPS quando image-quality=custom.', values: '5–120', def: '30', panel: 'Display → FPS' },
  { key: 'codec-preference', cat: 'Exibição (quem controla)', what: 'Codec padrão. Fora vp8/vp9 pode falhar em algumas máquinas.', values: 'auto, vp8, vp9, av1, h264, h265', def: 'auto', panel: 'Display → Codec Preference' },
  { key: 'terminal-persistent', cat: 'Exibição (quem controla)', what: 'Mantém a sessão de terminal após desconectar.', values: YN, def: 'N' },
  { key: 'trackpad-speed', cat: 'Exibição (quem controla)', what: 'Velocidade padrão do trackpad.', values: '10–1000', def: '100' },
  { key: 'touch-mode', cat: 'Exibição (quem controla)', what: 'Modo toque em vez de mouse.', values: YN, def: 'N' },

  // ---------------- Travar a interface
  { key: 'disable-change-permanent-password', cat: 'Travar a interface', what: 'O usuário não consegue trocar a senha permanente.', when: 'Junto com senha definida no build, para o acesso não ser perdido.', values: YN, def: 'N', since: '1.4.5', example: 'Y' },
  { key: 'disable-change-id', cat: 'Travar a interface', what: 'O usuário não consegue trocar o ID.', values: YN, def: 'N', since: '1.4.5', example: 'Y' },
  { key: 'disable-unlock-pin', cat: 'Travar a interface', what: 'Desbloquear as configurações exige administrador, mesmo com PIN.', values: YN, def: 'N', since: '1.4.5' },
  { key: 'hide-stop-service', cat: 'Travar a interface', what: 'Esconde o botão Parar serviço enquanto o serviço roda.', when: 'Evita que o cliente desligue o acesso sem querer.', values: YN, def: 'N', example: 'Y' },
  { key: 'hide-tray', cat: 'Travar a interface', what: 'Esconde o ícone da bandeja do sistema.', values: YN, def: 'N' },
  { key: 'hide-security-settings', cat: 'Travar a interface', what: 'Esconde a aba Segurança (a página de configurações precisa estar liberada).', values: YN, def: 'N' },
  { key: 'hide-network-settings', cat: 'Travar a interface', what: 'Esconde a aba Rede.', values: YN, def: 'N' },
  { key: 'hide-server-settings', cat: 'Travar a interface', what: 'Esconde as configurações de servidor.', when: 'Impede o cliente de trocar o servidor de vocês.', values: YN, def: 'N', example: 'Y' },
  { key: 'hide-proxy-settings', cat: 'Travar a interface', what: 'Esconde as configurações de proxy.', values: YN, def: 'N' },
  { key: 'hide-websocket-settings', cat: 'Travar a interface', what: 'Esconde as configurações de websocket.', values: YN, def: 'N' },
  { key: 'hide-remote-printer-settings', cat: 'Travar a interface', what: 'Esconde as configurações da impressora remota.', values: YN, def: 'N' },
  { key: 'hide-general-settings', cat: 'Travar a interface', what: 'Esconde a aba Geral (funciona mesmo com Settings desativado).', values: YN, def: 'N', since: '1.5.0' },
  { key: 'hide-username-on-card', cat: 'Travar a interface', what: 'Esconde o nome de usuário nos cartões de dispositivo.', values: YN, def: 'N' },
  { key: 'hide-help-cards', cat: 'Travar a interface', what: 'Esconde os avisos de UAC/permissões.', values: YN, def: 'N' },
  { key: 'disable-group-panel', cat: 'Travar a interface', what: 'Esconde o painel de dispositivos acessíveis.', values: YN, def: 'N' },
  { key: 'disable-discovery-panel', cat: 'Travar a interface', what: 'Esconde o painel de descobertos.', values: YN, def: 'N' },
  { key: 'remove-preset-password-warning', cat: 'Travar a interface', what: 'Esconde o aviso de senha pré-definida no build.', values: YN, def: 'Y' },
  { key: 'allow-command-line-settings-when-settings-disabled', cat: 'Travar a interface', what: 'Linha de comando (--option) continua funcionando com as configurações travadas.', when: 'Ajustar pelo RMM um cliente com Disable Settings.', values: YN, def: 'N', since: '1.4.7', example: 'Y' },
  { key: 'pre-elevate-service', cat: 'Travar a interface', what: 'Eleva automaticamente o modo portátil do Windows ao abrir.', values: YN, def: 'N', platform: 'Windows' },

  // ---------------- Barra da sessão e menus (1.5.4+)
  { key: 'hide-view-camera-menu', cat: 'Barra da sessão e menus', what: 'Esconde "Ver câmera" no menu de quem controla.', values: YN, def: 'N', since: '1.5.5' },
  { key: 'hide-terminal-menu', cat: 'Barra da sessão e menus', what: 'Esconde "Terminal" no menu de quem controla.', values: YN, def: 'N', since: '1.5.5' },
  { key: 'hide-tcp-tunneling-menu', cat: 'Barra da sessão e menus', what: 'Esconde "Túnel TCP" no menu de quem controla.', values: YN, def: 'N', since: '1.5.5' },
  { key: 'hide-toolbar-os-password', cat: 'Barra da sessão e menus', what: 'Esconde o envio da senha do sistema na barra da sessão.', values: YN, def: 'N', since: '1.5.4' },
  { key: 'hide-toolbar-screenshot', cat: 'Barra da sessão e menus', what: 'Esconde a captura de tela na barra da sessão.', values: YN, def: 'N', since: '1.5.4' },
  { key: 'hide-toolbar-voice-call', cat: 'Barra da sessão e menus', what: 'Esconde a chamada de voz na barra da sessão.', values: YN, def: 'N', since: '1.5.4' },
  { key: 'hide-toolbar-switch-sides', cat: 'Barra da sessão e menus', what: 'Esconde "Trocar de lado" na barra da sessão.', values: YN, def: 'N', since: '1.5.4' },

  // ---------------- Android
  { key: 'disable-floating-window', cat: 'Android', what: 'Desliga a bolinha flutuante. Deixe N: ela impede o Android de matar o serviço.', values: YN, def: 'N', platform: 'Android' },
  { key: 'floating-window-size', cat: 'Android', what: 'Tamanho da bolinha flutuante.', values: '32–320', def: '120', platform: 'Android' },
  { key: 'floating-window-untouchable', cat: 'Android', what: 'Toques atravessam a bolinha flutuante.', values: YN, def: 'N', platform: 'Android' },
  { key: 'floating-window-transparency', cat: 'Android', what: '0 = bolinha invisível que mantém o serviço vivo.', values: '0–10', def: '10', platform: 'Android', example: '0' },
  { key: 'floating-window-svg', cat: 'Android', what: 'SVG próprio para a bolinha, em uma linha.', values: 'SVG em uma linha', def: 'ícone do app', platform: 'Android' },
  { key: 'keep-screen-on', cat: 'Android', what: 'Quando a tela do Android fica acesa.', values: 'never, during-controlled, service-on', def: 'during-controlled', platform: 'Android' },
  { key: 'keep-awake-during-incoming-sessions', cat: 'Android', what: 'Mantém a tela acesa nas sessões recebidas.', values: YN, def: 'Y' },
  { key: 'keep-awake-during-outgoing-sessions', cat: 'Android', what: 'Mantém a tela acesa nas sessões feitas.', values: YN, def: 'Y' },
  { key: 'enable-android-software-encoding-half-scale', cat: 'Android', what: 'Codificação por software em meia resolução acima de 1200 px.', values: YN, def: 'Y', platform: 'Android' },
  { key: 'show-virtual-mouse', cat: 'Android', what: 'Mouse virtual ao controlar um computador pelo celular. Use Default, não Override.', values: YN, def: 'N', since: '1.4.3' },
  { key: 'show-virtual-joystick', cat: 'Android', what: 'Joystick virtual (precisa de show-virtual-mouse). Use Default, não Override.', values: YN, def: 'N', since: '1.4.3' },

  // ---------------- Windows
  { key: 'enable-directx-capture', cat: 'Windows', what: 'Prefere captura DirectX em vez de GDI.', values: YN, def: 'Y', platform: 'Windows' },
  { key: 'allow-d3d-render', cat: 'Windows', what: 'Renderização D3D (mais FPS; pode ficar preto em algumas GPUs).', values: YN, def: 'N', since: '1.3.9', platform: 'Windows' },
  { key: 'main-window-always-on-top', cat: 'Windows', what: 'Janela principal sempre por cima.', values: YN, def: 'N', since: '1.4.2' },

  // ---------------- Linux
  { key: 'allow-drm-capture', cat: 'Linux', what: 'Captura DRM/KMS no Wayland, sem o aviso de compartilhar tela.', when: 'Precisa de build 1.5.4+ com o backend DRM. Ainda não validado nos builds Linux do RDGEN.', values: YN, def: 'N', since: '1.5.4', platform: 'Linux' },
];
