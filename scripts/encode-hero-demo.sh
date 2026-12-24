#!/usr/bin/env bash
# Encodes the Remotion master into the web copies the hero <video> uses, plus
# the poster shown before the first frame decodes.
#
#   usage: bash scripts/encode-hero-demo.sh path-to-master.mp4 [name]
#
# demo.mp4        2560x1440 at 60 fps, for laptops, desktops and TVs
# demo-1080.mp4   1920x1080 at 60 fps, for phones, and for every screen whose
#                 decoder stops below 1440p at 60 fps (many TVs). A phone shows
#                 the frame at most 1300 real pixels wide, so nothing is lost.
#
# H.264 only, deliberately: it is the one codec with hardware decoding on every
# phone and laptop. No audio track at all: the film is silent, and a missing
# track is one less thing for iOS autoplay to object to.
#
# The master comes out of Remotion as full range with a BT.601 matrix tag.
# Browsers ignore the full-range flag on H.264 and would push the light page
# background into clipped white, so the web copies are converted to what every
# decoder assumes, BT.709 limited range, and tagged as such.
set -euo pipefail

SRC="${1:?give the master file}"
NAME="${2:-demo}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/hero"
[ -f "$SRC" ] || { echo "master not found: $SRC" >&2; exit 1; }
mkdir -p "$OUT"

# zscale, not scale: swscale's shortcut for this step turned the page green and
# three shades darker.
COLOUR="matrixin=470bg:rangein=full:matrix=709:range=limited:primariesin=709:transferin=709:primaries=709:transfer=709"

encode() { # file, size, level, crf, maxrate
  ffmpeg -y -hide_banner -loglevel error -i "$SRC" \
    -vf "zscale=w=${2%:*}:h=${2#*:}:filter=lanczos:$COLOUR" \
    -c:v libx264 -profile:v high -level "$3" -preset slow -tune animation -crf "$4" \
    -maxrate "$5" -bufsize "$6" \
    -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -x264-params "colorprim=bt709:transfer=bt709:colormatrix=bt709:fullrange=off" \
    -g 120 -keyint_min 60 -movflags +faststart -an "$OUT/$1"
}

encode "$NAME.mp4" 2560:1440 5.1 25 10M 12M &
encode "$NAME-1080.mp4" 1920:1080 4.2 25 6M 8M &
wait

ffmpeg -y -hide_banner -loglevel error -i "$SRC" -frames:v 1 \
  -c:v libwebp -quality 84 "$OUT/$NAME-poster.webp"

ls -lh "$OUT/$NAME".mp4 "$OUT/$NAME"-*
