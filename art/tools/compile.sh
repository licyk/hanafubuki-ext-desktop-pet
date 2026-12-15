#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
UMAMO_JAR=${UMAMO_JAR:-toolchain/umamo-linux-x64-0.6.0.jar}
PSD2LIVE_JAR=${PSD2LIVE_JAR:-toolchain/PSD2Live-3.14.0-headless.jar}
KOTLINC=${KOTLINC:-kotlinc}
function download_tool {
    if [[ ! -f "$1" ]]; then
        mkdir -p "$(dirname "$1")"
        curl --fail --location --retry 3 "$2" -o "$1"
    fi
    echo "$3  $1" | sha256sum -c -
}
download_tool "$UMAMO_JAR" \
    https://github.com/umamoorg/umamo/releases/download/v0.6.0/umamo-linux-x64-0.6.0.jar \
    554f6f12ae5f0f1fa8596c0e1b812900e4840ab9b902b4a7f61807d03a03e204
download_tool "$PSD2LIVE_JAR" \
    https://github.com/tsunehimatoi/psd2live/releases/download/v3.14.0/PSD2Live-3.14.0-headless.jar \
    79788e2b9f2e4cd50dcd96a1dbd3e7488d7988f18154ab2b1689d8e60f92a71a
mkdir -p build
deps="$UMAMO_JAR:$PSD2LIVE_JAR"
"$KOTLINC" -jvm-target 25 -classpath "$deps" tools/*.kt -d build/export.jar
bun run draw
bun src/animation/export.ts
java -Djava.awt.headless=true -classpath "build/export.jar:$deps" ExportKt build ../model
cp build/Hana.cmo3 build/Hana.psd build/Hana.can3 .
