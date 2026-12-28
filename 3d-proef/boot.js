/* One Three.js scene, based on the exact approved Blender R10/v21 source.
   Never change the existing workshop; create a separate document in this tab. */
(() => {
  'use strict';
  const PIN='331281e3f8d7eaded8926051a30032947284caef9fc95d75eefbcd0c9e8cc830';
  const urls=['/workshop/index.html?v=21',
    'https://raw.githubusercontent.com/dlife/benoot-website/c7174a019fc0b4bdd21ae4bae9130f22e1e80b18/workshop/index.html'];
  const status=document.getElementById('probe-load');
  const enc=new TextDecoder('utf-8',{fatal:true});
  async function getPinned() {
    for(const url of urls){
      let t, controller=new AbortController();
      try{
        t=setTimeout(()=>controller.abort(),35000);
        const r=await fetch(url,{signal:controller.signal,credentials:'omit'});
        if(!r.ok)continue;
        const b=await r.arrayBuffer();
        if(b.byteLength!==13146472)continue;
        const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
        if(h===PIN)return enc.decode(b);
      }catch(e){console.warn('Versie 21-bron niet beschikbaar',url,e.message)}
      finally{clearTimeout(t)}
    }
    throw new Error('De exacte workshopversie 21 kon niet worden geladen.');
  }
  // Each anchor is verified, so a mismatched source cannot become a malformed page.
  function once(s,a,b){
    const first=s.indexOf(a);
    if(first<0||s.indexOf(a, first+a.length)!==-1)throw new Error('Onverwachte workshopstructuur.');
    return s.slice(0,first)+b+s.slice(first+a.length);
  }
  const insert=(s,a,b)=>once(s,a,b+a);
  function compose(s){
    s=once(s,'<title>Bambu Lab Workshop · Benoot</title>','<title>Dieter Benoot · Interactieve 3D-portfolio (proef)</title><meta name="robots" content="noindex,nofollow">');
    s=insert(s,'</head>','<link rel="stylesheet" href="/3d-proef/portfolio.css?v=1"><script src="/3d-proef/portfolio.js?v=1"><'+ '/script>');
    s=once(s,'<h1>Bambu Lab Workshop</h1><div class="eyebrow">Benoot / Print &amp; create</div>','<h1>Dieter Benoot</h1><div class="eyebrow">3D-portfolio · Proefversie</div>');
    s=once(s,'href="https://benoot-print-lab-beheer.steelycastle33.chatgpt.site/" hidden>Beheer','href="/#werk" hidden>2D-galerij');
    s=once(s,'<h2>Van idee<br>naar object.</h2><p>Een rustige werkplaats midden in een levend bos.</p>','<h2>Ik maak dingen die blijven.</h2><p>Ontdek de printers, de werkbank en mijn echte prints in dit bosatelier.</p>');
    s=once(s,'<button data-view="about"><span>03</span>Workshop</button>','<button data-view="gallery"><span>03</span>Mijn werk</button><button data-view="about"><span>04</span>Over mij</button>');
    s=once(s,'href="./vorige-workshop.html"','href="/#werk"');
    s=once(s,'Open de vorige werkplaats</a>','Bekijk de gewone portfolio</a>');
    // Add a physically separate display beside the CAD desk, preserving all R10 bindings.
    s=insert(s,'    about:{target:',`    gallery:{target:V(-1.77,1.10,1.03),eye:V(.23,1.63,2.52),number:'03',title:'Mijn werk',text:'Drie echte prints uit mijn portfolio, hier als 3D-modellen in de vitrine.',tags:['PLA','Portfolio'],marker:V(-1.71,1.25,1.02)},\n`);
    s=once(s,"number:'03',title:'Over de Workshop',text:'Een overdekte werkplaats tussen de dennen. Warme houtmaterialen, zachte wind, avondlicht en vuurvliegjes.',tags:['Bosatelier','Warm futurism','Benoot']","number:'04',title:'Over mij',text:'Hoi, ik ben Dieter. Op mijn Bambu Lab-printers ontstaan functionele en decoratieve stukken. Ik maak of pas ontwerpen aan voor concrete behoeften thuis, vooral met PLA, PETG en ASA.',tags:['Bambu Lab','FreeCAD','Benoot']");
    s=once(s,"['printer','projects','about']","['printer','projects','gallery','about']");
    // Composition on a small screen: keep the actual display above the bottom sheet.
    s=once(s,"function pose(id){const p=views[id],target=p.target.clone(),eye=p.eye.clone();const portrait=innerWidth/innerHeight<.85;","function pose(id){const p=views[id],target=p.target.clone(),eye=p.eye.clone();const portrait=innerWidth/innerHeight<.85;if(id==='gallery'){if(portrait){eye.sub(target).multiplyScalar(1.12).add(target);eye.y-=.34;target.y-=.34;}return{eye,target,fov:portrait?58:42};}");

    s=insert(s,'  function select(id){','  let portfolioController=null;\n');
    s=once(s,"    document.body.dataset.view=id;","    document.body.dataset.view=id;\n    if(portfolioController)portfolioController.onView(id);");
    s=insert(s,"  const orbitSurface=renderer.domElement, orbitLayout=document.getElementById('orbit-layout');",`  try{portfolioController=window.BenootPortfolio.install({THREE,scene,renderer,renderCamera,select,getView:()=>active||'overview'});}catch(e){console.error('Portfolio-proef:',e)}\n`);
    s=once(s,"    if(r10Started){const activeSeconds=","    if(portfolioController)portfolioController.update(dt);\n    if(r10Started){const activeSeconds=");
    return s;
  }
  (async()=>{
    try{
      const source=await getPinned();
      const html=compose(source);
      document.open();document.write(html);document.close();
    }catch(error){
      status.textContent=error.message+' De gewone website blijft beschikbaar.';
      document.getElementById('progress').hidden=true;
    }
  })();
})();
