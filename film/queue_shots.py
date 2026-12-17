#!/usr/bin/env python3
"""Queue every shot in shots.json into a running ComfyUI, one clip per shot.

Works with any video workflow (LTX, Wan, Hunyuan...) that you have already got
working by hand. Export it with "Export (API)" in ComfyUI, then tell this script
which node holds which input.

    python queue_shots.py workflow_api.json --list-nodes
    python queue_shots.py workflow_api.json --positive 6 --negative 7 \
        --seed 3 --save 9 [--frames 55] [--fps 24] [--image 52] [--only 01,02,13]
    python queue_shots.py workflow_api.json ... --dry-run    # writes per-shot JSON only

--frames   node that holds the clip length (EmptyLatentVideo, WanImageToVideo, ...)
--image    LoadImage node for image-to-video: uses stills/<shot id>.png if it exists
Standard library only. ComfyUI must be running (default http://127.0.0.1:8188).
"""
import argparse, copy, json, os, random, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))

def set_input(wf, node, keys, value):
    inputs = wf[node]["inputs"]
    for k in keys:
        if k in inputs and not isinstance(inputs[k], list):
            inputs[k] = value
            return True
    return False

def build_prompt(data, shot):
    act = data["acts"][shot["act"]]
    text = shot["prompt"].replace("{character}", data["character"])
    return f"{text}. {act['look']}. {data['style']}"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("workflow")
    ap.add_argument("--shots", default=os.path.join(HERE, "shots.json"))
    ap.add_argument("--list-nodes", action="store_true")
    ap.add_argument("--positive"); ap.add_argument("--negative")
    ap.add_argument("--seed"); ap.add_argument("--save")
    ap.add_argument("--frames"); ap.add_argument("--image")
    ap.add_argument("--fps", type=int, default=None)
    ap.add_argument("--only", default="")
    ap.add_argument("--server", default="http://127.0.0.1:8188")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    wf = json.load(open(a.workflow, encoding="utf-8"))
    if a.list_nodes:
        for nid, n in sorted(wf.items(), key=lambda x: int(x[0]) if x[0].isdigit() else 0):
            title = n.get("_meta", {}).get("title", "")
            scal = {k: v for k, v in n["inputs"].items() if not isinstance(v, list)}
            print(f"{nid:>5}  {n['class_type']:<28} {title:<24} {json.dumps(scal)[:90]}")
        return
    if not a.positive:
        sys.exit("Pass --positive (run --list-nodes to find the node ids).")

    data = json.load(open(a.shots, encoding="utf-8"))
    fps = a.fps or data.get("fps", 24)
    only = {s.strip() for s in a.only.split(",") if s.strip()}
    out_dir = os.path.join(HERE, "queued"); os.makedirs(out_dir, exist_ok=True)

    for shot in data["shots"]:
        if only and shot["id"] not in only:
            continue
        if not shot["prompt"]:
            print(f"shot {shot['id']}: title card, skipped"); continue
        w = copy.deepcopy(wf)
        set_input(w, a.positive, ["text", "prompt", "positive"], build_prompt(data, shot))
        if a.negative:
            set_input(w, a.negative, ["text", "prompt", "negative"], data["negative"])
        if a.seed:
            set_input(w, a.seed, ["seed", "noise_seed"], random.randint(0, 2**32 - 1))
        if a.save:
            set_input(w, a.save, ["filename_prefix"], f"its_just_a_pill/shot_{shot['id']}")
        if a.frames:
            # most video models want 8n+1 or 4n+1 frames; 8n+1 satisfies both
            n = int(shot["seconds"] * fps) // 8 * 8 + 1
            set_input(w, a.frames, ["length", "num_frames", "frames", "video_frames"], n)
        if a.image:
            still = os.path.join(HERE, "stills", f"{shot['id']}.png")
            if os.path.exists(still):
                set_input(w, a.image, ["image"], os.path.basename(still))
                print(f"  (copy {still} into ComfyUI/input/ first)")
        path = os.path.join(out_dir, f"shot_{shot['id']}.json")
        json.dump(w, open(path, "w", encoding="utf-8"), indent=1)
        if a.dry_run:
            print(f"shot {shot['id']}: wrote {path}"); continue
        req = urllib.request.Request(a.server + "/prompt",
            data=json.dumps({"prompt": w}).encode(), headers={"Content-Type": "application/json"})
        try:
            r = json.load(urllib.request.urlopen(req))
            print(f"shot {shot['id']}: queued {r.get('prompt_id')}")
        except Exception as e:
            sys.exit(f"shot {shot['id']}: ComfyUI refused or is not running: {e}")

if __name__ == "__main__":
    main()
