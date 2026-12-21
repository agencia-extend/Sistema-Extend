#!/usr/bin/env bash
# Instala e sobe a produção da Extend numa VPS Ubuntu 22.04/24.04 limpa (docs/21).
# Uso, como root, dentro de /opt/extend/infra/vps:   bash setup.sh
set -euo pipefail
cd "$(dirname "$0")"

echo "== 1/5 Docker"
if ! command -v docker >/dev/null; then
  curl -fsSL https://get.docker.com | sh
fi
systemctl enable --now docker

echo "== 2/5 Firewall (só SSH, HTTP e HTTPS)"
if command -v ufw >/dev/null; then
  ufw allow OpenSSH >/dev/null
  ufw allow 80/tcp >/dev/null
  ufw allow 443/tcp >/dev/null
  ufw --force enable >/dev/null
fi

echo "== 3/5 Atualizações de segurança automáticas"
apt-get install -y unattended-upgrades >/dev/null 2>&1 || true

echo "== 4/5 Arquivo .env"
if [ ! -f .env ]; then
  cp .env.example .env
  chmod 600 .env
fi
if ! grep -q '^WAHA_API_KEY=.\+' .env; then
  KEY=$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=')
  HASH=$(printf '%s' "$KEY" | openssl dgst -sha512 -r | cut -d' ' -f1)
  sed -i "s|^WAHA_API_KEY=.*|WAHA_API_KEY=$KEY|; s|^WAHA_API_KEY_HASH=.*|WAHA_API_KEY_HASH=sha512:$HASH|" .env
  echo "Chave nova do WhatsApp gerada em .env (WAHA_API_KEY)."
fi
for v in WAHA_DOMAIN NEXT_PUBLIC_SUPABASE_URL SUPABASE_SECRET_KEY SUPABASE_DB_URL TOKEN_ENCRYPTION_KEY GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET BACKUP_ENCRYPTION_KEY; do
  if ! grep -q "^$v=.\+" .env; then
    echo "Falta preencher $v em $(pwd)/.env. Preencha e rode de novo."
    exit 1
  fi
done

echo "== 5/5 Subindo WhatsApp, HTTPS e backup"
docker compose up -d --build
sleep 5
docker compose ps
DOMAIN=$(grep '^WAHA_DOMAIN=' .env | cut -d= -f2)
echo
echo "Pronto. Confira:"
echo "  curl -s -o /dev/null -w '%{http_code}\n' https://$DOMAIN/api/sessions   → 401 (sem a chave) é o esperado"
echo "  docker logs extend-backup   → 'ok banco', 'ok arquivos' e 'ok Drive'"
echo "Depois siga o passo 'Virar a chave' do docs/21-vps.md (Vercel + Configurações › WhatsApp)."
