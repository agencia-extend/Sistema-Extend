import { ACTIONS, BODY, HEADER, type Tour, type TourStep } from "./types";

/**
 * Tour de cada tela: abre sozinho na primeira visita e a qualquer hora pelo botão "?" do topo. O primeiro que
 * casar com o caminho vale, então os caminhos mais específicos vêm antes. Passo cujo alvo não está na tela (lista
 * vazia, papel sem aquele botão) é pulado. Mudou o texto? Suba a versão do id (ex.: "tarefas@3").
 */
const CLIENT = String.raw`^\/clientes\/(?!novo$|importar$|servicos$)[^/]+`;
const client = (tab: string) => new RegExp(`${CLIENT}/${tab}$`);

const clientTabs: TourStep = {
  target: 'nav[aria-label="Seções do cliente"]',
  title: "Abas do cliente",
  body: "Cada aba é uma parte do trabalho com este cliente. Só aparecem as abas dos serviços que ele contratou e as que o seu papel libera.",
};

const ADS_TABS: TourStep = {
  target: 'nav[aria-label="Seções de anúncios"]',
  title: "Seções de Anúncios",
  body: "Visão geral, clientes, campanhas, conjuntos e anúncios; alertas, relatórios, palavras-chave do Google, planos, UTMs, contas e nomenclatura.",
};
const ADS_FILTERS: TourStep[] = [
  { target: 'region:Período | [role=group][aria-label="Período"]', title: "Período", body: "Hoje, ontem, 7 ou 30 dias, este mês, mês passado ou um intervalo. Os números sempre vêm comparados ao período anterior do mesmo tamanho." },
  { target: 'button[role=combobox][aria-label="Cliente"] | text:Cliente', title: "Filtros", body: "Filtre por cliente, conta de anúncio e status. Os filtros ficam no endereço da página: dá para mandar o link para um colega." },
];
const COMMERCIAL_TABS: TourStep = {
  target: 'nav[aria-label="Seções do comercial"]',
  title: "Seções do comercial",
  body: "Funil, Leads, Propostas, Painel, Prospectador e Importar. Cada uma resolve uma parte do caminho do lead até virar cliente.",
};

