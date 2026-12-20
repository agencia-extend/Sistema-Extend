/**
 * Tours guiados do sistema. Cada passo aponta para um elemento da tela por
 * seletor CSS; se nenhum seletor achar algo visível (o papel não vê aquilo,
 * ou a tela é de celular), o passo é pulado. Passo sem `target` aparece no
 * centro da tela.
 *
 * Mudou o conteúdo de um tour? Suba a versão no `id` (ex.: "geral@2") para
 * ele aparecer de novo para quem já viu.
 */
export type TourStep = { target?: string; title: string; body: string };
export type Tour = { id: string; name: string; match: RegExp; steps: TourStep[] };

const HEADER = '[data-tour="page-title"]';
const ACTIONS = '[data-tour="page-actions"]';
const BODY = '[data-tour="page-body"]';

export const GENERAL_TOUR: Tour = {
  id: "geral@1",
  name: "Conhecer o sistema",
  match: /^\//,
  steps: [
    {
      title: "Boas-vindas ao Sistema Extend",
      body: "Em um minuto você conhece o básico: onde ficam as telas, como achar qualquer coisa e onde chegam os avisos. Use as setas do teclado ou os botões abaixo.",
    },
    {
      target: '[data-tour="nav"], [data-tour="nav-mobile"]',
      title: "Menu",
      body: "As telas que o seu papel libera. O que você não usa nem aparece, então o menu de cada pessoa é diferente.",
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
      target: '[data-tour="timer"]',
      title: "Cronômetro ligado",
      body: "Quando você inicia o tempo de uma tarefa, ele fica aqui até você parar. Toque para voltar à tarefa.",
    },
    {
      target: '[data-tour="presence"] button',
      title: "Quem está online",
      body: "Veja quem da equipe está usando o sistema agora.",
    },
    {
      target: '[data-tour="bell"] button',
      title: "Notificações",
      body: "Demanda nova, comentário, aprovação, prazo chegando. Para receber no celular mesmo com o sistema fechado, ative em Configurações › Notificações.",
    },
    {
      target: '[data-tour="help"]',
      title: "Ajuda de cada tela",
      body: "Ficou em dúvida em alguma tela? Toque aqui e o sistema mostra, passo a passo, o que cada parte dela faz.",
    },
    {
      target: '[data-tour="user-menu"] button',
      title: "Seu menu",
      body: "Perfil, senha, tema claro ou escuro, rever este tour e sair do sistema.",
    },
    {
      target: '[data-tour="nav-settings"]',
      title: "Configurações",
      body: "Seu perfil e as notificações. Quem administra também acha aqui usuários, serviços, integrações e os demais ajustes da agência.",
    },
    {
      title: "Tudo pronto",
      body: "Comece por Minhas tarefas: tudo o que está na sua mão, com prazo e cliente. Ao abrir cada tela pela primeira vez, um tour curto explica como ela funciona.",
    },
  ],
};

