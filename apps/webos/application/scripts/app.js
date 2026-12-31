(function(w){'use strict';
const TABS=[['home','Home'],['tv','TV Shows'],['movies','Movies'],['new','New & Popular'],['list','My List']];
const App={
  header(tab){
    const h=document.getElementById('hdr');h.classList.remove('solid');if(!tab){h.innerHTML='';return}
    const profile=Store.current();
    h.innerHTML='<div class="hbar" data-row><div class="logo"><img src="assets/icons/icon130.png" alt="FLIXTV"></div>'+
      '<div class="nav-shell"><button class="ico f" data-act="tab" data-t="search" aria-label="Search">'+Icons.search+'</button><div class="nav-links">'+
      TABS.map(t=>'<button class="tab f'+(t[0]===tab?' on':'')+'" data-act="tab" data-t="'+t[0]+'">'+t[1].replace('&','&amp;')+'</button>').join('')+
      '</div></div><i class="sp"></i><button class="av f" data-act="switch" aria-label="Switch profile" style="background:'+(profile?profile.color:'#333')+'">'+(profile?String(profile.name).charAt(0).toUpperCase():'?')+'</button></div>';
  },
  act(el){
    const d=el.dataset;switch(d.act){
      case'open':Router.go('details',{id:+d.id,type:d.type||'movie'});break;
      case'play':Router.go('player',{id:+d.id,type:d.type||'movie',season:+d.season||1,episode:+d.episode||1});break;
      case'tab':if(Router.cur.name!==d.t)Router.root(d.t);break;
      case'prof':Store.use(d.id);Router.root('home');break;
      case'switch':Router.root('profiles');break;
      case'add-profile':Screens.profiles.add();break;
      case'profile-key':Screens.profiles.key(d.k);break;
      case'profile-color':Screens.profiles.chooseColor(d.color);break;
      case'profile-create':Screens.profiles.create();break;
      case'profile-cancel':Screens.profiles.cancel();break;
      case'season':Screens.details.selectSeason(d.season);break;
      case'description-toggle':Screens.details.toggleDescription();break;
      case'categories':if(Screens[Router.cur.name]&&Screens[Router.cur.name].openCategories)Screens[Router.cur.name].openCategories();break;
      case'close-categories':if(Screens[Router.cur.name]&&Screens[Router.cur.name].closeCategories)Screens[Router.cur.name].closeCategories();break;
      case'genre':if(Screens[Router.cur.name]&&Screens[Router.cur.name].chooseCategory)Screens[Router.cur.name].chooseCategory(+d.id,d.name||'Category');break;
      case'genre-all':if(Screens[Router.cur.name]&&Screens[Router.cur.name].showAll)Screens[Router.cur.name].showAll();break;
      case'list':el.innerHTML=Store.toggleList(+d.id,d.type||'movie')?Icons.check+'In My List':Icons.plus+'My List';break;
      case'key':Screens.search.key(d.k);break;
      case'retry':Router.reload();break;
      default:if(Router.cur.name==='player')Screens.player.act(d)
    }
  },
  back(){
    const r=Router,n=r.cur&&r.cur.name;
    // A TV Back press inside the player must never close the app.
    // Prefer the actual navigation history; fall back to Home only if it is empty.
    if(n==='player'){if(r.back())return;r.root('home');return}
    if(r.back())return;
    const tab=Screens[n]&&Screens[n].tab;
    if(tab&&Nav.r>1){Nav.set(1,0);return}
    if(tab&&Nav.r===1){Nav.set(0,Math.max(0,Nav.rows[0].items.findIndex(e=>e.classList.contains('on'))));return}
    // Never hand Back to the webOS app shell from FLIXTV's entry screens.
    // This prevents the system "Do you want to close this application?" dialog.
    if(n==='profiles'||n==='home')return;
    r.root('home');
  },
  key(k){
    const s=Screens[Router.cur.name];if(s.onKey&&s.onKey(k))return;
    if(k==='back')this.back();else if(k==='enter'){const el=Nav.cur();if(el)this.act(el)}else if(k==='up'||k==='down'||k==='left'||k==='right')Nav.move(k);
  },
  fit(){document.getElementById('stage').style.transform='scale('+Math.min(w.innerWidth/1920,w.innerHeight/1080)+')'},
  init(){
    const last=Store.last(),profiles=Store.profiles();
    if(last&&profiles.some(p=>String(p.id)===String(last)))Store.use(last);
    else Store.n=null;
    Remote.init(k=>this.key(k));
    document.addEventListener('click',e=>{
      const f=e.target.closest&&e.target.closest('.f');if(!f)return;
      Nav.at(f);this.act(f);
    });
    document.addEventListener('webOSRelaunch',()=>{try{PalmSystem.activate()}catch(x){}});
    document.addEventListener('visibilitychange',()=>{const s=Router.cur&&Screens[Router.cur.name];if(s&&s.onVisibility)s.onVisibility(document.hidden)});
    this.fit();w.addEventListener('resize',()=>this.fit());Router.root('profiles');
  }
};
w.App=App;App.init();
})(window);