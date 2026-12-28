/* The existing Three renderer is passed in. No additional renderer or embedded site. */
window.BenootPortfolio=(()=>{
  'use strict';
  const picks=[
    {id:'Mandje Hexadiagonaal',label:'Mandje',title:'Mandje Hexadiagonaal',model:'web_models/Mandje%20Hexadiagonaal.stl',photo:'web_images/Mandje%20Hexadiagonaal.jpg',material:'PLA',desc:'Functioneel hexagonaal mandje uit mijn portfolio.',color:'#c6b7a0'},
    {id:'BuckConverterCase',label:'Behuizing',title:'Buckconverter-behuizing',model:'web_models/BuckConverterCase.stl',photo:'web_images/BuckConverterCase.JPG',material:'PLA',desc:'Behuizing voor een buckconverter, ontworpen in FreeCAD.',color:'#d2a46f'},
    {id:'Batterij_deksel_mini',label:'Mini',title:'Batterijdeksel Mini',model:'web_models/BatteryLidMini.stl',photo:'web_images/Batterij_deksel_mini.jpeg',material:'PLA',desc:'Vervangend deksel voor de batterij van de classic Mini.',color:'#9fb0ab'}
  ];
  function path(s){const u=new URL('/'+s,location.origin);if(u.origin!==location.origin||!/^\/web_(images|models)\//.test(u.pathname))throw new Error('Onverwacht bestand');return u.href}
  function make(tag,text,cls){const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node}
  function install({THREE,scene,renderer,renderCamera,getView}){
    const cabinet=new THREE.Group();cabinet.name='BenootPortfolioDisplay';cabinet.position.set(-1.78,0,1.02);scene.add(cabinet);
    const oak=new THREE.MeshStandardMaterial({color:'#bd9165',roughness:.72}),edge=new THREE.MeshStandardMaterial({color:'#67472f',roughness:.81});
    const box=(w,h,d,x,y,z,material=oak)=>{
      const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;cabinet.add(m);return m
    };
    // Small open cabinet on the left front of the wooden floor, clear of the printer and robot.
    box(.38,.045,.985,0,.92,0);
    box(.36,.055,.985,0,.11,0,edge);
    for(const z of [-.45,.45])box(.36,.81,.045,0,.515,z);
    box(.025,.80,.89,-.177,.515,0,edge);
    // Warm plinths and simple numeric plaques on the same display.
    const groups=picks.map((p,i)=>{
      const z=-.31+i*.31;
      box(.29,.027,.275,0,.958,z,edge);
      const group=new THREE.Group();group.position.set(0,.973,z);group.name='Portfolio '+p.label;cabinet.add(group);group.userData.id=i;
      const plaque=document.createElement('canvas');plaque.width=256;plaque.height=96;let ctx=plaque.getContext('2d');ctx.fillStyle='#32271f';ctx.fillRect(0,0,256,96);ctx.fillStyle='#f9d09e';ctx.font='bold 34px sans-serif';ctx.fillText(String(i+1).padStart(2,'0')+' '+p.label,12,59);
      const tex=new THREE.CanvasTexture(plaque);tex.colorSpace=THREE.SRGBColorSpace;
      const plate=new THREE.Mesh(new THREE.PlaneGeometry(.245,.088),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));plate.rotation.y=Math.PI/2;plate.position.set(.196,.858,z);cabinet.add(plate);plate.userData.id=i;
      return {group,plate,status:'loading',mesh:null,angle:0}
    });
    let selected=0;
    const panel=make('div');panel.id='portfolio-panel';
    const subtitle=make('h3','Kies een echt printobject');
    const choices=make('div',null,'portfolio-picks');
    const buttons=picks.map((p,i)=>{const b=make('button',String(i+1).padStart(2,'0')+' · '+p.label,'portfolio-pick');b.type='button';b.setAttribute('aria-pressed','false');b.onclick=()=>choose(i);choices.append(b);return b});
    const detail=make('div');detail.id='portfolio-detail';
    const controls=make('div',null,'portfolio-controls');
    const rotate=make('button','Draai model');rotate.id='portfolio-rotate';rotate.type='button';rotate.onclick=()=>{groups[selected].angle+=Math.PI/2};
    const photo=make('button','Bekijk foto','portfolio-photo');photo.type='button';photo.onclick=()=>showPhoto();
    const all=make('a','Volledige 2D-galerij');all.id='portfolio-all';all.href='/#werk';
    controls.append(rotate,photo);panel.append(subtitle,choices,detail,controls,all);document.getElementById('info').append(panel);
    const dialog=make('dialog');dialog.id='portfolio-photo-dialog';dialog.setAttribute('aria-labelledby','portfolio-photo-title');
    const close=make('button','×');close.type='button';close.setAttribute('aria-label','Foto sluiten');close.onclick=()=>dialog.close();
    const photoTitle=make('h2');photoTitle.id='portfolio-photo-title';
    const img=make('img');const caption=make('p');const original=make('a','Open originele foto');original.target='_blank';original.rel='noopener noreferrer';
    dialog.append(close,photoTitle,img,caption,original);document.body.append(dialog);
    dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()});
    dialog.addEventListener('close',()=>{img.removeAttribute('src');photo.focus({preventScroll:true})});
    img.onerror=()=>{caption.textContent='Deze foto kon niet geladen worden. Je kan de originele foto openen.'};
    function showPhoto(){const p=picks[selected];photoTitle.textContent=p.title;caption.textContent='Foto van de echte print · '+p.material;img.alt=p.title;img.src=path(p.photo);original.href=path(p.photo);if(!dialog.open)dialog.showModal()}
    function choose(i){if(i<0||i>=picks.length)return;selected=i;const p=picks[i],g=groups[i];buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));detail.replaceChildren(make('strong',p.title),make('p',p.desc),make('p','Materiaal: '+p.material+' · '+(g.status==='ready'?'Origineel STL-model':g.status==='error'?'3D-model niet beschikbaar':'3D-model wordt geladen…')));rotate.disabled=g.status!=='ready';}
    function parseSTL(buffer){
      if(buffer.byteLength<84||buffer.byteLength>8*1024*1024)throw new Error('Bestandsgrootte niet geldig');
      const d=new DataView(buffer);const n=d.getUint32(80,true);
      if(!n||n>150000||84+n*50!==buffer.byteLength)throw new Error('Ongeldig binair STL');
      const vertices=new Float32Array(n*9);
      let offset=0;
      for(let i=0;i<n;i++)for(let k=0;k<9;k++){const a=d.getFloat32(84+50*i+12+4*k,true);if(!Number.isFinite(a)||Math.abs(a)>100000)throw new Error('Ongeldige geometrie');vertices[offset++]=a}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(vertices,3));
      geo.rotateX(-Math.PI/2);geo.computeBoundingBox();
      const b=geo.boundingBox,sz=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3());
      const scale=.205/Math.max(sz.x,sz.y,sz.z);if(!Number.isFinite(scale))throw new Error('Leeg model');
      geo.translate(-center.x,-b.min.y,-center.z);geo.scale(scale,scale,scale);geo.computeVertexNormals();geo.computeBoundingSphere();return geo
    }
    for(let i=0;i<picks.length;i++){
      const p=picks[i],g=groups[i];
      fetch(path(p.model)).then(r=>{if(!r.ok)throw new Error('Model ontbreekt');return r.arrayBuffer()})
      .then(parseSTL).then(geo=>{
        const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:p.color,roughness:.62,metalness:.02}));mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.id=i;g.group.add(mesh);g.mesh=mesh;g.status='ready';if(i===selected)choose(i)
      }).catch(e=>{g.status='error';console.warn('Portfolio-model:',p.title,e.message);if(i===selected)choose(i)});
    }
    const surface=renderer.domElement,raycaster=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=null;
    surface.addEventListener('pointerdown',e=>{down=down===null?{id:e.pointerId,x:e.clientX,y:e.clientY}:false});
    surface.addEventListener('pointercancel',()=>down=null);
    surface.addEventListener('pointerup',e=>{
      const start=down;down=null;
      if(getView()!=='gallery'||!start||start.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>6)return;
      const r=surface.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
      raycaster.setFromCamera(ndc,renderCamera);const targets=groups.flatMap(g=>[g.mesh,g.plate].filter(Boolean));const hits=raycaster.intersectObjects(targets,false);if(hits.length)choose(hits[0].object.userData.id)
    });
    function update(dt){for(const g of groups)if(g.mesh)g.group.rotation.y=THREE.MathUtils.damp(g.group.rotation.y,g.angle,10,dt)}
    choose(0);
    window.benootPortfolioStatus=()=>({selected:picks[selected].id,objects:groups.map((g,i)=>({id:picks[i].id,status:g.status,vertices:g.mesh?.geometry.attributes.position.count||0,rotation:g.group.rotation.y})),view:getView(),sameScene:cabinet.parent===scene,canvasCount:document.querySelectorAll('#stage canvas').length,dialog:dialog.open});
    return {onView(id){if(id!=='gallery'&&dialog.open)dialog.close();if(id==='gallery')choose(selected)},update}
  }
  return {install}
})();
