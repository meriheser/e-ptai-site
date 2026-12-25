// Inner pages: clips play only while they are on screen, never with reduced motion.
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 var goz=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){var p=v.play();if(p)p.catch(function(){})}else v.pause()})},{threshold:.2});
 document.querySelectorAll('video').forEach(function(v){goz.observe(v)});
}
