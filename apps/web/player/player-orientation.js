(function(){
"use strict";
const modalId="player-modal";
function isIPhone(){return /iPhone|iPod/i.test(navigator.userAgent||"")}
function isIPad(){return /iPad/i.test(navigator.userAgent||"")||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)}
function cssFullscreen(modal){modal.classList.add("css-fullscreen");document.body.classList.add("no-scroll")}
function sync(){
 const modal=document.getElementById(modalId);if(!modal)return;
 const open=modal.classList.contains("open");
 if(!open||!isIPhone()){
  modal.classList.remove("ios-player-active");
  if(!open)modal.classList.remove("css-fullscreen");
  return;
 }
 // BingeAPI owns video/fullscreen controls inside its cross-origin iframe.
 // Do not rotate or resize the iframe with a second parent-side video engine.
 modal.classList.add("ios-player-active","css-fullscreen");
 modal.classList.remove("ios-landscape-layout");
}
function requestFullscreen(){
 const modal=document.getElementById(modalId);if(!modal)return;
 if(isIPhone())cssFullscreen(modal);
 if(typeof modal.requestFullscreen!=="function"||!document.fullscreenEnabled){cssFullscreen(modal);return}
 try{
  const result=modal.requestFullscreen({navigationUI:"hide"});
  if(result&&typeof result.then==="function"){
   result.then(()=>{
    if(screen.orientation&&typeof screen.orientation.lock==="function"&&!isIPhone())screen.orientation.lock("landscape").catch(()=>{});
   }).catch(error=>{cssFullscreen(modal);console.info("[FLIXTV] Native fullscreen unavailable; using viewport fullscreen:",error)});
  }
 }catch(error){cssFullscreen(modal);console.info("[FLIXTV] Native fullscreen unavailable; using viewport fullscreen:",error)}
}
function exitFullscreen(){
 if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});
 try{if(screen.orientation&&typeof screen.orientation.unlock==="function")screen.orientation.unlock()}catch(_){}
 const modal=document.getElementById(modalId);
 if(modal)modal.classList.remove("css-fullscreen","ios-player-active","ios-landscape-layout");
}
function onFullscreenChange(){
 const modal=document.getElementById(modalId);
 if(!modal||!modal.classList.contains("open")||isIPhone())return;
 if(document.fullscreenElement!==modal)modal.classList.remove("css-fullscreen");
}
window.addEventListener("resize",sync,{passive:true});
window.addEventListener("orientationchange",sync,{passive:true});
document.addEventListener("fullscreenchange",onFullscreenChange);
if(window.visualViewport)window.visualViewport.addEventListener("resize",sync,{passive:true});
window.FlixPlayerOrientation={sync,requestFullscreen,exitFullscreen,isIPhone,isIPad};
})();
