#!/usr/bin/env bash
# 빈 작업 폴더에 본보기 프로젝트(evals/fixture/bookshelf)를 그대로 옮긴다.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cp -R "$here/../fixture/bookshelf/." .
