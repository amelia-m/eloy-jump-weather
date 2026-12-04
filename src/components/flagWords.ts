/** Who the reader turns to, after "not clearance to jump" (the maintainer,
 *  2026-12-04: "use your judgment and abide by dropzone guidance", and on a
 *  student profile "check with your instructor"; then "and uspa BSRs"). Words of hers, no figure
 *  and no verdict; one sentence for the bar and the list alike. */
export function whoDecides(student: boolean): string {
  return student
    ? 'Check with your instructor, and follow the drop zone’s guidance and USPA’s Basic Safety Requirements.'
    : 'Use your own judgment, and follow the drop zone’s guidance and USPA’s Basic Safety Requirements.';
}
