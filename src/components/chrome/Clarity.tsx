import Script from "next/script";

// Microsoft Clarity: session recordings, heatmaps and time on page, seen only in the
// Clarity dashboard. The project id comes from the build environment (the CLARITY_ID
// repository variable in CI), so local builds and forks send nothing.
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;

export function Clarity() {
  if (!CLARITY_ID) return null;
  return (
    // Not id="clarity": a script's id becomes a window property, and that would shadow
    // window.clarity, which the tag expects to be the function it defines.
    <Script id="clarity-tag" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(CLARITY_ID)});`}
    </Script>
  );
}
