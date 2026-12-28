/**
 * Runs in <head>, before the first paint, so nothing has to change after it:
 *
 * - `data-motion`  scripts run, the reader has not asked for less motion, and the phone is tall enough to
 *                  hold a pinned screen (in em, so larger text counts too); otherwise the pages are still and take the height they need
 * - `data-paused`  the site's one pause switch, as it was left
 * - `data-day`     the hour of the light in Riyadh; an element with `data-light`
 *                (the home's first screen) is lit by it before it is painted;
 *                `?light=` asks for another (lib/lens/now)
 *
 * It repeats lib/city/day and lib/lens/palette in as few bytes as it can; tests/unit/reel.test.ts
 * holds the two to the same answer.
 */
export const partOfDay = `function(d){var P=Math.PI,R=P/180,s=Math.sin,c=Math.cos,y=d.getUTCFullYear(),n=Math.floor((d-Date.UTC(y,0,0))/864e5),t=-23.44*R*c(2*P/365*(n+10)),b=2*P/364*(n-81),m=15-46.6753/15-(9.87*s(2*b)-7.53*c(b)-1.5*s(b))/60,L=24.7136*R,a=Math.acos((s(-.833*R)-s(L)*s(t))/(c(L)*c(t)))/R/15,h=(d.getUTCHours()+d.getUTCMinutes()/60+3)%24,u=m-a,v=m+a,p=h>=u&&h<=v?.72*(h-u)/(v-u):h>v&&h<=v+.9?.72+.14*(h-v)/.9:h>u-.9&&h<u?.95+.05*(h-u+.9)/.9:.9;return p<.02667||p>=.9675?"fajr":p<.14?"sabah":p<.28?"duha":p<.565?"dhuhr":p<.785?"maghrib":"layl"}`;

export const headScript = `(function(r,w){
if(!matchMedia("(prefers-reduced-motion: reduce), (max-width: 40em) and (max-height: 37.4em)").matches)r.setAttribute("data-motion","");
try{if(localStorage.getItem("madda.paused"))r.setAttribute("data-paused","")}catch(e){}
var k=(${partOfDay})(new Date()),a=/[?&]light=(fajr|sabah|duha|dhuhr|maghrib|layl)\\b/.exec(location.search);if(a)k=a[1];r.setAttribute("data-day",k);
var o=new MutationObserver(function(){var e=document.querySelector("[data-light]");if(e){e.setAttribute("data-hour",k);e.setAttribute("data-opens",k);o.disconnect()}});o.observe(r,{childList:true,subtree:true});
document.addEventListener("DOMContentLoaded",function(){o.disconnect()});
w.setTimeout(function(){var e=document.querySelector(".reel");if(e&&!e.hasAttribute("data-running"))r.removeAttribute("data-motion")},9000)
})(document.documentElement,window)`;
