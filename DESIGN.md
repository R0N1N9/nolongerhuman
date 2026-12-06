# No Longer Human: design

An interactive audiovisual piece that puts a person inside psychiatric medication harm for five
minutes: PSSD and bodily numbness, anhedonia, brain fog, severe insomnia, nervous system
dysregulation and akathisia, depersonalisation and derealisation, psychosis, and what all of it
does to a person's sense of self.

## Who it is for

People who have not lived this: partners, parents, friends, clinicians, researchers, journalists.
The people who have lived it are the authors, not the audience. The piece should leave a viewer
able to say "I believe you" and mean something specific by it.

## The central idea

Most of these injuries are subtractions. You can't film an absence. So the piece first gives the
viewer something, then takes it away while they are using it.

There is one image: a warm light in a living field of colour (the self, in a world). There is one
action: touch. In the first chapter every movement of the hand raises a ripple of light and a note
that rings into a reverberant room. The viewer learns this in thirty seconds and stops noticing it.
From then on the piece is the story of that one action failing in different ways:

| Chapter | Injury | What happens to the image | What happens to the sound | What happens to your touch |
|---|---|---|---|---|
| I Before | | Warm, flowing, saturated | Detuned chord, slow filter, long reverb | Ripple and a ringing note |
| II The "medicine" | | The light reshapes into a two-tone pill. Taken, it returns whole | A sub-bass impact and a shock wave through the field | You take it yourself |
| III Numb | PSSD, bodily numbness | The light turns to grey stone; its glow pulls in | Notes thin out | Ripples shrink to nothing; the note becomes a dull knock |
| IV Flat | Anhedonia | Colour and contrast drain | The same chord as bare sine waves, no room | Registers; means nothing |
| V Fog | Cognitive fog | Fine detail dissolves into haze | High frequencies close down | Words in the text go missing while you read |
| VI Night | Insomnia | Near-black, a red clock, night 41 then 112 | Mains hum, ticking, tinnitus, your own heart | |
| VII Wired | Dysregulation, akathisia | Tremor, thin jolts of light | Heart at 130, startle, electrical zaps | You are told to hold still; the cursor will not |
| VIII Glass | DP/DR | The world shrinks into a pane with a misaligned double; the light empties from the centre into a hollow ring, and stays one | Everything moves to another room | Your hand arrives late, and so does its sound |
| IX Signal | Psychosis | Colour returns; the field forms rings around you and looks back | Almost-words, off to one side | Text rewrites itself; random words glow with significance |
| X The room | Medical disbelief | Flat, grey, distant | Dry | The doctor's lines, in a colder typeface |
| XI What's left | Grief for the self | Black; an ember lights inside the ring | Slow heart | Total silence: no note, no knock |
| XII Witness | | Still dark. "Turn the lights back on?" Yes: everything returns at once, full colour, the ring refilled. No: it stays dark and the ember answers faintly | Touch stays silent until the answer, then fades back in. Yes: the song, whole, in major. No: open fifths | The viewer is given the choice the people this is about are not. Yes: "You can turn it back on. They can't." No: "They weren't asked." |

## Principles

1. **Subtraction over spectacle.** The frightening chapters (wired, signal) are short. The quiet ones
   (numb, flat, glass) carry the weight, because that is the proportion people describe.
2. **The viewer's own hand is the instrument.** Nothing is merely shown that could be done to them.
3. **One system.** A twelve-value symptom vector drives the shader, the synthesiser, the text and the
   cursor together, so the senses never disagree about what is happening.
4. **Plain first-person language.** Specific, unliterary, no metaphors a patient wouldn't use.
5. **The harm has two parts**: the injury, and being told it didn't happen. Chapter X is not optional.
6. **No false ending, no hopeless one.** There is no cure to show. The ending offers what is real:
   being believed, not being alone, and the fact that some people improve.

## Key

Everything stays in D major through the first five chapters, so Flat's "same notes" is true. The
fall starts at Night. From there each chapter takes one bright note from under the viewer's hand:
the third at Night, the sixth at Wired, the second at Glass, the fifth at Signal, and from Glass on
the notes drop an octave and drift out of tune. The song follows: minor at Night, flat-nine at
Glass, diminished at Signal. If the viewer turns the lights back on it returns to major; if not,
it ends on open fifths, neither major nor minor.

## Care

- Content note and a gentler mode before anything starts; gentler is preselected when the system
  asks for reduced motion.
- `Esc` leaves at any time to a still, silent room with grounding instructions.
- No full-field flashes. Jolts are thin lines; shake amplitude is small and capped; the master bus
  is compressed and tinnitus tones are kept very quiet.
- The closing screen says plainly that this is not an argument against medication, warns against
  stopping abruptly, and gives crisis and peer resources.
- Psychosis is shown from inside (certainty, significance, being addressed), not as horror imagery.

## 3D and VR

The start screen offers a second way in. It uses the same score, the same symptom vector and the
same sound, drawn by a second shader in which every pixel is a direction, so the field wraps the
whole sphere around the viewer.

- **Headset (WebXR).** The light hangs two metres ahead; the words hang below it. Point with a
  controller or hand, pull the trigger or pinch to go on. Taking the headset off lands in the
  quiet room.
- **Flat screen.** The view leans toward wherever the mouse goes.
- **Sound** is binaural in every mode. Whispers sit beside and behind the head, the door slams
  behind and to the left, each touch sounds from where the hand points, and turning the head
  turns the room.
- **Glass in a headset** collapses both eyes onto one viewpoint, so the world loses its depth and
  becomes a picture on a pane fixed to the face. Signal opens eyes on every side, including behind.
- Screen shake is reduced to 40% in a headset.

WebXR needs HTTPS and a top-level page, so the headset path needs the site hosted on its own
address. It has been exercised against a simulated headset only, not on a device.

## Architecture

No dependencies, no build step. Open `index.html` from any static server.

- `js/score.js`: the script. Chapters, lines, and the symptom vector each one sets. Edit this to
  change the piece; nothing else needs to know.
- `js/visual.js`: the flat renderer. One WebGL2 fragment shader; each symptom is a uniform.
- `js/space.js`: the surround renderer for 3D and WebXR, and the in-headset text.
- `js/audio.js`: Web Audio, fully synthesised. Reads the same vector every frame.
- `js/main.js`: runner, input, cursor, text effects, quiet room.

`?c=<chapter id>` starts at a chapter (`before rx numb flat fog night wired glass signal room left
witness`). `?gentle` preselects gentler mode.

## Plan

**Done (v0.2):** the full twelve-chapter arc in about five minutes, playable start to finish in a
browser. Every chapter lands with a sub-bass hit and a pressure wave.

**Next, in order of value:**

1. **Testimony.** Replace or interleave the written lines with recorded voices of people living
   with this, with consent. This is the single largest improvement available and the one only the
   community can supply.
2. **Review by people with lived experience** of each chapter, especially PSSD and akathisia. Cut
   whatever rings false.
3. **Sound.** A composed theme for chapter I, so chapter IV can play a real melody back dead.
   Binaural rendering for the whispers.
4. **Body.** Phone vibration on touch in chapter I that stops in chapter III. Optional breath or
   heart-rate input.
5. **Captions and a text-only path** for viewers who can't use the audio or the motion.
6. **Room-scale version.** One projector, four speakers, and a warm object to hold that goes cold.
   The same score file can drive it.
7. **Test and tune on real headsets**: frame rate, text placement, comfort. Then hand tracking with
   latency for chapter VIII, and a body that isn't quite yours.
