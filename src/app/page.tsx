import Image from "next/image";
import { Can } from "./can";
import { Header } from "./header";
import { Hero } from "./hero";
import { Order } from "./order";
import { Cursor } from "./cursor";
import { Motion } from "./motion";

// Från burkens etikett
const facts = [
  {
    title: "Gjord på äppeljuice",
    body: "4,7 % äppeljuice från koncentrat, med citronsyra och äppelsyra.",
  },
  { title: "Sex B-vitaminer", body: "B3, B5, B6, B7, B9 och B12." },
  { title: "Pantburk", body: "Aluminiumburk på 330 ml med 2 kr i pant." },
];

// Näringsvärdesdeklaration från burkens etikett (src/assets/zeil-image.pdf.png)
type Row = {
  name: string;
  per100: string;
  perCan?: string;
  ri?: string;
  sub?: boolean;
  group?: boolean;
};
const nutrition: Row[] = [
  { name: "Energi", per100: "13 kJ / 3 kcal", perCan: "43 kJ / 10 kcal" },
  { name: "Fett", per100: "0 g" },
  { name: "varav mättat fett", per100: "0 g", sub: true },
  { name: "Kolhydrat", per100: "0,5 g" },
  { name: "varav sockerarter", per100: "0,5 g", sub: true },
  { name: "Protein", per100: "0 g" },
  { name: "Salt", per100: "0,06 g" },
  {
    name: "Niacin (vitamin B3)",
    per100: "2,4 mg",
    perCan: "7,9 mg",
    ri: "50 %",
    group: true,
  },
  {
    name: "Pantotensyra (vitamin B5)",
    per100: "0,9 mg",
    perCan: "3 mg",
    ri: "60 %",
  },
  { name: "Vitamin B6", per100: "0,21 mg", perCan: "0,7 mg", ri: "41 %" },
  {
    name: "Biotin (vitamin B7)",
    per100: "7,5 µg",
    perCan: "25 µg",
    ri: "62 %",
  },
  {
    name: "Folsyra (vitamin B9)",
    per100: "30 µg",
    perCan: "0,1 mg",
    ri: "30 %",
  },
  { name: "Vitamin B12", per100: "0,37 µg", perCan: "1,2 µg", ri: "30 %" },
];

