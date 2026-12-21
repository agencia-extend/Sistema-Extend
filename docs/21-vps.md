# 21 — Produção na VPS

**Objetivo:** tirar do computador do Henrique o que precisa ficar ligado o tempo todo. Na VPS rodam o **WhatsApp (WAHA)**, com HTTPS no domínio da Extend, e o **backup diário**. O Docker do computador fica só para testes.

| Onde | O quê |
|---|---|
| **Vercel** (continua) | O sistema (hub.agenciaextend.com.br). Grátis, com deploy automático e HTTPS. Não vale levar para a VPS. |
| **Supabase** (continua) | Banco, login, arquivos e as rotinas automáticas (pg_cron). |
| **VPS** (nova) | `infra/vps`: WAHA + Caddy (HTTPS automático) + backup (banco, arquivos e sessão do WhatsApp, com cópia cifrada no Drive). |
| **Computador do Henrique** | Docker só para testes (`infra/waha`). Depois da VPS, ele **não** fala com o sistema publicado. |

## Qual VPS
O WAHA (motor NOWEB, sem navegador) usa pouco. Com folga para crescer:
- **Mínimo:** 2 vCPU, 4 GB de RAM, 40 GB de disco SSD, Ubuntu 24.04.
- **Exemplos:** Hostinger KVM 2, Contabo VPS S, Hetzner CPX21 ou DigitalOcean 4 GB. Escolha um datacenter nos EUA (o Supabase está em us-east-1) ou no Brasil.
- Tem custo mensal: a escolha e a contratação são do Henrique.

## Instalar (uma vez, ~20 minutos)
1. **DNS (HostGator):** crie o registro `A` com o nome `whatsapp` apontando para o IP da VPS. Espere ele propagar (`nslookup whatsapp.agenciaextend.com.br`).
2. **Copie os arquivos** para a VPS, mantendo as pastas:
   ```
   ssh root@IP "mkdir -p /opt/extend/infra"
   scp -r infra/vps scripts root@IP:/opt/extend/       # depois: mv /opt/extend/vps /opt/extend/infra/vps
   ```
   No fim, devem existir `/opt/extend/infra/vps/compose.yaml` e `/opt/extend/scripts/backup-db.mjs`.
3. **Preencha o `.env`** em `/opt/extend/infra/vps`: `cp .env.example .env` e cole os valores do `.env.local` do computador (Supabase, TOKEN_ENCRYPTION_KEY, Google, BACKUP_ENCRYPTION_KEY). As chaves do WhatsApp o instalador gera.
4. **Instale:** `cd /opt/extend/infra/vps && bash setup.sh`. Ele instala o Docker, liga o firewall (só 22, 80 e 443) e as atualizações de segurança, gera a chave do WhatsApp e sobe tudo. Na subida já roda um backup.
5. **Confira:**
   - `curl -s -o /dev/null -w '%{http_code}' https://whatsapp.agenciaextend.com.br/api/sessions` responde **401**. É o esperado: sem a chave não entra.
   - `docker logs extend-backup` mostra `ok banco`, `ok arquivos` e `ok Drive`.

## Virar a chave (o sistema passa a usar a VPS)
1. **Vercel:** troque a variável `WAHA_API_KEY` (Production) pelo valor do `.env` da VPS.
2. **No sistema:** Configurações › WhatsApp › **Servidor do WhatsApp**: endereço `https://whatsapp.agenciaextend.com.br` e a mesma chave. Não precisa de deploy.
3. **Conectar o número:** Atendimento › Conectar WhatsApp › ler o QR Code (o Jorge, com o celular da agência) › Compilar conversas › Buscar grupos.
4. **No computador:**
   - Desligue o túnel com `cd infra/waha && docker compose --profile tunnel down`.
   - Desligue o envio do backup do PC para o Drive: ponha `BACKUP_DRIVE=0` no `.env.local`. A VPS passa a mandar a cópia do dia, e o PC continua como cópia local extra.

O sistema fica protegido de engano: com um servidor fixo salvo, um túnel de teste ligado em outro lugar é recusado (`/api/whatsapp/servidor` responde 409), e a chave antiga do computador também não vale mais.

## Testes no computador (Docker local)
- `cd infra/waha && docker compose up -d` sobe um WAHA só na sua máquina (`http://127.0.0.1:3032`), **sem túnel**. Serve para testar o WAHA e as rotas dele.
- Atenção: o banco é um só (`docs/06`, "Um banco só"). O sistema publicado e o `npm run dev` leem a mesma conexão do WhatsApp, que é a da VPS. Conectar outro número no computador **trocaria o da agência**, então não faça isso. Para testar telas do Atendimento sem mexer no número real, use os testes E2E do Atendimento (`e2e/37`, `42` e `61`), que criam conversas temporárias e as apagam no fim.

## Manutenção
- **Atualizar o script de backup:** copie o `scripts/backup-db.mjs` novo para `/opt/extend/scripts`. Ele é lido a cada rodada.
- **Ver o que aconteceu:** `docker logs extend-backup`, `docker logs extend-waha` e `docker logs extend-caddy`. Os registros ficam limitados a 30 MB por contêiner.
- **Reiniciar tudo:** `docker compose restart` (em `/opt/extend/infra/vps`). Se a VPS reiniciar, tudo sobe sozinho.
- **Refazer a VPS do zero:** a sessão do WhatsApp vai junto no backup cifrado (pasta `waha-sessions`). Restaure o volume `extend_waha_sessions` para não precisar ler o QR Code de novo.
- **Vigia:** se nenhuma cópia nova chegar ao Drive em 36 horas, o sistema avisa os administradores (job `backup-check`).
