// Tipos de notificação (RF-NOT-04). A chave é gravada em notifications.kind.
export const NOTIFICATION_KINDS = [
  { key: "assigned", label: "Uma demanda foi atribuída a mim" },
  { key: "stage_changed", label: "A etapa de uma demanda minha mudou" },
  { key: "comment", label: "Comentários e menções" },
  { key: "due_soon", label: "Prazo nas próximas 24 horas" },
  { key: "overdue", label: "Demanda atrasada" },
  { key: "client_approval", label: "Aprovação do cliente recebida" },
  { key: "client_waiting", label: "Cliente sem retorno em aprovação" },
  { key: "creative_ready", label: "Criativo pronto" },
  { key: "creative_live", label: "Criativo aprovado há 2 dias úteis e ainda não está no ar" },
  { key: "marketing", label: "Calendário de marketing: pedidos de criativo criados ou com erro" },
  { key: "ad_alert", label: "Alertas de anúncios" },
  { key: "ads_access", label: "Contas de anúncio liberadas ou retiradas para mim" },
  { key: "post", label: "Publicações programadas: publicada ou não publicou" },
  { key: "traffic_check", label: "Tráfego: checklist do dia ou da semana em aberto" },
  { key: "client_report", label: "Relatórios ao cliente: envio da semana em aberto e retorno do cliente" },
  { key: "client_onboarding", label: "Cliente novo em onboarding" },
  { key: "training", label: "Treinamento atribuído, atrasado ou concluído" },
  { key: "inbox", label: "Atendimento: conversa nova, reaberta ou passada para mim" },
  { key: "crm", label: "Comercial: próximas ações e leads parados" },
  { key: "proposal", label: "Propostas: aberta pelo cliente, aceita ou vencida" },
  { key: "portal", label: "Área do cliente: entrada de pessoas do cliente" },
  { key: "privacy", label: "Pedidos sobre dados pessoais (LGPD) e respostas" },
  { key: "system", label: "Avisos do sistema e testes" },
] as const;

export type NotificationKind = (typeof NOTIFICATION_KINDS)[number]["key"];

export function isNotificationKind(value: string): value is NotificationKind {
  return NOTIFICATION_KINDS.some((k) => k.key === value);
}
