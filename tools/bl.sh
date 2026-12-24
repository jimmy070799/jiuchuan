#!/bin/sh
# Rebuild models: tools/bl.sh chars|beasts|world
cd "$(dirname "$0")" && exec nice -n 10 /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P build_$1.py
