import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import { t } from "@/content/site";
import { Header } from "@/components/chrome/Header";
import { Footer } from "@/components/chrome/Footer";
import { Reveals } from "@/components/motion/Reveals";
import { JustifyGuard } from "@/components/motion/JustifyGuard";
import { CommandPalette } from "@/components/chrome/CommandPalette";
import { Hero } from "@/components/hero/Hero";
import { BothSides } from "@/components/sections/BothSides";
import { Work } from "@/components/sections/Work";
import { Experience } from "@/components/sections/Experience";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = t(locale);

  return (
    <>
      <Header locale={locale} dict={dict} />
      <main id="main">
        <Hero locale={locale} dict={dict} />
        <BothSides locale={locale} dict={dict} />
        <Work locale={locale} dict={dict} />
        <Experience locale={locale} dict={dict} />
        <About locale={locale} dict={dict} />
        <Contact locale={locale} dict={dict} />
      </main>
      <Footer locale={locale} dict={dict} />
      <Reveals locale={locale} />
      <JustifyGuard />
      <CommandPalette locale={locale} dict={dict} />
    </>
  );
}
