// The score. Each chapter sets the full symptom vector; lines may nudge it.
// Symptom vector (all 0..1):
//   warm    the world answers you: colour, resonance, touch
//   numb    touch stops producing response (PSSD, bodily numbness)
//   flat    feeling drained from perception (anhedonia)
//   fog     detail and words go missing (cognitive fog)
//   night   the dark that doesn't end (insomnia)
//   wired   a nervous system with no thermostat (dysregulation, akathisia)
//   glass   the world recedes behind a pane; your hand lags (DP/DR)
//   signal  meaning returns in the wrong places (psychosis)
//   grief   what is left
//   ember   the part that stays lit
//
// Line fields: t text (*word* = emphasis) · set vector nudges · cue sound/visual event
//   wait 'touch' | 'take' | 'hold' · alt [variants the line rewrites itself into]
//   voice 'doctor' · clock [time, night]

const v = (o) => ({ warm: 0, numb: 0, flat: 0, fog: 0, night: 0, wired: 0, glass: 0, signal: 0, grief: 0, ember: 0, ...o });

export const CHAPTERS = [
  {
    id: 'before', n: 'I', title: 'Before', set: v({ warm: 1 }),
    lines: [
      { t: 'This is before.' },
      { t: 'Move. Touch something.', wait: 'touch' },
      { t: 'Everything answers you. You never noticed, because it always had.' },
      { t: 'A song could raise the hair on your arms. A hand on your back could change the whole day.' },
      { t: 'Remember this. Later you will be asked to prove it existed.' },
    ],
  },
  {
    id: 'rx', n: 'II', title: 'The prescription', set: v({ warm: 0.85 }),
    lines: [
      { t: 'You were struggling, and you asked for help. That part was brave.' },
      { t: 'Fifteen minutes. A prescription.', },
      { t: '“Side effects are usually mild and tend to pass.”', voice: 'doctor' },
      { t: 'Nobody says the word *permanent*. Nobody told them either.' },
      { t: 'You take it. Of course you take it.', wait: 'take' },
    ],
  },
  {
    id: 'numb', n: 'III', title: 'Numb', set: v({ warm: 0.7, numb: 0.25 }),
    lines: [
      { t: 'It starts in the body. For some, within days.' },
      { t: 'Something goes quiet below the waist, like a limb that has fallen asleep. Except it doesn’t wake.', set: { numb: 0.5 } },
      { t: 'Touch something.', wait: 'touch', set: { numb: 0.8, warm: 0.6 } },
      { t: 'Your skin still reports pressure. Temperature. Location. It no longer reports *you*.', set: { numb: 0.95 } },
      { t: 'Desire isn’t blocked. It’s absent. The room it lived in has no door now.', set: { numb: 1 } },
      { t: 'So you stop the drug, and you wait for it to come back.' },
      { t: 'It doesn’t come back.', set: { warm: 0.45 } },
      { t: 'Months. Then years. Eventually you find a name for it, PSSD, and the name is nearly all there is.' },
    ],
  },
  {
    id: 'flat', n: 'IV', title: 'Flat', set: v({ warm: 0.5, numb: 0.85, flat: 1 }),
    lines: [
      { t: 'Here is the song that used to undo you.' },
      { t: 'Same notes. You can verify that they are the same notes.' },
      { t: 'Your dog meets you at the door. You know that you love her. You know it the way you know your postcode.' },
      { t: 'Sunset: noted. Your friend’s good news: noted.' },
      { t: 'People assume it’s sadness. Sadness would be a relief. Sadness is a feeling.' },
    ],
  },
  {
    id: 'fog', n: 'V', title: 'Fog', set: v({ warm: 0.2, numb: 0.8, flat: 0.8, fog: 1 }),
    lines: [
      { t: 'You walk into a room and the reason you came is gone before you’re through the door.' },
      { t: 'You read the same sentence. You read the same sentence. You read the same' },
      { t: 'Words you have used all your life stand just outside the, the, the lit part.' },
      { t: 'You used to be quick. People still talk to the quick person. You answer on their behalf, slowly.' },
    ],
  },
  {
    id: 'night', n: 'VI', title: 'Night', set: v({ night: 1, numb: 0.8, flat: 0.7, fog: 0.3 }),
    lines: [
      { t: 'This isn’t “can’t get comfortable.”', clock: ['3:14', 41] },
      { t: 'You are exhausted past anything you knew was possible, and the switch is simply missing.', clock: ['3:15', 41] },
      { t: 'You lie still and feel yourself not falling.', clock: ['3:51', 41] },
      { t: 'The birds start. They sound like an accusation.', clock: ['4:52', 41] },
      { t: 'Then a day, performed. Then this again.', clock: ['3:14', 112] },
    ],
  },
  {
    id: 'wired', n: 'VII', title: 'Wired', set: v({ wired: 0.8, night: 0.3, numb: 0.8, flat: 0.5, fog: 0.2 }),
    lines: [
      { t: 'Your nervous system has lost its thermostat.' },
      { t: 'A door closes down the hall and your body answers as if to a gunshot.', cue: 'slam' },
      { t: 'Current under the skin. A jolt behind the eyes when you turn your head.', cue: 'zap', set: { wired: 1 } },
      { t: 'Try to hold still.', wait: 'hold' },
      { t: 'You can’t. There’s a word for this one too: akathisia. A terror that lives in the muscles.' },
      { t: 'It isn’t anxiety. Anxiety is *about* something.' },
      { t: 'Heart at 130, lying down. Nothing is wrong, the tests say.' },
    ],
  },
  {
    id: 'glass', n: 'VIII', title: 'Glass', set: v({ glass: 1, numb: 0.9, flat: 0.7, wired: 0.12, fog: 0.25, warm: 0.3 }),
    lines: [
      { t: 'Then one morning the world is behind glass.' },
      { t: 'Move your hand. Watch it arrive.', wait: 'touch' },
      { t: 'Your hands do things at the ends of your arms. You watch them the way you’d watch a stranger’s.' },
      { t: 'The mirror shows a person. You understand, as a fact, that it is you.' },
      { t: 'Your mother’s face is correct in every detail and means nothing. That’s the one you can never explain to her.' },
      { t: 'You aren’t confused. You know exactly what is real. You just can’t *feel* that it is.' },
    ],
  },
  {
    id: 'signal', n: 'IX', title: 'Signal', set: v({ signal: 0.5, warm: 0.6, numb: 0.7, flat: 0.1, wired: 0.4, glass: 0.15, night: 0.15 }),
    lines: [
      { t: 'And then, for some, the meaning comes back. All of it, at once, in the wrong places.' },
      { t: 'A number plate. The pause before the newsreader blinked. They rhyme. Things have started to rhyme.', set: { signal: 0.8 } },
      { t: 'Someone says your name in the next room. There is no next room.', set: { signal: 1 } },
      { t: 'You are safe here.', alt: ['You are seen here.', 'You are the one they mean.', 'You are safe here.', 'You were always the one they meant.'] },
      { t: 'It isn’t like believing something strange. It’s that everything is *obvious*. Doubt is the thing that’s been removed.' },
      { t: 'Afterwards, if there is an afterwards, you know what your own mind can do. You never quite put that down.', set: { signal: 0.35, warm: 0.3, flat: 0.5 } },
    ],
  },
  {
    id: 'room', n: 'X', title: 'The room', set: v({ numb: 1, flat: 1, fog: 0.25, glass: 0.45 }),
    lines: [
      { t: 'You go back to the room where it began.' },
      { t: '“That isn’t a recognised side effect.”', voice: 'doctor' },
      { t: '“The drug has left your system. It can’t be the drug.”', voice: 'doctor' },
      { t: '“This sounds like your original condition coming back.”', voice: 'doctor' },
      { t: '“Let’s try adding something.”', voice: 'doctor' },
      { t: 'You went in with an injury. You came out with a personality.' },
      { t: 'It’s a particular loneliness: to be hurt by the help, and then be told by the help that nothing happened.' },
    ],
  },
  {
    id: 'left', n: 'XI', title: 'What’s left', set: v({ grief: 1, numb: 1, flat: 0.6 }),
    lines: [
      { t: 'People ask what it took. It’s quicker to list what’s left.' },
      { t: 'Your memory of who you were is perfect. That is the cruelty in it. You know exactly what is missing.' },
      { t: 'You are grieving someone, and the someone is you, and you’re still here to attend. Nobody else knows there has been a death.' },
      { t: 'Love was partly a feeling. So was home. So was God, if you had one. You find out how much of a soul was made of feeling.' },
      { t: 'And you get up anyway. Nobody sees what that costs. It is the bravest thing happening on your street.', set: { ember: 0.6 } },
    ],
  },
  {
    id: 'witness', n: 'XII', title: 'Witness', set: v({ grief: 0.75, ember: 1, numb: 0.55, flat: 0.2, warm: 0.3 }),
    lines: [
      { t: 'You can close this tab. That’s the difference between us.' },
      { t: 'But you stayed, and that is most of what’s being asked. Nobody has a cure yet. Belief is available today.' },
      { t: 'If this is someone you love: believe them. Start there.' },
      { t: 'If this is you: you aren’t imagining it, and you aren’t the only one. Some people do get better. Slowly, in part, now and then all at once without warning. Stay for that.' },
      { t: 'Touch something.', wait: 'touch' },
    ],
  },
];
