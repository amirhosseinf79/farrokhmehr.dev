/**
 * Runs before first paint, as the first element of <body>:
 *  - marks the document as scripted (`js`) so reveal targets may start hidden;
 *  - applies the saved theme, else dark (the site's main look), so the page never flashes the wrong one;
 *  - keeps the language-switch panel covering the page while the other language loads.
 * Kept outside <head> on purpose: browser extensions inject into <head>, and anything
 * React owns there can then fail to hydrate.
 */
export const initScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t='dark';d.dataset.theme=t;if(sessionStorage.getItem('lang-transition'))d.classList.add('lang-arriving')}catch(e){d.dataset.theme=d.dataset.theme||'dark'}})()`;
