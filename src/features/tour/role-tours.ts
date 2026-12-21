import { NAV_GROUPS, SETTINGS_PAGES } from "@/config/navigation";
import { canAny, type PermissionMap } from "@/domain/permissions";
import { ACTIONS, BODY, HEADER, type Tour, type TourStep } from "./types";

/**
 * Tour da função: no primeiro acesso, cada pessoa percorre as telas do trabalho dela, montado pelos papéis que
 * recebeu no convite. Quem tem mais de um papel recebe os capítulos dos dois, sem repetir. Passo de tela que a
 * pessoa não pode abrir sai antes de começar; alvo que não aparece (ex.: lista vazia) é pulado na hora.
 *
 * Mudou o texto? Suba a versão (funcao@2) para todos verem de novo.
 */
export const ROLE_TOUR_VERSION = "funcao@2";

export const ROLE_KEYS = [
  "admin",
  "gerente_trafego",
  "gestor_trafego",
  "coord_conteudo",
  "social_media",
  "editor_video",
  "designer",
  "sites",
  "comercial",
  "atendimento",
  "leitura",
  "gravacao",
] as const;
export type RoleKey = (typeof ROLE_KEYS)[number];

const isRoleKey = (k: string): k is RoleKey => (ROLE_KEYS as readonly string[]).includes(k);

/** Moldura do sistema, na tela em que o tour começa. */
const INTRO: TourStep[] = [
  {
    target: '[data-tour="nav"] | [data-tour="nav-mobile"]',
    title: "Seu menu",
    body: "Aqui ficam só as telas da sua função. O que você não usa nem aparece, e o que não é seu também não chega até você: a regra vale no banco de dados, não só na tela.",
  },
  {
    target: '[data-tour="menu-button"]',
    title: "Menu completo",
    body: "No celular, a barra de baixo tem os atalhos do dia a dia. Toque em Menu para ver todas as telas e as Configurações.",
  },
  {
    target: '[data-tour="search"]',
    title: "Buscar",
    body: "Ache uma tela ou um colega pelo nome. No computador, Ctrl + K abre a busca de qualquer lugar.",
  },
  {
    target: '[data-tour="bell"] button',
    title: "Notificações",
    body: "Demanda nova, comentário com o seu nome, aprovação, prazo chegando: tudo avisa aqui. No fim do tour você liga o aviso no celular.",
  },
  {
    target: '[data-tour="help"]',
    title: "Ajuda de cada tela",
    body: "Em qualquer tela, este botão explica, passo a passo, o que cada parte dela faz. Use sempre que bater a dúvida.",
  },
  {
    target: '[data-tour="user-menu"] button',
    title: "Seu menu de usuário",
    body: "Perfil, senha, tema claro ou escuro, rever este tour e sair.",
  },
];

