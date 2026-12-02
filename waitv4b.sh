R=46734592327
for i in $(seq 1 19); do s=$(apicall github workflow_run_get owner=white1goblin repo=sam-render run_id=$R | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['status'],d['conclusion'])"); echo "$i $s"; case "$s" in completed*) bash /workspace/work/ghrender/fetch3.sh $R /workspace/shorts/door-swap/frames_v4; exit 0;; esac; sleep 58; done
echo notyet
