type StudyPair = readonly [studyTerm: string, matchingTerm: string];

export function shuffle<T>(values: Iterable<T>): T[] {
  // Shuffle a copy so the caller's data stays in its original order.
  const items = [...values];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function getMatchingTerms(studyPairs: readonly StudyPair[], studyTerm: string){
  return new Set(
    studyPairs.filter(([term]) => term === studyTerm).map(([, matchingTerm]) => matchingTerm),
  );
}

export function generateQuestion(studyPairs: readonly StudyPair[]) {
  const studyTerms = new Set(studyPairs.map(([studyTerm]) => studyTerm));
  const cardTerms = new Set(studyPairs.map(([, matchingTerm]) => matchingTerm));

  for (const studyTerm of shuffle(studyTerms)) {
    const validMatches = getMatchingTerms(studyPairs, studyTerm)
    
    // Other valid matches cannot be shown as incorrect cards.
    const nonMatchingTerms = [...cardTerms].filter(term => !validMatches.has(term));
    if (nonMatchingTerms.length < 3) continue;

    const correctMatch = shuffle(validMatches)[0];
    const wrongMatch = shuffle(nonMatchingTerms).slice(0, 3);
    const cardOptions = shuffle([correctMatch, ...wrongMatch]);
    return { studyTerm, cardOptions, correctMatch };
  }

  return null;
}
