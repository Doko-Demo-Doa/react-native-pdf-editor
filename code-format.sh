#!/usr/bin/env bash
# Formats hand-written native source across library packages — C++ via
# clang-format (config at .clang-format) and Kotlin via ktfmt. Deliberately
# scoped to handwritten directories: nitrogen/generated is generated code and
# must not be reformatted, and TS/JS formatting is `pnpm format` (oxfmt).
#
# Avoids bash 4+ builtins (mapfile/readarray) — macOS ships bash 3.2.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

CPP_DIRS=(
  "packages/react-native-pdf-editor/cpp"
  "packages/nitro-ui-pdf-editor/ios/cpp"
)
KT_DIRS=(
  "packages/react-native-pdf-editor/android/src"
  "packages/nitro-ui-pdf-editor/android/src"
)

CHECK_ONLY=false
if [[ "${1:-}" == "--check" ]]; then
  CHECK_ONLY=true
fi

echo "==> Formatting C++ (clang-format) in ${CPP_DIRS[*]}"
if ! command -v clang-format >/dev/null 2>&1; then
  echo "error: clang-format not found. Install it (e.g. \`brew install clang-format\`) and re-run." >&2
  exit 1
fi

if [[ "$CHECK_ONLY" == true ]]; then
  find "${CPP_DIRS[@]}" -type f \( -name "*.hpp" -o -name "*.cpp" \) -print0 | xargs -0 clang-format --dry-run --Werror
else
  find "${CPP_DIRS[@]}" -type f \( -name "*.hpp" -o -name "*.cpp" \) -print0 | xargs -0 clang-format -i
fi

echo "==> Formatting Kotlin (ktfmt) in ${KT_DIRS[*]}"
if ! command -v ktfmt >/dev/null 2>&1; then
  echo "error: ktfmt not found. Install it (e.g. \`brew install ktfmt\`) and re-run." >&2
  exit 1
fi

if [[ "$CHECK_ONLY" == true ]]; then
  find "${KT_DIRS[@]}" -type f -name "*.kt" -print0 |
    xargs -0 ktfmt --google-style --dry-run --set-exit-if-changed --quiet
else
  find "${KT_DIRS[@]}" -type f -name "*.kt" -print0 | xargs -0 ktfmt --google-style
fi

echo "==> Done"
