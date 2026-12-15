import { redirect } from "next/navigation";
import { dashboardHome } from "@/domain/workspace-navigation";

export default function LegalEntityHome() {
  redirect(dashboardHome);
}
