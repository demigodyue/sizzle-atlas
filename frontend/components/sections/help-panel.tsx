import { ListChecks, ShoppingBasket, Timer } from "lucide-react";
import Link from "next/link";
import { T } from "@/components/i18n";
import { FlipFace, flipClass } from "@/components/motion/flip-face";
import { SectionArt } from "@/components/section-art";
import { Stove3D } from "@/components/sections/stove-3d";

const POINTS = [
  {
    icon: ListChecks,
    en: "Cook Mode",
    ja: "クックモード",
    textEn: "One step at a time in large type, and your screen stays on.",
    textJa: "大きな文字で一歩ずつ。画面は消えません。",
  },
  {
    icon: Timer,
    en: "Timers in the steps",
    ja: "手順の中のタイマー",
    textEn: "Start a timer right where the recipe asks you to wait.",
    textJa: "待ち時間のある手順から、そのままタイマーを開始できます。",
  },
  {
    icon: ShoppingBasket,
    en: "Shopping list",
    ja: "買い物リスト",
    textEn: "Choose how many people you're cooking for, and take the right amounts to the shop.",
    textJa: "人数に合わせた分量で、買うものをリストにまとめます。",
  },
];

/** What the site does while you cook, beside the stove, whose flame comes up as the section scrolls into place (--p). */
export function HelpPanel() {
  return (
    <section
      aria-labelledby="help-title"
      data-progress
      data-progress-start="top 80%"
      data-progress-end="top 5%"
      className="bg-card text-card-foreground relative isolate overflow-x-clip"
    >
      <div className="art-clear">
        <SectionArt offset={600} />
      </div>
      <div className="cta-stove__stage container-page">
        <div className="cta-stove__body">
          <div>
            <h2 id="help-title" className="max-w-[12ch] section-title text-[clamp(2rem,4.6vw,4.25rem)] leading-[0.95]">
              <T en="Help at every step" ja="作るあいだも、ずっとお手伝い" />
            </h2>
            <ul className="mt-8 grid max-w-md gap-6">
              {POINTS.map((p) => (
                <li key={p.en} className="flex gap-4">
                  <p.icon className="mt-0.5 size-6 shrink-0" strokeWidth={1.5} aria-hidden />
                  <div>
                    <h3 className="font-sans text-lg leading-snug font-semibold tracking-normal normal-case">
                      <T en={p.en} ja={p.ja} />
                    </h3>
                    <p className="mt-1 leading-relaxed">
                      <T en={p.textEn} ja={p.textJa} />
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/recipes" data-accent="yellow" className={flipClass("solid", "mt-9")}>
              <FlipFace>
                <T en="Pick a dish" ja="料理を選ぶ" />
              </FlipFace>
            </Link>
          </div>
          <Stove3D />
        </div>
      </div>
    </section>
  );
}
