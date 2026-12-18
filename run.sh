#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

fail() {
  echo "ERROR: $*" >&2
  exit 1
}

require_cmd() {
  command -v "$1" >/dev/null 2>&1 || fail "$1 is not installed or not on PATH"
}

require_cmd node
require_cmd npm

node -e "
const [major] = process.versions.node.split('.').map(Number);
if (major < 20) {
  console.error('Node.js 20 or newer is required (found ' + process.versions.node + ')');
  process.exit(1);
}
" || fail "Node.js version check failed"

if [[ ! -d node_modules ]]; then
  echo "Installing dependencies (node_modules missing)..."
  npm install
fi

if [[ ! -f .env ]]; then
  if [[ -f .env.example ]]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
  else
    fail ".env is missing and .env.example was not found"
  fi
fi

mkdir -p data

echo "Validating environment configuration..."
npx tsx -e "import { env } from './src/infrastructure/config/index.ts'; console.log('Environment OK (PORT=' + env.PORT + ')');"

echo "Applying database migrations..."
npm run db:migrate

echo "Starting development server..."
exec npm run dev