export const PAGE_TOURS: Tour[] = [
  {
    id: "inicio@1",
    name: "Início",
    match: /^\/inicio$/,
    steps: [
      { target: "#pendencias", title: "Suas pendências", body: "As demandas atribuídas a você, com cliente e prazo. Atrasadas ficam em vermelho. Toque em uma para abrir." },
      { target: "#onb", title: "Onboardings em andamento", body: "Clientes novos e quanto do checklist de entrada já foi feito." },
      { target: "#prom", title: "Promessas comerciais", body: "O que o comercial prometeu ao cliente e está vencendo. Cumpra antes do prazo." },
      { target: "#equipe", title: "Equipe no sistema", body: "Quantas pessoas já entraram, convites que faltam aceitar e os aparelhos com notificação ligada." },
    ],
  },
  {
    id: "tarefas@1",
    name: "Minhas tarefas",
    match: /^\/tarefas$/,
    steps: [
      { target: HEADER, title: "Minhas tarefas", body: "Tudo o que está na sua mão, de todos os clientes, num lugar só." },
      { target: '[aria-label="Ver como"]', title: "Lista ou quadro", body: "Na lista, as tarefas ficam por prazo. No quadro, você arrasta o card entre as colunas para mudar a situação." },
      { target: `${ACTIONS} button`, title: "Nova tarefa", body: "Crie uma demanda, escolha cliente, responsável e prazo. Quem recebe é avisado na hora." },
      { target: BODY, title: "Abrir uma tarefa", body: "Toque numa tarefa para ver detalhes, checklist, arquivos, comentários e marcar o tempo trabalhado." },
    ],
  },
  {
    id: "tarefa@1",
    name: "Tarefa",
    match: /^\/tarefas\/[^/]+$/,
    steps: [
      { target: HEADER, title: "A tarefa", body: "Título, cliente e situação. Tudo o que acontece aqui fica registrado no histórico." },
      { target: 'section[aria-label="Etapa"]', title: "Etapa", body: "Demandas de vídeo, arte ou post passam por etapas. Ao avançar, a tarefa vai para quem cuida da próxima etapa, e essa pessoa é avisada." },
      { target: BODY, title: "Checklist, arquivos e comentários", body: "Marque os itens do checklist, anexe os arquivos e converse com a equipe. Escreva @ e o nome para chamar alguém." },
    ],
  },
  {
    id: "clientes@1",
    name: "Clientes",
    match: /^\/clientes$/,
    steps: [
      { target: '[role="tablist"][aria-label="Status"]', title: "Situação do cliente", body: "Separe ativos, em onboarding, pausados e encerrados." },
      { target: 'input[aria-label="Buscar cliente"]', title: "Buscar", body: "Ache pelo nome, nicho ou número. Os filtros ao lado mostram só um serviço ou um responsável." },
      { target: 'a[href="/clientes/novo"]', title: "Novo fechamento", body: "Cliente fechado pelo comercial entra por aqui. O sistema cria o onboarding e avisa a equipe." },
      { target: 'a[href="/clientes/servicos"]', title: "Serviços em lote", body: "Preencha de uma vez quantos posts e vídeos cada cliente tem por mês." },
      { target: BODY, title: "Abrir o cliente", body: "Toque num cliente para ver tudo dele: ficha, demandas do mês, quadros, anúncios, arquivos e histórico." },
    ],
  },
  {
    id: "cliente@1",
    name: "Cliente",
    match: /^\/clientes\/(?!novo$|importar$|servicos$)[^/]+(\/.*)?$/,
    steps: [
      { target: HEADER, title: "O cliente", body: "Nome, situação e o que ele contratou." },
      { target: 'nav[aria-label="Links do cliente"]', title: "Links rápidos", body: "Instagram, site e os outros endereços do cliente, a um toque. Abrem em nova aba." },
      { target: 'nav[aria-label="Seções do cliente"]', title: "Abas do cliente", body: "Cada aba é uma parte do trabalho: ficha, demanda do mês, quadros, mídias, tráfego, arquivos, reuniões. Só aparecem as abas dos serviços que ele contratou." },
    ],
  },
  {
    id: "agenda@1",
    name: "Agenda",
    match: /^\/agenda$/,
    steps: [
      { target: 'nav[aria-label="Visão"]', title: "Dia, semana ou mês", body: "Troque a visão e use as setas e o Hoje para andar no calendário." },
      { target: 'nav[aria-label="Agenda"]', title: "Sua agenda ou a do setor", body: "Veja a sua agenda ou a de um setor inteiro, como gravações e edição." },
      { target: `${ACTIONS} button`, title: "Novo evento", body: "Marque gravação, reunião ou prazo e convide as pessoas. Quem tem o Google Agenda conectado recebe lá também." },
    ],
  },
  {
    id: "quadros@1",
    name: "Quadros",
    match: /^\/quadros$/,
    steps: [
      { target: HEADER, title: "Quadros livres", body: "Quadros para demandas internas da agência. Os quadros de cada cliente ficam dentro do cliente, na aba Quadros." },
      { target: `${ACTIONS} button`, title: "Novo quadro", body: "Crie um quadro e defina as colunas que fizerem sentido." },
    ],
  },
  {
    id: "setores@1",
    name: "Visão do setor",
    match: /^\/setores(\/.*)?$/,
    steps: [
      { target: HEADER, title: "Visão do setor", body: "Volume do mês, atrasos e o que cada pessoa tem em mãos, setor por setor." },
      { target: BODY, title: "Escolha o setor", body: "Abra um setor para ver as demandas por pessoa e filtrar por período e serviço." },
    ],
  },
  {
    id: "anuncios@1",
    name: "Anúncios",
    match: /^\/anuncios(\/.*)?$/,
    steps: [
      { target: HEADER, title: "Anúncios", body: "Resultados da Meta e do Google de todos os clientes, comparados ao período anterior. Os números atualizam sozinhos a cada 3 horas." },
      { target: `${ACTIONS} button`, title: "Sincronizar agora", body: "Precisa do número de agora? Busque os dados na hora, sem esperar a próxima atualização." },
      { target: 'nav[aria-label="Seções de anúncios"]', title: "Seções", body: "Visão geral, clientes, campanhas, conjuntos e anúncios. Também os alertas, relatórios, planos, UTMs e contas conectadas." },
      { target: BODY, title: "Filtros e tabela", body: "Escolha período, cliente e plataforma. Toque no nome da campanha para ver o detalhe e ajustar orçamento ou pausar." },
    ],
  },
  {
    id: "trafego@1",
    name: "Rotina do tráfego",
    match: /^\/trafego(\/.*)?$/,
    steps: [
      { target: HEADER, title: "Rotina do tráfego", body: "O checklist do dia e da semana de cada cliente com anúncios. Os lembretes saem às 11h nos dias úteis." },
      { target: BODY, title: "Marque o que fez", body: "Toque em Ver no cliente e marque cada item conferido. A coordenação acompanha o que ficou para trás." },
    ],
  },
  {
    id: "relatorios@1",
    name: "Relatórios da semana",
    match: /^\/relatorios$/,
    steps: [
      { target: HEADER, title: "Relatórios da semana", body: "O envio do relatório semanal de cada cliente e o retorno dele. A partir de quarta, quem está na equipe recebe aviso dos que faltam." },
      { target: BODY, title: "Cada cliente", body: "Toque em Registrar envio quando mandar o relatório e em Registrar retorno quando o cliente responder." },
    ],
  },
  {
    id: "cronogramas@1",
    name: "Cronogramas do mês",
    match: /^\/cronogramas$/,
    steps: [
      { target: HEADER, title: "Cronogramas do mês", body: "Os posts contratados de cada cliente e quantos já têm data. O mês fica completo quando o programado cobre o contratado." },
    ],
  },
  {
    id: "publicacoes@1",
    name: "Publicações",
    match: /^\/publicacoes$/,
    steps: [
      { target: HEADER, title: "Estúdio de publicações", body: "Programe posts, reels e stories no Facebook e no Instagram dos clientes e veja o que saiu e o que falhou." },
      { target: BODY, title: "Prontos para programar", body: "Conteúdos aprovados pelo cliente aparecem aqui já com arquivo e legenda. Escolha a data e o sistema publica sozinho." },
    ],
  },
  {
    id: "criativos@1",
    name: "Criativos",
    match: /^\/criativos(\/.*)?$/,
    steps: [
      { target: HEADER, title: "Criativos", body: "O tráfego pede, a mídia produz e envia as versões, a equipe e o cliente aprovam, e o aprovado vai para a biblioteca." },
      { target: `${ACTIONS} a, ${ACTIONS} button`, title: "Pedir criativo", body: "Descreva o que precisa, o formato e o prazo. O pedido vai direto para a mídia do cliente." },
      { target: 'nav[aria-label="Seções de criativos"]', title: "Quadro, lista e biblioteca", body: "Acompanhe os pedidos no quadro ou na lista. Na biblioteca ficam os aprovados, com a performance de cada um nos anúncios." },
    ],
  },
  {
    id: "calendario@1",
    name: "Calendário de marketing",
    match: /^\/calendario-marketing$/,
    steps: [
      { target: HEADER, title: "Calendário de marketing", body: "Datas comemorativas e as datas de cada cliente. Uma data do cliente pode pedir o criativo sozinha, com antecedência." },
    ],
  },
  {
    id: "producao@1",
    name: "Controle geral",
    match: /^\/producao$/,
    steps: [
      { target: HEADER, title: "Controle geral", body: "Quanto cada pessoa produziu, o que cada cliente já recebeu no mês dele e onde a produção está parada." },
      { target: BODY, title: "Detalhe", body: "Toque num número para ver as demandas por trás dele." },
    ],
  },
  {
    id: "playbooks@1",
    name: "Playbooks",
    match: /^\/playbooks$/,
    steps: [
      { target: HEADER, title: "Playbooks", body: "Processos padrão da agência. Aplicado a um cliente, o playbook cria todas as demandas com responsável e prazo." },
    ],
  },
  {
    id: "comercial@1",
    name: "Comercial",
    match: /^\/comercial(\/.*)?$/,
    steps: [
      { target: HEADER, title: "Comercial", body: "Cada lead com origem, responsável e próxima ação. Lead parado além do prazo da etapa avisa o responsável." },
      { target: 'nav[aria-label="Seções do comercial"]', title: "Funil, leads e propostas", body: "No funil, arraste o lead entre as etapas. Em Leads, a lista com filtros. Em Propostas, gere o PDF e envie o link de aceite." },
      { target: BODY, title: "Lead ganho vira cliente", body: "Ao marcar o lead como ganho, o sistema abre o fechamento e o cliente entra em onboarding." },
    ],
  },
  {
    id: "atendimento@1",
    name: "Atendimento",
    match: /^\/atendimento$/,
    steps: [
      { target: 'aside[aria-label="Lista de conversas"]', title: "Conversas do WhatsApp", body: "As mensagens do número da Extend chegam aqui. Toque numa conversa para responder." },
      { target: 'nav[aria-label="Abas do atendimento"]', title: "Abas", body: "Abertas, aguardando, as suas, grupos e encerradas. No Radar ficam os contatos esperando resposta há mais tempo." },
      { target: 'a[aria-label="Ajustes do atendimento"]', title: "Ajustes", body: "Respostas rápidas, etiquetas e o tempo do Radar." },
    ],
  },
  {
    id: "treinamentos@1",
    name: "Treinamentos",
    match: /^\/treinamentos$/,
    steps: [
      { target: HEADER, title: "Treinamentos", body: "Como a Extend trabalha, passo a passo. Marque cada aula ao terminar: a coordenação acompanha quem já fez." },
    ],
  },
  {
    id: "configuracoes@1",
    name: "Configurações",
    match: /^\/configuracoes(\/.*)?$/,
    steps: [
      { target: 'nav[aria-label="Configurações"]', title: "Configurações", body: "Seu perfil, senha e notificações. Quem administra vê também usuários, permissões, serviços, integrações e os modelos da agência." },
    ],
  },
];

/** Tour da tela aberta, se houver. */
export function pageTourFor(pathname: string): Tour | null {
  return PAGE_TOURS.find((t) => t.match.test(pathname)) ?? null;
}

export function tourById(id: string): Tour | null {
  return id === GENERAL_TOUR.id ? GENERAL_TOUR : (PAGE_TOURS.find((t) => t.id === id) ?? null);
}

/** Lista de tours vistos guardada em profiles.preferences.tours (aceita lixo sem quebrar). */
export function seenToursFrom(preferences: unknown): string[] {
  const tours = (preferences as { tours?: unknown } | null)?.tours;
  return Array.isArray(tours) ? tours.filter((t): t is string => typeof t === "string") : [];
}

/** Qual tour abrir sozinho: primeiro o geral; depois o da tela, uma vez. */
export function autoTourFor(pathname: string, seen: readonly string[]): Tour | null {
  if (!seen.includes(GENERAL_TOUR.id)) return GENERAL_TOUR;
  const page = pageTourFor(pathname);
  return page && !seen.includes(page.id) ? page : null;
}
