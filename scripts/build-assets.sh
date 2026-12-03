#!/usr/bin/env bash
# Downloads product photos from evolarshop.nl and turns the AI clip into a WebP frame sequence.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p assets/img assets/frames tmp
for key in $(jq -r '.images | keys[]' scripts/assets.json); do
  url=$(jq -r ".images[\"$key\"]" scripts/assets.json)
  curl -fsSL -A "Mozilla/5.0" -o "tmp/$key" "$url"
  convert "tmp/$key" -resize '1400x1400>' "tmp/$key.png"
  cwebp -quiet -q 80 "tmp/$key.png" -o "assets/img/$key.webp"
done
video=$(jq -r '.video' scripts/assets.json)
if [ -n "$video" ]; then
  rm -f assets/frames/*.webp
  curl -fsSL -o tmp/clip.mp4 "$video"
  fps=$(jq -r '.fps // 24' scripts/assets.json)
  ffmpeg -loglevel error -i tmp/clip.mp4 -vf "fps=$fps,scale=1600:-2" -c:v libwebp -quality 78 assets/frames/f_%04d.webp
  ffmpeg -loglevel error -sseof -0.15 -i tmp/clip.mp4 -frames:v 1 -vf "scale=1200:-2" -c:v libwebp -quality 80 assets/img/hero-end.webp

  ls assets/frames/*.webp | wc -l > assets/frames/count.txt
fi
du -sh assets/* || true
rm -rf tmp
