if(theme())setTheme(theme());
home();SYNC.start();hashNote();if(!G.g)welcome();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&!deep&&$('veil').hidden)home()});
