(function(w){'use strict';
/* Keep posters ready for the visible and neighbouring rows without decoding the whole catalogue. */
const CH=8;
const Nav={rows:[],r:0,c:0,x:0,el:null,sc:null,hdr:null,
  scan(){
    this.rows=[];this.sc=document.getElementById('scroll');this.hdr=document.getElementById('hdr');
    const q=document.querySelectorAll('#hdr [data-row],#app [data-row]');
    for(let i=0;i<q.length;i++){
      const a=[].slice.call(q[i].querySelectorAll('.f'));if(!a.length)continue;
      this.rows.push({el:q[i],items:a});
    }
  },
  rescan(){const r=this.r,c=this.c;this.scan();if(this.rows.length)this.set(Math.min(r,this.rows.length-1),c,true)},
  cur(){return this.el},
  xOf(el,off){let x=0,n=el;while(n){x+=n.offsetLeft;n=n.offsetParent}return x-(off!=null?off:el.parentNode._off||0)+el.offsetWidth/2},
  loadPoster(el){
    if(!el||el.dataset.loaded==='1')return;
    const src=el.getAttribute('data-src'),poster=el.querySelector('.poster');if(!src||!poster)return;
    poster.style.backgroundImage='linear-gradient(0deg,rgba(0,0,0,.78),rgba(0,0,0,0) 68%),url("'+src.replace(/"/g,'%22')+'")';
    el.dataset.loaded='1';
  },
  unloadPoster(el){
    if(!el||el.dataset.loaded!=='1')return;
    const poster=el.querySelector('.poster');if(poster)poster.style.backgroundImage='none';
    delete el.dataset.loaded;
  },
  cardRows(){return this.rows.filter(row=>row.items.some(el=>el.classList.contains('card')))},
  preparePosters(row,index){
    const rows=this.cardRows();if(!rows.length)return;
    let active=rows.findIndex(item=>item.el===row.el);
    if(active<0){
      const position=this.rows.indexOf(row);let distance=1e9;
      rows.forEach((item,i)=>{const d=Math.abs(this.rows.indexOf(item)-position);if(d<distance){distance=d;active=i}});
      if(active<0)active=0;
    }
    rows.forEach((item,i)=>{
      const cards=item.items.filter(el=>el.classList.contains('card'));
      if(Math.abs(i-active)>1){cards.forEach(el=>this.unloadPoster(el));return}
      const selected=item.el===row.el;
      const start=selected?Math.max(0,index-2):0;
      const end=selected?Math.min(cards.length-1,Math.max(CH-1,index+7)):Math.min(cards.length-1,CH-1);
      cards.forEach((el,n)=>{if(n>=start&&n<=end)this.loadPoster(el);else this.unloadPoster(el)});
    });
  },
  warmInitial(){
    const rows=this.cardRows();
    for(let r=0;r<Math.min(2,rows.length);r++){
      rows[r].items.filter(el=>el.classList.contains('card')).slice(0,CH).forEach(el=>this.loadPoster(el));
    }
  },
  set(r,c,keepX){
    const R=this.rows[r];if(!R)return;const row=R.el,rail=row.hasAttribute('data-rail');
    c=Math.max(0,Math.min(c,R.items.length-1));
    if(c>=R.items.length-4&&row.hasAttribute('data-rid')&&Screens.more(row))R.items=[].slice.call(row.querySelectorAll('.f'));
    const el=R.items[c];let off=0;
    if(rail){const p=el.previousElementSibling;off=Math.max(0,Math.min(p?p.offsetLeft-80:0,row.offsetWidth-1760))}
    if(!keepX)this.x=this.xOf(el,rail?off:null);
    if(this.el)this.el.classList.remove('focus');el.classList.add('focus');this.el=el;this.r=r;this.c=c;
    this.preparePosters(R,c);
    this.scrollToRow(R);
    if(rail){row._off=off;row.style.transform='translateX('+(-off)+'px)'}
  },
  resetVerticalScroll(){
    const sc=this.sc;
    if(!sc)return;
    sc.dataset.navY='0';
    sc.style.transform='translateY(0px)';
    if(this.hdr)this.hdr.classList.remove('solid');
  },
  scrollToRow(row){
    const sc=this.sc;
    if(!sc||sc.hasAttribute('data-fixed'))return;
    const target=row&&row.el;
    if(!target)return;
    const sec=target.closest('section');
    // Returning to the Featured hero or the top navigation must restore the
    // original top-of-page position, not leave the catalogue translated up.
    if(!sc.contains(target)||(sec&&sec.classList.contains('hero'))){
      this.resetVerticalScroll();
      return;
    }
    if(!sec||!sc.contains(sec))return;
    const rect=sec.getBoundingClientRect();
    const stage=document.getElementById('stage');
    const stageRect=stage?stage.getBoundingClientRect():{top:0,width:1920};
    const scale=stage&&stage.offsetWidth?stageRect.width/stage.offsetWidth:1;
    const sectionTop=(rect.top-stageRect.top)/Math.max(.1,scale);
    const targetTop=164;
    const current=Number(sc.dataset.navY||0);
    const next=current+(targetTop-sectionTop);
    if(Math.abs(next-current)>1){
      sc.dataset.navY=String(next);
      sc.style.transform='translateY('+next+'px)';
    }
    if(this.hdr)this.hdr.classList.toggle('solid',next<-8);
  },
  at(el){for(let r=0;r<this.rows.length;r++){const i=this.rows[r].items.indexOf(el);if(i>-1){this.set(r,i);return true}}return false},
  move(d){
    const R=this.rows[this.r];if(!R)return;
    if(d==='left'||d==='right'){
      const n=this.c+(d==='right'?1:-1);if(n>=0&&n<R.items.length)this.set(this.r,n);
    }else{
      const n=this.r+(d==='down'?1:-1);if(n<0||n>=this.rows.length)return;
      const it=this.rows[n].items;let b=0,bd=1e9;
      for(let i=0;i<it.length;i++){const dx=Math.abs(this.xOf(it[i])-this.x);if(dx<bd){bd=dx;b=i}}
      this.set(n,b,true);
    }
  }
};
w.Nav=Nav;
})(window);
