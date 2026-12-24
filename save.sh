#!/bin/sh
# copies the source to the project folder (no node_modules, no generated pngs)
cd "$(dirname "$0")" && mkdir -p /mnt/project-files/unstruck && tar cf - --exclude=./.git --exclude=./node_modules --exclude=./out --exclude='./assets/tex_*' --exclude=./dist --exclude=./xfer . | tar xf - -C /mnt/project-files/unstruck/ --no-same-owner 2>&1 | grep -v "Cannot change" ; echo saved
