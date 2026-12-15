import type { ScaleId } from "@/lib/guitar/theory";
import type { FretPos } from "@/lib/guitar/theory";

export type LevelId = "foundations" | "early" | "intermediate" | "advanced";

export const LEVELS: { id: LevelId; label: string; blurb: string }[] = [
  { id: "foundations", label: "Foundations", blurb: "Hands, open strings, first songs, and how to read tab." },
  { id: "early", label: "Early player", blurb: "Pentatonic, power chords, the F barre, and a 12-bar blues." },
  { id: "intermediate", label: "Intermediate", blurb: "Major scale, CAGED, bends, triads, and a fingerstyle pattern." },
  { id: "advanced", label: "Advanced", blurb: "Modes, shell voicings, voice leading, motif, and a performance." },
];

export type StrumCell = "D" | "U" | ".";

export type Teach = {
  kind: "teach";
  title?: string;
  body: string[];
  callout?: string;
  chordIds?: string[];
  scale?: { root: string; scaleId: ScaleId; box: FretPos[] };
};

export type Find = {
  kind: "find";
  intro: string;
  targets: { string: number; fret: number; prompt: string }[];
};

export type Choose = {
  kind: "choose";
  prompt: string;
  options: { id: string; label: string }[];
  answer: string;
  why: string;
  chordId?: string;
};

type Strum = {
  kind: "strum";
  intro: string;
  bpm: number;
  pattern: StrumCell[];
  bars: number;
  changes?: { atBar: number; label: string }[];
};

type Check = {
  kind: "check";
  intro: string;
  items: string[];
};

type Ear = {
  kind: "ear";
  intro: string;
  mode: "intervals" | "chords" | "dorian";
  rounds: number;
};

export type Step = Teach | Find | Choose | Strum | Check | Ear;

export type Lesson = {
  id: string;
  level: LevelId;
  title: string;
  minutes: number;
  summary: string;
  steps: Step[];
};

const BOX1_A: FretPos[] = [
  { string: 0, fret: 5 },
  { string: 0, fret: 8 },
  { string: 1, fret: 5 },
  { string: 1, fret: 7 },
  { string: 2, fret: 5 },
  { string: 2, fret: 7 },
  { string: 3, fret: 5 },
  { string: 3, fret: 7 },
  { string: 4, fret: 5 },
  { string: 4, fret: 8 },
  { string: 5, fret: 5 },
  { string: 5, fret: 8 },
];

const BOX2_A: FretPos[] = [
  { string: 0, fret: 8 },
  { string: 0, fret: 10 },
  { string: 1, fret: 7 },
  { string: 1, fret: 10 },
  { string: 2, fret: 7 },
  // Fret 9 is B, which is not in A minor pentatonic. The box-2 notes here are A and C.
  { string: 2, fret: 10 },
  { string: 3, fret: 7 },
  { string: 3, fret: 9 },
  { string: 4, fret: 8 },
  { string: 4, fret: 10 },
  { string: 5, fret: 8 },
  { string: 5, fret: 10 },
];

const G_MAJOR_SHAPE: FretPos[] = [
  { string: 0, fret: 3 },
  { string: 0, fret: 5 },
  { string: 1, fret: 2 },
  { string: 1, fret: 3 },
  { string: 1, fret: 5 },
  { string: 2, fret: 2 },
  { string: 2, fret: 4 },
  { string: 2, fret: 5 },
  { string: 3, fret: 2 },
  { string: 3, fret: 4 },
  { string: 3, fret: 5 },
  { string: 4, fret: 3 },
  { string: 4, fret: 5 },
  { string: 5, fret: 2 },
  { string: 5, fret: 3 },
  { string: 5, fret: 5 },
];

const QUARTERS: StrumCell[] = ["D", ".", "D", ".", "D", ".", "D", "."];
const EIGHTS: StrumCell[] = ["D", "D", "U", "U", "D", "U", "D", "U"];
const STRAIGHT: StrumCell[] = ["D", "U", "D", "U", "D", "U", "D", "U"];
const ARPEGGIO: StrumCell[] = ["D", ".", "D", ".", "D", ".", "D", "."];

