#!/bin/sh
# dev/film.sh <place> <out> <loud|quiet> <lantern> "<parts>" <every> [cam] : one of Duet's puzzles, played by the scripted pair in the real page, as contact sheets in out/
ROOT=/tmp/un-$2 EXTRA=dev/duofilm.js ROLE=$3 CHECK=$4 PARTS="$5" EVERY=$6 COLS=${COLS:-5} OUT=$2 CAM=$7 timeout 115 node dev/play.mjs dev/s/duofilm.mjs ${SIZE:-480x300} "duet&ui&place=$1&q=mid" 2>&1 | tail -8
