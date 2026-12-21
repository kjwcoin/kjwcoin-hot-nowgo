// The first rollout is deliberately limited to the HOT production host and local testing.
// Vercel builds the same main branch for all three projects.
export function isSpaceStyledHotMapHost(variant: string, host: string | null): boolean {
  return variant === 'hot' && /^(?:hot\.nowgo\.space|hot\.localhost)(?::\d+)?$/i.test(host ?? '');
}

export const spaceMapTasteLinks = [
  {name: 'HOT', href: 'https://hot.nowgo.space/'},
  {name: 'RICH', href: 'https://rich.nowgo.space/'},
  {name: 'SWEET', href: 'https://sweet.nowgo.space/'},
] as const;

// New tabs only use real records. Leave legacy views and their existing data handling alone.
export function mapMenuAllowedInRollout(menu: {isDemo: boolean}, enabled: boolean): boolean {
  return !enabled || menu.isDemo === false;
}
