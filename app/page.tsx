import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="rounded-2xl bg-secondary px-5 py-8 text-secondary-foreground sm:px-8 sm:py-12">
          <p className="text-xs font-medium tracking-[0.16em] uppercase sm:text-sm">
            Maayong adlaw
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-6xl">
            USAB
          </h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-secondary-foreground/80 sm:mt-4 sm:text-lg sm:leading-8">
            Sugdan natos pag-Usab. Usa ka gamay nga buhat matag adlaw.
          </p>
          <Button className="mt-6 h-11 px-5 sm:mt-8 sm:h-12 sm:px-6 sm:text-base" size="lg">
            Padayon
          </Button>
        </section>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Karon nga adlaw</CardTitle>
            <CardDescription className="sm:text-base">
              Buhata, subaya, bawion, balik.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="leading-6 text-muted-foreground sm:text-base sm:leading-7">
              I-scan, i-ila, unya ihatod sa hustong agihan.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
