if(theme())setTheme(theme());
home();SYNC.start();
/* ask the browser not to clear the progress when space runs low */
if(!window.claude&&Object.keys(G.days).length)navigator.storage?.persist?.().catch(()=>{});
addEventListener('storage',e=>{if(e.key==KEY&&!deep&&$('veil').hidden)home()});
hashNote();if(!G.g)welcome();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&!deep&&$('veil').hidden)home()});
