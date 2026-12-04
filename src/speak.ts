
// Reads text aloud using the browser's built-in text-to-speech.
// Must be called directly from a click/tap handler (phones block it otherwise).

// Terms the browser's voice tends to mispronounce.
// Each entry is [what appears on the card, how it should be spoken].
// Matching ignores upper/lower case. Longer terms go first.
const PRONUNCIATIONS: [RegExp, string][] = [
  [/HMG-CoA/gi, 'H M G co A'],
  [/COPD/gi, 'C O P D'],
  [/GLP-1/gi, 'G L P 1'],
  [/angiotensin II/gi, 'angiotensin 2'],
  [/\bCeftriaxone\b/gi, 'sef try ax own'],
  [/\bNifedipine\b/gi, 'nye fed uh peen'],
  [/Type II Diabetes/gi, 'type II dye-uh-BEE-teez'],
  [/Meropenem/gi, 'meh-row-peh-nem'],
  [/Nitrofurantoin/gi, 'nye-tro-fur-ran-toyn']
];

// Turns the text shown on a card into text that sounds right when spoken.
// applyFixes determines whether manual pronunciation overrides are applied.
export function toSpeakable(
  text: string,
  applyFixes: boolean = true
): string {
  // Pass 1: Return the original text without manual pronunciation fixes.
  if (!applyFixes) {
    return text.replace(/-/g, ' ');
  }

  // Pass 2: Apply manual pronunciation fixes.
  const fixed = PRONUNCIATIONS.reduce(
    (result, [pattern, spoken]) => result.replace(pattern, spoken),
    text,
  );

  // Read hyphens as pauses ("beta-2" -> "beta 2").
  return fixed.replace(/-/g, ' ');
}

// Keep a reference so the browser doesn't discard the utterance mid-speech.
let current: SpeechSynthesisUtterance | null = null;

export function speak(text: string, applyFixes: boolean = true) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const synth = window.speechSynthesis;

  // Only cancel if something is actually playing.
  // Cancelling right before speaking can make phone browsers ignore the first tap.
  if (synth.speaking || synth.pending) synth.cancel();

  const utterance = new SpeechSynthesisUtterance(
    toSpeakable(text, applyFixes)
  );

  utterance.lang = 'en-US';
  utterance.rate = 0.9; // Slightly slower helps with drug names.

  current = utterance;
  synth.speak(current);
}
