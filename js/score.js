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
//   silence your touch makes no sound at all
//   pill    the self takes the shape of the pill
//   hollow  the self, emptied: a ring where the light was
//
// Line fields: t text (*word* = emphasis) · set vector nudges · cue sound/visual event
//   wait 'touch' | 'take' | 'hold' · alt [variants the line rewrites itself into]
//   voice 'doctor' · clock [time, night] · dark (change of key mid-chapter)
//   wait 'choice' with yes: [lines] and no: [lines]: the chapter continues down the branch chosen
// Chapter field dark (0..6): how far the music has fallen from major. 6 is the ending: open fifths.

const v = (o) => ({ warm: 0, numb: 0, flat: 0, fog: 0, night: 0, wired: 0, glass: 0, signal: 0, grief: 0, ember: 0, silence: 0, pill: 0, hollow: 1, ...o });

export const CHAPTERS = [
  {
    id: 'before', dark: 0, n: 'I', title: 'Before', set: v({ warm: 1, hollow: 0 }),
    lines: [
      { t: 'Touch.', wait: 'touch' },
      { t: 'Everything answers. You never noticed. It always had.' },
    ],
  },
  {
    id: 'rx', dark: 0, n: 'II', title: 'The “medicine”', set: v({ warm: 0.9, hollow: 0 }),
    lines: [
      { t: 'You asked for help.' },
      { t: '“Side effects are mild. They pass.”', voice: 'doctor' },
      { t: 'Take it.', wait: 'take', set: { pill: 1 } },
    ],
  },
  {
    id: 'numb', dark: 0, n: 'III', title: 'Numb', set: v({ warm: 0.7, numb: 0.5, hollow: 0 }),
    lines: [
      { t: 'First, the body.' },
      { t: 'Touch.', wait: 'touch', set: { numb: 0.9, warm: 0.6 } },
      { t: 'Skin reports pressure. Temperature. Nothing else.', set: { numb: 1 } },
      { t: 'You stop the drug. Nothing returns.', set: { warm: 0.45 } },
      { t: 'It has a name: PSSD. It has no treatment.' },
    ],
  },
  {
    id: 'flat', dark: 0, n: 'IV', title: 'Flat', set: v({ warm: 0.5, numb: 0.85, flat: 1, hollow: 0 }),
    lines: [
      { t: 'The song that used to undo you.' },
      { t: 'Same notes.' },
      { t: 'This is not sadness. Sadness is a feeling.' },
    ],
  },
  {
    id: 'fog', dark: 0, n: 'V', title: 'Fog', set: v({ warm: 0.2, numb: 0.8, flat: 0.8, fog: 1, hollow: 0 }),
    lines: [
      { t: 'You read the sentence. You read the sentence. You read the' },
      { t: 'You were quick once. People still speak to that person.' },
    ],
  },
  {
    id: 'night', dark: 1, n: 'VI', title: 'Night', set: v({ night: 1, numb: 0.8, flat: 0.7, fog: 0.3, hollow: 0 }),
    lines: [
      { t: 'Exhausted. The switch is gone.', clock: [194, 41] },
      { t: 'The birds start.', clock: [292, 41] },
      { t: 'Again.', clock: [194, 112] },
    ],
  },
  {
    id: 'wired', dark: 2, n: 'VII', title: 'Wired', set: v({ wired: 0.85, night: 0.3, numb: 0.8, flat: 0.5, fog: 0.2, hollow: 0 }),
    lines: [
      { t: 'A door closes. Your body hears a gunshot.', cue: 'slam', set: { wired: 1 } },
      { t: 'Hold still.', wait: 'hold' },
      { t: 'You can’t. Akathisia: terror, in the muscles.' },
      { t: 'Heart at 130, lying down. The tests are normal.' },
    ],
  },
  {
    id: 'glass', dark: 3, n: 'VIII', title: 'Glass', set: v({ glass: 1, numb: 0.9, flat: 0.7, wired: 0.12, fog: 0.25, warm: 0.3, hollow: 0 }),
    lines: [
      { t: 'One morning the world is behind glass.', set: { hollow: 1 } },   // nobody home: the light empties here
      { t: 'Move your hand. Watch it arrive.', wait: 'touch' },
      { t: 'Your mother’s face. Correct in every detail. It means nothing.' },
      { t: 'You know what is real. You cannot *feel* that it is.' },
    ],
  },
  {
    id: 'signal', dark: 4, n: 'IX', title: 'Signal', set: v({ signal: 0.7, warm: 0.6, numb: 0.7, flat: 0.1, wired: 0.4, glass: 0.15, night: 0.15 }),
    lines: [
      { t: 'Then meaning returns. All of it. In the wrong places.', set: { signal: 1 } },
      { t: 'You are safe here.', alt: ['You are seen here.', 'You are the one they mean.', 'You are safe here.', 'You were always the one they meant.'] },
      { t: 'Nothing is strange. Everything is *obvious*. Doubt is what was taken.' },
    ],
  },
  {
    id: 'room', dark: 5, n: 'X', title: 'The room', set: v({ numb: 1, flat: 1, fog: 0.2, glass: 0.45, night: 0.12 }),
    lines: [
      { t: '“That is not a recognised side effect.”', voice: 'doctor' },
      { t: '“It can’t be the drug. The drug is gone.”', voice: 'doctor' },
      { t: '“Let’s add something.”', voice: 'doctor' },
      { t: 'Hurt by the help. Then told, by the help, that nothing happened.' },
    ],
  },
  {
    id: 'left', dark: 5, n: 'XI', title: 'What’s left', set: v({ grief: 1, numb: 1, flat: 0.6, silence: 1 }),
    lines: [
      { t: 'You remember exactly who you were.' },
      { t: 'You grieve someone. The someone is you. No one else knows there was a death.' },
      { t: 'You get up anyway.', set: { ember: 0.7 } },
    ],
  },
  {
    // The viewer is offered what the people this is about are not: a way back.
    id: 'witness', dark: 5, n: 'XII', title: 'Witness', set: v({ grief: 1, numb: 1, flat: 0.6, ember: 0.7, silence: 1 }),
    lines: [
      {
        t: 'Turn the lights back on?', wait: 'choice',
        yes: [
          { t: 'You can turn it back on. They can’t.', dark: 0, cue: 'dawn', set: { grief: 0, numb: 0, flat: 0, ember: 0, hollow: 0, warm: 1, silence: 0 } },
          { t: 'Believe them.' },
          { t: 'Touch.', wait: 'touch' },
        ],
        no: [
          { t: 'They weren’t asked.', dark: 6, set: { silence: 0 } },      // sound comes back slowly, in open fifths
          { t: 'Believe them.', set: { ember: 1, numb: 0.5, grief: 0.8 } },
          { t: 'Touch.', wait: 'touch' },
        ],
      },
    ],
  },
];
