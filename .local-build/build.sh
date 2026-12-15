#!/bin/sh
# Build the site locally without Xcode tools. Usage: .local-build/build.sh [serve]
cd "$(dirname "$0")/.." || exit 1
export BUNDLE_GEMFILE="$PWD/.local-build/Gemfile" BUNDLE_PATH="$PWD/vendor/bundle"
MM="$HOME/.local/bin/micromamba run -n jekyll"
$MM bundle check >/dev/null 2>&1 || $MM bundle install || exit 1
if [ "$1" = "serve" ]; then
  if lsof -nP -iTCP:4001 -sTCP:LISTEN >/dev/null 2>&1; then
    echo "A server is already running on port 4001: http://127.0.0.1:4001/bund/"
    echo "It rebuilds pages automatically. To restart it, press Ctrl+C in its terminal first."
    exit 1
  fi
  exec $MM bundle exec jekyll serve --port 4001
else
  exec $MM bundle exec jekyll build
fi