export const PAGE_TOURS: Tour[] = [
  // ——— Trabalho ———
  {
    id: "inicio@2",
    name: "Início",
    match: /^\/inicio$/,
    steps: [
      { target: HEADER, title: "Início", body: "A primeira tela do dia. Mostra o que é seu e, para quem coordena, como a agência está agora." },
      { target: "region:Minhas pendências", title: "Minhas pendências", body: "As demandas atribuídas a você, com cliente e prazo. Atrasadas ficam em vermelho. Toque em uma para abrir." },
      { target: "region:Operacional", title: "Operacional", body: "A agência toda, agora: clientes ativos, em onboarding, mídia gerenciada, alertas, demandas em andamento, aguardando aprovação, concluídas, atrasadas e sem responsável." },
      { target: 'nav[aria-label="Período"]', title: "Período e pessoa", body: "Veja hoje, a semana, o mês ou tudo, e filtre por pessoa para ver os atrasos de cada um." },
      { target: "region:Agência", title: "Toque no número", body: "Cada número abre a lista que está por trás dele: clientes, anúncios, setores ou o Controle geral." },
      { target: "heading:Atrasadas e urgentes", title: "Atrasadas e urgentes", body: "O que precisa de atenção primeiro, com o responsável e quanto está atrasado." },
      { target: "heading:Saúde dos clientes", title: "Saúde dos clientes no mês", body: "Quanto do contratado do mês cada cliente já recebeu. Cliente atrás do ritmo aparece no topo." },
      { target: "heading:Próximas reuniões", title: "Próximas reuniões", body: "As reuniões com clientes marcadas para os próximos dias." },
      { target: "region:Onboardings | #onb", title: "Onboardings em andamento", body: "Clientes novos e quanto do checklist de entrada já foi feito." },
      { target: "#prom", title: "Promessas comerciais", body: "O que o comercial prometeu ao cliente e está vencendo. Cumpra antes do prazo." },
      { target: "region:Equipe no sistema", title: "Equipe no sistema", body: "Quantas pessoas já entraram, convites que faltam aceitar e os aparelhos com notificação ligada." },
    ],
  },
  {
    id: "tarefa@2",
    name: "Tarefa",
    match: /^\/tarefas\/[^/]+$/,
    steps: [
      { target: HEADER, title: "A tarefa", body: "Título, tipo, cliente e quem criou. Tudo o que acontece aqui fica registrado em Atividade, no fim da página." },
      { target: "region:Etapa", title: "Etapa", body: "Vídeo, arte, post e site passam por etapas (briefing, criação, revisão, aprovação do cliente…). Toque na próxima etapa quando terminar: a tarefa vai sozinha para quem cuida dela, e essa pessoa é avisada." },
      { target: "region:Briefing", title: "Briefing", body: "O que precisa ser feito, referências, tom e chamada. Os links colados aqui viram atalhos." },
      { target: "region:Checklist", title: "Checklist", body: "Quebre a tarefa em itens e marque cada um ao terminar." },
      { target: "region:Anexos", title: "Anexos e entrega", body: "Anexe arquivos ou links. Vídeos e artes vão pelo Enviar para o Drive: o arquivo cai na pasta do cliente e o link fica no card." },
      { target: "region:Comentários", title: "Comentários", body: "Converse com a equipe aqui, não no WhatsApp. Escreva @Nome (ou toque em Mencionar) e a pessoa é avisada." },
      { target: "region:Detalhes", title: "Detalhes", body: "Responsável, prazo, prioridade, repetição, etiquetas e participantes. Use Aguardando outra demanda quando este card depende de outro." },
      { target: "region:Tempo", title: "Tempo", body: "Toque em Iniciar trabalho ao começar e pare ao terminar. O tempo fica registrado por etapa e aparece no topo enquanto conta." },
      { target: "region:Agenda", title: "Agenda", body: "Marque a gravação desta demanda: ela entra na agenda de quem vai gravar." },
    ],
  },
  {
    id: "tarefas@2",
    name: "Minhas tarefas",
    match: /^\/tarefas$/,
    steps: [
      { target: HEADER, title: "Minhas tarefas", body: "Tudo o que está na sua mão, de todos os clientes, num lugar só." },
      { target: 'nav[aria-label="Filtro"]', title: "O que é seu, em ordem", body: "Hoje, atrasadas, próximos 7 dias, aguardando outra pessoa, todas as abertas e as concluídas. O número mostra quantas tem em cada uma." },
      { target: 'text:Ordenar por | [aria-label="Ver como"]', title: "Ordem", body: "Ordene por prazo ou por prioridade." },
      { target: '[aria-label="Ver como"]', title: "Lista ou quadro", body: "Na lista, as tarefas ficam por prazo. No quadro, você arrasta o card entre as colunas para mudar a situação." },
      { target: `${ACTIONS} button | text:Nova demanda`, title: "Nova demanda", body: "Crie uma demanda escolhendo cliente, responsável, prazo e, se quiser, um modelo pronto. Quem recebe é avisado na hora." },
      { target: BODY, title: "Abrir uma tarefa", body: "Toque numa tarefa para ver o briefing, o checklist, os arquivos, os comentários e marcar o tempo trabalhado." },
    ],
  },
  {
    id: "clientes-novo@1",
    name: "Novo fechamento",
    match: /^\/clientes\/novo$/,
    steps: [
      { target: HEADER, title: "Novo fechamento comercial", body: "A venda vira cliente: preencha o que foi combinado e o sistema cria o cliente em onboarding, a ficha e avisa a equipe." },
      { target: "region:Cliente", title: "Cliente", body: "Nome, nicho, razão social e CNPJ ou CPF. Só o nome é obrigatório." },
      { target: "region:Contato principal", title: "Contato principal", body: "Quem fala pelo cliente: nome, cargo, WhatsApp e e-mail." },
      { target: "region:Serviços vendidos", title: "Serviços vendidos", body: "Marque os serviços e a quantidade por mês. É isso que cria as demandas todo mês depois do onboarding e libera as abas do cliente." },
      { target: "region:Contrato e valores", title: "Contrato e valores", body: "Início, duração, pagamento, mensalidade, implantação e verba de mídia. O mês do cliente conta a partir do início do contrato." },
      { target: "region:Promessas comerciais", title: "Promessas comerciais", body: "O que foi prometido com prazo (ex.: primeira campanha em 7 dias). Aparece para a equipe e avisa antes de vencer." },
      { target: "text:Registrar fechamento", title: "Registrar fechamento", body: "Pronto: o cliente entra em onboarding e quem cuida do onboarding é avisado." },
    ],
  },
  {
    id: "clientes-importar@1",
    name: "Importar planilha",
    match: /^\/clientes\/importar$/,
    steps: [
      { target: HEADER, title: "Importar planilha de clientes", body: "Traga os clientes da planilha de controle de uma vez, sem digitar um por um." },
      { target: "text:Planilha", title: "Escolha a planilha", body: "Envie o arquivo (.xlsx, .xls ou .csv). Antes de gravar, o sistema mostra o que vai entrar e o que tem erro." },
      { target: "region:Importações anteriores", title: "Desfazer", body: "Importou errado? Desfaça a importação inteira por aqui." },
    ],
  },
  {
    id: "clientes-servicos@1",
    name: "Serviços em lote",
    match: /^\/clientes\/servicos$/,
    steps: [
      { target: HEADER, title: "Serviços em lote", body: "Quantos posts, vídeos e artes cada cliente tem por mês, todos numa tela só." },
      { target: 'input[type=search] | input[aria-label="Buscar cliente"]', title: "Buscar cliente", body: "Ache o cliente pelo nome." },
      { target: BODY, title: "Quantidade por mês", body: "Digite a quantidade de cada serviço. Vale a partir do próximo mês do cliente ou, se escolher, já neste mês, criando as demandas na hora." },
    ],
  },
  { id: "cliente-ficha@1", name: "Ficha do cliente", match: client("ficha"), steps: [
    clientTabs,
    { target: "region:A. Geral | form", title: "Ficha do cliente", body: "Negócio, público, objetivo, concorrentes e tom da marca. É a base de tudo o que a equipe produz e do resumo que aparece no pedido de criativo." },
    { target: BODY, title: "Obrigatórios", body: "Os campos obrigatórios precisam estar preenchidos para concluir o onboarding. Salve aos poucos: nada se perde." },
  ] },
  { id: "cliente-materiais@1", name: "Materiais", match: client("materiais"), steps: [
    clientTabs,
    { target: "text:Adicionar material", title: "Materiais do cliente", body: "Logos, manual de marca, acessos, consultoria de perfil e briefings. Tudo num lugar para a equipe não ficar pedindo de novo." },
  ] },
  { id: "cliente-reunioes@1", name: "Reuniões", match: client("reunioes"), steps: [
    clientTabs,
    { target: "text:Nova reunião", title: "Reuniões", body: "Registre a reunião com o cliente: data, quem participou e o que foi decidido. Reunião futura vai para o Google Agenda de quem participa." },
  ] },
  { id: "cliente-midias@1", name: "Controle de Mídias", match: client("midias"), steps: [
    clientTabs,
    { target: BODY, title: "Controle de Mídias", body: "Os conteúdos do mês do cliente (que conta a partir do início do contrato), com tipo, situação, responsável e data de publicação." },
  ] },
  { id: "cliente-demanda@1", name: "Demanda do mês", match: client("demanda"), steps: [
    clientTabs,
    { target: BODY, title: "Demanda do mês", body: "O que foi contratado para este mês e o que já foi entregue, peça por peça." },
  ] },
  { id: "cliente-cronograma@1", name: "Cronograma", match: client("cronograma"), steps: [
    clientTabs,
    { target: 'nav[aria-label="Visualização"]', title: "Cronograma de posts", body: "Os posts do mês em calendário ou lista. O cliente vê este cronograma na área dele para aprovar." },
  ] },
  { id: "cliente-quadros@1", name: "Quadros do cliente", match: client("quadros"), steps: [
    clientTabs,
    { target: 'nav[aria-label="Quadros do cliente"]', title: "Quadros do cliente", body: "Um quadro por tipo de trabalho (vídeo, arte, post, site), com as colunas das etapas." },
    { target: "text:Responsáveis por etapa", title: "Responsáveis por etapa", body: "Diga quem cuida de cada etapa neste cliente. Ao mudar a etapa de um card, ele passa sozinho para essa pessoa." },
    { target: "text:Importar do Trello", title: "Importar do Trello", body: "Traga o quadro do Trello (arquivo JSON exportado) com cartões, etiquetas, checklists e comentários." },
    { target: "text:Nova demanda", title: "Nova demanda", body: "Crie um card direto neste quadro. Arraste os cards entre as colunas para mudar a etapa." },
  ] },
  { id: "cliente-redes@1", name: "Redes sociais", match: client("redes"), steps: [
    clientTabs,
    { target: "region:Programação", title: "Redes sociais", body: "As publicações programadas no Facebook e no Instagram deste cliente. É preciso ligar a página e o Instagram dele em Anúncios › Contas." },
  ] },
  { id: "cliente-anuncios@1", name: "Anúncios do cliente", match: client("anuncios"), steps: [
    clientTabs,
    { target: BODY, title: "Anúncios do cliente", body: "Campanhas, investimento e resultados só deste cliente. Sem conta ligada, a própria aba mostra como conectar." },
    { target: "region:Conectar as contas | text:Gerar link para o cliente", title: "Conectar a conta do cliente", body: "Gere o link e mande para o cliente autorizar o Facebook/Instagram ou o Google Ads dele. Cada cliente conecta a própria estrutura." },
  ] },
  { id: "cliente-trafego@1", name: "Tráfego do cliente", match: client("trafego"), steps: [
    clientTabs,
    { target: "region:Conexões do cliente", title: "Conexões do cliente", body: "O Facebook, o Instagram e o Google Ads do cliente. Gere o link para ele autorizar ou conecte agora, se você tiver o acesso." },
    { target: "region:Checklists", title: "Checklists", body: "Fazer o do dia e Fazer o da semana: a rotina de conferência deste cliente." },
    { target: "region:Verba aprovada", title: "Verba aprovada pelo cliente", body: "Registre a verba que o cliente aprovou. O checklist do dia confere o gasto de ontem contra ela." },
    { target: "region:Planos de campanha", title: "Planos de campanha", body: "Planeje a campanha antes de subir: objetivo, público, verba e datas. Depois ligue o plano à campanha criada." },
    { target: "region:Qualidade dos leads", title: "Qualidade dos leads", body: "Importe os leads e mande o link de avaliação: o cliente marca cada um como bom, médio, ruim ou não atendeu." },
    { target: "region:Reprovações da Meta", title: "Reprovações da Meta", body: "O que a Meta já recusou e por quê. Aparece no pedido de criativo para não repetir o erro." },
    { target: "region:Registro de alterações", title: "Registro de alterações", body: "Toda mudança nas campanhas, feita aqui ou no sistema, com quem fez e quando." },
    { target: "region:Links com UTM", title: "Links com UTM", body: "Os links com rastreio gerados para este cliente." },
  ] },
  { id: "cliente-relatorios@1", name: "Relatórios do cliente", match: client("relatorios"), steps: [
    clientTabs,
    { target: "region:Relatório de tráfego", title: "Relatório da semana", body: "Registre o envio do relatório e o retorno do cliente." },
    { target: "region:PDFs", title: "PDFs dos relatórios", body: "Os PDFs que o sistema gerou e mandou no grupo do cliente ficam guardados aqui." },
  ] },
  { id: "cliente-contratos@1", name: "Contratos", match: client("contratos"), steps: [
    clientTabs,
    { target: "text:Registrar contrato", title: "Contratos", body: "Registre cada contrato e renovação, com início, duração, valor e o arquivo assinado. O fim do contrato aparece na lista de clientes." },
  ] },
  { id: "cliente-ideias@1", name: "Ideias e referências", match: client("ideias"), steps: [
    clientTabs,
    { target: "text:Nova ideia", title: "Ideias e referências", body: "Guarde ideias de conteúdo e referências para este cliente. Quando for a hora, a ideia vira demanda com um toque." },
  ] },
  { id: "cliente-arquivos@1", name: "Documentos", match: client("arquivos"), steps: [
    clientTabs,
    { target: "region:Google Drive", title: "Google Drive da agência", body: "A pasta do cliente no Drive da Extend, separada em Vídeos, Artes, Posts e Outros, por mês." },
    { target: 'nav[aria-label="Pastas"]', title: "Pastas", body: "Escolha a pasta e envie o arquivo. Os últimos enviados pelo sistema aparecem aqui." },
  ] },
  { id: "cliente-gravacoes@1", name: "Gravações", match: client("gravacoes"), steps: [
    clientTabs,
    { target: "text:Registrar gravação", title: "Gravações", body: "Registre cada gravação com o cliente: o dia e os conteúdos gravados." },
  ] },
  { id: "cliente-historico@1", name: "Histórico", match: client("historico"), steps: [
    clientTabs,
    { target: 'nav[aria-label="Filtrar histórico"]', title: "Histórico do cliente", body: "Tudo o que aconteceu com o cliente, em ordem. Filtre por tipo para achar mais rápido." },
  ] },
  { id: "cliente-area@1", name: "Área do cliente", match: client("area-do-cliente"), steps: [
    clientTabs,
    { target: "region:Pessoas com acesso", title: "Área do próprio cliente", body: "Convide a pessoa do cliente com nome e e-mail. Ela vê só o cliente dela: andamento do mês, cronograma, conteúdos para aprovar, relatórios e arquivos. Nunca vê valores nem anotações internas." },
    { target: "region:Estratégia", title: "Estratégia e planejamento", body: "O texto que o cliente lê na área dele. Salve como rascunho e publique quando estiver pronto." },
    { target: "region:Arquivos compartilhados", title: "Arquivos compartilhados", body: "Os arquivos que o cliente pode baixar pela área dele." },
  ] },
  {
    id: "cliente@2",
    name: "Cliente",
    match: new RegExp(`${CLIENT}$`),
    steps: [
      { target: HEADER, title: "A central do cliente", body: "Nome, situação e tudo o que a equipe precisa sobre ele." },
      { target: `${ACTIONS} | text:Status`, title: "Situação", body: "Pause, reative ou encerre o cliente. Encerrado sai das listas do dia a dia, mas o histórico fica." },
      clientTabs,
      { target: "region:Mês", title: "O mês do cliente", body: "O mês dele conta a partir do início do contrato, não do calendário. Aqui fica quanto do contratado já foi entregue." },
      { target: "region:Serviços contratados", title: "Serviços contratados", body: "O que ele contratou e quanto por mês. Mudar aqui muda as demandas dos próximos meses." },
      { target: "region:Equipe do cliente", title: "Equipe do cliente", body: "Quem atende este cliente em cada setor. Quem está marcado vê o cliente e recebe as demandas dele." },
      { target: "region:Contas e acessos", title: "Contas e acessos", body: "Instagram, site, Facebook e outros endereços do cliente." },
      { target: "region:Contatos do cliente", title: "Contatos", body: "As pessoas do cliente com quem a equipe fala." },
      { target: "region:Promessas comerciais", title: "Promessas comerciais", body: "O que o comercial prometeu, com prazo. Avisa antes de vencer." },
      { target: "region:Dados do cliente", title: "Dados do contrato", body: "Responsável, contrato, valores e dados cadastrais." },
      { target: "region:Últimas atividades", title: "Últimas atividades", body: "O que aconteceu por último com este cliente." },
    ],
  },
  {
    id: "clientes@2",
    name: "Clientes",
    match: /^\/clientes$/,
    steps: [
      { target: HEADER, title: "Todos os clientes, um quadro só", body: "Cada cliente com o que contratou, quem atende, quando o contrato termina e quanto do mês já foi entregue." },
      { target: '[role="tablist"][aria-label="Status"]', title: "Situação", body: "Todos, ativos, em onboarding, pausados e encerrados, com a contagem de cada um." },
      { target: 'input[aria-label="Buscar cliente"]', title: "Buscar", body: "Ache pelo nome, nicho ou número." },
      { target: '[aria-label="Filtrar por serviço"]', title: "Filtros", body: "Filtre por serviço, responsável, fim do contrato (vencendo em 30 dias ou vencido) e data de entrada." },
      { target: 'a[href="/clientes/novo"]', title: "Novo fechamento", body: "Cliente fechado pelo comercial entra por aqui. O sistema cria o onboarding e avisa a equipe." },
      { target: 'a[href="/clientes/servicos"]', title: "Serviços em lote", body: "Preencha de uma vez quantos posts e vídeos cada cliente tem por mês." },
      { target: 'a[href="/clientes/importar"]', title: "Importar planilha", body: "Traga os clientes de uma planilha de controle." },
      { target: BODY, title: "Abrir o cliente", body: "Toque num cliente para ver tudo dele. A barra de andamento mostra quanto do mês já foi entregue." },
    ],
  },
  {
    id: "agenda@2",
    name: "Agenda",
    match: /^\/agenda$/,
    steps: [
      { target: HEADER, title: "Agenda", body: "Seus eventos, gravações, prazos, o tempo trabalhado e o seu Google Agenda, juntos." },
      { target: 'nav[aria-label="Visão"]', title: "Dia, semana ou mês", body: "Troque a visão e use as setas e o Hoje para andar no calendário." },
      { target: 'nav[aria-label="Agenda"]', title: "Sua agenda ou a do setor", body: "Veja a sua agenda ou a de um setor inteiro, como gravações e edição." },
      { target: `${ACTIONS} button`, title: "Novo evento", body: "Marque gravação, reunião ou prazo e convide as pessoas. Quem conectou o Google Agenda recebe lá também." },
      { target: BODY, title: "Cores", body: "Evento do sistema, prazo de demanda, tempo trabalhado e, em azul, os eventos do seu Google Agenda (só você vê os seus)." },
    ],
  },

  // ——— Produção ———
  {
    id: "setor@1",
    name: "Setor",
    match: /^\/setores\/[^/]+$/,
    steps: [
      { target: HEADER, title: "O setor", body: "As demandas do setor, de todos os clientes." },
      { target: '[aria-label="Cliente"]', title: "Filtros", body: "Cliente, responsável, etapa, tipo, situação, serviço e período (inclusive personalizado, de uma data até outra)." },
      { target: "region:Por pessoa", title: "Por pessoa", body: "Quantas abertas e atrasadas cada pessoa tem. Toque na pessoa para ver só as dela." },
      { target: "region:Demandas", title: "Demandas", body: "Pendentes, em andamento e concluídas. Toque numa para abrir." },
    ],
  },
  {
    id: "setores@2",
    name: "Visão do setor",
    match: /^\/setores$/,
    steps: [
      { target: HEADER, title: "A visão de cada setor", body: "Volume do mês, atrasos e quanto cada pessoa tem em mãos, setor por setor." },
      { target: BODY, title: "Escolha o setor", body: "Abra um setor para ver as demandas por pessoa e filtrar por período e serviço." },
    ],
  },
  {
    id: "quadro@1",
    name: "Quadro",
    match: /^\/quadros\/[^/]+$/,
    steps: [
      { target: HEADER, title: "Quadro como no Trello", body: "Colunas e cartões. Arraste o cartão para outra coluna para mudar a situação ou a etapa." },
      { target: "text:Colunas", title: "Colunas", body: "Crie, renomeie e reordene as colunas do quadro." },
      { target: "text:Nova demanda", title: "Nova demanda", body: "Crie um cartão já neste quadro." },
      { target: "region:Informações | section", title: "Cartões", body: "Cada cartão mostra cliente, etiquetas e responsável. Toque para abrir os detalhes." },
    ],
  },
  {
    id: "quadros@2",
    name: "Quadros",
    match: /^\/quadros$/,
    steps: [
      { target: HEADER, title: "Quadros livres", body: "Quadros para demandas internas da agência. Os quadros de cada cliente ficam dentro do cliente, na aba Quadros." },
      { target: `${ACTIONS} button`, title: "Novo quadro", body: "Crie um quadro e defina as colunas que fizerem sentido." },
    ],
  },
  {
    id: "anuncios-campanha-nova@1",
    name: "Nova campanha",
    match: /^\/anuncios\/campanhas\/nova$/,
    steps: [
      { target: "heading:Nova campanha", title: "Nova campanha na Meta", body: "Crie a campanha completa sem sair do sistema: objetivo, orçamento, público e anúncio." },
      { target: "region:Objetivo e orçamento", title: "Objetivo e orçamento", body: "Conta, nome (siga o padrão da Nomenclatura), objetivo (WhatsApp, tráfego ou alcance) e orçamento por dia, a partir de R$ 6." },
      { target: "region:Público", title: "Público", body: "Cidades com raio, estados, idade e gênero." },
      { target: "region:Anúncio", title: "Anúncio", body: "Página do cliente, texto, título, link, botão e imagem (quadrada 1080×1080 funciona em todos os lugares)." },
      { target: "region:Publicar", title: "Conferir e publicar", body: "Confira com a Meta antes: ela diz se algo vai ser recusado. Crie pausada para revisar ou já ativa. Tudo entra no registro de alterações do cliente." },
    ],
  },
  {
    id: "anuncios-campanha@1",
    name: "Campanha",
    match: /^\/anuncios\/campanhas\/[^/]+$/,
    steps: [
      ADS_TABS,
      { target: "text:Ajustar a campanha", title: "Ajustar", body: "Mude orçamento, nome ou status (pausar e ativar) direto daqui. A mudança vai para a Meta ou o Google e fica no registro de alterações." },
      { target: "region:Conjuntos", title: "Conjuntos e anúncios", body: "Os conjuntos da campanha e os anúncios de cada um, com os números do período." },
    ],
  },
  { id: "anuncios-alertas@1", name: "Alertas", match: /^\/anuncios\/alertas$/, steps: [
    ADS_TABS,
    { target: 'nav[aria-label="Situação dos alertas"]', title: "Alertas", body: "Saldo acabando, conta parada, custo alto, fadiga de criativo. Separe os abertos, reconhecidos e resolvidos." },
    { target: "text:Reconhecer", title: "Reconhecer e resolver", body: "Reconheça para avisar a equipe que você está cuidando; resolva quando terminar." },
    { target: "region:Alertas por cliente | text:Limites padrão", title: "Limites por cliente", body: "Ajuste quando cada alerta dispara para cada cliente: dias de saldo, gasto do dia acima ou abaixo de um valor, frequência e CTR. Sem ajuste, valem os limites padrão." },
  ] },
  { id: "anuncios-relatorios@1", name: "Relatórios de anúncios", match: /^\/anuncios\/relatorios$/, steps: [
    ADS_TABS,
    { target: "region:Grupo de cada cliente", title: "O relatório sai sozinho", body: "Ligue o grupo do WhatsApp de cada cliente. O relatório (texto e PDF) sai no grupo dele no dia e horário escolhidos; sem grupo, não sai." },
    { target: "region:Alertas internos", title: "Alertas internos", body: "O grupo da equipe que recebe os alertas de anúncios." },
    { target: "region:Últimos envios", title: "Últimos envios", body: "O que saiu, para quem e quando. Os modelos do texto ficam em Configurações › Relatórios." },
  ] },
  { id: "anuncios-google@1", name: "Palavras-chave (Google)", match: /^\/anuncios\/google$/, steps: [
    ADS_TABS,
    { target: 'nav[aria-label="Visões do Google Ads"]', title: "Google Ads", body: "Palavras-chave, termos de pesquisa e sugestões do Planejador do Google." },
    { target: "text:Pausar a palavra-chave", title: "Palavras e termos", body: "Pause ou ative cada palavra. Nos termos de pesquisa, adicione o termo como palavra-chave ou negative-o na campanha." },
  ] },
  { id: "anuncios-planos@1", name: "Planos de campanha", match: /^\/anuncios\/planos$/, steps: [
    ADS_TABS,
    { target: 'nav[aria-label="Situação dos planos"]', title: "Planos de campanha", body: "Planeje antes de subir: objetivo, público, verba e datas. Acompanhe os planos em rascunho, aprovados pelo cliente e no ar." },
    { target: "text:Novo plano", title: "Novo plano", body: "Crie o plano e, depois de subir a campanha, ligue um ao outro." },
  ] },
  { id: "anuncios-utms@1", name: "UTMs", match: /^\/anuncios\/utms$/, steps: [
    ADS_TABS,
    { target: "text:Gerar link", title: "Links com UTM", body: "Gere o link com rastreio escolhendo o cliente; o sistema sugere as campanhas sincronizadas. Os links ficam guardados por cliente." },
  ] },
  { id: "anuncios-contas@1", name: "Contas", match: /^\/anuncios\/contas$/, steps: [
    ADS_TABS,
    { target: "region:Conexões da agência", title: "Conexões", body: "As conexões com a Meta e o Google e se estão funcionando." },
    { target: "region:Contas de anúncio", title: "Contas de anúncio", body: "Cada conta com cliente, situação, saldo e última sincronização. Use Sincronizar agora para buscar os números na hora." },
    { target: "region:Páginas e Instagram", title: "Páginas e Instagram", body: "Quais páginas e perfis estão ligados a cada cliente: é o que permite programar publicações." },
  ] },
  { id: "anuncios-nomenclatura@1", name: "Nomenclatura", match: /^\/anuncios\/nomenclatura$/, steps: [
    ADS_TABS,
    { target: "region:Padrão", title: "Padrão de nome", body: "O padrão de nome de campanha, conjunto e anúncio. Use Gerar nome para montar o nome certo." },
    { target: BODY, title: "Fora do padrão", body: "As campanhas com nome fora do padrão aparecem aqui, com o que está faltando." },
  ] },
  { id: "anuncios-lista@1", name: "Anúncios", match: /^\/anuncios\/(clientes|campanhas|conjuntos|anuncios)$/, steps: [
    ADS_TABS,
    ...ADS_FILTERS,
    { target: BODY, title: "Tabela", body: "Investimento, impressões, cliques, CTR, resultados e custo por resultado. Em Campanhas, o Ajustar pausa, ativa ou muda o orçamento; em Anúncios, cada criativo tem o botão Pedir novo criativo, que já leva a referência." },
  ] },
  {
    id: "anuncios@2",
    name: "Anúncios",
    match: /^\/anuncios$/,
    steps: [
      { target: HEADER, title: "Anúncios em tabela, sem planilha", body: "Resultados da Meta e do Google de todos os clientes, comparados ao período anterior. Os números atualizam sozinhos a cada 3 horas." },
      { target: `${ACTIONS} button | text:Sincronizar agora`, title: "Sincronizar agora", body: "Precisa do número de agora? Busque os dados na hora, sem esperar a próxima atualização." },
      ADS_TABS,
      ...ADS_FILTERS,
      { target: '[aria-label="Agrupar por"]', title: "Agrupar", body: "Veja o investimento no tempo por dia, semana ou mês." },
      { target: "region:Campanhas com mais investimento", title: "Onde está o dinheiro", body: "As campanhas que mais gastaram no período, com o Ajustar para mudar orçamento ou pausar." },
    ],
  },
  {
    id: "trafego@2",
    name: "Rotina do tráfego",
    match: /^\/trafego(\/.*)?$/,
    steps: [
      { target: HEADER, title: "Rotina do tráfego", body: "O checklist do dia e da semana de cada cliente com anúncios. Os lembretes saem às 11h nos dias úteis; o semanal, no último dia útil da semana." },
      { target: "text:Fazer o checklist de hoje", title: "Checklist do dia", body: "Saldo e cobrança, anúncios reprovados, gasto contra o orçamento e a verba aprovada, e entrega. Marque cada item conferido." },
      { target: "text:Fazer o checklist da semana", title: "Checklist da semana", body: "A revisão da semana: criativos que cansaram (frequência, CTR), públicos saturados e custos contra a meta." },
      { target: BODY, title: "Quem ficou para trás", body: "Cliente sem checklist feito aparece em aberto. A coordenação acompanha por aqui." },
    ],
  },
  {
    id: "relatorios@2",
    name: "Relatórios da semana",
    match: /^\/relatorios$/,
    steps: [
      { target: HEADER, title: "Relatórios da semana", body: "O envio do relatório semanal de cada cliente e o retorno dele. A partir de quarta, quem está na equipe recebe aviso dos que faltam." },
      { target: "text:Registrar envio", title: "Registrar envio", body: "Toque quando mandar o relatório do cliente (tráfego ou conteúdo)." },
      { target: BODY, title: "Registrar retorno", body: "Quando o cliente responder, registre o retorno. Os que esperam resposta ficam separados." },
    ],
  },
  {
    id: "cronogramas@2",
    name: "Cronogramas do mês",
    match: /^\/cronogramas$/,
    steps: [
      { target: HEADER, title: "Cronogramas do mês", body: "Os posts contratados de cada cliente com gerenciamento e quantos já têm data. O mês fica completo quando o programado cobre o contratado." },
      { target: BODY, title: "Cliente por cliente", body: "Toque no cliente para abrir o cronograma dele e marcar as datas que faltam." },
    ],
  },
  {
    id: "publicacoes@2",
    name: "Publicações",
    match: /^\/publicacoes$/,
    steps: [
      { target: HEADER, title: "Estúdio de publicações", body: "Programe posts, vídeos, reels e stories no Facebook e no Instagram dos clientes e veja o que saiu e o que falhou." },
      { target: 'nav[aria-label="Perfis"]', title: "Perfis", body: "Escolha o perfil do cliente ou veja todos juntos." },
      { target: "region:Prontos para programar", title: "Prontos para programar", body: "Conteúdos aprovados pelo cliente, já com arquivo e legenda. Toque para programar: a data e o formato vêm preenchidos." },
      { target: "heading:dezembro | heading:janeiro | region:Resumo", title: "Calendário do mês", body: "O que está programado no mês. O sistema publica sozinho no horário." },
      { target: "region:Publicadas recentemente", title: "Publicadas", body: "O que já saiu, com o link do post. Se uma publicação falhar, ela aparece aqui com o motivo." },
    ],
  },
  { id: "criativos-novo@1", name: "Pedir criativo", match: /^\/criativos\/novo$/, steps: [
    { target: "heading:Pedir criativo", title: "Pedir criativo", body: "Comece escolhendo o cliente: o pedido mostra o resumo dele (tom de voz, restrições da Meta) e o histórico de criativos vencedores e reprovados." },
    { target: BODY, title: "O pedido", body: "Campanha, objetivo, formato, ângulo, público, chamada e prazo. O pedido vai para a mídia do cliente e aparece no quadro de criativos." },
  ] },
  { id: "criativos-biblioteca@1", name: "Biblioteca", match: /^\/criativos\/biblioteca$/, steps: [
    { target: 'nav[aria-label="Seções de criativos"]', title: "Biblioteca de criativos", body: "Os criativos aprovados de todos os clientes, com a performance de cada um nos anúncios." },
    { target: 'input[aria-label="Buscar na biblioteca"]', title: "Buscar e filtrar", body: "Filtre por cliente, situação e formato, e ordene pelos que mais performaram no período." },
  ] },
  { id: "criativo@1", name: "Criativo", match: /^\/criativos\/[^/]+$/, steps: [
    { target: HEADER, title: "O pedido de criativo", body: "O briefing do tráfego, as versões enviadas pela mídia e as aprovações." },
    { target: BODY, title: "Versões e aprovação", body: "Envie cada versão (v1, v2…). A equipe revisa, o cliente aprova ou pede alteração pelo link, e o aprovado vai para a biblioteca." },
  ] },
  {
    id: "criativos@2",
    name: "Criativos",
    match: /^\/criativos$/,
    steps: [
      { target: HEADER, title: "Criativos", body: "O tráfego pede, a mídia produz e envia as versões, a equipe e o cliente aprovam, e o aprovado vai para a biblioteca." },
      { target: `${ACTIONS} a | ${ACTIONS} button`, title: "Pedir criativo", body: "Descreva o que precisa, o formato e o prazo. O pedido vai direto para a mídia do cliente." },
      { target: 'nav[aria-label="Seções de criativos"]', title: "Quadro, lista e biblioteca", body: "Acompanhe os pedidos no quadro (solicitado, em produção, em revisão, aprovação do cliente, aprovado, entregue, no ar) ou na lista." },
      { target: BODY, title: "O cliente aprova pelo link", body: "Na etapa de aprovação, o cliente recebe um link: aprova ou pede alteração pelo celular, sem login." },
    ],
  },
  {
    id: "calendario@2",
    name: "Calendário de marketing",
    match: /^\/calendario-marketing$/,
    steps: [
      { target: HEADER, title: "Calendário de marketing", body: "Datas comemorativas e as datas de cada cliente (aniversário da empresa, lançamentos)." },
      { target: `${ACTIONS} button | text:Nova data`, title: "Nova data", body: "Cadastre uma data própria do cliente ou da agência." },
      { target: "text:Usar ", title: "Usar para um cliente", body: "Ligue a data a um cliente: com antecedência, o sistema pede o criativo sozinho." },
    ],
  },
  {
    id: "producao@2",
    name: "Controle geral",
    match: /^\/producao(\/.*)?$/,
    steps: [
      { target: HEADER, title: "Controle geral", body: "Contratado contra entregue: quanto cada pessoa produziu, o que cada cliente já recebeu no mês dele e onde a produção está parada." },
      { target: 'nav[aria-label="Período"]', title: "Período", body: "Escolha o período ou um intervalo de datas." },
      { target: "region:Produção por pessoa", title: "Produção por pessoa", body: "Quantas peças cada pessoa entregou. Toque no número para ver as demandas." },
      { target: "region:Entregue", title: "Entregue × contratado", body: "Cliente por cliente, o que foi contratado, o que está em produção, aprovado e entregue." },
      { target: "region:Onde a produção está", title: "Onde a produção está", body: "Quantas demandas estão em cada etapa: mostra onde está o gargalo." },
    ],
  },
  {
    id: "playbook@1",
    name: "Playbook",
    match: /^\/playbooks\/[^/]+$/,
    steps: [
      { target: HEADER, title: "O playbook", body: "As etapas do processo, com responsável e prazo de cada uma." },
      { target: BODY, title: "Aplicar a um cliente", body: "Aplicado a um cliente, o playbook cria todas as demandas e os marcos na linha do tempo dele." },
    ],
  },
  {
    id: "playbooks@2",
    name: "Playbooks",
    match: /^\/playbooks$/,
    steps: [
      { target: HEADER, title: "Playbooks", body: "Processos padrão da agência. Aplicado a um cliente, o playbook cria todas as demandas com responsável e prazo, e os marcos na linha do tempo." },
      { target: `${ACTIONS} button | text:Novo playbook`, title: "Novo playbook", body: "Monte o passo a passo uma vez e reaproveite em todos os clientes." },
    ],
  },

  // ——— Comercial ———
  {
    id: "lead@1",
    name: "Lead",
    match: /^\/comercial\/leads\/[^/]+$/,
    steps: [
      { target: HEADER, title: "O lead", body: "Contato, origem, valor e responsável." },
      { target: "heading:Registrar contato", title: "Registre cada contato", body: "Ligação, mensagem, reunião: o que aconteceu ou o que fazer. Com Lembrar em, o sistema avisa na hora certa." },
      { target: "region:Próximas ações", title: "Próximas ações", body: "O que está agendado com este lead." },
      { target: "region:Histórico", title: "Histórico", body: "Tudo o que já aconteceu, em ordem." },
      { target: "region:Cadência", title: "Cadência", body: "Uma sequência de follow-up pronta, com mensagens automáticas no WhatsApp. Escolha e inicie." },
      { target: "region:Etapa", title: "Etapa do funil", body: "Mude a etapa aqui ou arrastando no Funil. Ao ganhar, registre o fechamento: o cliente vai para o onboarding." },
      { target: `${ACTIONS} | text:Editar`, title: "Proposta e fechamento", body: "Crie a proposta a partir do lead e, quando fechar, Registrar fechamento." },
    ],
  },
  { id: "proposta@1", name: "Proposta", match: /^\/comercial\/propostas\/.+$/, steps: [
    { target: HEADER, title: "A proposta", body: "Os blocos vêm do modelo (Configurações › Propostas): apresentação, serviços, investimento e condições." },
    { target: BODY, title: "PDF e link de aceite", body: "Gere o PDF e mande o link: o cliente lê e aceita pelo celular, e o lead vai para Ganho sozinho." },
  ] },
  { id: "comercial-leads@1", name: "Leads", match: /^\/comercial\/leads$/, steps: [
    COMMERCIAL_TABS,
    { target: 'input[type=search] | input[aria-label="Buscar leads"]', title: "Buscar leads", body: "Ache pelo nome, empresa ou telefone e filtre por etapa e origem." },
    { target: "text:Novo lead", title: "Novo lead", body: "Cadastre o lead com origem e responsável. Do Atendimento, a conversa também vira lead com um toque." },
  ] },
  { id: "comercial-propostas@1", name: "Propostas", match: /^\/comercial\/propostas$/, steps: [
    COMMERCIAL_TABS,
    { target: BODY, title: "Propostas", body: "As propostas enviadas, abertas e aceitas. Crie a proposta pelo lead para ela já vir com os dados dele." },
  ] },
  { id: "comercial-painel@1", name: "Painel comercial", match: /^\/comercial\/painel$/, steps: [
    COMMERCIAL_TABS,
    { target: "region:Funil agora", title: "Funil agora", body: "Quantos leads e quanto valor em cada etapa." },
    { target: "region:Por origem", title: "Por origem e responsável", body: "De onde vêm os leads que fecham e quem está convertendo." },
    { target: "region:Motivos de perda", title: "Motivos de perda", body: "Por que os leads foram perdidos. Bom para ajustar a abordagem." },
  ] },
  { id: "comercial-importar@1", name: "Importar leads", match: /^\/comercial\/importar$/, steps: [
    COMMERCIAL_TABS,
    { target: "text:Planilha de leads", title: "Importar leads", body: "Traga uma lista de leads de planilha. O sistema mostra o que vai entrar antes de gravar." },
  ] },
  { id: "comercial-prospectador@1", name: "Prospectador", match: /^\/comercial\/prospectador$/, steps: [
    COMMERCIAL_TABS,
    { target: BODY, title: "Prospectador", body: "Busca empresas por nicho e cidade no Google, com uma nota de potencial. As boas viram lead com um toque." },
  ] },
  {
    id: "comercial@2",
    name: "Comercial",
    match: /^\/comercial$/,
    steps: [
      { target: HEADER, title: "Do lead ao cliente novo", body: "Cada lead com origem, responsável e próxima ação. Lead parado além do prazo da etapa avisa o responsável." },
      COMMERCIAL_TABS,
      { target: "text:Novo lead", title: "Novo lead", body: "Cadastre o lead com origem e responsável." },
      { target: "region:Lead de anúncio | region:Qualificação", title: "Funil em quadro", body: "Cada coluna é uma etapa, com prazo. Arraste o lead para a próxima; o card mostra há quantos dias está na etapa e se passou do prazo." },
      { target: "region:Ganho", title: "Ganho vira cliente", body: "Lead ganho abre o fechamento: o cliente entra em onboarding e a equipe é avisada." },
    ],
  },
  {
    id: "atendimento-ajustes@1",
    name: "Ajustes do atendimento",
    match: /^\/atendimento\/ajustes$/,
    steps: [
      { target: "region:Radar", title: "Radar", body: "Depois de quantos minutos sem resposta o contato entra no Radar." },
      { target: "region:Respostas rápidas", title: "Respostas rápidas", body: "Mensagens prontas para usar com um toque na conversa." },
      { target: "region:Etiquetas", title: "Etiquetas", body: "Etiquetas para organizar as conversas (ex.: orçamento, suporte)." },
    ],
  },
  {
    id: "atendimento@2",
    name: "Atendimento",
    match: /^\/atendimento(\/[^/]+)?$/,
    steps: [
      { target: 'aside[aria-label="Lista de conversas"]', title: "O WhatsApp da agência no sistema", body: "As mensagens do número da Extend chegam aqui, em tempo real." },
      { target: 'input[aria-label="Buscar conversas"] | input[type=search]', title: "Buscar e filtrar", body: "Busque por nome, telefone ou mensagem e filtre por responsável e etiqueta." },
      { target: 'nav[aria-label="Abas do atendimento"]', title: "Abas", body: "Abertas, aguardando, Radar (quem espera resposta há mais tempo), minhas, grupos e encerradas." },
      { target: "text:Compilar | text:Conectar WhatsApp", title: "Conexão", body: "Conectar WhatsApp lê o QR Code com o celular do número. Compilar traz o histórico das conversas antigas." },
      { target: '[aria-label="Mensagem"]', title: "Responder", body: "Escreva, mande áudio, foto, documento, emoji ou figurinha. Cole ou arraste uma imagem para anexar." },
      { target: "text:Detalhes da conversa", title: "Detalhes da conversa", body: "Assuma a conversa, mude a situação, ponha etiquetas e transforme o contato em lead. Se veio de anúncio, aparece qual." },
      { target: 'a[aria-label="Ajustes do atendimento"]', title: "Ajustes", body: "Respostas rápidas, etiquetas e o tempo do Radar." },
    ],
  },

  // ——— Equipe ———
  {
    id: "treinamento@1",
    name: "Treinamento",
    match: /^\/treinamentos\/[^/]+$/,
    steps: [
      { target: HEADER, title: "O treinamento", body: "As aulas em ordem. Cada aula pode ter vídeo, texto e PDF." },
      { target: 'nav[aria-label="Seções do treinamento"]', title: "Aulas", body: "Veja todas as aulas e onde você parou." },
      { target: "text:Concluir e ir para a próxima", title: "Concluir", body: "Ao terminar a aula, conclua: a coordenação vê quem já fez." },
    ],
  },
  {
    id: "treinamentos@2",
    name: "Treinamentos",
    match: /^\/treinamentos$/,
    steps: [
      { target: HEADER, title: "Treinamentos", body: "Como a Extend trabalha, passo a passo. Marque cada aula ao terminar: a coordenação acompanha quem já fez." },
      { target: BODY, title: "Comece pelo Sistema Extend", body: "O treinamento Primeiros passos mostra como instalar o app e ligar os avisos." },
      { target: `${ACTIONS} button`, title: "Novo treinamento", body: "Quem coordena cria treinamentos e aulas, com vídeo, texto e PDF." },
    ],
  },
  // ——— Configurações ———
  ...cfg("perfil", /^\/configuracoes(\/perfil)?$/, "Meu perfil", [
    { target: "region:Dados pessoais", title: "Seus dados", body: "Nome e celular (WhatsApp). O nome aparece para a equipe nas tarefas e comentários." },
    { target: "region:Trocar senha", title: "Senha", body: "Troque a sua senha quando quiser: precisa da atual." },
    { target: "region:Conexões", title: "Conexões", body: "Conecte o seu Google Agenda: os eventos dele aparecem na Agenda (só você vê) e as gravações e reuniões do sistema vão para a sua agenda." },
  ]),
  ...cfg("notificacoes", /^\/configuracoes\/notificacoes$/, "Notificações", [
    { target: "region:Este aparelho", title: "Este aparelho", body: "Ative o aviso neste celular ou computador. Faça em cada aparelho que você usa. No celular, adicione o sistema à tela inicial antes: ele vira um app." },
    { target: "region:O que avisar", title: "O que avisar", body: "Escolha o que chega para você: demanda atribuída, etapa mudou, comentário e menção, prazo, atraso, aprovação do cliente, criativo pronto, alertas de anúncios." },
  ]),
  ...cfg("usuario", /^\/configuracoes\/usuarios\/[^/]+(\/ver-como)?$/, "Pessoa", [
    { target: "region:Papel e setores", title: "Papel e setores", body: "O papel define o menu, o que a pessoa pode fazer e o tour que ela recebe. Os setores dizem de que agenda e de que visão de setor ela participa." },
    { target: "region:Permissões desta pessoa", title: "Permissões desta pessoa", body: "O que vem do papel e as exceções só desta pessoa (liberar ou tirar algo sem mudar o papel de todos)." },
    { target: "text:Notificação de teste", title: "Notificação de teste", body: "Manda um aviso para os aparelhos da pessoa, para conferir se está chegando." },
  ]),
  ...cfg("usuarios", /^\/configuracoes\/usuarios$/, "Usuários", [
    { target: "text:Convidar pessoa", title: "Convidar pessoa", body: "Informe o e-mail, o papel e o setor. A pessoa recebe o convite, cria a senha e, no primeiro acesso, faz o tour da função dela." },
    { target: "region:Com acesso", title: "Quem tem acesso", body: "A equipe no sistema. Abra uma pessoa para mudar papel, setores e exceções, ou para desativar o acesso (as demandas dela passam para outra pessoa)." },
    { target: "region:Pessoas do Trello", title: "Pessoas do Trello", body: "Quem aparecia nos quadros do Trello e ainda não tem conta. Ao convidar, os cards dessa pessoa passam para ela quando aceitar." },
  ]),
  ...cfg("papel", /^\/configuracoes\/papeis\/[^/]+$/, "Papel", [
    { target: HEADER, title: "O papel", body: "Tudo o que este papel pode ver e fazer, por área." },
    { target: "region:Clientes", title: "Permissões e alcance", body: "Ligue cada permissão e escolha o alcance: todos os clientes, os do setor ou só aqueles em que a pessoa está marcada. A regra vale no banco de dados." },
  ]),
  ...cfg("papeis", /^\/configuracoes\/papeis$/, "Papéis e permissões", [
    { target: HEADER, title: "Papéis e permissões", body: "Cada papel é um conjunto de permissões: administrador, tráfego, conteúdo, edição, design, comercial, atendimento…" },
    { target: "text:Novo papel", title: "Novo papel", body: "Crie um papel novo ou duplique um parecido e ajuste." },
    { target: "region:Comparar dois papéis", title: "Comparar", body: "Veja lado a lado o que um papel tem e o outro não." },
  ]),
  ...cfg("servicos", /^\/configuracoes\/servicos$/, "Serviços", [
    { target: HEADER, title: "Serviços vendidos", body: "Os serviços que a Extend vende, a quantidade mensal padrão e as abas do cliente que cada um libera." },
    { target: "text:Novo serviço", title: "Novo serviço", body: "Crie um serviço, a quantidade por mês e as abas do cliente que ele libera." },
  ]),
  ...cfg("onboarding", /^\/configuracoes\/onboarding$/, "Onboarding", [
    { target: "region:Quem é avisado", title: "Quem é avisado", body: "Quem recebe o aviso quando entra cliente novo." },
    { target: "region:Passos do onboarding", title: "Passos do onboarding", body: "O checklist de entrada do cliente, com setor responsável e prazo em dias úteis. Cada cliente novo ganha esses passos." },
    { target: "region:Perguntas da ficha", title: "Perguntas da ficha", body: "As perguntas da ficha do cliente. Mudar aqui cria uma nova versão; as fichas já preenchidas não se perdem." },
  ]),
  ...cfg("rotinas", /^\/configuracoes\/rotinas$/, "Rotinas e modelos", [
    { target: "region:Rotinas por serviço", title: "Rotinas que se criam sozinhas", body: "Todo cliente ativo com o serviço ganha a demanda da semana, para a pessoa marcada no setor, alguns dias antes do prazo." },
    { target: "region:Modelos de demanda", title: "Modelos de demanda", body: "Ao criar uma demanda, o modelo preenche título, tipo, descrição, prazo e repetição." },
  ]),
  ...cfg("fluxos", /^\/configuracoes\/fluxos$/, "Fluxos de produção", [
    { target: HEADER, title: "Fluxos de produção", body: "As etapas de cada tipo de trabalho (criativo, vídeo, design, post, gravação, site), na ordem." },
    { target: "region:Criativo | section", title: "Etapas", body: "Crie, renomeie e reordene as etapas, e diga de que setor é cada uma. É isso que faz o responsável mudar sozinho." },
  ]),
  ...cfg("cadencias", /^\/configuracoes\/cadencias$/, "Cadências", [
    { target: HEADER, title: "Cadências", body: "Sequências de follow-up do comercial: em quantos dias falar de novo e com qual mensagem, que pode sair sozinha pelo WhatsApp." },
    { target: "text:Nova cadência", title: "Nova cadência", body: "Monte os passos uma vez; no lead, é só escolher e iniciar." },
  ]),
  ...cfg("funis", /^\/configuracoes\/funis$/, "Funis comerciais", [
    { target: HEADER, title: "Funis comerciais", body: "As etapas do funil de vendas e o prazo de cada uma. Lead parado além do prazo avisa o responsável." },
    { target: "region:Funil de vendas | section", title: "Etapas do funil", body: "Renomeie, reordene e defina o prazo das etapas." },
  ]),
  ...cfg("proposta-modelo", /^\/configuracoes\/propostas\/[^/]+$/, "Modelo de proposta", [
    { target: HEADER, title: "Modelo de proposta", body: "Nome, validade e a mensagem que vai no WhatsApp com o link." },
    { target: "region:Blocos", title: "Blocos", body: "Capa, sobre a Extend, serviços, investimento, condições… Arraste para mudar a ordem e edite o texto de cada bloco." },
  ]),
  ...cfg("propostas", /^\/configuracoes\/propostas$/, "Propostas", [
    { target: "region:Modelos", title: "Modelos", body: "Os modelos de proposta. Abra um para mudar textos e a ordem dos blocos." },
    { target: "region:Serviços e preços", title: "Serviços e preços", body: "A descrição comercial e o preço padrão de cada serviço, que entram na proposta automaticamente." },
  ]),
  ...cfg("setores", /^\/configuracoes\/setores$/, "Setores", [
    { target: HEADER, title: "Setores", body: "Os setores da agência e quem faz parte de cada um. O setor define a agenda e a visão de setor da pessoa." },
    { target: "text:Novo setor", title: "Novo setor", body: "Crie um setor ou edite os que existem." },
  ]),
  ...cfg("integracoes", /^\/configuracoes\/integracoes$/, "Integrações", [
    { target: "region:Meta", title: "Meta", body: "A conexão com o Facebook e o Instagram. Buscar contas de novo traz contas novas; se a conexão vencer, aparece aqui." },
    { target: "region:Google Ads", title: "Google Ads", body: "A conexão com a conta gerenciadora (MCC) do Google Ads." },
    { target: "region:Google Drive", title: "Google Drive da agência", body: "Onde ficam as pastas dos clientes. Criar pastas dos clientes ativos monta todas de uma vez." },
    { target: "region:Contas de anúncio", title: "Contas de anúncio", body: "Diga de qual cliente é cada conta. É isso que leva os números para o cliente certo." },
  ]),
  ...cfg("acesso-contas", /^\/configuracoes\/acesso-contas$/, "Acesso às contas", [
    { target: HEADER, title: "Acesso às contas", body: "Libere para cada gestor de tráfego as contas de anúncio que ele pode ver e ajustar, além das dos clientes em que está marcado." },
  ]),
  ...cfg("nomenclatura", /^\/configuracoes\/nomenclatura$/, "Nomenclatura", [
    { target: HEADER, title: "Padrão de nome", body: "Como devem se chamar campanha, conjunto e anúncio." },
    { target: "region:Inserir peça", title: "Peças do nome", body: "Toque numa peça (cliente, objetivo, público, mês, formato…) para inserir onde está o cursor. Salve e o gerador de nome passa a usar este padrão." },
  ]),
  ...cfg("relatorios", /^\/configuracoes\/relatorios$/, "Modelos de relatório", [
    { target: HEADER, title: "Modelos de relatório", body: "O texto do relatório de anúncios, com variáveis como {cliente}, {periodo}, {investimento}, {cliques} e {ctr} que o sistema preenche." },
    { target: "text:Novo modelo", title: "Novo modelo", body: "Crie um modelo, veja a prévia com números reais e escolha quando ele sai: diário, semanal ou mensal." },
  ]),
  ...cfg("whatsapp", /^\/configuracoes\/whatsapp$/, "WhatsApp", [
    { target: "region:Número", title: "Número da Extend", body: "O WhatsApp da agência ligado por QR Code. Compilar conversas traz o histórico; desconecte se trocar de aparelho." },
    { target: "region:Grupos", title: "Grupos", body: "Ligue cada grupo ao cliente dele (é para lá que vai o relatório) e escolha o grupo de alertas internos da equipe. Mande um teste para conferir." },
  ]),
  ...cfg("auditoria", /^\/configuracoes\/auditoria$/, "Auditoria", [
    { target: HEADER, title: "Auditoria", body: "Quem alterou o quê, com o antes e o depois. Filtre por pessoa, pelo que foi alterado e pelo período." },
  ]),
  ...cfg("privacidade", /^\/configuracoes\/privacidade$/, "Privacidade (LGPD)", [
    { target: "region:Pedidos", title: "Pedidos de privacidade", body: "Pedidos de acesso, correção ou exclusão de dados pessoais e o andamento de cada um." },
    { target: "region:Ciência da política", title: "Ciência da política", body: "Quem da equipe já leu e aceitou a política de privacidade." },
    { target: "region:Controlador", title: "Controlador e encarregado", body: "Os dados da Extend que aparecem na política de privacidade." },
  ]),
];

/** Toda página de Configurações abre mostrando o menu lateral das Configurações. */
function cfg(key: string, match: RegExp, name: string, steps: TourStep[]): Tour[] {
  const nav: TourStep = {
    target: 'nav[aria-label="Configurações"]',
    title: "Configurações",
    body: "Seu perfil e as notificações. Quem administra vê também usuários, papéis, serviços, integrações e os modelos da agência.",
  };
  return [{ id: `cfg-${key}@1`, name, match, steps: [nav, ...steps] }];
}
