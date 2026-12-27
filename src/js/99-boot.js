if(theme())setTheme(theme());
home();hashNote();if(!G.g)welcome();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&!deep&&$('veil').hidden)home()});
