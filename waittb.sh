#!/bin/bash
# waittb.sh RUN DEST : wait for the run (max ~19 min), then fetch every artifact's frames into DEST
R=$1; D=$2; mkdir -p $D; A="https://api.github.com/repos/white1goblin/sam-render"
for i in $(seq 1 19); do s=$(curl -s --cacert $SSL_CERT_FILE $A/actions/runs/$R | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['status'],d['conclusion'])"); echo "$i $s"; case "$s" in completed*) break;; esac; sleep 58; done
T=/tmp/gw_$R; mkdir -p $T; cd $T
curl -s --cacert $SSL_CERT_FILE "$A/actions/runs/$R/artifacts?per_page=50" | python3 -c "import sys,json;[print(a['id'],a['name']) for a in json.load(sys.stdin)['artifacts']]" > arts.txt
while read id name; do [ -f done_$name ] && continue; rm -rf x; mkdir x
  curl -sL --cacert $SSL_CERT_FILE -o a.zip $A/actions/artifacts/$id/zip && unzip -oq a.zip -d x && rm -f a.zip
  cp x/*.jpg $D/ 2>/dev/null; touch done_$name; done < arts.txt
echo "frames: $(ls $D | wc -l)"
