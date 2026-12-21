const repeat = (n: number, f: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => f(i)).join("");
export function illustrate() {
  document.querySelector("#mark")!.innerHTML = repeat(
    12,
    (i) =>
      `<rect x="18" y="2" width="4" height="15" transform="rotate(${i * 30} 20 20)"/>`,
  );
  document.querySelector("#art")!.innerHTML =
    repeat(87, (i) => {
      const t = i / 86;
      return `<ellipse rx="${53 + 24 * Math.cos(t * Math.PI * 2)}" ry="${93 + 13 * Math.sin(t * Math.PI * 2)}" transform="translate(${101 + 298 * t} ${128 + 18 * Math.sin(t * Math.PI * 2)}) rotate(${-38 + 220 * t})"/>`;
    }) +
    '<path d="M6 20h12m-6 -6v12M482 20h12m-6 -6v12M6 240h12m-6 -6v12M482 240h12m-6 -6v12"/>';
}
export function icon(id: string) {
  const shapes: Record<string, string> = {
    better: repeat(
      7,
      (i) =>
        `<rect x="${3 + 2.7 * i}" y="${21 - 3 * i}" width="${16 + 1.3 * i}" height="${16 + 1.3 * i}"/>`,
    ),
    break: repeat(
      8,
      (i) => `<path d="M${3 + i * 2} 3l6 14-7 20M${24 + i * 2} 3l-7 20 6 14"/>`,
    ),
    find: repeat(
      7,
      (i) => `<circle cx="${14 + i * 2}" cy="${14 + i * 2}" r="11"/>`,
    ),
    gap: repeat(
      6,
      (i) =>
        `<path d="M20 ${2 + 2 * i} A${18 - 2 * i} ${18 - 2 * i} 0 1 0 ${38 - 2 * i} 20"/>`,
    ),
    assume: repeat(
      7,
      (i) =>
        `<path d="M2 ${32 - i * 3}L20 ${37 - i * 3} 38 ${32 - i * 3} 20 ${27 - i * 3}Z"/>`,
    ),
    alternate: repeat(
      7,
      (i) =>
        `<path d="M${3 + i * 2.5} 38 Q${3 + i * 2.5} ${4 + i * 2.5} 38 ${4 + i * 2.5}"/>`,
    ),
    test: repeat(
      6,
      (i) =>
        `<path d="M${3 + i * 3} 3L${37 - i * 3} 37H${3 + i * 3}L${37 - i * 3} 3Z"/>`,
    ),
    claim: repeat(6, (i) => `<circle cx="20" cy="20" r="${3 + i * 3}"/>`),
    solve: repeat(
      6,
      (i) =>
        `<ellipse cx="20" cy="20" rx="8" ry="18" transform="rotate(${30 * i} 20 20)"/>`,
    ),
    flip: repeat(
      7,
      (i) =>
        `<rect width="24" height="24" x="8" y="8" transform="rotate(${7 * i} 20 20)"/>`,
    ),
    cut: repeat(9, (i) => `<path d="M${3 + 4 * i} 36V${3 + 3 * i}"/>`),
  };
  return `<svg aria-hidden="true" viewBox="0 0 40 40">${shapes[id]}</svg>`;
}
export const copyIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/></svg>';

// Deterministic line studies for the ten revision groups.
export function motif(group: number, position: number) {
  const lines = repeat(12, i => {
    const angle = i * (2 + (position * 7) % 19);
    const x = 11 + i * 1.6;
    const y = 20 + 6 * Math.sin(i * (group + 1 + position) / 10);
    return (group + position) % 2
      ? `<ellipse cx="${x}" cy="${y}" rx="${4 + group / 2}" ry="12" transform="rotate(${angle} ${x} ${y})"/>`
      : `<rect x="9" y="9" width="22" height="22" rx="${group / 3}" transform="rotate(${angle} 20 20) scale(${1 - i * .048}) translate(${i * 1.4} ${i * 1.4})"/>`;
  });
  return `<svg aria-hidden="true" viewBox="-2 -2 44 44">${lines}</svg>`;
}
