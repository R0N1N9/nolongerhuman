# It's just a pill: short film kit

Draft 1, 2026-12-17. Storyboard doc: https://claude.ai/artifact/Pc6xL9i2cyi9zViK4T5tzi

| File | What it is |
|---|---|
| `shots.json` | The one source of truth: 30 shots with AI prompt, voiceover, and real-life capture notes. Edit this. |
| `shots.csv` | The same shots as a spreadsheet, with full prompts, for the shoot or the edit. |
| `queue_shots.py` | Sends every shot to a running ComfyUI as one clip each. |

## Generating the shots in ComfyUI

1. Open a video workflow that already works for you (LTX-2.5 or Wan 2.2 templates are a good start).
2. Turn on dev mode options if needed, then Workflow > Export (API). Save as `workflow_api.json`.
3. Find the node ids: `python queue_shots.py workflow_api.json --list-nodes`
4. Queue everything (ComfyUI running):

        python queue_shots.py workflow_api.json --positive 6 --negative 7 --seed 3 --save 9 --frames 8

   `--only 01,04,13` renders just some shots. `--dry-run` writes the filled workflows to `queued/` without sending.
5. Clips land in `ComfyUI/output/its_just_a_pill/shot_NN_*.mp4`, numbered in edit order.

Keep the face consistent: replace `character` in `shots.json` with a description of you, or better,
make one still of each shot with your face, save as `stills/NN.png`, and use an image-to-video
workflow with `--image <LoadImage node id>`.

## Editing

Drop clips into the timeline in id order. Title cards (shot 09) and on-screen lines are in the `words`
column. As real footage comes in, replace the AI clip of the same number.
