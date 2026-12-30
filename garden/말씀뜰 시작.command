#!/bin/zsh
cd "${0:A:h}"
export PATH="/Applications/ChatGPT.app/Contents/Resources:$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH"
(sleep 1; open http://localhost:3873/) &
node server.cjs
