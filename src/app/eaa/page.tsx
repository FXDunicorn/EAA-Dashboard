import { redirect } from "next/navigation";
import { analysisHome } from "@/domain/workspace-navigation";

export default function EaaPage() {
  redirect(analysisHome);
}
