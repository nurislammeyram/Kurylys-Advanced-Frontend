import { use, type Context } from 'react';

/** Reads a context and fails loudly if its provider is missing above in the tree. */
export function useRequiredContext<T>(context: Context<T | null>, providerName: string): T {
  const value = use(context);
  if (value === null) throw new Error(`Wrap this component in <${providerName}>.`);
  return value;
}
