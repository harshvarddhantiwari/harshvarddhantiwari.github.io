// Section starts are document coordinates, cached whenever layout changes.
export function sectionIndex(starts: number[], scrollY: number, readingLine: number, maxScroll: number) {
  if (scrollY <= 0) return 0;
  if (scrollY >= maxScroll - 1) return starts.length - 1;
  for (let i = starts.length - 1; i > 0; i--) {
    if (starts[i] <= scrollY + readingLine) return i;
  }
  return 0;
}
