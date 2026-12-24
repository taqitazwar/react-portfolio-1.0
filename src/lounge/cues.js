// Each themed cue stays locked until its wall pictures have been viewed.
export const cues = [
  { id: 'dragon', name: 'Dragon', unlocks: 'Both hackathons', prints: [1, 2], view: 'gallery', swatch: '#1f8a55' },
  { id: 'fire', name: 'Fire', unlocks: 'Projects and bots', prints: [5, 6], view: 'gallery', swatch: '#ff5a1f' },
  { id: 'tide', name: 'Tide', unlocks: 'The résumé', prints: [9], view: 'resume', swatch: '#2f8fdb' },
  { id: 'storm', name: 'Storm', unlocks: 'A year at CoLab', prints: [0], view: 'gallery', swatch: '#8d6bff' },
  { id: 'grove', name: 'Grove', unlocks: 'Volunteering', prints: [3], view: 'gallery', swatch: '#6f9a45' },
  { id: 'pitch', name: 'Pitch', unlocks: 'Softball and footy', prints: [7, 8], view: 'gallery', swatch: '#d7b15a' },
];

export const wallPrints = [0, 1, 2, 3, 5, 6, 7, 8];

export function cueForPrint(index) {
  return cues.find(cue => cue.prints.includes(index));
}

export function cueReady(cue, seen) {
  return cue.prints.every(print => seen.includes(print));
}

export function unlockedCues(seen) {
  return cues.filter(cue => cueReady(cue, seen)).map(cue => cue.id);
}

export function seenCount(cue, seen) {
  return cue.prints.filter(print => seen.includes(print)).length;
}