export const LESSONS: Lesson[] = [
  {
    id: "posture",
    level: "foundations",
    title: "The instrument in your hands",
    minutes: 6,
    summary: "How to hold the guitar so the notes you want can actually sound.",
    steps: [
      {
        kind: "teach",
        title: "Sit before you strain",
        body: [
          "Rest the waist of the guitar on the leg opposite your fretting hand. Right-handed players: guitar on the right leg, neck angled slightly up, not flat like a table.",
          "The fretting thumb lives behind the neck, roughly opposite the index and middle fingers. It is a counterpressure, not a clamp over the top.",
          "Fret with the fingertip, just behind the metal fret — close to it, not on top of it, and not in the middle of the wood. Press only until the note is clear. Extra force is just tension.",
        ],
        callout: "On the neck in this app, the thick low E string is on the left. That matches a chord diagram.",
      },
      {
        kind: "choose",
        prompt: "Where does the fingertip belong?",
        options: [
          { id: "on", label: "On top of the metal fret" },
          { id: "behind", label: "Just behind the fret, on the headstock side" },
          { id: "middle", label: "In the middle of the space between frets" },
        ],
        answer: "behind",
        why: "Just behind the fret gives a clean note with the least pressure. On the fret itself you get a thud. Too far back, you buzz or you squeeze.",
      },
      {
        kind: "choose",
        prompt: "For now, the fretting thumb belongs…",
        options: [
          { id: "behind", label: "Behind the neck, opposing the fingers" },
          { id: "over", label: "Hooked over the top, muting the low E on purpose" },
          { id: "off", label: "Off the neck entirely, for speed" },
        ],
        answer: "behind",
        why: "Hooking the thumb over is a later muting and bending tool. While chords are new, a thumb behind the neck keeps the wrist straighter and the fingers arched.",
      },
    ],
  },
  {
    id: "open-strings",
    level: "foundations",
    title: "The six open strings",
    minutes: 7,
    summary: "Name them, find them, and hear the difference between the two E strings.",
    steps: [
      {
        kind: "teach",
        body: [
          "From thick to thin the open strings are E, A, D, G, B, E. A usable sentence: Eddie Ate Dynamite. Good Bye Eddie.",
          "The two E strings are two octaves apart. The thick one is low E. The thin one is high e. If you only memorize one thing today, memorize which is which — every chord diagram depends on it.",
          "Pluck one string with the thumb or a pick and let it ring. If another string speaks, you grazed it. That is a right-hand aim problem, not a mystery of the guitar.",
        ],
      },
      {
        kind: "find",
        intro: "Tap each open string the prompt names. Wrong taps still make a sound, so you can compare.",
        targets: [
          { string: 0, fret: 0, prompt: "Open low E — thickest string, on the left" },
          { string: 1, fret: 0, prompt: "Open A" },
          { string: 2, fret: 0, prompt: "Open D" },
          { string: 3, fret: 0, prompt: "Open G" },
          { string: 4, fret: 0, prompt: "Open B" },
          { string: 5, fret: 0, prompt: "Open high e — thinnest string, on the right" },
        ],
      },
      {
        kind: "find",
        intro: "Out of order. Say the name out loud as you tap.",
        targets: [
          { string: 3, fret: 0, prompt: "Which open string is G?" },
          { string: 0, fret: 0, prompt: "The low E, not the high one" },
          { string: 4, fret: 0, prompt: "Open B" },
          { string: 5, fret: 0, prompt: "High e" },
          { string: 1, fret: 0, prompt: "Open A" },
        ],
      },
    ],
  },
  {
    id: "first-chords",
    level: "foundations",
    title: "Em, G, and C",
    minutes: 8,
    summary: "Three chords that already sound like songs, and the strings you must not hit.",
    steps: [
      {
        kind: "teach",
        title: "Em is the honest start",
        body: [
          "E minor uses two fingers: middle finger on the A string, 2nd fret; ring finger on the D string, 2nd fret. Every string rings, including both open E strings.",
          "Strum slowly from low E to high e. If a note chokes, you are either not close enough to the fret or a fingertip is leaning onto the next string. Arch the fingers. The thumb does not need to crush.",
        ],
        chordIds: ["Em"],
      },
      {
        kind: "teach",
        title: "G and C",
        body: [
          "G: middle finger on low E, 3rd fret; index on A, 2nd fret; pinky on high e, 3rd fret. Ring finger is acceptable on the high e today. Pinky makes later changes less crowded.",
          "C: mute the low E. Do not play it. Index on B, 1st fret; middle on D, 2nd fret; ring on A, 3rd fret. The open G and high e ring.",
          "A muted string is marked ×. An open string is marked ○. If your C has a muddy low note, you struck the low E.",
        ],
        chordIds: ["G", "C"],
      },
      {
        kind: "find",
        intro: "Place the fretted notes of E minor. Open strings can wait.",
        targets: [
          { string: 1, fret: 2, prompt: "Em: A string, 2nd fret" },
          { string: 2, fret: 2, prompt: "Em: D string, 2nd fret" },
        ],
      },
      {
        kind: "choose",
        prompt: "In a C chord, what happens to the low E string?",
        options: [
          { id: "mute", label: "You mute it and do not play it" },
          { id: "fret3", label: "You fret it at the 3rd fret" },
          { id: "open", label: "You play it open, like in E minor" },
        ],
        answer: "mute",
        why: "Low E is not a chord tone of C in this shape. Playing it makes the chord sound like it has the wrong bass. Rest the thumb-side of the pick hand, or a spare fingertip, so that string stays quiet.",
        chordId: "C",
      },
    ],
  },
  {
    id: "changes",
    level: "foundations",
    title: "Changes, then a loop",
    minutes: 8,
    summary: "Move between G, Em, and C without lifting the whole hand off the guitar.",
    steps: [
      {
        kind: "teach",
        body: [
          "A chord change fails when the hand leaves the neck and re-enters. Keep the thumb in contact. Move fingers the shortest path.",
          "C to Am is the cleanest early change, and you will meet Am next. For today: G to Em means the low-E and high-e fingers lift, and the ring finger takes the D string at the 2nd fret while the middle stays in the neighborhood of the 2nd fret. Do not reposition the whole arm.",
          "The loop is G – Em – C – Em. Four beats each. It is a real progression, not an exercise that only lives in a book. Count out loud: one, two, three, four.",
        ],
        callout: "If the change is late, the fix is a slower tempo, not faster fingers. Land the next chord on beat one even if the strums in between are fewer.",
      },
      {
        kind: "choose",
        prompt: "The change is late and messy. What do you change first?",
        options: [
          { id: "tempo", label: "The tempo — slow it until beat one is clean" },
          { id: "grip", label: "Grip harder so the fingers hurry" },
          { id: "skip", label: "Skip the chord you cannot reach" },
        ],
        answer: "tempo",
        why: "Tempo is the variable you control. Tension makes changes slower, not faster. A clean change at 60 beats per minute is the path to a clean change at 90.",
      },
      {
        kind: "strum",
        intro: "Downstrokes on each beat. The chord name changes every bar. Match the click. This scores your time, not your guitar — play along if you have one in your hands.",
        bpm: 72,
        pattern: QUARTERS,
        bars: 4,
        changes: [
          { atBar: 0, label: "G" },
          { atBar: 1, label: "Em" },
          { atBar: 2, label: "C" },
          { atBar: 3, label: "Em" },
        ],
      },
    ],
  },
  {
    id: "d-and-am",
    level: "foundations",
    title: "D, Am, and the axis loop",
    minutes: 8,
    summary: "Two more open chords. Then I–V–vi–IV, which you have already heard a thousand times.",
    steps: [
      {
        kind: "teach",
        title: "D major",
        body: [
          "D uses the top four strings. Mute low E and A. Index on G, 2nd fret; ring on B, 3rd fret; middle on high e, 2nd fret.",
          "The hard part is the cluster. Keep the ring finger on its tip so it does not deaden the high e. Strum from the D string, not from the low E.",
        ],
        chordIds: ["D"],
      },
      {
        kind: "teach",
        title: "A minor, and the numerals",
        body: [
          "Am: mute low E. Index stays on B, 1st fret — the same finger as in C. Middle on D, 2nd fret; ring on G, 2nd fret. Open A is the root and should be the lowest note you strike.",
          "In the key of G the loop G – D – Em – C is I – V – vi – IV. The Roman numeral is the chord’s job, not its letter. Same jobs, different key, different letters. That is why the pattern feels familiar in songs that are not in G.",
        ],
        chordIds: ["Am", "G", "D", "Em", "C"],
        callout: "C to Am: leave the index planted on the B string. Release the A string, add the ring finger to the G string.",
      },
      {
        kind: "find",
        intro: "The three fretted notes of D. Low strings stay muted, so they are not targets.",
        targets: [
          { string: 3, fret: 2, prompt: "D: G string, 2nd fret" },
          { string: 4, fret: 3, prompt: "D: B string, 3rd fret" },
          { string: 5, fret: 2, prompt: "D: high e, 2nd fret" },
        ],
      },
      {
        kind: "strum",
        intro: "One bar each: G, D, Em, C. Downstrokes with the click.",
        bpm: 76,
        pattern: QUARTERS,
        bars: 4,
        changes: [
          { atBar: 0, label: "G" },
          { atBar: 1, label: "D" },
          { atBar: 2, label: "Em" },
          { atBar: 3, label: "C" },
        ],
      },
    ],
  },
  {
    id: "time",
    level: "foundations",
    title: "Time, and the upstroke",
    minutes: 8,
    summary: "Quarter notes first. Then the eight-stroke pattern every song seems to use.",
    steps: [
      {
        kind: "teach",
        body: [
          "In 4/4 there are four beats in a bar. A downstroke on each beat is quarter notes. Count one, two, three, four. The pick moves from a small pendulum at the wrist, not a chop from the elbow.",
          "Eighth notes split each beat in two: one-and, two-and, three-and, four-and. Down on the number, up on the and. The upstroke is the same size as the downstroke. Most beginners whisper it.",
          "A pattern you will reuse for years, counted in eighths: down, down, up, up, down, up. In the grid below that is D D U U · U D U — a rest on the “and” of three, which is what gives it a lift.",
        ],
      },
      {
        kind: "strum",
        intro: "Quarter-note downs. Eight bars would be kinder on a guitar; here you get two, clean.",
        bpm: 70,
        pattern: QUARTERS,
        bars: 2,
        changes: [{ atBar: 0, label: "Any chord · quarters" }],
      },
      {
        kind: "strum",
        intro: "The pattern: down, down-up, up, down-up. Empty cells are rests — do not tap them.",
        bpm: 66,
        pattern: ["D", "D", "U", "U", ".", "U", "D", "U"],
        bars: 2,
        changes: [{ atBar: 0, label: "D D U U · U D U" }],
      },
    ],
  },
  {
    id: "tab",
    level: "foundations",
    title: "Reading tab",
    minutes: 7,
    summary: "Six lines, numbers for frets, and a short original melody to prove you can read it.",
    steps: [
      {
        kind: "teach",
        body: [
          "Tablature is a picture of the strings. The top line is the high e. The bottom line is the low E. A number is the fret. Zero is open. An × or a blank, depending on the writer, means do not play it.",
          "Numbers stacked in a column are a chord: play them together. Numbers in a row are a melody: play them in order. Tab does not tell you the rhythm unless stems are added. When they are not, the lesson has to.",
          "This melody is called Porch. It lives on the B and high e strings, in and around G and C. Read the top line as high e.",
        ],
        callout: "e | 3  3  5  3  ——  0  3 |\nB | ——  ——  ——  ——  1  0  ——  —— |",
      },
      {
        kind: "find",
        intro: "Play Porch in order. Each prompt is the next note.",
        targets: [
          { string: 5, fret: 3, prompt: "High e, 3rd fret" },
          { string: 5, fret: 3, prompt: "High e, 3rd fret again" },
          { string: 5, fret: 5, prompt: "High e, 5th fret" },
          { string: 5, fret: 3, prompt: "High e, back to the 3rd fret" },
          { string: 4, fret: 1, prompt: "B string, 1st fret" },
          { string: 4, fret: 0, prompt: "Open B" },
          { string: 5, fret: 0, prompt: "Open high e" },
          { string: 5, fret: 3, prompt: "End on high e, 3rd fret" },
        ],
      },
      {
        kind: "choose",
        prompt: "On a tab staff, the top line is…",
        options: [
          { id: "high", label: "The high e, the thinnest string" },
          { id: "low", label: "The low E, the thickest string" },
          { id: "g", label: "Always the G string" },
        ],
        answer: "high",
        why: "Top line, highest pitch. It is the opposite of “the string closest to the ceiling when the guitar is in your lap,” which is the low E. People mix these up for months. You do not have to.",
      },
    ],
  },
  {
    id: "pentatonic",
    level: "early",
    title: "Minor pentatonic, box 1",
    minutes: 9,
    summary: "Five notes, one position, in A. This is the shape behind a huge amount of rock and blues.",
    steps: [
      {
        kind: "teach",
        body: [
          "A minor pentatonic is A, C, D, E, G. No more. The first box sits with the index finger at the 5th fret.",
          "Low E: 5 and 8. A: 5 and 7. D: 5 and 7. G: 5 and 7. B: 5 and 8. High e: 5 and 8. The root A is on both E strings at fret 5, and also on the D string at fret 7.",
          "Practice it one note at a time, down-up with the pick (alternate picking). Say the finger: index at 5, ring or pinky at 8, index at 5, ring at 7. Metronome at 60. If it collapses, you are rushing the shift between strings, not the fretting.",
        ],
        scale: { root: "A", scaleId: "min-pent", box: BOX1_A },
      },
      {
        kind: "find",
        intro: "Tap every root A inside this box.",
        targets: [
          { string: 0, fret: 5, prompt: "Root on the low E, 5th fret" },
          { string: 2, fret: 7, prompt: "Root on the D string, 7th fret" },
          { string: 5, fret: 5, prompt: "Root on the high e, 5th fret" },
        ],
      },
      {
        kind: "choose",
        prompt: "How many different notes are in a minor pentatonic scale?",
        options: [
          { id: "5", label: "Five" },
          { id: "7", label: "Seven, like a major scale" },
          { id: "8", label: "Eight, one per string plus the roots" },
        ],
        answer: "5",
        why: "Pentatonic means five tones. The box has more than five dots because the notes repeat on other strings. A, C, D, E, G — then you are back to A.",
      },
    ],
  },
  {
    id: "power",
    level: "early",
    title: "Power chords that move",
    minutes: 8,
    summary: "Root and fifth. A shape you can slide. The start of rhythm guitar that is not an open chord.",
    steps: [
      {
        kind: "teach",
        body: [
          "A power chord is not a full major or minor chord. It is the root, the fifth, and often the octave. It has no third, so it fits over major or minor.",
          "Index finger on the root. Ring finger two frets higher on the next string, and pinky beside it for the octave if you want three notes. G5 is low E at 3, A string at 5, D string at 5.",
          "The unused strings must not ring. Let the underside of the index finger, and the pick’s angle, keep them quiet. Strum only the two or three strings you mean. Aim is the skill.",
        ],
        chordIds: ["G5", "C5", "D5", "E5", "A5", "F5"],
      },
      {
        kind: "find",
        intro: "Build G5, then slide the same shape to C5 on the A string.",
        targets: [
          { string: 0, fret: 3, prompt: "G5 root: low E, 3rd fret" },
          { string: 1, fret: 5, prompt: "G5: A string, 5th fret" },
          { string: 2, fret: 5, prompt: "G5 octave: D string, 5th fret" },
          { string: 1, fret: 3, prompt: "Now C5: root on the A string, 3rd fret" },
          { string: 2, fret: 5, prompt: "C5: D string, 5th fret" },
        ],
      },
      {
        kind: "strum",
        intro: "Continuous eighths: down, down, up, up, down, up, down, up. Two bars on each chord.",
        bpm: 80,
        pattern: EIGHTS,
        bars: 4,
        changes: [
          { atBar: 0, label: "G5" },
          { atBar: 1, label: "C5" },
          { atBar: 2, label: "D5" },
          { atBar: 3, label: "C5" },
        ],
      },
    ],
  },
  {
    id: "legato",
    level: "early",
    title: "Hammer-ons and pull-offs",
    minutes: 7,
    summary: "Sound a second note without a second pick stroke. Volume has to match.",
    steps: [
      {
        kind: "teach",
        body: [
          "A hammer-on: pick the lower note, then snap a fretting finger onto a higher fret on the same string. The second note is made by the finger landing, not by the pick. If it is quieter, the finger was polite. It needs to be a small strike.",
          "A pull-off is the reverse. The fretting finger leaves with a tiny pluck, down toward the floor, so the lower note speaks. Just lifting off produces a thud.",
          "In A minor pentatonic box 1, the A string pair is fret 5 hammered to fret 7. Pick the 5, hammer the 7. Then pull back to the 5. Loop it. Both notes should be close in volume. That is the whole standard.",
        ],
        callout: "Start on one pair of frets. A hammer-on across a sloppy chord change teaches nothing except tension.",
      },
      {
        kind: "choose",
        prompt: "A hammer-on is sounded by…",
        options: [
          { id: "finger", label: "The fretting finger landing on the higher fret" },
          { id: "pick", label: "Picking both notes, but softer on the second" },
          { id: "bend", label: "Pushing the string sideways" },
        ],
        answer: "finger",
        why: "If you pick both notes you have not played a hammer-on. You have played two picked notes. The point is the left hand (or fretting hand) becoming a second pick.",
      },
      {
        kind: "find",
        intro: "The pair on the A string. Low note, then the hammer.",
        targets: [
          { string: 1, fret: 5, prompt: "Pick this one: A string, 5th fret" },
          { string: 1, fret: 7, prompt: "Hammer onto A string, 7th fret" },
        ],
      },
    ],
  },
  {
    id: "barre",
    level: "early",
    title: "The F barre",
    minutes: 9,
    summary: "Why F is hard, the small version that gets you playing, and the full E-shape barre.",
    steps: [
      {
        kind: "teach",
        title: "Start with the small F",
        body: [
          "Full F is an E major shape moved up one fret, with the index finger laid across all six strings as a movable nut. It is a strength and an angle problem. Most people quit because they squeeze with the thumb and collapse the wrist.",
          "The small F uses four strings: D at the 3rd fret, G at the 2nd, and a mini-barre on B and high e at the 1st fret. It is a real F major. Use it in songs this week.",
          "For the full barre: roll the index slightly onto its side, closer to the thumb-side edge of the finger, where the bone is straighter. Place it just behind the fret. The elbow comes in toward the ribs so the finger can drop straight. Pull the neck gently toward you with the arm; do not crush with the thumb alone.",
        ],
        chordIds: ["F-easy", "F"],
      },
      {
        kind: "choose",
        prompt: "The high strings buzz under a barre. The first adjustment is…",
        options: [
          { id: "roll", label: "Roll the index onto its side and sit closer to the fret" },
          { id: "pad", label: "Press harder with the soft pad, in the middle of the fret space" },
          { id: "thumb", label: "Move the thumb onto the fretboard and squeeze" },
        ],
        answer: "roll",
        why: "The pad of the index has a crease that lets strings leak. The side of the finger does not. Proximity to the fret matters more than force. If you are shaking, you are using force instead of angle.",
      },
      {
        kind: "choose",
        prompt: "A full F barre is which open shape, moved up?",
        options: [
          { id: "e", label: "The E major shape" },
          { id: "a", label: "The A major shape" },
          { id: "d", label: "The D major shape" },
        ],
        answer: "e",
        why: "Index takes the nut’s job. The other fingers keep the E major shape one fret higher: A string 3rd fret, D string 3rd, G string 2nd. That idea — a shape that moves — is the door into the rest of the neck.",
      },
    ],
  },
  {
    id: "sevenths",
    level: "early",
    title: "Sevenths you will actually use",
    minutes: 8,
    summary: "Dominant 7, minor 7, major 7. Three colors, all sitting in open shapes.",
    steps: [
      {
        kind: "teach",
        body: [
          "A triad is root, third, fifth. A seventh adds one more note, a seventh above the root, and the chord’s mood changes more than people expect.",
          "Dominant 7 (written A7, E7, D7) lowers that seventh. It sounds like it wants the next chord. Blues lives here. Minor 7 (Am7, Dm7) is a triad’s minor third plus a lowered seventh: warm, not urgent. Major 7 (Cmaj7, Gmaj7) keeps the major third and adds a seventh just under the octave: the “dreamy” one. Do not swap maj7 and 7. They are not synonyms.",
        ],
        chordIds: ["A7", "E7", "D7", "Am7", "Cmaj7", "Gmaj7"],
      },
      {
        kind: "ear",
        intro: "Hear a chord, then name its color. Major, minor, or dominant 7. Replay as often as you need. Speakers matter; if the room is noisy, use headphones.",
        mode: "chords",
        rounds: 4,
      },
      {
        kind: "choose",
        prompt: "A dominant 7 chord, more than a major triad, tends to…",
        options: [
          { id: "resolve", label: "Want to resolve somewhere" },
          { id: "same", label: "Function exactly like a major chord with no preference" },
          { id: "minor", label: "Turn the chord minor" },
        ],
        answer: "resolve",
        why: "The lowered seventh plus the major third is an unstable pair. In the key of A, E7 wants to go to A. You do not have to voice-lead it yet. You do have to stop calling every colorful chord “a seventh.”",
      },
    ],
  },
  {
    id: "blues",
    level: "early",
    title: "A 12-bar blues in A",
    minutes: 9,
    summary: "The form, the shuffle, and why box 1 is finally allowed to speak.",
    steps: [
      {
        kind: "teach",
        body: [
          "Twelve bars, three chords, in A: A7 for four bars, D7 for two, A7 for two, E7 for one, D7 for one, A7 for one, E7 for one. Say it while you look at your fretting hand, not at a chart, until the lengths are obvious.",
          "The shuffle feel is long-short, long-short. The downstroke lasts longer than the upstroke. If you cannot swing yet, play straight eighths in time. Straight and late is worse than straight and steady. Swing is a decoration on a grid, not a substitute for one.",
          "Your first solo is A minor pentatonic, box 1, over the whole form. It will rub against the major thirds in A7 and D7 in a way blues expects. End phrases on an A — low E 5th fret, D string 7th fret, or high e 5th fret. Ending on a random note is why “I know the scale” still sounds lost.",
        ],
        chordIds: ["A7", "D7", "E7"],
        scale: { root: "A", scaleId: "min-pent", box: BOX1_A },
      },
      {
        kind: "choose",
        prompt: "In this basic 12-bar, bars 5 and 6 are…",
        options: [
          { id: "d", label: "D7, for two bars" },
          { id: "e", label: "E7, for two bars" },
          { id: "a", label: "Still A7" },
        ],
        answer: "d",
        why: "The move to IV (D7 in the key of A) at bar 5 is the landmark. If you can feel that arrival, you can keep the form even when you stop counting on your fingers.",
      },
      {
        kind: "strum",
        intro: "Straight eighths at a slow blues tempo. Four bars of A7 — the opening line of the form. Linger on the downstroke when you try this on a guitar and it will start to shuffle.",
        bpm: 68,
        pattern: STRAIGHT,
        bars: 4,
        changes: [{ atBar: 0, label: "A7" }],
      },
    ],
  },
  {
    id: "major-scale",
    level: "intermediate",
    title: "The major scale, in one shape",
    minutes: 9,
    summary: "The step pattern, then a closed G major shape you can actually use.",
    steps: [
      {
        kind: "teach",
        body: [
          "The major scale is whole, whole, half, whole, whole, whole, half. In G that is G A B C D E F#. The F# is not optional. If you play F natural you have left G major.",
          "This shape keeps you between frets 2 and 5, root on the low E at fret 3. Three notes on most strings. It is not the only G major on the guitar. It is a complete one you can memorize this week.",
          "Play it ascending and say the note names once a day, not every rep. Names on every rep make the fingers wait for the mouth. Names once a day keep you from becoming a shape with no pitch.",
        ],
        scale: { root: "G", scaleId: "major", box: G_MAJOR_SHAPE },
      },
      {
        kind: "find",
        intro: "F# is the note that makes this G major and not G Mixolydian. Both of them are in the shape.",
        targets: [
          { string: 2, fret: 4, prompt: "F# on the D string, 4th fret" },
          { string: 5, fret: 2, prompt: "F# on the high e, 2nd fret" },
        ],
      },
      {
        kind: "choose",
        prompt: "The major scale’s step pattern is…",
        options: [
          { id: "wwhwwwh", label: "Whole whole half, whole whole whole half" },
          { id: "whwwwhw", label: "Whole half whole, whole whole half whole" },
          { id: "all", label: "All whole steps" },
        ],
        answer: "wwhwwwh",
        why: "The half steps sit between the 3rd and 4th degrees, and between the 7th and the octave. In G those are B–C and F#–G. Find those on the shape and the pattern stops being a slogan.",
      },
    ],
  },
  {
    id: "caged",
    level: "intermediate",
    title: "CAGED, starting with two shapes",
    minutes: 8,
    summary: "Five open chords become a map. You only need E and A shapes to get across the neck.",
    steps: [
      {
        kind: "teach",
        body: [
          "CAGED says the open C, A, G, E, and D shapes are the same chords higher up the neck once a barre replaces the nut. The practical version: learn the E shape and the A shape first. They cover a lot of songs and they line up with pentatonic boxes you already know.",
          "C major as an A-shape barre sits at the 3rd fret (the root is on the A string). C major as an E-shape barre sits at the 8th fret (the root is on the low E, and again on the high e). Same chord, two neighborhoods. Notes in between are not a new chord. They are this one, visited from somewhere else.",
          "When you move a shape, the root moves with it. If you do not know where the root is inside the shape, you cannot name the chord you are holding. E-shape: root on the low E under the barre, and on the high e. A-shape: root on the A string under the barre.",
        ],
        chordIds: ["C-barre", "C-e-shape", "C"],
      },
      {
        kind: "find",
        intro: "Roots of those two C barres. Not every note — the roots, so the shape has an address.",
        targets: [
          { string: 1, fret: 3, prompt: "A-shape C: root on the A string, 3rd fret" },
          { string: 0, fret: 8, prompt: "E-shape C: root on the low E, 8th fret" },
          { string: 5, fret: 8, prompt: "Same E-shape: root on the high e, 8th fret" },
        ],
      },
      {
        kind: "choose",
        prompt: "CAGED is a system for…",
        options: [
          { id: "map", label: "Seeing one chord in several places on the neck" },
          { id: "brand", label: "A brand of strings" },
          { id: "pick", label: "A picking pattern in 5/4" },
        ],
        answer: "map",
        why: "It is a map, not a style. You can play folk, blues, or jazz and still use it. The failure mode is collecting five shapes and never asking which note is the root.",
      },
    ],
  },
  {
    id: "five-boxes",
    level: "intermediate",
    title: "Out of the first box",
    minutes: 8,
    summary: "Box 1 connects to box 2. The neck is longer than five frets.",
    steps: [
      {
        kind: "teach",
        body: [
          "Box 1 in A minor pentatonic runs out around fret 8. Box 2 continues: low E 8 and 10, A string 7 and 10, D 7 and 9, G 7 and 9, B 8 and 10, high e 8 and 10. The root A on the D string is now at fret 7, which you already used, and the next root up the low E is fret 12 — the octave, same note name, box 1 again an octave higher.",
          "Do not jump. Slide or shift on one string. A practical exit from box 1: you are on the G string at fret 7 (D). The next note in box 2 on that string is fret 9 (E). The hand moves up. Index takes over what the ring was doing when you settle.",
          "There are three more boxes after this. Learn the connection between 1 and 2 until it is boring. Then add box 5, which sits just below box 1. Five boxes memorized in a weekend and connected in none is the usual waste of a Sunday.",
        ],
        scale: { root: "A", scaleId: "min-pent", box: [...BOX1_A, ...BOX2_A] },
      },
      {
        kind: "find",
        intro: "Leave box 1 on purpose. These notes are the gate into box 2.",
        targets: [
          { string: 3, fret: 7, prompt: "Still box 1: G string, 7th fret" },
          { string: 3, fret: 9, prompt: "Into box 2: G string, 9th fret" },
          { string: 0, fret: 10, prompt: "Low E, 10th fret — the top of box 2 on that string" },
        ],
      },
      {
        kind: "choose",
        prompt: "When a box runs out of room, you should…",
        options: [
          { id: "shift", label: "Shift into the next shape on a single string" },
          { id: "pinky", label: "Keep stretching with the pinky so you never move" },
          { id: "retune", label: "Retune so the notes come to you" },
        ],
        answer: "shift",
        why: "Position shifts are the instrument. A stretch that avoids a shift teaches a habit you will have to undo the moment the melody is longer than four frets.",
      },
    ],
  },
  {
    id: "bending",
    level: "intermediate",
    title: "Bending in tune",
    minutes: 7,
    summary: "A bend is a pitch, not a distance. The note two frets up is the answer key.",
    steps: [
      {
        kind: "teach",
        body: [
          "In A minor pentatonic, the B string at fret 8 is G. A whole step above G is A — the root. The same A sits, unbent, at the 10th fret of that string. That fretted note is your tuner.",
          "Support the bend with two fingers behind the one on fret 8, or simply barre the force with index and middle helping the ring. Bend by rotating the wrist, toward the ceiling on this string, not by yanking with the fingertip alone.",
          "Procedure: play fret 10 and sing it. Then play fret 8 and bend until the pitch matches what you just sang. If it is sharp, you overshot. If it is flat, the string still has room. Check with the tuner on the Bench when you want a second opinion. The fret is the authority either way.",
        ],
        callout: "Mute the other strings. A bend that rings three open strings is not expressive. It is unfocused.",
        scale: { root: "A", scaleId: "min-pent", box: BOX1_A },
      },
      {
        kind: "choose",
        prompt: "A reliable way to know a whole-step bend is in tune is…",
        options: [
          { id: "match", label: "Match the pitch of the note two frets higher" },
          { id: "slip", label: "Bend until the string slips off the fret" },
          { id: "always", label: "Always push the same number of millimeters" },
        ],
        answer: "match",
        why: "Strings and frets do not bend at a constant distance. The G string takes more effort than the B string. Pitch is the target. The note two frets above a whole-step bend is the same pitch, which is why the check works.",
      },
      {
        kind: "find",
        intro: "The note you bend, then the note you are aiming at.",
        targets: [
          { string: 4, fret: 8, prompt: "Bend from here: B string, 8th fret (G)" },
          { string: 4, fret: 10, prompt: "Target: B string, 10th fret (A)" },
        ],
      },
    ],
  },
  {
    id: "triads",
    level: "intermediate",
    title: "Triads on the top three strings",
    minutes: 9,
    summary: "Three notes, close together, easy to move. This is how rhythm guitar thins out and gets clearer.",
    steps: [
      {
        kind: "teach",
        body: [
          "A triad is three notes: root, third, fifth. On the G, B, and high e strings you can play major and minor shapes that slide.",
          "With the root on the G string, major is fret n, fret n, fret n−2 (G string, B, high e). Minor is n, n−1, n−2. A minor at the 2nd fret is 2, 1, 0 — you have been playing the top of an Am chord without calling it a triad.",
          "C major in this family is G-string 5, B-string 5, high e 3. Move the minor shape to fret 7 and you have D minor. These are the chords of a song, voiced where a vocal can sit on top of them. You no longer need six strings to sound like you mean it.",
        ],
        chordIds: ["Am-triad", "C-triad", "Dm-triad", "Em-triad"],
      },
      {
        kind: "find",
        intro: "The A minor triad, top three strings. Low strings stay out.",
        targets: [
          { string: 3, fret: 2, prompt: "G string, 2nd fret — the root A" },
          { string: 4, fret: 1, prompt: "B string, 1st fret — C" },
          { string: 5, fret: 0, prompt: "Open high e — E" },
        ],
      },
      {
        kind: "choose",
        prompt: "A triad contains…",
        options: [
          { id: "3", label: "Three notes: root, third, and fifth" },
          { id: "5", label: "Five notes, like a pentatonic scale" },
          { id: "2", label: "Only the root and the fifth" },
        ],
        answer: "3",
        why: "Root and fifth alone is a power chord, and it has no third, so it is not major or minor. The third is the note that decides. When you can find the third inside a triad shape, you can choose the color on purpose.",
      },
    ],
  },
  {
    id: "fingerstyle",
    level: "intermediate",
    title: "A fingerstyle pattern",
    minutes: 8,
    summary: "Thumb and fingers get different jobs. The pattern is simple. The evenness is the work.",
    steps: [
      {
        kind: "teach",
        body: [
          "Classical names, still useful: P thumb, I index, M middle, A ring. The thumb takes the bass. The fingers take the top. They do not swap jobs every beat while you are learning this.",
          "Plant lightly if it helps you aim, then let the fingertips leave the string. A pattern over C or Am: thumb, index, middle, ring — one note each, even quarters. Bass on the root, then the top three strings in order.",
          "The thumb tone should be warmer and a little louder than the fingers, not a stomp. If the pattern rushes, it is almost always the fingers hurrying back to the thumb. Count the four attacks as equals.",
        ],
        callout: "Nails or no nails is a later argument. Flesh is enough to learn the pattern. Consistency beats tone shopping.",
      },
      {
        kind: "strum",
        intro: "Four taps per bar, one for each pluck: thumb, index, middle, ring. Think even quarters. Two bars.",
        bpm: 63,
        pattern: ARPEGGIO,
        bars: 2,
        changes: [{ atBar: 0, label: "P  ·  I  ·  M  ·  A" }],
      },
      {
        kind: "check",
        intro: "On a guitar, not on the screen. Be strict.",
        items: [
          "The thumb only plays a bass string",
          "The three finger-notes are close to the same volume",
          "I can loop four bars of Am or C without a stall",
        ],
      },
    ],
  },
  {
    id: "modes",
    level: "advanced",
    title: "Two modes, in plain language",
    minutes: 9,
    summary: "Dorian and Mixolydian. Not Greek trivia — a one-note difference you can hear.",
    steps: [
      {
        kind: "teach",
        body: [
          "A mode is a scale with a home note. A Dorian is the notes of G major, but A is home. If you “play G major over Am” and keep landing on G, you are not playing A Dorian. You are playing G major and hoping.",
          "A Dorian is A minor with one change: the 6th degree is F#, not F. That raised 6th is the color. It is why Santana-ish and a lot of modal rock vamps feel brighter than natural minor without becoming major.",
          "A Mixolydian is A major with one change: the 7th is G, not G#. That lowered 7th is the dominant-7th sound, and it is why major-key rock often disagrees with the leading tone you were taught in school. Over A7, Mixolydian fits. Major scale, with G#, fights the chord.",
        ],
        callout: "One changed note, aimed at the chord, beats seven modes memorized and never compared.",
      },
      {
        kind: "ear",
        intro: "Two short phrases in A. One is natural minor (it uses F). One is Dorian (it uses F#). Pick the Dorian phrase.",
        mode: "dorian",
        rounds: 3,
      },
      {
        kind: "choose",
        prompt: "Mixolydian differs from the major scale by…",
        options: [
          { id: "b7", label: "A lowered 7th" },
          { id: "s4", label: "A raised 4th" },
          { id: "no5", label: "Leaving out the 5th" },
        ],
        answer: "b7",
        why: "Major: 1 2 3 4 5 6 7. Mixolydian: 1 2 3 4 5 6 b7. In A, that is G instead of G#. The chord that agrees with it is A7, not Amaj7.",
      },
    ],
  },
  {
    id: "shells",
    level: "advanced",
    title: "Shells and a ii–V–I",
    minutes: 9,
    summary: "The 3rd and the 7th define the chord. The rest can be optional.",
    steps: [
      {
        kind: "teach",
        body: [
          "In C major, a ii–V–I is Dm7, G7, Cmaj7. Jazz rhythm guitar often plays shells: the root if you want it, plus the 3rd and the 7th, and little else. Those two notes tell you minor 7 from dominant 7 from major 7. The fifth usually does not.",
          "A comfortable set: Dm7 as x535xx, G7 as 3x34xx, Cmaj7 as x324xx. You do not need to grip them all today. You need to see the guide tones move.",
          "From Dm7 to G7, the C on the G string (5th fret) falls to B (4th fret). The F stays. From G7 to Cmaj7, that F falls to E, and the B stays. Chord changes are voice movements. If your hand leaps and the notes jump, the progression sounds like three strangers.",
        ],
        chordIds: ["Dm7-shell", "G7-shell", "Cmaj7-shell"],
      },
      {
        kind: "find",
        intro: "The guide tone that moves from Dm7 to G7. Tap the C, then the B it falls to.",
        targets: [
          { string: 3, fret: 5, prompt: "C, the 7th of Dm7: G string, 5th fret" },
          { string: 3, fret: 4, prompt: "B, the 3rd of G7: G string, 4th fret" },
        ],
      },
      {
        kind: "choose",
        prompt: "Shell voicings keep which pair, when they have to choose?",
        options: [
          { id: "37", label: "The 3rd and the 7th" },
          { id: "15", label: "Only the root and the fifth" },
          { id: "open", label: "Whatever open strings are nearby" },
        ],
        answer: "37",
        why: "Root and fifth do not tell major from minor, and they do not tell a dominant 7 from a major triad. The 3rd sets the color. The 7th sets the function. Together they are the chord.",
      },
    ],
  },
  {
    id: "voice-leading",
    level: "advanced",
    title: "Voice-leading the triads",
    minutes: 8,
    summary: "Walk C, Dm, Em, F, and G on the top strings without leaping.",
    steps: [
      {
        kind: "teach",
        body: [
          "Same string set as the triad lesson. Root on the G string. In C major: C is 5-5-3, Dm is 7-6-5, Em is 9-8-7, F is 10-10-8, G is 12-12-10. Read those as G-string, B-string, high e.",
          "Look at the movement, not the fret numbers. Each shape shifts up by about two frets, and one note sometimes moves by one. That is voice leading: each voice takes the smallest step that still spells the next chord.",
          "Play them as quarter notes under a slow count. Then play only the high e line: 3, 5, 7, 8, 10. That line is G, A, B, C, D — a scale, produced by chords. When you can hear the line, your comping will stop sounding like a list.",
        ],
        chordIds: ["C-triad", "Dm-triad", "Em-triad", "F-triad", "G-triad"],
      },
      {
        kind: "find",
        intro: "The Em in the chain. Three notes, smallest fingers you can manage.",
        targets: [
          { string: 3, fret: 9, prompt: "G string, 9th fret — E" },
          { string: 4, fret: 8, prompt: "B string, 8th fret — G" },
          { string: 5, fret: 7, prompt: "High e, 7th fret — B" },
        ],
      },
      {
        kind: "choose",
        prompt: "Voice leading means…",
        options: [
          { id: "small", label: "Moving each note as little as possible into the next chord" },
          { id: "bass", label: "Always jumping to the next root in the bass" },
          { id: "key", label: "Changing key every bar" },
        ],
        answer: "small",
        why: "The root can move by a fourth — D to G — while an inner voice moves by a single fret. If every string leaps to a new open chord, you have changed chords and abandoned the line. Both skills matter. They are not the same skill.",
      },
    ],
  },
  {
    id: "motif",
    level: "advanced",
    title: "A motif, not a scale",
    minutes: 8,
    summary: "A short idea with a rhythm. Repeat it. Move it. Stop talking before the bar is full.",
    steps: [
      {
        kind: "teach",
        body: [
          "A solo made of “the pentatonic, in order, at the same speed” is a scale demonstration. A motif is a sentence: here, three notes and a rest. In A minor pentatonic the idea is A, C, D — low E fret 5, low E fret 8, A string fret 5. Play them as two eighths and a quarter, then leave a gap.",
          "Development is not a new lick. Start the same rhythm on the next scale note: C, D, E — low E fret 8, A string fret 5, A string fret 7. Same rhythm, new address. That is a sequence. Listeners hear the rhyme even if they do not play guitar.",
          "The rest is part of the motif. If you fill it, you have deleted the thing that made the phrase recognizable. Record yourself only when you can sing the rhythm back without the guitar.",
        ],
        scale: { root: "A", scaleId: "min-pent", box: BOX1_A },
        callout: "Phrase 1: A C D. Phrase 2: C D E. Then stop. Play the two phrases again instead of inventing a third.",
      },
      {
        kind: "find",
        intro: "Tap phrase 1, then phrase 2. Hear them as a pair, not six unrelated dots.",
        targets: [
          { string: 0, fret: 5, prompt: "Phrase 1: A — low E, 5th fret" },
          { string: 0, fret: 8, prompt: "Phrase 1: C — low E, 8th fret" },
          { string: 1, fret: 5, prompt: "Phrase 1: D — A string, 5th fret" },
          { string: 0, fret: 8, prompt: "Phrase 2: C — low E, 8th fret" },
          { string: 1, fret: 5, prompt: "Phrase 2: D — A string, 5th fret" },
          { string: 1, fret: 7, prompt: "Phrase 2: E — A string, 7th fret" },
        ],
      },
      {
        kind: "choose",
        prompt: "The rest between the phrases is…",
        options: [
          { id: "part", label: "Part of the idea" },
          { id: "mistake", label: "A mistake you should fill" },
          { id: "singers", label: "Something only singers need" },
        ],
        answer: "part",
        why: "Silence is how a listener knows the sentence ended. Guitarists under-use it because the hands want a job. Give the motif time to be heard, then answer it.",
      },
    ],
  },
  {
    id: "performance",
    level: "advanced",
    title: "A performance you can repeat",
    minutes: 10,
    summary: "Arrange the axis progression. Play it twice. End on purpose.",
    steps: [
      {
        kind: "teach",
        body: [
          "Material: G – D – Em – C, one bar each. G major pentatonic (G A B D E) if you want a major color, or E minor pentatonic if you want it darker. Pick one and stay with it.",
          "Form, 32 bars. Bars 1–8: chords, quarter-note downs, quieter. Bars 9–16: the same chords with the eighth-note pattern, slightly louder. Bars 17–24: the motif from the previous lesson, transposed so it starts on G (low E, 3rd fret) and answered once. Bars 25–32: chords again, and the last chord is a G you let ring. Count in two beats before bar 1. Every time.",
          "The practice split when you are stuck is still the same three fives: five minutes of time, five of changes, five of the actual music. Not fifty of a new scale.",
        ],
        callout: "Two clean playthroughs beat one dramatic one. If it only works once, it is not finished.",
      },
      {
        kind: "check",
        intro: "After you have played it twice, without stopping to fix a note.",
        items: [
          "I counted in before I started",
          "Chord changes landed on beat one",
          "I used one motif, not a tour of the box",
          "I ended on the root and let it ring",
          "The second time was not a different arrangement",
        ],
      },
      {
        kind: "choose",
        prompt: "If the performance wobbles, the first fix is usually…",
        options: [
          { id: "tempo", label: "Slow the tempo until it is repeatable" },
          { id: "notes", label: "Add more notes so the gaps feel covered" },
          { id: "tune", label: "Change tuning" },
        ],
        answer: "tempo",
        why: "You already know this from the first week, and it is still true. Speed you cannot repeat is not your tempo. Add notes only after the form survives a second playthrough at a speed you can speak over.",
      },
    ],
  },
];

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}

export function lessonIndex(id: string): number {
  return LESSONS.findIndex((lesson) => lesson.id === id);
}

export function nextLesson(id: string): Lesson | undefined {
  const index = lessonIndex(id);
  if (index < 0) return LESSONS[0];
  return LESSONS[index + 1];
}