/** Keeps each number with its unit ("0,5 g") but lets "13 kJ / 3 kcal" wrap at the slash on small phones */
const keepUnits = (v: string) =>
  v
    .split(" / ")
    .map((part) => part.replace(/ /g, "\u00a0"))
    .join(" / ");

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Hoppa till innehållet
      </a>
      <Cursor />
      <Motion>
        <Header />

        <main id="main" tabIndex={-1} className="outline-none">
          <Hero />

          {/* The can */}
          <section
            id="can"
            className="flex min-h-svh items-center overflow-hidden py-28"
          >
            <div className="wrap grid items-center gap-16 md:grid-cols-[1.1fr_1fr]">
              <div>
                <h2
                  data-split
                  className="text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02] font-light tracking-[-0.04em]"
                >
                  En smak, en burk
                </h2>
                <p
                  data-fade
                  className="mt-6 max-w-[40ch] text-lg leading-relaxed text-mist"
                >
                  Zeil finns i en enda smak. Fortsätt skrolla så vrider sig
                  burken, så att du kan läsa hela etiketten.
                </p>
                <dl
                  data-stagger
                  className="mt-12 divide-y divide-rope border-y border-rope"
                >
                  {facts.map((f) => (
                    <div
                      key={f.title}
                      className="grid gap-1 py-5 sm:grid-cols-[180px_1fr] sm:gap-6"
                    >
                      <dt className="font-semibold">{f.title}</dt>
                      <dd className="text-mist">{f.body}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="can-stage" data-can-stage>
                <div aria-hidden className="can-stage-glow" />
                <div aria-hidden className="can-stage-floor" />
                <Can className="can-stage-can" initialTurn={-90} />
              </div>
            </div>
          </section>

          {/* What's inside */}
          <section id="inside" className="flex min-h-svh items-center py-28">
            <div className="wrap grid items-center gap-14 lg:grid-cols-[1fr_1.15fr]">
              <div>
                <h2
                  data-split
                  className="text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02] font-light tracking-[-0.04em]"
                >
                  Det här finns i burken
                </h2>
                <p
                  data-fade
                  className="mt-6 max-w-[44ch] text-lg leading-relaxed text-mist"
                >
                  Kolsyrat vatten, äppeljuice från koncentrat (4,7 %), syra
                  (citronsyra, äppelsyra), salt (natriumklorid), koffein,
                  sötningsmedel (sukralos, acesulfam K), arom,
                  konserveringsmedel (E211, E202), antioxidationsmedel
                  (askorbinsyra) och B-vitaminer.
                </p>
                <p
                  data-rise
                  className="mt-10 flex flex-wrap items-baseline gap-x-4 gap-y-2"
                >
                  <span className="text-[clamp(3.5rem,6.5vw,6rem)] leading-none font-extrabold tracking-[-0.05em] whitespace-nowrap text-buoy">
                    180 mg
                  </span>
                  <span className="text-xl font-light">koffein per burk</span>
                </p>
                <p data-fade className="mt-6 max-w-[44ch] text-sm text-mist">
                  Hög koffeinhalt. Rekommenderas ej för barn och gravida eller
                  ammande kvinnor.
                </p>
              </div>

              <table className="label w-full text-left text-sm sm:text-[15px]">
                <caption
                  data-fade
                  className="pb-4 text-left text-2xl font-extrabold tracking-[-0.03em]"
                >
                  Näringsvärde{" "}
                  <span className="font-light text-mist">färdig dryck</span>
                </caption>
                <thead>
                  <tr className="text-sm text-mist">
                    <th scope="col" className="py-3 pr-2 font-medium sm:pr-3">
                      Innehåll
                    </th>
                    <th
                      scope="col"
                      className="py-3 pr-2 text-right font-medium sm:pr-3"
                    >
                      Per 100&nbsp;ml
                    </th>
                    <th
                      scope="col"
                      className="py-3 pr-2 text-right font-medium sm:pr-3"
                    >
                      Per burk{" "}
                      <span className="hidden sm:inline">(330&nbsp;ml)</span>
                    </th>
                    <th
                      scope="col"
                      className="w-12 py-3 text-right font-medium sm:w-14"
                    >
                      DRI*
                    </th>
                  </tr>
                </thead>
                <tbody data-stagger>
                  {nutrition.map((n) => (
                    <tr key={n.name} data-group={n.group || undefined}>
                      <th
                        scope="row"
                        className={`py-2.5 pr-2 font-normal sm:pr-3 ${n.sub ? "pl-3 text-mist sm:pl-4" : ""}`}
                      >
                        {n.name}
                      </th>
                      <td className="py-2.5 pr-2 text-right tabular-nums sm:pr-3">
                        {keepUnits(n.per100)}
                      </td>
                      <td className="py-2.5 pr-2 text-right font-semibold tabular-nums sm:pr-3">
                        {(n.perCan && keepUnits(n.perCan)) ?? (
                          <span
                            className="font-normal text-mist"
                            aria-label="anges inte"
                          >
                            –
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 text-right font-light whitespace-nowrap text-mist tabular-nums">
                        {n.ri ?? ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={4} className="pt-4 text-sm text-mist">
                      *DRI – dagligt referensintag för en genomsnittlig vuxen.
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* About */}
          <section id="about" className="flex min-h-svh items-center py-28">
            <div className="wrap grid items-center gap-14 md:grid-cols-[1fr_1.15fr] md:gap-20">
              <div>
                <h2
                  data-split
                  className="text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02] font-light tracking-[-0.04em]"
                >
                  Om oss
                </h2>
                <p
                  data-fade
                  className="mt-8 max-w-[34ch] text-[clamp(1.25rem,2vw,1.6rem)] leading-snug font-light"
                >
                  Vi är Zeil Energy Drink UF. Vi brinner för att ge konsumenter
                  energi av hög kvalitet – oavsett tid på dygnet.
                </p>
                <p
                  data-fade
                  className="mt-6 max-w-[42ch] text-lg leading-relaxed text-mist"
                >
                  Med smaker inspirerade av Värmdös skärgård har vi skapat Zeil
                  Energy Drink.
                </p>
              </div>

              {/* The archipelago from the can label: revealed on enter, drifts slightly with scroll */}
              <div
                data-clip
                className="relative aspect-[3/2] overflow-hidden rounded-[28px] bg-hull"
              >
                <div
                  data-parallax
                  className="absolute inset-x-0 -top-[8%] h-[116%]"
                >
                  <Image
                    src="/zeil-scene.jpg"
                    alt="Värmdös skärgård i månsken: ett apelsinträd på klipporna och en segelbåt på havet"
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover object-[30%_60%]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Order */}
          <section
            id="order"
            className="flex min-h-svh flex-col justify-center py-28"
          >
            <div className="wrap">
              <h2
                data-split
                className="text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02] font-light tracking-[-0.04em]"
              >
                Förpackningar och priser
              </h2>
              <p data-fade className="mt-6 max-w-[44ch] text-mist">
                Välj storlek. Fri frakt när du handlar för över 500 kr.
              </p>
              <Order />
            </div>
          </section>
        </main>

        <footer className="border-t border-rope">
          <div className="wrap flex flex-col gap-6 py-10 text-sm text-mist md:flex-row md:items-center md:justify-between">
            <div>
              <span className="wordmark text-[28px] leading-none text-sail">
                ZEIL
              </span>
              <p className="mt-2">Tillverkas av Värmdö Bryggeri AB</p>
            </div>
            <p className="max-w-[60ch]">
              Hög koffeinhalt. Rekommenderas ej för barn och gravida eller
              ammande kvinnor.
            </p>
            <a href="mailto:eltonback@icloud.com" className="link">
              eltonback@icloud.com
            </a>
          </div>
        </footer>
      </Motion>
    </>
  );
}
