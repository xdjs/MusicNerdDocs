import manifest from '../content/manifest.json';
import { docHref } from './docs-paths';
export { docHref, headingId, resolveDocsHref } from './docs-paths';

export type DocPage = {
  slug: string; title: string; sidebarTitle?: string; description: string; category: string; group: string;
  source: string; body: string; searchText: string; compiled?: string; gap?: string; deprecated?: boolean;
  headings: {title: string; id: string}[];
  api?: {method: string; path: string; spec: string | null};
};
export const docs: DocPage[] = manifest as DocPage[];
/** The slice of a page the header, sidebar and search need on the client. */
export type NavPage = Pick<DocPage,'slug'|'title'|'sidebarTitle'|'category'|'group'|'api'|'searchText'|'deprecated'>;
/** Every page as the header, sidebar and search see it. */
export const navPages: NavPage[] = docs.map(({slug,title,sidebarTitle,category,group,api,searchText,deprecated})=>({slug,title,sidebarTitle,category,group,api,searchText,deprecated}));
export const docsRoutes = ['/', '/api-reference', ...docs.filter(p=>p.slug).map(p=>docHref(p.slug))];
export const docsCategories = [...new Set(docs.map(page=>page.category))];
