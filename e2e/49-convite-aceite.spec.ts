import { createHash, randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

/** Valida o aceite real. Não envia convite: entrega SMTP é uma verificação separada. */
test("convite: expiração, aceite, uso único e acesso restrito", async ({ page, request }) => {
  test.setTimeout(120_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  test.skip(!url || !secret || !publishable, "Configure o Supabase para testar o aceite.");
  const admin = createClient(url!, secret!, { auth: { persistSession: false, autoRefreshToken: false } });
  const token = randomBytes(32).toString("base64url");
  const email = `convite.verificacao.${randomBytes(8).toString("hex")}@extend.test`;
  const password = `Verificacao${randomBytes(16).toString("hex")}9`;
  let invitationId: string | undefined;
  let accountId: string | undefined;

  try {
    const settings = await request.get(`${url}/auth/v1/settings`, { headers: { apikey: publishable! } });
    expect(settings.ok()).toBe(true);
    expect((await settings.json()).disable_signup).toBe(true);

    const { data: role, error: roleError } = await admin.from("roles").select("id, organization_id").eq("key", "editor_video").single();
    expect(roleError).toBeNull();
    expect(role).not.toBeNull();
    const { data: invitation, error: invitationError } = await admin.from("invitations").insert({
      organization_id: role!.organization_id,
      email,
      full_name: "Verificação de convite",
      role_id: role!.id,
      token_hash: createHash("sha256").update(token).digest("hex"),
      expires_at: new Date(Date.now() - 60_000).toISOString(),
    }).select("id").single();
    expect(invitationError).toBeNull();
    invitationId = invitation!.id;

    const { data: account, error: accountError } = await admin.auth.admin.createUser({
      email,
      email_confirm: false,
      user_metadata: { invitation_id: invitationId, role_id: role!.id, full_name: "Verificação de convite" },
    });
    expect(accountError).toBeNull();
    accountId = account.user!.id;
    const { error: linkError } = await admin.from("invitations").update({ user_id: accountId }).eq("id", invitationId);
    expect(linkError).toBeNull();
    const before = await admin.from("profiles").select("is_active").eq("id", accountId).single();
    expect(before.data?.is_active).toBe(false);

    await page.goto(`/convite/${token}`);
    await expect(page.getByRole("heading", { name: "Este convite expirou" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Aceitar convite e entrar" })).toHaveCount(0);

    const { error: renewalError } = await admin.from("invitations").update({ expires_at: new Date(Date.now() + 86_400_000).toISOString() }).eq("id", invitationId);
    expect(renewalError).toBeNull();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Bem-vindo à Extend" })).toBeVisible();
    await expect(page.getByLabel("E-mail", { exact: true })).toHaveValue(email);
    await page.getByLabel("Crie uma senha").fill(password);
    await page.getByRole("button", { name: "Aceitar convite e entrar" }).click();
    await expect(page.getByText("Para entrar, confirme que leu a Política de Privacidade e os Termos de uso.")).toBeVisible();
    await page.getByRole("checkbox", { name: /Li e concordo/ }).check();
    await page.getByRole("button", { name: "Aceitar convite e entrar" }).click();
    await expect(page).toHaveURL(/\/inicio(?:\?|$)/, { timeout: 30_000 });

    const after = await admin.from("profiles").select("is_active").eq("id", accountId).single();
    expect(after.data?.is_active).toBe(true);
    const accepted = await admin.from("invitations").select("status, accepted_at").eq("id", invitationId).single();
    expect(accepted.data?.status).toBe("aceito");
    expect(accepted.data?.accepted_at).toBeTruthy();

    await page.goto("/configuracoes/usuarios").catch(() => undefined);
    await expect(page).toHaveURL(/\/sem-acesso/);
    await page.context().clearCookies();
    await page.goto(`/convite/${token}`);
    await expect(page.getByRole("heading", { name: "Este convite já foi usado" })).toBeVisible();
    await expect(page.getByLabel("Crie uma senha")).toHaveCount(0);
  } finally {
    // Limpeza limitada aos IDs criados por esta execução, inclusive quando o teste falha.
    if (accountId) {
      const { error } = await admin.auth.admin.deleteUser(accountId);
      expect(error, "Remover a conta temporária").toBeNull();
    }
    if (invitationId) {
      const { error } = await admin.from("invitations").delete().eq("id", invitationId).eq("email", email);
      expect(error, "Remover o convite temporário").toBeNull();
    }
  }
});
