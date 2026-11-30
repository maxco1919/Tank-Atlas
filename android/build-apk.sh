#!/usr/bin/env bash
# 坦克图鉴 — 不依赖 Gradle 的 Android 构建脚本
#
# 依赖：JDK 17 + Android SDK（build-tools;34.0.0、platforms;android-34）
# 工具链默认复用同级工作区的 .tools，可通过 TANKATLAS_TOOLS 覆盖。
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

DEFAULT_TOOLS=""
if [ -d "$SCRIPT_DIR/../../../2026-11-29-02-03-26/.tools" ]; then
  DEFAULT_TOOLS="$(cd "$SCRIPT_DIR/../../../2026-11-29-02-03-26/.tools" && pwd)"
fi
TOOLS="${TANKATLAS_TOOLS:-$DEFAULT_TOOLS}"
if [ -z "$TOOLS" ] || [ ! -d "$TOOLS" ]; then
  echo "找不到 Android 工具链，请设置 TANKATLAS_TOOLS 指向含 jdk-17.0.2 与 sdk 的目录。"
  exit 1
fi
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$TOOLS/sdk}}"
[ -n "${JAVA_HOME:-}" ] || export JAVA_HOME="$TOOLS/jdk-17.0.2"

case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*|Windows_NT) EXE=".exe"; BAT=".bat" ;;
  *) EXE=""; BAT="" ;;
esac

BT="$SDK/build-tools/34.0.0"
ANDROID_JAR="$SDK/platforms/android-34/android.jar"
JAVA="$JAVA_HOME/bin/java$EXE"
JAVAC="$JAVA_HOME/bin/javac$EXE"
KEYTOOL="$JAVA_HOME/bin/keytool$EXE"
AAPT2="$BT/aapt2$EXE"
D8="$BT/d8$BAT"
ZIPALIGN="$BT/zipalign$EXE"
APKSIGNER="$BT/apksigner$BAT"

PY=""
for c in python3 python; do
  if command -v "$c" > /dev/null 2>&1; then PY="$c"; break; fi
done

OUT="build"
KS="debug.keystore"
APK_NAME="坦克图鉴.apk"

if [ ! -f version.txt ]; then
  echo "缺少 version.txt（第一行 versionCode，第二行 versionName）"
  exit 1
fi
VERSION_CODE="$(sed -n '1p' version.txt | tr -d '[:space:]')"
VERSION_NAME="$(sed -n '2p' version.txt | tr -d '[:space:]')"
if [ -z "$VERSION_CODE" ] || [ -z "$VERSION_NAME" ]; then
  echo "version.txt 格式不对"
  exit 1
fi

echo "== 环境检查 =="
missing=""
for f in "$JAVA" "$JAVAC" "$AAPT2" "$ANDROID_JAR"; do
  [ -e "$f" ] || missing="$missing\n    $f"
done
[ -n "$PY" ] || missing="$missing\n    python（用于写入 dex 与 assets）"
if [ -n "$missing" ]; then
  echo -e "缺少以下依赖：$missing"
  exit 1
fi
echo "  JDK  : $JAVA_HOME"
echo "  SDK  : $SDK"

if [ "${SKIP_WEB_BUILD:-0}" != "1" ]; then
  echo "== 0/7 构建网页 =="
  (cd "$SCRIPT_DIR/.." && npm run build)
fi

echo "== 1/7 同步网页资源 =="
rm -rf assets/www
mkdir -p assets/www
cp -R ../dist/. assets/www/
echo "  $(find assets/www -type f | wc -l) 个文件"

echo "== 2/7 清理 =="
rm -rf "$OUT"
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex"

echo "== 3/7 编译资源 (aapt2) =="
"$AAPT2" compile --dir res -o "$OUT/res.zip"
"$AAPT2" link \
  -o "$OUT/app-unsigned.apk" \
  -I "$ANDROID_JAR" \
  --manifest AndroidManifest.xml \
  -R "$OUT/res.zip" \
  --java "$OUT/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 34 \
  --version-code "$VERSION_CODE" \
  --version-name "$VERSION_NAME" \
  --auto-add-overlay

echo "== 4/7 编译 Java =="
find src "$OUT/gen" -name "*.java" > "$OUT/sources.txt"
"$JAVAC" \
  -source 11 -target 11 -encoding UTF-8 -nowarn -Xlint:-options \
  -classpath "$ANDROID_JAR" \
  -d "$OUT/classes" \
  @"$OUT/sources.txt"

echo "== 5/7 生成 dex (d8) =="
find "$OUT/classes" -name "*.class" > "$OUT/classes.txt"
"$D8" --release --min-api 24 --lib "$ANDROID_JAR" \
  --output "$OUT/dex" @"$OUT/classes.txt"

echo "== 6/7 写入 dex 与 assets，并对齐 =="
"$PY" - "$OUT" <<'PY'
import os, sys, zipfile
out = sys.argv[1]
apk = os.path.join(out, "app-unsigned.apk")
dex = os.path.join(out, "dex", "classes.dex")
count = 0
with zipfile.ZipFile(apk, "a", zipfile.ZIP_DEFLATED) as z:
    z.write(dex, "classes.dex")
    for root, _, files in os.walk("assets"):
        for f in files:
            full = os.path.join(root, f)
            z.write(full, full.replace(os.sep, "/"))
            count += 1
print("  dex:", os.path.getsize(dex), "bytes, assets:", count, "个文件")
PY
"$ZIPALIGN" -f -p 4 "$OUT/app-unsigned.apk" "$OUT/app-aligned.apk"

echo "== 7/7 签名 =="
if [ ! -f "$KS" ]; then
  "$KEYTOOL" -genkeypair -v \
    -keystore "$KS" -alias tankatlas \
    -storepass android -keypass android \
    -keyalg RSA -keysize 2048 -validity 10950 \
    -dname "CN=TankAtlas, OU=Personal, O=TankAtlas, L=Beijing, C=CN" > /dev/null 2>&1
  echo "  已生成本地签名证书 debug.keystore（仅本机，不入库）"
fi

mkdir -p ../dist
"$APKSIGNER" sign \
  --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --v1-signing-enabled true --v2-signing-enabled true \
  --out "../dist/$APK_NAME" \
  "$OUT/app-aligned.apk"

echo "== 校验 =="
"$APKSIGNER" verify --print-certs "../dist/$APK_NAME" | head -4
"$AAPT2" dump badging "../dist/$APK_NAME" | head -6

ls -lh "../dist/$APK_NAME"
echo "完成"
