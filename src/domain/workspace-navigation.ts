export const entityHome = "/legal-entities/intesa-sanpaolo";
export const dashboardHome = `${entityHome}/dashboard`;
export const analysisHome = `${entityHome}/analysis`;
export const dashboardInterventions = `${dashboardHome}/interventions`;

export type WorkspaceMode = "selection" | "dashboard" | "analysis";
export function workspaceMode(pathname: string): WorkspaceMode {
  if (["/", "/login", "/legal-entities"].includes(pathname)) return "selection";
  if (
    pathname === entityHome ||
    pathname === dashboardHome ||
    pathname.startsWith(`${dashboardHome}/`)
  )
    return "dashboard";
  return "analysis";
}
