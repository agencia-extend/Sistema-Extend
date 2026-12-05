import { describe, expect, it } from "vitest";
import { inviteErrorMessage } from "./errors";

describe("falhas no envio de convites", () => {
  it("orienta revisar o envio quando o Auth oculta o erro SMTP", () => {
    expect(inviteErrorMessage({ status: 500, code: "unexpected_failure", message: "Error sending invite email" }))
      .toMatchObject({ code: "business_rule", message: expect.stringContaining("DNS") });
  });

  it("não confunde falha de banco com falha de e-mail", () => {
    expect(inviteErrorMessage({ status: 500, code: "unexpected_failure", message: "Database error saving new user" }).code).toBe("unknown");
  });

  it.each(["email_exists", "user_already_exists"])("mantém o conflito de conta: %s", (code) => {
    expect(inviteErrorMessage({ code }).code).toBe("conflict");
  });

  it.each([{ status: 429 }, { code: "over_email_send_rate_limit" }])("reconhece limite sem prometer prazo de liberação", (error) => {
    expect(inviteErrorMessage(error)).toMatchObject({ code: "business_rule", message: expect.stringContaining("Aguarde") });
  });

  it("não expõe a resposta do servidor nem sugere repetir a tentativa de SPF", () => {
    const result = inviteErrorMessage({ message: '550 5.7.4 <privado@example.com>: Sender address rejected: SPF Record for your domain is not proper' });
    expect(result.message).toContain("DNS");
    expect(result.message).not.toContain("privado@example.com");
  });

  it("explica a restrição de destinatários do serviço de e-mail", () => {
    expect(inviteErrorMessage({ code: "email_address_not_authorized" }).message).toContain("configuração de envio");
  });

  it("tolera resposta sem erro detalhado", () => {
    expect(inviteErrorMessage(null).code).toBe("unknown");
  });
});
