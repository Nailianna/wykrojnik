  let tileData=null,tileSheet=null;
  function tileOptions(){
    const n=id=>Number($(id).value);
    return {first:n('tileFirst'),last:n('tileLast'),cols:n('tileColumns'),left:n('tileLeft')/10,right:n('tileRight')/10,top:n('tileTop')/10,bottom:n('tileBottom')/10,layer:$('tileSize').value};
  }
  function tilePreview(){
    if(!tileData||tileSheet!==anSheetDoc())return null;
    const o=tileOptions();
    if(![o.first,o.last,o.cols].every(Number.isInteger)||o.first<1||o.last<o.first||o.last>tileData.pages.length||o.cols>o.last-o.first+1)throw Error('Sprawdź numery pierwszej i ostatniej strony oraz liczbę kolumn.');
    const d=W.joinTiles(tileData,o);
    if(!d.paths.length)throw Error('Brak wektorowych linii na wskazanych stronach.');
    const cv=$('tilePreview'),scale=Math.min(670/d.width,600/d.height);cv.width=Math.ceil(d.width*scale);cv.height=Math.ceil(d.height*scale);
    const ctx=cv.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,cv.width,cv.height);ctx.strokeStyle='#234a40';ctx.lineWidth=.65;
    for(const path of d.paths){ctx.beginPath();path.pts.forEach(([x,y],i)=>i?ctx.lineTo(x*scale,y*scale):ctx.moveTo(x*scale,y*scale));ctx.stroke();}
    $('tileInfo').textContent='Złożony arkusz · '+f1(d.width)+' × '+f1(d.height)+' cm.';return d;
  }
  $('tileRead').onclick=async()=>{
    const sh=anSheetDoc();if(!sh){$('tileInfo').textContent='Najpierw dodaj dokument i oznacz go jako arkusz.';return;}
    try{const busy=busyOn('Odczytuję kartki wykroju.');
      try{await anLoadLib();const d=await window.PatImport.load(sh.file,null,{soft:true});
        if(sh!==anSheetDoc())return;if(d.pages.length<2||!d.paths.length)throw Error('Wybierz wielostronicowy wektorowy arkusz.');
        tileSheet=sh;tileData=d;$('tileFirst').value=1;$('tileLast').value=d.pages.length;
        const sel=$('tileSize');sel.replaceChildren();for(const n of (d.sizes.length?d.sizes:[''])){const op=mkEl('option');op.value=n;op.textContent=n||'Jeden rozmiar';sel.append(op);}
        $('tileSettings').hidden=false;tilePreview();
      }finally{busyOff(busy);}
    }catch(e){$('tileInfo').textContent=e.message;}
  };
  $('tileSettings').onchange=()=>{try{tilePreview();}catch(e){$('tileInfo').textContent=e.message;}};
  $('tileUse').onclick=async()=>{
    try{const d=tilePreview();if(!d)return;
      if(Math.max(d.width,d.height)>500)throw Error('Sprawdź układ kartek. Arkusz przekracza 5 m.');
      const pdf=new window.jspdf.jsPDF({unit:'cm',format:[d.width,d.height],orientation:d.width>d.height?'landscape':'portrait',compress:true});
      pdf.setLineWidth(.025);
      for(const q of d.paths){if(q.d)pdf.setLineDashPattern([.15,.12],0);else pdf.setLineDashPattern([],0);
        pdf.lines(q.pts.slice(1).map((p,i)=>[p[0]-q.pts[i][0],p[1]-q.pts[i][1]]),q.pts[0][0],q.pts[0][1],[1,1],'S',false);}
      for(const t of d.texts){pdf.setFontSize(Math.min(24,Math.max(5,t.h*28.35)));pdf.text(t.s,t.x,t.y);}
      const file=new File([pdf.output('arraybuffer')],tileSheet.file.name.replace(/\.pdf$/i,'')+'-'+($('tileSize').value||'sklejony')+'.pdf',{type:'application/pdf'});
      const old=tileSheet;const st=anSt;await anAdd([file]);
      if(st!==anSt)return;
      const added=st.docs.find(x=>x.file===file);if(!added)throw Error('Nie udało się otworzyć złożonego arkusza.');
      st.docs=st.docs.filter(x=>x!==old);for(const doc of st.docs)if(doc!==added&&doc.role==='arkusz')doc.role='inne';
      added.role='arkusz';anReset();anDocs();tileData=null;tileSheet=null;$('tileSettings').hidden=true;$('tileInfo').textContent='Złożony arkusz jest gotowy do importu razem z instrukcją.';
    }catch(e){$('tileInfo').textContent=e.message;}
  };
