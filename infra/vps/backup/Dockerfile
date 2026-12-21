# Backup da Extend na VPS: Node + pg_dump 17 (mesma versão maior do Supabase) + cron.
FROM node:22.14.0-alpine3.21
RUN apk add --no-cache postgresql17-client tar tzdata
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY crontab /etc/crontabs/root
# O script vem do repositório (volume ../../scripts → /app/scripts), assim uma atualização não precisa de imagem nova.
# Na subida roda um backup para conferir que está tudo certo; depois o cron cuida do resto.
CMD ["sh", "-c", "node /app/scripts/backup-db.mjs || true; exec crond -f -l 8"]
