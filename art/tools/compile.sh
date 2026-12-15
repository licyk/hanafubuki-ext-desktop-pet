#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
UMAMO_JAR=${UMAMO_JAR:-toolchain/umamo-linux-x64-0.6.0.jar}
KOTLINC=${KOTLINC:-kotlinc}
if [[ ! -f "$UMAMO_JAR" ]]; then
    mkdir -p "$(dirname "$UMAMO_JAR")"
    curl --fail --location --retry 3 https://github.com/umamoorg/umamo/releases/download/v0.6.0/umamo-linux-x64-0.6.0.jar -o "$UMAMO_JAR"
fi
echo "554f6f12ae5f0f1fa8596c0e1b812900e4840ab9b902b4a7f61807d03a03e204  $UMAMO_JAR" | sha256sum -c -
mkdir -p build
"$KOTLINC" -jvm-target 21 -classpath "$UMAMO_JAR" tools/Export.kt -d build/export.jar
if [[ "${1:-}" != "--compile-only" ]]; then
    bun run draw
    java -Djava.awt.headless=true -classpath "build/export.jar:$UMAMO_JAR" ExportKt build ../model
    cp build/Hana.cmo3 build/Hana.psd .
fi
