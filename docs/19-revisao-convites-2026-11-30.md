# Revisão do sistema e dos convites — 30/11/2026

## Falha confirmada no envio

Os logs do Supabase Auth registram duas falhas em `/invite`, às 16h18 (America/Sao_Paulo): o Titan rejeitou o remetente com `550 5.7.4`, informando SPF inválido. A autenticação SMTP passa; isso não comprova que o provedor aceita uma mensagem.

DNS autoritativo: `ns00222.hostgator.com.br` e `ns00223.hostgator.com.br`.

SPF encontrado nos dois servidores:

```text
v=spf1 a mx include:websitewelcome.com include:spf.titan.email ~all
```

A cadeia de `websitewelcome.com` contém vários includes, inclusive um registro com `ip4:206.188.219.143/32~all` sem espaço. A avaliação completa chega a 14 mecanismos que exigem consultas DNS, acima do limite de 10, e alcança o Titan somente depois de consumir 10. Apenas adicionar o Titan ao fim da política antiga não resolve.

**Pendente por solicitação do usuário:** corrigir o DNS na HostGator em outro momento. Não houve alteração no DNS nem reenvio dos convites.

Antes da mudança, conferir se algum formulário/site ainda envia pelo correio da hospedagem. Se todos os envios usam Titan, substituir o único registro SPF por:

```text
v=spf1 include:spf.titan.email ~all
```

Se a hospedagem ainda envia e-mails, obter dela a política específica do servidor e combinar em um único SPF válido, sem manter a cadeia defeituosa. Não criar um segundo registro SPF. Preservar MX, verificação da Meta e registros do site. Depois, conferir ambos os DNS autoritativos, a propagação e testar um convite para um destinatário autorizado, incluindo recebimento e aceite.

Referências: [configuração Titan](https://support.titan.email/hc/en-us/articles/360036853934-Setup-Titan-for-your-domain), [erros de rejeição Titan](https://support.titan.email/hc/en-us/articles/35174724822169-Understanding-Outgoing-Email-Reject-Codes).

## Alterações

- Convite personalizado: nome no assunto e na saudação, pessoa que convidou, função, e-mail e validade; texto específico para equipe ou área do cliente.
- Layout compartilhado dos e-mails: logo oficial, azul, detalhe dourado, botão amplo, cartão de acesso e adaptação para celular.
- Oito modelos de autenticação atualizados no Supabase e comparados com o código após a gravação.
- Cadastro público desabilitado no Supabase (`disable_signup: true`), conforme o requisito de acesso por convite. Confirmado também no endpoint de configurações do Auth. Login por e-mail continua habilitado.
- Envio e reenvio de equipe e portal usam a mesma tradução de erros. Falhas de SMTP orientam revisar envio/DNS; respostas privadas do provedor não são mostradas na tela. O Supabase nem sempre expõe a causa SMTP no erro retornado à aplicação: os logs continuam necessários para o diagnóstico.
- `scripts/configure-email.mjs` mantém o cadastro público fechado em futuras configurações.
- `node scripts/preview-email.mjs` gera demonstrações locais em `test-results/email-preview`, sem enviar mensagens nem criar contas.

## Verificação e limites

- 258 testes unitários passaram, incluindo nove casos de falha de convite.
- Prévia de equipe e cliente verificada em 800, 375 e 320 px, sem rolagem horizontal; imagens desktop e celular inspecionadas. Isso não substitui um teste de entrega no Gmail/Outlook.
- Checagem TypeScript passou; lint dos arquivos alterados passou. O lint geral mostrou um aviso anterior em um worktree dentro de `.claude`, sem erros.
- Build de produção e publicação na Vercel concluídos (`READY`), com o domínio `https://hub.agenciaextend.com.br` associado à nova versão. Login, recuperação de senha e logo responderam HTTP 200 depois da publicação.
- Nenhuma migration pendente.
- Rotinas do banco: 3.806 execuções de cron registradas como concluídas na janela consultada. Na retenção disponível de respostas HTTP, 535 chamadas retornaram 200 e duas expiraram na resolução DNS. Portanto, cron concluído não significa que toda chamada externa teve sucesso.
- Não foi realizada uma nova varredura funcional de todos os módulos, nem confirmado recebimento de e-mail enquanto o SPF permanece pendente.

### Verificação adicional na versão publicada

`e2e/49-convite-aceite.spec.ts` foi adicionado ao projeto e executado contra `https://hub.agenciaextend.com.br`: **2/2 testes passaram**, desktop e celular, em 31,7 segundos. O teste confirma:

- cadastro público desabilitado;
- perfil do convidado inativo antes do aceite;
- convite expirado sem formulário de criação de senha;
- convite válido com o e-mail correto e aceite obrigatório da política;
- criação de senha, ativação do perfil e entrada em `/inicio`;
- bloqueio do editor em Configurações › Usuários;
- impossibilidade de reutilizar o link depois do aceite.

Foram usadas contas temporárias com domínio reservado `.test`; conta e convite são removidos ao final. O convite deste teste é preparado pela API administrativa, portanto **o teste valida o aceite e as permissões, não o envio nem o recebimento do e-mail**. Os oito modelos remotos foram novamente comparados com o projeto e estão iguais. O SPF foi consultado novamente e continua pendente de correção.

## Para concluir a preparação operacional

1. Corrigir o SPF e validar convite, aceite e recuperação de senha com entrega real.
2. Conectar Google Ads/MCC e WhatsApp. Na consulta atual, só há uma conexão Meta/Ads ativa no banco.
3. Convidar e revisar os acessos das 17 pessoas do Trello ainda sem perfil associado.
4. Configurar monitoramento de erros e acompanhar falhas de DNS dos jobs; `SENTRY_DSN` não está configurado no ambiente local.
5. Separar desenvolvimento/testes de produção: atualmente compartilham o mesmo projeto Supabase. Validar a política de backup e restauração antes do uso definitivo.
6. Conferir com a equipe contratos, serviços/quantidades, responsáveis e fluxos importados do Trello. As pendências funcionais por integração continuam em `docs/06-decisoes-e-pendencias.md`.