/** Capítulos reutilizáveis. Cada passo diz em que tela aparece. */
const C: Record<string, TourStep[]> = {
  inicio: [
    { path: "/inicio", target: "region:Minhas pendências", title: "Início: suas pendências", body: "Toda vez que entrar, comece por aqui. As demandas atribuídas a você aparecem com cliente e prazo; atrasadas ficam em vermelho." },
  ],
  inicioGestao: [
    { path: "/inicio", target: "region:Operacional", title: "Operacional: a agência agora", body: "Clientes ativos, mídia gerenciada, alertas, demandas em andamento, aguardando aprovação, atrasadas e sem responsável. Filtre por período ou por pessoa e toque num número para ver o que tem por trás." },
  ],
  tarefas: [
    { path: "/tarefas", target: HEADER, title: "Minhas tarefas", body: "Tudo o que está na sua mão, de todos os clientes, num lugar só. É a tela do seu dia." },
    { path: "/tarefas", target: 'nav[aria-label="Filtro"]', title: "O que é seu, em ordem", body: "Hoje, atrasadas, próximos 7 dias, aguardando outra pessoa e todas as abertas. Comece pelas atrasadas e pelas de hoje." },
    { path: "/tarefas", target: '[aria-label="Ver como"]', title: "Lista ou quadro", body: "Na lista, por prazo ou prioridade. No quadro, você arrasta o card entre as colunas para mudar a situação." },
    {
      path: "/tarefas",
      target: BODY,
      title: "Tudo da demanda num cartão",
      body: "Abra uma tarefa para ver o briefing, marcar o checklist, anexar arquivos e comentar (escreva @Nome para avisar alguém). Toque em Iniciar trabalho para contar o tempo, e mude a etapa quando terminar: o card vai sozinho para quem cuida da próxima.",
    },
  ],
  tarefasGestao: [
    { path: "/tarefas", target: `${ACTIONS} button | text:Nova demanda`, title: "Nova demanda", body: "Crie uma demanda escolhendo cliente, responsável, prazo e, se quiser, um modelo pronto. Quem recebe é avisado na hora." },
  ],
  agenda: [
    { path: "/agenda", target: 'nav[aria-label="Visão"]', title: "Agenda", body: "Seus eventos, gravações, prazos e o tempo trabalhado. Troque entre dia, semana e mês." },
    { path: "/agenda", target: 'nav[aria-label="Agenda"]', title: "A agenda do setor", body: "Além da sua, veja a agenda do setor inteiro, como as gravações." },
    { path: "/agenda", target: `${ACTIONS} button`, title: "Novo evento", body: "Marque gravação, reunião ou prazo e convide as pessoas. Quem conectou o Google Agenda em Meu perfil recebe lá também." },
  ],
  gravacao: [
    { path: "/agenda", target: 'nav[aria-label="Visão"]', title: "Suas gravações", body: "As gravações marcadas para você e para o setor de gravação aparecem aqui, com cliente, local e horário. Confira a semana toda segunda." },
    { path: "/agenda", target: 'nav[aria-label="Agenda"]', title: "Agenda do setor", body: "Veja também a agenda do setor de gravação para não marcar duas coisas no mesmo horário." },
  ],
  clientesLista: [
    { path: "/clientes", target: HEADER, title: "Clientes", body: "Os clientes em que você está marcado, com o que contrataram, quem atende e quanto do mês já foi entregue." },
    { path: "/clientes", target: 'input[aria-label="Buscar cliente"]', title: "Buscar e filtrar", body: "Ache pelo nome, nicho ou número e filtre por serviço ou responsável." },
    { path: "/clientes", target: BODY, title: "A central de cada cliente", body: "Toque num cliente para abrir tudo dele: ficha, demanda do mês, quadros, mídias, tráfego, arquivos, reuniões e histórico. As abas aparecem conforme os serviços contratados." },
  ],
  clientesGestao: [
    { path: "/clientes", target: 'a[href="/clientes/novo"]', title: "A venda vira cliente", body: "Novo fechamento: escolha os serviços vendidos e a quantidade por mês. O sistema cria o cliente em onboarding, a ficha e avisa a equipe." },
    { path: "/clientes", target: 'a[href="/clientes/servicos"]', title: "Serviços em lote", body: "Preencha de uma vez quantos posts, vídeos e artes cada cliente tem por mês. É isso que gera as demandas mensais sozinhas." },
    { path: "/clientes", target: 'a[href="/clientes/importar"]', title: "Importar planilha", body: "Traga os clientes da planilha de controle de uma vez, sem digitar um por um." },
  ],
  quadros: [
    { path: "/quadros", target: HEADER, title: "Quadros como no Trello", body: "Colunas e cartões. Os quadros de cada cliente ficam dentro do cliente, na aba Quadros; aqui ficam os quadros internos da agência." },
    { path: "/quadros", target: `${ACTIONS} button`, title: "Novo quadro", body: "Crie um quadro e defina as colunas. Os quadros vindos do Trello também podem ser importados na aba Quadros do cliente." },
  ],
  setores: [
    { path: "/setores", target: HEADER, title: "A visão do setor", body: "Um painel para cada setor: volume do mês, atrasos e quanto cada pessoa tem em mãos." },
    { path: "/setores", target: BODY, title: "Abra um setor", body: "Dentro do setor, veja as demandas por pessoa e filtre por período e serviço. Bom para redistribuir quando alguém está sobrecarregado." },
  ],
  producao: [
    { path: "/producao", target: HEADER, title: "Controle geral", body: "Contratado, em produção, aprovado e entregue: o que cada cliente já recebeu no mês dele, quanto cada pessoa produziu e onde a produção está parada." },
    { path: "/producao", target: BODY, title: "Toque no número", body: "Cada número abre a lista de demandas por trás dele. Dá para exportar o relatório de produção por pessoa." },
  ],
  playbooks: [
    { path: "/playbooks", target: HEADER, title: "Playbooks", body: "Um processo padrão vira demandas: aplicado a um cliente, o playbook cria todas as tarefas com responsável e prazo." },
  ],
  criativosPedir: [
    { path: "/criativos", target: HEADER, title: "Criativos", body: "Você pede, a mídia produz, a equipe e o cliente aprovam, e o aprovado vai para a biblioteca." },
    { path: "/criativos", target: `${ACTIONS} a | ${ACTIONS} button | text:Pedir criativo`, title: "Pedir criativo", body: "Cliente, campanha, objetivo, formato, ângulo, público e prazo. O pedido mostra o resumo do cliente, o tom de voz e o histórico de vencedores e reprovados na Meta." },
    { path: "/criativos", target: 'nav[aria-label="Seções de criativos"]', title: "O cliente aprova pelo link", body: "Acompanhe cada pedido: solicitado, em produção, em revisão, aprovação do cliente, aprovado. O cliente aprova ou pede alteração pelo link, sem precisar de login." },
  ],
  criativosProduzir: [
    { path: "/criativos", target: HEADER, title: "Pedidos de criativo", body: "Os pedidos do tráfego chegam aqui e na sua lista de tarefas, com briefing, formato e prazo." },
    { path: "/criativos", target: 'nav[aria-label="Seções de criativos"]', title: "Versões e aprovação", body: "Envie cada versão (v1, v2…) no pedido. A equipe revisa, o cliente aprova pelo link e o aprovado vai para a Biblioteca, com a performance dele nos anúncios." },
  ],
  anuncios: [
    { path: "/anuncios", target: HEADER, title: "Anúncios em tabela, sem planilha", body: "Resultados da Meta e do Google de todos os seus clientes, comparados ao período anterior. Atualiza sozinho a cada 3 horas." },
    { path: "/anuncios", target: 'nav[aria-label="Seções de anúncios"]', title: "Campanhas, conjuntos e anúncios", body: "Entre em Campanhas para ajustar orçamento, pausar ou criar uma campanha nova na Meta. Em Anúncios, cada criativo mostra os números e o botão Pedir novo criativo." },
    { path: "/anuncios", target: BODY, title: "Período e filtros", body: "Escolha hoje, 7 dias, 30 dias ou um intervalo, e filtre por cliente, conta e status." },
  ],
  alertas: [
    { path: "/anuncios/alertas", target: HEADER, title: "Alertas do tráfego", body: "Saldo acabando, conta parada, custo por resultado alto, fadiga de criativo: o sistema avisa antes de virar problema. Os limites são por cliente." },
  ],
  rotinaTrafego: [
    { path: "/trafego", target: HEADER, title: "A rotina do tráfego", body: "O checklist do dia e da semana de cada cliente. Os lembretes saem às 11h nos dias úteis, e o semanal no último dia útil." },
    { path: "/trafego", target: BODY, title: "Faça o checklist", body: "Toque em Fazer o checklist de hoje ou da semana e marque o que conferiu. A coordenação acompanha quem ficou para trás." },
  ],
  relatorios: [
    { path: "/relatorios", target: HEADER, title: "O relatório sai sozinho", body: "O relatório semanal de cada cliente sai no grupo do WhatsApp dele, com os números e o PDF. Aqui você registra o envio e o retorno do cliente." },
    { path: "/relatorios", target: BODY, title: "Envio e retorno", body: "Toque em Registrar envio e, quando o cliente responder, em Registrar retorno, com a qualidade dos leads (bom, médio, ruim, não atendeu)." },
  ],
  cronogramas: [
    { path: "/cronogramas", target: HEADER, title: "Cronogramas do mês", body: "Os posts contratados de cada cliente e quantos já têm data. O mês fica completo quando o programado cobre o contratado." },
  ],
  publicacoes: [
    { path: "/publicacoes", target: HEADER, title: "Estúdio de publicações", body: "Programe posts, reels e stories no Facebook e no Instagram dos clientes. Os conteúdos aprovados pelo cliente aparecem prontos para programar, com arquivo e legenda." },
  ],
  calendario: [
    { path: "/calendario-marketing", target: HEADER, title: "Calendário de marketing", body: "Datas comemorativas e as datas de cada cliente. Use uma data para um cliente e o sistema pede o criativo sozinho, com antecedência." },
  ],
  comercial: [
    { path: "/comercial", target: HEADER, title: "Do lead ao cliente novo", body: "Cada lead com origem, responsável e próxima ação. Lead parado além do prazo da etapa avisa o responsável." },
    { path: "/comercial", target: 'nav[aria-label="Seções do comercial"]', title: "Funil, leads e propostas", body: "No Funil, arraste o lead entre as etapas. Em Leads, a lista com filtros. Em Propostas, gere o PDF e mande o link de aceite pelo WhatsApp." },
    { path: "/comercial", target: BODY, title: "Registre cada contato", body: "Abra o lead para registrar ligações e mensagens, criar a proposta e, quando fechar, Registrar fechamento: o cliente entra em onboarding e a equipe é avisada." },
  ],
  atendimento: [
    // Só aparece enquanto o número não está ligado e para quem pode conectar (o botão não existe para os outros).
    { path: "/atendimento", target: "text:Conectar WhatsApp | text:Gerar outro QR Code", title: "Ligue o WhatsApp da agência", body: "Ao terminar o tour, toque em Conectar WhatsApp e, no celular do número da Extend, abra o WhatsApp › Aparelhos conectados › Conectar aparelho e leia o QR Code. Depois, Compilar conversas traz o histórico e, em Configurações › WhatsApp, Buscar grupos liga cada grupo ao cliente." },
    { path: "/atendimento", target: 'aside[aria-label="Lista de conversas"]', title: "O WhatsApp da agência no sistema", body: "As mensagens do número da Extend chegam aqui. Toque numa conversa para responder, assumir ou transformar o contato em lead." },
    { path: "/atendimento", target: 'nav[aria-label="Abas do atendimento"]', title: "Abertas, aguardando e Radar", body: "O Radar mostra quem está esperando resposta há mais tempo. Responda esses primeiro." },
  ],
  treinamentos: [
    { path: "/treinamentos", target: HEADER, title: "Treinamentos", body: "Como a Extend trabalha, passo a passo. Marque cada aula ao terminar: a coordenação acompanha quem já fez." },
  ],
  usuarios: [
    { path: "/configuracoes/usuarios", target: HEADER, title: "Equipe e convites", body: "Convide cada pessoa pelo e-mail escolhendo o papel e o setor. O papel define o menu, o que ela pode fazer e o tour que ela recebe no primeiro acesso." },
    { path: "/configuracoes/papeis", target: HEADER, title: "Papéis e permissões", body: "O que cada papel vê e faz, e em quais clientes (todos, do setor ou só os marcados). Em Usuários, o Ver como mostra o sistema pelos olhos de uma pessoa." },
    { path: "/configuracoes/integracoes", target: HEADER, title: "Integrações", body: "Meta, Google Ads, Google Drive e as contas de anúncio de cada cliente. Conexão vencida aparece aqui e avisa quem administra." },
    { path: "/configuracoes/auditoria", target: HEADER, title: "Auditoria", body: "Quem alterou o quê, com o antes e o depois." },
  ],
  acessoContas: [
    { path: "/configuracoes/acesso-contas", target: HEADER, title: "Acesso às contas", body: "Libere para cada gestor de tráfego as contas de anúncio que ele pode ver e ajustar." },
  ],
  notificacoes: [
    { path: "/configuracoes/notificacoes", target: HEADER, title: "Ligue o aviso no celular", body: "Ative as notificações neste aparelho para receber demanda nova, comentário e prazo mesmo com o sistema fechado. No celular, adicione o sistema à tela inicial: ele vira um app." },
  ],
};

