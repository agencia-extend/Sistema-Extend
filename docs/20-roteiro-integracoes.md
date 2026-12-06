# 20 — Roteiro das integrações (06/12/2026)

Levantamento feito no sistema, no banco e direto nas APIs. O código de todas as integrações está pronto e testado;
o que falta é conectar as contas da Extend. Faça na ordem: cada passo destrava o seguinte.

## Situação em 06/12/2026

| Conexão | Estado | O que destrava |
|---|---|---|
| Meta da agência (usuário do sistema "Sistema-Extend") | Ativa, token sem vencimento. Vê **5 contas** de anúncio (EXTEND 01/02/03, HG BRASIL, luz da meia noite) e **2 páginas** (Agência Extend e Gastrô, com Instagram). Falta `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`. | Números, alertas, relatórios, ajustes e criação de campanha (já funcionam); publicar posts (falta) |
| Contas de anúncio dos clientes | **24 clientes ativos com tráfego**; cada um tem a própria estrutura (BM, Facebook, Instagram, Google Ads) | Conectar cada cliente pela aba Tráfego › Conexões do cliente (abaixo) |
| Google Ads (MCC) | Não conectada | Números do Google, palavras-chave, termos, sugestões e ajustes |
| Google Drive (Gmail da agência) | Não conectado | Pastas por cliente e envio de vídeos/artes pelo card |
| Google Agenda (cada pessoa) | Ninguém conectou | Eventos do Google na Agenda; reuniões e eventos do sistema na agenda de cada um |
| WhatsApp | Conectado (número pessoal do Henrique, para testes) | Relatórios nos grupos dos clientes, alertas, Atendimento |

## Estrutura de cada cliente (decisão de 06/12/2026)

Os clientes **não** ficam no BM da Extend: cada um tem o próprio BM, Facebook, Instagram e Google Ads. O sistema
conecta a estrutura de cada cliente, separada, na **aba Tráfego do cliente › Conexões do cliente**:

- **Facebook e Instagram** e **Google Ads**, cada um com dois caminhos: **Gerar link para o cliente** (o cliente abre
  no celular, sem login, e autoriza; vale 7 dias e uma autorização; enviar pelo WhatsApp) ou **Conectar agora** (o
  gestor entra com a conta do cliente neste navegador).
- As contas de anúncio, páginas e Instagram encontrados já ficam ligados ao cliente; o gestor escolhe quais entram
  ("Entra no sistema"). Daí em diante números, alertas, relatórios, ajustes, criação de campanha (Meta), palavras-chave
  e sugestões (Google) e publicações funcionam como nas contas da agência, com o histórico de quem alterou.
- Quando a conexão de um cliente cai ou vai vencer, a equipe de tráfego do cliente recebe aviso com o link da aba.
- **Meta:** até a análise do app ser aprovada (`docs/11`), só conecta quem estiver em developers.facebook.com › app
  "Sistema Extend" › Funções do app › **Testadores**. Depois da aprovação (e da verificação da empresa), qualquer cliente.
- **Google:** o app precisa estar **Em produção** (item 1 da seção Google). Até a verificação aparece "app não
  verificado" (Avançado › Acessar). O Google Ads API precisa do acesso **Basic** para contas fora da conta de teste.

A conexão da Meta da agência (usuário do sistema, abaixo) fica só para as contas da própria Extend.

## Meta (Facebook e Instagram)

1. **business.facebook.com › Configurações do negócio › Usuários › Usuários do sistema › Sistema-Extend › Atribuir ativos**
   - **Contas de anúncio:** todas as contas dos clientes que já estão compartilhadas com o BM da Extend, com "Gerenciar campanhas".
   - **Páginas:** as páginas dos clientes (controle total).
   - **Contas do Instagram:** as dos clientes.
2. **Gerar novo token** (mesmo usuário do sistema), app "Sistema Extend", validade **Nunca**, marcando: `ads_read`, `ads_management`, `business_management`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`. Não cole o token em chat.
3. **Sistema › Configurações › Integrações › Meta › Trocar pelo token do usuário do sistema**: colar e salvar.
4. **Integrações › Buscar contas de novo**; ligar cada conta ao cliente (coluna Cliente) e cada página/Instagram em "Páginas e Instagram".
5. **Conferir:** em Integrações, "O que está liberado" mostra tudo "Liberado"; em Anúncios › Contas aparecem as contas com o cliente; em Publicações, os perfis dos clientes aparecem para programar.
6. **Clientes (estrutura própria):** aba Tráfego do cliente › Conexões do cliente (link para o cliente autorizar). Para quem não tem função no app, só depois da **análise do app** (`docs/11`, "o que mudou em 06/12/2026").

## Google

1. **Google Cloud › Google Auth Platform › Público (Audience) › Status de publicação:** precisa estar **Em produção**. Em "Teste", toda conexão do Google cai sozinha em 7 dias. Clique em **Publicar app** (não precisa esperar a verificação para funcionar; aparece "app não verificado" ao conectar).
2. **Escopos (Data Access):** `adwords`, `calendar.events`, `drive.file`, `openid`, `email` (feito em 06/12).
3. **Google Ads:** Integrações › Google Ads › Continuar com o Google, com a conta que administra a MCC (código de 2 etapas). Depois, ligar as contas aos clientes.
   - **Conferir:** Anúncios › Contas mostra as contas do Google; Anúncios › Palavras-chave (Google) traz palavras e termos; "Sincronizar agora" traz os números.
   - Se aparecer "nível de teste da Google Ads API": pedir o acesso Basic no Google Cloud (Google Ads API Center).
4. **Drive:** Integrações › Google Drive da agência › Continuar com o Google, com o Gmail da agência; depois "Criar pastas dos clientes ativos".
   - **Conferir:** a pasta "Sistema Extend" aparece no Drive; no card de uma demanda, "Enviar para o Drive" sobe um arquivo de teste.
5. **Agenda:** cada pessoa, em Meu perfil › Conexões › Continuar com o Google.
   - **Conferir:** os eventos do Google aparecem na Agenda do sistema (azul, "Google Agenda").

## WhatsApp

- Antes de ligar grupos de clientes, trocar o número pessoal pelo da Extend (Configurações › WhatsApp › Desconectar e ler o QR Code com o celular da Extend).
- Anúncios › Relatórios: ligar o grupo de cada cliente. Sem grupo, o relatório do cliente não sai.
