// Two-terminal rheostat: the incoming wire ends at the wiper.
export function slidingContact(left, y, width, fraction, color) {
  const contact = left + width * (1 - fraction);
  const bend = left - 21;
  return `<g stroke="${color}" stroke-width="2" stroke-linejoin="round">
    <path d="M${bend} ${y}v-35H${contact}v15" fill="none"/>
    <path d="M${contact - 4} ${y - 20}h8l-4 9Z" fill="${color}"/>
    <rect x="${left}" y="${y - 11}" width="${width}" height="22" fill="#17191e"/>
  </g>`;
}
