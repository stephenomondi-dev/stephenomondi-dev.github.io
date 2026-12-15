(()=>{
const loader=document.querySelector('[data-page-loader]');
document.querySelectorAll('.package-card h3,.international-grid h4').forEach(h=>{if(h.textContent.trim()==='Web Foundation')h.parentElement.classList.add('is-flagship')});
if(matchMedia('(prefers-reduced-motion: no-preference)').matches&&'IntersectionObserver'in window){
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('main article,main .client-tool-card').forEach(card=>{if(!card.hidden&&card.getClientRects().length&&card.getBoundingClientRect().top>=innerHeight){card.classList.add('reveal-on-scroll');observer.observe(card)}})
}
if(loader)loader.setAttribute('aria-hidden','true');
document.documentElement.classList.add('page-ready')
})();
