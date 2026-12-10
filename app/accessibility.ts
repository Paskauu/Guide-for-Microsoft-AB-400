'use client';
import {useEffect,useRef,useState} from 'react';
/** Keep keyboard interaction in a visible modal and return to its trigger. */
export function useDialogFocus<T extends HTMLElement>(open:boolean,onClose:()=>void){
 const ref=useRef<T>(null),closeRef=useRef(onClose);
 useEffect(()=>{closeRef.current=onClose;},[onClose]);
 useEffect(()=>{
  if(!open||!ref.current)return;
  const container=ref.current,previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const outside=new Map<HTMLElement,boolean>();
  for(let node:HTMLElement|null=container;node?.parentElement&&node!==document.body;node=node.parentElement){
   for(const sibling of node.parentElement.children)if(sibling!==node&&sibling instanceof HTMLElement&&!sibling.hasAttribute('data-dialog-dismiss')){outside.set(sibling,sibling.inert);sibling.inert=true;}
  }
  const focusable=()=>Array.from(container.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex="0"]')).filter(e=>e.getClientRects().length>0);
  const frame=requestAnimationFrame(()=>{const first=focusable()[0];(first??container).focus();});
  const key=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeRef.current();return;}if(event.key!=='Tab')return;const items=focusable(),first=items[0],last=items[items.length-1];if(!first){event.preventDefault();container.focus();return;}if(event.shiftKey&&(document.activeElement===first||!container.contains(document.activeElement))){event.preventDefault();last.focus();}else if(!event.shiftKey&&(document.activeElement===last||!container.contains(document.activeElement))){event.preventDefault();first.focus();}};
  document.addEventListener('keydown',key,true);
  return()=>{cancelAnimationFrame(frame);document.removeEventListener('keydown',key,true);for(const [element,inert] of outside)element.inert=inert;if(previous?.isConnected)previous.focus({preventScroll:true});};
 },[open]);
 return ref;
}
export function useSmallScreen(){const [small,setSmall]=useState(false);useEffect(()=>{const media=matchMedia('(max-width:760px)');const update=()=>setSmall(media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);return small;}
