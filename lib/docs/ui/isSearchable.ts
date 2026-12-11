/**
 * Whether a page belongs in docs search: deprecated endpoints stay readable at
 * their URL and in the sidebar, but search sends readers to what replaces them.
 *
 * @param page - A page from the manifest.
 * @returns False for a deprecated endpoint.
 */
export function isSearchable(page: { deprecated?: boolean }): boolean {
  return !page.deprecated;
}
