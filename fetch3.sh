#!/bin/bash
# Per-artifact fetch: download one zip, unzip, copy frames missing in workspace, delete. Keeps /tmp small.
RUN=$1; D=${2:-/workspace/reachmora-videos/sam-3d/frames}; mkdir -p $D; T=/tmp/gf_$RUN; mkdir -p $T; cd $T
apicall github workflow_run_artifacts_list owner=white1goblin repo=sam-render run_id=$RUN per_page=50 | python3 -c "import sys,json;[print(a['id'],a['name']) for a in json.load(sys.stdin)['artifacts']]" > arts.txt
while read id name; do
  [ -f done_$name ] && continue
  rm -rf x; mkdir x
  curl -sL -o a.zip https://api.github.com/repos/white1goblin/sam-render/actions/artifacts/$id/zip && unzip -oq a.zip -d x && rm -f a.zip
  bad=0; for f in x/f*.jpg; do b=$(basename $f); [ -s $D/$b ] || cp $f $D/$b 2>/dev/null || bad=$((bad+1)); done
  rm -rf x; [ $bad -eq 0 ] && touch done_$name; echo "$name bad=$bad"
done < arts.txt
echo "total now: $(ls $D | wc -l)"