const FINALE: Record<RoleKey, TourStep> = {
  admin: { title: "Seu dia como administrador", body: "Acompanhe o Operacional no Início e o Controle geral; convide a equipe em Usuários; mantenha as integrações conectadas. Cada tela tem o seu tour no botão ?." },
  gerente_trafego: { title: "Seu dia no tráfego", body: "1. Confira os alertas. 2. Faça o checklist do dia de cada cliente. 3. Ajuste campanhas em Anúncios. 4. Peça criativo novo quando um cansar. 5. Libere as contas para os gestores." },
  gestor_trafego: { title: "Seu dia no tráfego", body: "1. Confira os alertas. 2. Faça o checklist do dia de cada cliente. 3. Ajuste campanhas em Anúncios. 4. Peça criativo novo quando um cansar. 5. Registre o envio do relatório semanal." },
  coord_conteudo: { title: "Seu dia na coordenação", body: "1. Preencha a ficha do cliente novo. 2. Monte a equipe dele. 3. Conclua o onboarding. 4. Distribua as demandas e acompanhe o Controle geral e a visão de cada setor." },
  social_media: { title: "Seu dia no social media", body: "1. Abra Minhas tarefas. 2. Confira os cronogramas do mês. 3. Programe os aprovados em Publicações. 4. Registre o envio dos relatórios." },
  editor_video: { title: "Seu dia na edição", body: "1. Abra Minhas tarefas. 2. Toque em Iniciar trabalho. 3. Entregue o vídeo pelo Enviar para o Drive. 4. Mude a etapa: o card segue para a revisão sozinho." },
  designer: { title: "Seu dia no design", body: "1. Abra Minhas tarefas. 2. Toque em Iniciar trabalho. 3. Entregue a arte pelo Enviar para o Drive. 4. Mude a etapa: o card segue para a revisão sozinho." },
  sites: { title: "Seu dia em sites", body: "1. Abra Minhas tarefas. 2. Toque em Iniciar trabalho. 3. Registre o andamento no checklist e nos comentários. 4. Mude a etapa quando entregar." },
  comercial: { title: "Seu dia no comercial", body: "1. Registre cada contato do lead. 2. Crie a proposta e mande o link. 3. Quando fechar, Registrar fechamento: o cliente vai para o onboarding." },
  atendimento: { title: "Seu dia no atendimento", body: "1. Comece pelo Radar. 2. Responda e assuma as conversas. 3. Transforme quem quer contratar em lead para o comercial." },
  leitura: { title: "Tudo pronto", body: "Você pode ver clientes, tarefas, agenda e o Controle geral, sem alterar nada. Cada tela tem o seu tour no botão ?." },
  gravacao: { title: "Seu dia na gravação", body: "1. Confira a agenda de gravações. 2. Abra Minhas tarefas. 3. Entregue os brutos pelo Enviar para o Drive. 4. Mude a etapa para a edição." },
};

