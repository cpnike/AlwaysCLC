
document.addEventListener("DOMContentLoaded",()=>{
 const menu=document.querySelector(".global-menu"),links=document.querySelector(".global-links");
 if(menu&&links) menu.addEventListener("click",()=>{
   const open=menu.getAttribute("aria-expanded")!=="true";
   menu.setAttribute("aria-expanded",String(open));links.classList.toggle("open",open);
 });
});
