#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ ! -d node_modules ]]; then
  npm install
fi

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "已根据 .env.example 生成 .env。默认管理员密码是 nansha-admin，对外使用前请修改。"
fi

npm run dev