const ROLE_CHAPTERS: Record<RoleKey, string[]> = {
  admin: ["inicio", "inicioGestao", "clientesLista", "clientesGestao", "tarefas", "tarefasGestao", "quadros", "setores", "producao", "anuncios", "comercial", "atendimento", "usuarios", "notificacoes"],
  gerente_trafego: ["inicio", "anuncios", "alertas", "rotinaTrafego", "relatorios", "criativosPedir", "calendario", "clientesLista", "tarefas", "acessoContas", "notificacoes"],
  gestor_trafego: ["inicio", "anuncios", "alertas", "rotinaTrafego", "relatorios", "criativosPedir", "calendario", "clientesLista", "tarefas", "notificacoes"],
  coord_conteudo: ["inicio", "inicioGestao", "clientesLista", "clientesGestao", "tarefas", "tarefasGestao", "quadros", "setores", "producao", "criativosProduzir", "cronogramas", "publicacoes", "calendario", "playbooks", "notificacoes"],
  social_media: ["inicio", "tarefas", "tarefasGestao", "clientesLista", "cronogramas", "publicacoes", "relatorios", "calendario", "agenda", "notificacoes"],
  editor_video: ["inicio", "tarefas", "criativosProduzir", "agenda", "treinamentos", "notificacoes"],
  designer: ["inicio", "tarefas", "criativosProduzir", "agenda", "treinamentos", "notificacoes"],
  sites: ["inicio", "tarefas", "clientesLista", "agenda", "treinamentos", "notificacoes"],
  comercial: ["inicio", "comercial", "atendimento", "clientesGestao", "agenda", "notificacoes"],
  atendimento: ["inicio", "atendimento", "comercial", "agenda", "notificacoes"],
  leitura: ["inicio", "inicioGestao", "clientesLista", "tarefas", "producao", "agenda"],
  gravacao: ["inicio", "gravacao", "tarefas", "treinamentos", "notificacoes"],
};

