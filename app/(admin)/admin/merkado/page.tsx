import { PlaceholderPage } from "@/components/placeholder-page";
import { copy } from "@/lib/copy";

export default function Page() {
  return <PlaceholderPage title={`${copy.nav.admin} · ${copy.module.merkado}`} />;
}
