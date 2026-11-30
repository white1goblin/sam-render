#!/bin/bash
# wait for GH run, then pull frame artifacts into sam-3d/frames
RUN=$1; END=$(( $(date +%s) + ${2:-1100} ))
while [ $(date +%s) -lt $END ]; do
  S=$(apicall github workflow_run_get owner=white1goblin repo=sam-render run_id=$RUN | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['status'],d['conclusion'])")
  [ "${S%% *}" = completed ] && break; sleep 60
done
echo "run: $S"
apicall github workflow_run_jobs_list owner=white1goblin repo=sam-render run_id=$RUN per_page=30 | python3 -c "import sys,json;d=json.load(sys.stdin);[print(j['name'],j['status'],j['conclusion']) for j in d['jobs']]"
mkdir -p /tmp/gh_$RUN && cd /tmp/gh_$RUN
apicall github workflow_run_artifacts_list owner=white1goblin repo=sam-render run_id=$RUN | python3 -c "import sys,json;[print(a['id'],a['name']) for a in json.load(sys.stdin)['artifacts']]" > arts.txt
while read id name; do
  curl -sL -o $name.zip https://api.github.com/repos/white1goblin/sam-render/actions/artifacts/$id/zip && unzip -oq $name.zip -d frames && rm $name.zip
done < arts.txt
N=0; for f in frames/f*.jpg; do b=$(basename $f); [ -s /workspace/reachmora-videos/sam-3d/frames/$b ] || { cp $f /workspace/reachmora-videos/sam-3d/frames/$b && N=$((N+1)); }; done
echo "artifacts: $(wc -l < arts.txt), new frames copied: $N"
echo "total now: $(ls /workspace/reachmora-videos/sam-3d/frames | wc -l)"