const NAV_PATHS = NAV_GROUPS.flatMap((g) => g.items);

/** A pessoa pode abrir a tela? Mesmo cálculo do menu e das Configurações. */
export function canOpen(path: string, permissions: PermissionMap): boolean {
  if (path === "/inicio" || path === "/configuracoes" || path === "/configuracoes/perfil" || path === "/configuracoes/notificacoes") return true;
  const nav = NAV_PATHS.find((i) => i.href === path);
  if (nav) return !nav.anyOf || canAny(permissions, nav.anyOf);
  const settings = SETTINGS_PAGES.find((p) => p.href === path);
  if (settings) return !settings.perm || Boolean(permissions[settings.perm]);
  return false;
}

export function roleTourId(roleKeys: readonly string[]): string {
  const keys = [...new Set(roleKeys.filter(isRoleKey))].sort();
  return `${ROLE_TOUR_VERSION}:${keys.join("+") || "sem-papel"}`;
}

export function isRoleTourId(id: string): boolean {
  if (!id.startsWith(`${ROLE_TOUR_VERSION}:`)) return false;
  const rest = id.slice(ROLE_TOUR_VERSION.length + 1);
  return rest === "sem-papel" || rest.split("+").every(isRoleKey);
}

/** Capítulos que completam uma tela já vista (botões de gestão), não uma tela nova. */
const ADD_ONS = new Set(["inicioGestao", "tarefasGestao", "clientesGestao"]);

