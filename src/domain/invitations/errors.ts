type InviteError = { code?: string; status?: number; message?: string } | null;

/** Não repassa respostas do provedor: podem conter endereços e links pessoais. */
export function inviteErrorMessage(error: InviteError): { code: "conflict" | "business_rule" | "unknown"; message: string } {
  const message = error?.message ?? "";
  if (["email_exists", "user_already_exists"].includes(error?.code ?? "") || /already been registered/i.test(message)) {
    return { code: "conflict", message: "Este e-mail já tem uma conta no sistema." };
  }
  if (error?.status === 429 || error?.code === "over_email_send_rate_limit") {
    return { code: "business_rule", message: "Limite de e-mails do servidor atingido. Aguarde antes de tentar novamente." };
  }
  if (error?.code === "email_address_not_authorized") {
    return { code: "business_rule", message: "O serviço de e-mail ainda não permite enviar convites para este endereço. Peça ao administrador para revisar a configuração de envio." };
  }
  if (/spf|dkim|sender address rejected/i.test(message)) {
    return { code: "business_rule", message: "O provedor recusou o e-mail do convite. O responsável pelo domínio precisa corrigir a autenticação de e-mail no DNS antes de tentar novamente." };
  }
  if (/error sending (?:invite|invitation|confirmation|recovery)?\s*email|smtp|could not send email/i.test(message)) {
    return { code: "business_rule", message: "O serviço de e-mail não conseguiu enviar o convite. Peça ao administrador para verificar a configuração de envio e o DNS do domínio." };
  }
  return { code: "unknown", message: "Não foi possível enviar o convite agora. Se o erro persistir, avise o administrador." };
}
