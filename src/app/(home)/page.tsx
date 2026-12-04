// "/" picks a language before anything paints: a saved choice first, then the
// browser's preference (Persian only when it is preferred over English).
// Without JavaScript the visitor sees the two links below.
const redirect = `(function(){try{var l=localStorage.getItem('lang');if(l!=='en'&&l!=='fa'){var m=document.cookie.match(/(?:^|; )lang=(en|fa)/);l=m&&m[1]}if(l!=='en'&&l!=='fa'){l='en';var a=navigator.languages||[navigator.language||''];for(var i=0;i<a.length;i++){var c=String(a[i]).toLowerCase().slice(0,2);if(c==='fa'){l='fa';break}if(c==='en')break}}document.documentElement.classList.add('redirecting');location.replace('/'+l+'/'+location.search+location.hash)}catch(e){}})()`;

export default function LanguageGate() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: redirect }} />
      <noscript>
        <meta httpEquiv="refresh" content="0; url=/en/" />
      </noscript>
      <main className="gate grid min-h-[100dvh] place-items-center px-6">
        <div className="flex flex-col items-center gap-8 text-center">
          <p className="label">Amirhossein Farrokhmehr · امیرحسین فرخ‌مهر</p>
          {/* Plain links on purpose: each language has its own root layout, so this is always a full page load. */}
          {/* eslint-disable @next/next/no-html-link-for-pages */}
          <div className="flex gap-3">
            <a href="/en/" hrefLang="en" className="inline-flex h-12 items-center rounded-full border border-line-strong px-6 text-small font-medium text-text hover:border-accent hover:text-accent">
              English
            </a>
            <a href="/fa/" hrefLang="fa" lang="fa" className="font-fa inline-flex h-12 items-center rounded-full border border-line-strong px-6 text-small font-medium text-text hover:border-accent hover:text-accent">
              فارسی
            </a>
          </div>
          {/* eslint-enable @next/next/no-html-link-for-pages */}
        </div>
      </main>
    </>
  );
}