/** Monta o tour da função para os papéis e permissões da pessoa. */
export function buildRoleTour(roleKeys: readonly string[], permissions: PermissionMap): Tour {
  const roles = ROLE_KEYS.filter((k) => roleKeys.includes(k));
  // Na ordem do roteiro do primeiro papel; os capítulos dos outros papéis entram depois, sem repetir.
  const merged = [...new Set(roles.flatMap((r) => ROLE_CHAPTERS[r]))].filter((c) => c !== "notificacoes");
  // Depois do roteiro da função, o resto do sistema que a pessoa abre: cada tela uma vez só. Os complementos (Operacional,
  // Nova demanda, Novo fechamento) entram mesmo com a tela já vista; cada passo some sozinho se o botão não existir.
  const opens = (c: string) => C[c].some((s) => s.path && canOpen(s.path, permissions));
  const pathsOf = (c: string) => C[c].flatMap((s) => (s.path ? [s.path] : []));
  const covered = new Set(merged.flatMap(pathsOf));
  // Quem pede criativo vê o capítulo de pedir; quem produz, o de produzir.
  const pool = Object.keys(C).filter((c) => c !== "notificacoes" && !merged.includes(c));
  if (permissions["creatives.request.create"]) pool.sort((a, b) => (a === "criativosPedir" ? -1 : b === "criativosPedir" ? 1 : 0));
  const rest: string[] = [];
  for (const c of pool) {
    if (!opens(c)) continue;
    if (!ADD_ONS.has(c) && pathsOf(c).every((p) => covered.has(p))) continue;
    rest.push(c);
    pathsOf(c).forEach((p) => covered.add(p));
  }
  // Cada tela num trecho só: capítulo da mesma tela fica junto do primeiro (o tour não volta para uma tela já vista).
  const all = [...merged, ...rest];
  const firstPath = (c: string) => pathsOf(c)[0] ?? "";
  const seenPaths = [...new Set(all.map(firstPath))];
  const grouped = all.map((c, i) => ({ c, i })).sort((a, b) => seenPaths.indexOf(firstPath(a.c)) - seenPaths.indexOf(firstPath(b.c)) || a.i - b.i).map((x) => x.c);
  // Ligar o aviso no celular fecha o tour, mesmo com dois papéis.
  const ordered = [...grouped, "notificacoes"];
  const steps = ordered.flatMap((c) => C[c]).filter((s) => !s.path || canOpen(s.path, permissions));
  const first = roles[0];
  return {
    id: roleTourId(roles),
    name: "Tour da sua função",
    steps: [
      {
        title: "Boas-vindas ao Sistema Extend",
        body: "Primeiro o seu trabalho, depois o resto do sistema que você usa, tela por tela: o sistema vai abrindo cada uma para você. Use as setas do teclado ou os botões abaixo e pule quando quiser; dá para rever depois pelo seu menu.",
      },
      ...INTRO,
      ...steps,
      first ? FINALE[first] : { title: "Tudo pronto", body: "Cada tela tem o seu tour no botão ?. Se algo não aparecer para você, peça ao administrador para conferir o seu papel." },
    ],
  };
}

/** Para os testes: capítulos e telas citados existem. */
export const ROLE_TOUR_INTERNALS = { C, ROLE_CHAPTERS, FINALE };
