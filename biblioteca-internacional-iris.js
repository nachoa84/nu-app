(() => {
  "use strict";
  // Estrategia Europa: la biblioteca existente ahora vive en Inicio.
  // Conserva catálogo, orden, visor, descargas y preparación de archivos para compartir.
  const groups=[
    {market:"es",name:"España",items:[["collagen/es","Colágeno · España"],["lumispa-collagen/es","LumiSpa + Colágeno · España"]]},
    {market:"pt",name:"Portugal",items:[["collagen/pt","Colagénio · Portugal"]]},
    {market:"it",name:"Italia",items:[["collagen/it","Colágeno · Italia"],["lumispa/it","LumiSpa · Italia"]]}
  ];
  const sheet=document.getElementById("view-europa");
  if(!sheet)return;
  let market="es",currentDay=null;
  let disposePilotPreview=null;
  // Cache acotada: evitar retener decenas de MP4 al navegar por la biblioteca.
  const shareReadyFiles=new Map();
  const hasStaticPoster=item=>item?.type==="video"&&
    typeof item.poster==="string"&&item.poster.includes("?poster=first-frame&v=international-posters-55-1");
  function rememberShareFile(key,file){
    shareReadyFiles.delete(key);
    shareReadyFiles.set(key,file);
    let bytes=0;
    for(const ready of shareReadyFiles.values())bytes+=ready.size;
    while(shareReadyFiles.size>2||(bytes>35*1024*1024&&shareReadyFiles.size>1)){
      const firstKey=shareReadyFiles.keys().next().value;
      const old=shareReadyFiles.get(firstKey);
      shareReadyFiles.delete(firstKey);
      bytes-=old?.size||0;
    }
  }
  const create=(tag,cls,label)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(label!==undefined)el.textContent=label;return el;};
  const button=(label,click,cls)=>{const el=create("button",cls,label);el.type="button";el.onclick=click;return el;};
  const entries=(id,day)=>window.NuInternationalLibraryData?.[id+"/"+day]||[];
  const isValid=item=>item&&/^(image|video)$/.test(item.type)&&/^\/api\/(?:international-assets\/[a-z0-9-]+|lumispa-boost-assets)\/\d+\/\d+(?:\?v=[a-z0-9-]+)?$/.test(item.src);
  const duration=id=>id==="lumispa-boost/ar"?5:(id==="lumispa-collagen/es"||id==="collagen/pt")?7:10;
  const lumiBoostDayKey="nu-lumispa-boost-current-day";
  function lumiBoostSavedDay(){
    try { return Math.max(1,Math.min(5,Number(localStorage.getItem(lumiBoostDayKey))||1)); }
    catch { return 1; }
  }
  function syncLumiBoostProgress() {
    const card=document.getElementById("lumiBoostHomeEntry");
    if (!card) return;
    const current=window.NuContentCalendar?.cached("lumispa-boost/ar")?.day || 1;
    card.querySelector(".home-routine-day").textContent=`Día ${current} de 5`;
    card.querySelector(".home-routine-percent").textContent=`${current*20}%`;
    card.querySelector(".home-routine-progress span").style.width=`${current*20}%`;
  }
  window.addEventListener("nu-content-calendar-updated",()=>syncLumiBoostProgress());
  const title=id=>id==="lumispa-boost/ar"?"LumiSpa + Boost":id==="collagen/pt"?"Collagen+ · Portugal":id==="lumispa-collagen/es"?"LumiSpa + Colágeno · España":id==="collagen/es"?"Collagen+ · España":id==="collagen/it"?"Collagen+ · Italia":"Lumi · Italia";
  const isItalian=id=>id.endsWith("/it");
  const isPortuguese=id=>id.endsWith("/pt");
  const locale=id=>isPortuguese(id)?"pt":isItalian(id)?"it":"es";
  const portugueseLabels={
    "Material ":"Material ","Día ":"Dia ","Imagen":"Imagem","Sin vista previa":"Sem pré-visualização",
    "Marcar día como hecho":"Marcar dia como concluído",
    "Primer fotograma del video":"Primeiro fotograma do vídeo","Primer fotograma":"Primeiro fotograma",
    "No se pudo cargar el contenido.":"Não foi possível carregar o conteúdo.",
    "Cargando materiales…":"A carregar materiais…","Reintentar":"Tentar novamente",
    "No se pudo cargar esta imagen.":"Não foi possível carregar esta imagem.",
    "No se pudo cargar el video. Probá nuevamente.":"Não foi possível carregar o vídeo. Tenta novamente.",
    "No se pudo iniciar el video. Probá nuevamente.":"Não foi possível iniciar o vídeo. Tenta novamente.",
    "Reproducir video":"Reproduzir vídeo","← Anterior":"← Anterior","Siguiente →":"Seguinte →",
    "Compartir":"Partilhar","Descargar":"Descarregar","Compartir ahora":"Partilhar agora",
    "Preparando…":"A preparar…","Preparando ":"A preparar ","Compartir no disponible":"Partilha indisponível",
    "Este navegador no permite compartir el archivo. Podés usar Descargar.":"Este navegador não permite partilhar o ficheiro. Podes usar Descarregar.",
    "Reintentar compartir":"Tentar partilhar novamente",
    "Este navegador no admite compartir este formato. Podés usar Descargar para guardar el archivo.":"Este navegador não permite partilhar este formato. Podes usar Descarregar para guardar o ficheiro.",
    "No se pudo abrir el menú de compartir (":"Não foi possível abrir o menu de partilha (",
    "). El archivo no se descargó.":"). O ficheiro não foi descarregado.",
    "No se pudo descargar este material.":"Não foi possível descarregar este material."
  };
  function portuguese(text){
    return portugueseLabels[text] ?? text.replace(/^Elegí uno de los (\d+) días$/,"Escolhe um dos $1 dias")
      .replace(/^Día (\d+) de (\d+)$/,"Dia $1 de $2");
  }
  const ui=(id,spanish,italian)=>isPortuguese(id)?portuguese(spanish):isItalian(id)?italian:spanish;

  function frame(heading,subtitle,back,language="es"){
    if(disposePilotPreview){
      const dispose=disposePilotPreview;
      disposePilotPreview=null;
      dispose();
    }
    if(!sheet?.isConnected)return null;
    const list=sheet.querySelector("#europeList");
    const backButton=sheet.querySelector("#europeBackBtn");
    sheet.querySelector("#europeTitle").textContent=heading;
    sheet.querySelector("#europeSubtitle").textContent=subtitle;
    sheet.lang=language;
    backButton.setAttribute("aria-label",language==="pt"?"Voltar":language==="it"?"Indietro":"Volver");
    backButton.onclick=back;
    list.className="nu-il-list";
    list.replaceChildren();list.scrollTop=0;
    currentDay=null;
    window.scrollTo({top:0,left:0,behavior:"auto"});
    document.documentElement.scrollTop=0;document.body.scrollTop=0;
    const headingNode=sheet.querySelector("#europeTitle");
    headingNode.tabIndex=-1;headingNode.focus({preventScroll:true});
    return list;
  }
  function card(list,id,label,click){
    const el=button("",click,"europe-routine-card");
    el.dataset.collection=id;
    const cover=create("span","europe-routine-cover");
    const image=create("img");image.alt="";image.loading="lazy";
    image.src=id.startsWith("collagen/")?"assets/custom/routine-collagen-home.png":"assets/custom/routine-lumispa-home.png";
    cover.setAttribute("aria-hidden","true");cover.append(image);
    if(id==="lumispa-collagen/es"){
      cover.classList.add("is-combo");
      image.src="assets/custom/routine-lumispa-home.png";
      const collagen=create("img");collagen.src="assets/custom/routine-collagen-home.png";
      collagen.alt="";collagen.loading="lazy";cover.append(collagen);
    }
    const text=create("span","europe-routine-copy");
    text.append(create("strong","",label),
      create("small","",duration(id)+(isPortuguese(id)?" dias de conteúdo":" días de contenido")),
      create("span","europe-routine-action","Ver contenido →"));
    el.append(cover,text);list.append(el);
  }
  function showGroups(){
    const group=groups.find(entry=>entry.market===market);
    const list=frame("Estrategia Europa","Elegí el mercado y explorá sus estrategias",
      ()=>activateMainView("misrutinas"));
    if(!list)return;
    const markets=create("div","europe-markets");
    markets.setAttribute("role","group");
    markets.setAttribute("aria-label","Mercado de la estrategia");
    for(const entry of groups){
      const choice=button(entry.name,()=>{
        market=entry.market;showGroups();
        sheet.querySelector('.europe-market[aria-pressed="true"]').focus({preventScroll:true});
      },"europe-market");
      choice.setAttribute("aria-pressed",String(entry.market===market));
      markets.append(choice);
    }
    list.append(markets,create("h2","europe-section-title","Estrategias para "+group.name));
    for(const [id,name] of group.items){
      if(id==="lumispa-collagen/es"&&window.NuEuropeComboReady!==true)continue;
      if(id==="collagen/pt"&&window.NuPortugalCollagenReady!==true)continue;
      card(list,id,name,()=>showDays(id));
    }
  }
  const contentIds = new Set([...groups.flatMap(g=>g.items.map(item=>item[0])), "lumispa-boost/ar"]);
  window.NuInternationalContent = {open(id, day) {
    if (!contentIds.has(id)) return false;
    showDays(id, day); return true;
  }};
  function showDays(id, requestedDay){
    if(window.NuProductContent){
      const replayId=id, replay=()=>window.NuRoutineReplayV1?.state(replayId);
      window.NuProductContent.openCollection({
        contentId:id, preserveDay:!!requestedDay, name:title(id), totalDays:duration(id), lang:locale(id),
        initialDay:requestedDay || window.NuContentCalendar?.cached(id)?.day || 1,
        getItems:day=>{
          if(window.NuInternationalLibraryStatus==="loading")return null;
          return entries(id,day).filter(isValid).map(file=>({
            src:file.src, mediaType:file.type, poster:file.poster, thumbSrc:file.thumbSrc,
            label:"Material", international:true, locale:locale(id)
          }));
        },
        getError:()=>window.NuInternationalLibraryStatus==="error"?ui(id,"No se pudo cargar el contenido.","Impossibile caricare i contenuti."):null,
        onRetry:()=>window.NuReloadInternationalCatalog?.(),
        openGallery:(day,index)=>{
          const files=entries(id,day), file=files.filter(isValid)[index];
          if(file)showCanonicalGallery(id,day,files.indexOf(file));
        },


        onBack:()=>{
          if(id==="lumispa-boost/ar")activateMainView("misrutinas");
          else{activateMainView("europa");showGroups();}
        }
      });
      return;
    }
    const list=frame(title(id),ui(id,"Elegí uno de los "+duration(id)+" días","Scegli uno dei "+duration(id)+" giorni"),
      id==="lumispa-boost/ar"?()=>activateMainView("misrutinas"):showGroups,locale(id));
    if(!list)return;
    const replay=window.NuRoutineReplayV1?.state(id);
    if(replay){
      const progress=create("div","nu-il-replay-progress");
      const percent=Math.round(replay.currentDay/duration(id)*100);
      progress.append(create("strong","",ui(id,"Día ","Giorno ")+replay.currentDay+(isItalian(id)?" di ":" de ")+duration(id)),
        create("span","",percent+"%"));
      const track=create("div","nu-il-replay-track");
      const fill=create("span");fill.style.width=percent+"%";track.append(fill);
      list.append(progress,track);
    }
    const days=create("div","nu-il-days");
    for(let day=1;day<=duration(id);day++)days.append(button(ui(id,"Día ","Giorno ")+day,()=>showDay(id,day),"nu-il-day"));
    list.append(days);
  }
  function showDay(id,day){
    const list=frame(title(id),ui(id,"Día "+day+" de "+duration(id),"Giorno "+day+" di "+duration(id)),()=>showDays(id),locale(id));
    if(!list)return;
    currentDay={id,day};
    const files=entries(id,day);
    if(!files.length){
      const failed=window.NuInternationalLibraryStatus==="error";
      list.append(create("p","nu-il-notice",failed
        ?ui(id,"No se pudo cargar el contenido.","Impossibile caricare i contenuti.")
        :ui(id,"Cargando materiales…","Caricamento dei materiali…")));
      if(failed)list.append(button(ui(id,"Reintentar","Riprova"),()=>{
        window.NuReloadInternationalCatalog();showDay(id,day);
      },"nu-il-action"));
      return;
    }
    if(id==="lumispa-boost/ar")syncLumiBoostProgress(day,true);
    files.forEach((file,index)=>{
      if(!isValid(file))return;
      const row=button("",()=>showCanonicalGallery(id,day,index),"nu-il-media-row");
      const thumb=create("span","nu-il-thumbnail");
      if(file.type==="image"){
        const img=create("img");
        img.alt=ui(id,"Material ","Materiale ")+(index+1);
        img.loading="lazy";
        img.decoding="async";
        let originalTried=false;
        img.onerror=()=>{
          if(!originalTried&&file.thumbSrc){
            originalTried=true;img.src=file.src;return;
          }
          thumb.replaceChildren(create("span","nu-il-error",ui(id,"Sin vista previa","Anteprima non disponibile")));
        };
        img.src=file.thumbSrc||file.src;
        thumb.append(img);
      }else{
        if(hasStaticPoster(file)){
          const still=create("img");
          still.alt=ui(id,"Primer fotograma del video","Primo fotogramma del video");
          still.loading="lazy";still.decoding="async";
          still.src=file.poster;
          thumb.append(still);
        }else thumb.append(firstFrame(file.src,"nu-il-video-thumb"));
        thumb.append(create("span","nu-il-play","▶"));
      }
      const copy=create("span","nu-il-media-copy");
      copy.append(create("strong","",ui(id,"Material ","Materiale ")+(index+1)),create("small","",file.type==="video"?(isPortuguese(id)?"Vídeo":"Video"):ui(id,"Imagen","Immagine")));
      row.append(thumb,copy,create("span","nu-il-chevron","›"));list.append(row);
    });
    const replay=window.NuRoutineReplayV1?.state(id);
    if(false && replay&&day===Number(replay.currentDay)){
      const done=button(ui(id,"Marcar día como hecho","Segna il giorno come completato"),async()=>{
        done.disabled=true;
        try{await window.NuRoutineReplayV1.complete(id,day);showDays(id);}
        catch(error){done.disabled=false;list.append(create("p","nu-il-notice",error.message));}
      },"nu-il-action");
      list.append(done);
    }
  }
  function firstFrame(src,cls){
    // Vista de primer fotograma: solo se solicita metadata/fragmento inicial.
    const video=create("video",cls);
    video.muted=true;video.playsInline=true;video.preload="metadata";
    video.autoplay=false;video.loop=false;video.controls=false;
    const start=()=>{if(video.dataset.nuPlayback!=="active"&&!video.getAttribute("src"))video.src=src+"#t=0.001";};
    if(typeof IntersectionObserver!=="undefined"){
      const observer=new IntersectionObserver(items=>{
        if(items.some(item=>item.isIntersecting)){observer.disconnect();start();}
      },{rootMargin:"120px"});
      observer.observe(video);
    }else start();
    video.addEventListener("loadeddata",()=>{if(video.dataset.nuPlayback!=="active")video.pause();},{once:true});
    return video;
  }
  function showCanonicalGallery(id,day,index){
    if(typeof window.openMediaPreview!=="function"){
      showPreview(id,day,index);
      return;
    }
    const files=entries(id,day);
    const items=files.map((file,position)=>{
      if(!isValid(file))return null;
      return {
        src:file.src,
        displaySrc:file.type==="image"?(file.previewSrc||file.src):undefined,
        fallbackSrc:file.type==="image"?file.src:undefined,
        label:ui(id,"Material ","Materiale ")+(position+1),
        locale:locale(id),
        mediaType:file.type,
        poster:hasStaticPoster(file)?file.poster:undefined,
        favorite:false,
        international:true,
        prepareShare:control=>prepareInternationalShareFile(file,id,day,position,control),
        download:()=>download(file,id,day,position)
      };
    }).filter(Boolean);
    if(!items.length)return;
    const selected=files.slice(0,index).filter(isValid).length;
    window.openMediaPreview(items,selected,day,{productStyle:true});
  }
  function showPreview(id,day,index){
    const files=entries(id,day),file=files[index];
    if(!isValid(file))return;
    const list=frame(ui(id,"Material "+(index+1)+" de "+files.length,"Materiale "+(index+1)+" di "+files.length),title(id)+" · "+ui(id,"Día ","Giorno ")+day,()=>showDay(id,day),locale(id));
    if(!list)return;
    const stage=create("div","nu-il-stage");
    const pilot=hasStaticPoster(file);
    let pilotVideo=null,pilotVideoObjectUrl=null,pilotShareLifecycle=null;
    if(file.type==="image"){
      const img=create("img");img.src=file.src;img.alt=ui(id,"Material ","Materiale ")+(index+1);
      img.onerror=()=>stage.replaceChildren(create("p","nu-il-error",ui(id,"No se pudo cargar esta imagen.","Impossibile caricare questa immagine.")));
      stage.append(img);
    }else{
      const media=create("div","nu-il-video-shell");
      const video=pilot?create("video","nu-il-video-stage"):firstFrame(file.src,"nu-il-video-stage");
      if(pilot){
        // Miniatura JPG fija: el MP4 no se solicita hasta que se presiona Play.
        video.poster=file.poster;
        video.preload="none";
        video.playsInline=true;
        video.controls=false;
        pilotVideo=video;
      }
      const posterImage=pilot?create("img","nu-il-video-poster"):null;
      if(posterImage){
        posterImage.src=file.poster;
        posterImage.alt=ui(id,"Primer fotograma","Primo fotogramma");
      }
      let starting=false;
      const showPlaybackError=message=>{
        let notice=stage.querySelector(".nu-il-video-error");
        if(!notice){notice=create("p","nu-il-error nu-il-video-error");stage.append(notice);}
        notice.textContent=message;
      };
      video.onerror=()=>showPlaybackError(ui(id,"No se pudo cargar el video. Probá nuevamente.","Impossibile caricare il video. Riprova."));
      const play=button("▶",()=>{
        if(starting)return;
        starting=true;
        // Reproducción real: fuente completa sin fragmento, sonido y sin
        // pausa automática del primer fotograma ni controles nativos superpuestos.
        video.dataset.nuPlayback="active";
        video.muted=false;video.controls=false;
        if(pilot){
          pilotShareLifecycle?.onPlay();
          if(!video.getAttribute("src")){
            const ready=shareReadyFiles.get(id+"/"+day+"/"+index);
            if(ready){
              pilotVideoObjectUrl=URL.createObjectURL(ready);
              video.src=pilotVideoObjectUrl;
            }else video.src=file.src;
          }
        }else{
          video.preload="auto";
          if(video.getAttribute("src")!==file.src)video.src=file.src;
        }
        const notice=stage.querySelector(".nu-il-video-error");
        if(notice)notice.remove();
        Promise.resolve(video.play()).then(()=>{
          starting=false;
          play.style.visibility="hidden";
        }).catch(error=>{
          starting=false;
          play.style.visibility="visible";
          console.warn("No se pudo iniciar el video internacional",error);
          showPlaybackError(ui(id,"No se pudo iniciar el video. Probá nuevamente.","Impossibile avviare il video. Riprova."));
          if(pilot)pilotShareLifecycle?.onPause();
        });
      },"nu-il-play-overlay");
      play.setAttribute("aria-label",ui(id,"Reproducir video","Riproduci video"));
      if(posterImage)video.addEventListener("playing",()=>{
        posterImage.style.visibility="hidden";
      });
      video.addEventListener("ended",()=>{
        video.dataset.nuPlayback="";play.style.visibility="visible";
        if(pilot)pilotShareLifecycle?.onPause();
      });
      video.addEventListener("pause",()=>{
        if(pilot&&!video.ended){
          play.style.visibility="visible";
          pilotShareLifecycle?.onPause();
        }
      });
      video.addEventListener("click",()=>{if(!video.paused){video.pause();play.style.visibility="visible";}});
      if(posterImage)media.append(video,posterImage,play);
      else media.append(video,play);
      stage.append(media);
    }
    list.append(stage);
    const nav=create("div","nu-il-action-row");
    const previous=button(ui(id,"← Anterior","← Precedente"),()=>showPreview(id,day,index-1),"nu-il-action");
    previous.disabled=index===0;
    const next=button(ui(id,"Siguiente →","Successivo →"),()=>showPreview(id,day,index+1),"nu-il-action");
    next.disabled=index===files.length-1;
    nav.append(previous,next);list.append(nav);
    const actions=create("div","nu-il-action-row");
    const share=button(ui(id,"Compartir","Condividi"),null,"nu-il-action nu-il-primary");
    pilotShareLifecycle=prepareInternationalShareFile(file,id,day,index,share);
    disposePilotPreview=()=>{
      pilotShareLifecycle?.dispose();
      if(pilotVideo){
        pilotVideo.pause();
        pilotVideo.removeAttribute("src");
        pilotVideo.load();
      }
      if(pilotVideoObjectUrl)URL.revokeObjectURL(pilotVideoObjectUrl);
    };
    actions.append(share,button(ui(id,"Descargar","Scarica"),()=>download(file,id,day,index),"nu-il-action"));
    list.append(actions);
  }
  async function readShareFile(item,id,day,index,onProgress,requestController){
    const controller=requestController||new AbortController();
    // Un archivo puede ser grande: el tiempo se reinicia mientras llegan datos.
    let inactivityTimer;
    const resetTimeout=()=>{
      clearTimeout(inactivityTimer);
      inactivityTimer=setTimeout(()=>controller.abort(),60000);
    };
    resetTimeout();
    try{
      // La reproducción recibe prioridad frente a la preparación para compartir.
      const response=await fetch(item.src,{signal:controller.signal,cache:"no-cache",priority:"high"});
      if(!response.ok)throw Error("HTTP "+response.status);
      const total=Number(response.headers.get("content-length"))||0;
      const type=response.headers.get("content-type")||(item.type==="video"?"video/mp4":"image/jpeg");
      let blob;
      if(response.body?.getReader){
        const reader=response.body.getReader(),chunks=[];let downloaded=0,shown=-1;
        while(true){
          const {done,value}=await reader.read();
          if(done)break;
          chunks.push(value);downloaded+=value.byteLength;resetTimeout();
          if(total>0){
            const percent=Math.min(99,Math.floor(downloaded*100/total));
            if(percent>=shown+5){shown=percent;onProgress?.(percent);}
          }else onProgress?.(null,downloaded);
        }
        blob=new Blob(chunks,{type});
      }else blob=await response.blob();
      const ext=item.type==="video"?(type.includes("quicktime")?"mov":"mp4"):
        type.includes("png")?"png":"jpg";
      return new File([blob],"nu-"+id.replace("/","-")+"-dia-"+day+"-"+(index+1)+"."+ext,{type});
    }finally{clearTimeout(inactivityTimer);}
  }
  // No descargamos materiales al abrir la miniatura: se preparan solo al tocar Compartir.
  function prepareInternationalShareFile(item,id,day,index,control){
    const key=id+"/"+day+"/"+index;
    let pending=null,disposed=false,playbackUrl=null;
    const setShareLabel=label=>{
      const span=control.querySelector("span");
      if(span)span.textContent=label;
      else control.textContent=label;
    };
    const readyToShare=ready=>{
      if(disposed||!control.isConnected)return;
      control.disabled=false;
      setShareLabel(ui(id,"Compartir ahora","Condividi ora"));
      control.onclick=()=>sharePreparedFile(ready,id);
    };
    const onPrepared=ready=>{
      readyToShare(ready);
      if(disposed||!control.isConnected||navigator.userActivation?.isActive===false)return;
      try{
        Promise.resolve(navigator.share({files:[ready]})).then(()=>{
          if(!disposed&&control.isConnected)setShareLabel(ui(id,"Compartir","Condividi"));
        }).catch(error=>{
          if(error?.name==="AbortError")return;
          console.warn("Compartir internacional requiere otro toque",error);
          readyToShare(ready);
        });
      }catch(error){readyToShare(ready);}
    };
    const begin=()=>{
      if(disposed||pending)return;
      const cached=shareReadyFiles.get(key);
      if(cached){sharePreparedFile(cached,id);return;}
      const controller=new AbortController();
      const task={controller,promise:null};
      pending=task;
      control.disabled=true;
      setShareLabel(ui(id,"Preparando…","Preparazione…"));
      control.onclick=null;
      task.promise=readShareFile(item,id,day,index,(percent,downloaded)=>{
        if(disposed||pending!==task||!control.isConnected)return;
        setShareLabel(percent!==null
          ?ui(id,"Preparando ","Preparazione ")+percent+"%"
          :ui(id,"Preparando ","Preparazione ")+(downloaded/1048576).toFixed(1)+" MB");
      },controller);
      task.promise.then(ready=>{
        if(disposed||pending!==task)return;
        pending=null;
        rememberShareFile(key,ready);
        if(typeof navigator.share!=="function"||!navigator.canShare?.({files:[ready]})){
          control.disabled=false;
          setShareLabel(ui(id,"Compartir no disponible","Condivisione non disponibile"));
          control.onclick=()=>window.NuDialogs.alert(ui(id,"Este navegador no permite compartir el archivo. Podés usar Descargar.","Questo browser non permette di condividere il file. Puoi usare Scarica."));
          return;
        }
        onPrepared(ready);
      }).catch(error=>{
        if(pending!==task)return;
        pending=null;
        if(disposed||error?.name==="AbortError")return;
        console.warn("No se pudo preparar el material internacional",error);
        control.disabled=false;
        setShareLabel(ui(id,"Reintentar compartir","Riprova a condividere"));
        control.onclick=begin;
      });
    };
    control.disabled=false;
    setShareLabel(ui(id,"Compartir","Condividi"));
    control.onclick=begin;
    return {
      playbackSrc(defaultSrc){
        const ready=shareReadyFiles.get(key);
        if(!ready)return defaultSrc;
        if(!playbackUrl)playbackUrl=URL.createObjectURL(ready);
        return playbackUrl;
      },
      onPlay(){},
      onPlaying(){},
      onDisplayReady(){},
      onPause(){},
      dispose(){
        disposed=true;
        if(playbackUrl)URL.revokeObjectURL(playbackUrl);
        playbackUrl=null;
        if(pending){
          const task=pending;
          pending=null;
          task.controller.abort();
        }
      }
    };
  }
  function sharePreparedFile(file,id){
    if(typeof navigator.share!=="function"||!navigator.canShare?.({files:[file]})){
      window.NuDialogs.alert(ui(id,"Este navegador no admite compartir este formato. Podés usar Descargar para guardar el archivo.","Questo browser non supporta la condivisione di questo formato. Puoi usare Scarica per salvare il file."));
      return;
    }
    const showError=error=>{
      if(error?.name==="AbortError")return;
      console.warn("No se pudo compartir el material internacional",error);
      window.NuDialogs.alert(ui(id,"No se pudo abrir el menú de compartir (","Impossibile aprire il menu di condivisione (")+(error?.name||"error")+ui(id,"). El archivo no se descargó.","). Il file non è stato scaricato."));
    };
    try{Promise.resolve(navigator.share({files:[file]})).catch(showError);}
    catch(error){showError(error);}
  }
  async function download(file,id,day,index){
    try{
      const response=await fetch(file.src);
      if(!response.ok)throw Error("Archivo no disponible");
      const blob=await response.blob();
      const originalType=blob.type.toLowerCase();
      const ext=file.type==="video"?(originalType.includes("quicktime")?"mov":"mp4"):
        originalType.includes("png")?"png":"jpg";
      const url=URL.createObjectURL(blob),link=create("a");
      link.href=url;link.download="nu-"+id.replace("/","-")+"-dia-"+day+"-"+(index+1)+"."+ext;
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    }catch{window.NuDialogs.alert(ui(id,"No se pudo descargar este material.","Impossibile scaricare questo materiale."));}
  }
  let comboStatusRequest=null;
  function refreshComboAvailability(){
    if(comboStatusRequest)return comboStatusRequest;
    comboStatusRequest=fetch("/api/europe-combo-status",{cache:"no-store",credentials:"same-origin"})
      .then(response=>{if(!response.ok)throw Error("Estado no disponible");return response.json();})
      .then(status=>{
        window.NuEuropeComboReady=status.ready===true;
        if(sheet.classList.contains("active")&&sheet.querySelector(".europe-markets"))showGroups();
      })
      .catch(()=>{window.NuEuropeComboReady=false;})
      .finally(()=>{
        comboStatusRequest=null;
        dispatchEvent(new Event("nu-europe-combo-status"));
      });
    return comboStatusRequest;
  }
  let portugalStatusRequest=null;
  function refreshPortugalAvailability(){
    if(portugalStatusRequest)return portugalStatusRequest;
    portugalStatusRequest=fetch("/api/portugal-collagen-status",{cache:"no-store",credentials:"same-origin"})
      .then(response=>{if(!response.ok)throw Error("Estado no disponible");return response.json();})
      .then(status=>{
        window.NuPortugalCollagenReady=status.ready===true;
        if(sheet.classList.contains("active")&&sheet.querySelector(".europe-markets"))showGroups();
      })
      .catch(()=>{window.NuPortugalCollagenReady=false;})
      .finally(()=>{
        portugalStatusRequest=null;
        dispatchEvent(new Event("nu-portugal-collagen-status"));
      });
    return portugalStatusRequest;
  }
  window.openEuropeStrategy=async()=>{
    refreshComboAvailability();
    refreshPortugalAvailability();
    activateMainView("europa");
    try{await window.NuRoutineReplayV1?.refresh();}catch(error){console.warn(error);}
    if(document.body.dataset.activeView!=="europa")return;
    showGroups();
  };
  window.openLumiBoostStrategy=()=>{
    // The current collection opens its own view. Only the legacy renderer
    // needs the Europa container, and it replaces its contents immediately.
    if(!window.NuProductContent)activateMainView("europa");
    showDays("lumispa-boost/ar");
    // Refresh in the background so a slow request never shows another screen.
    window.NuRoutineReplayV1?.refresh().catch(error=>console.warn(error));
  };
  // Enlaces de conversaciones anteriores siguen llegando al nuevo destino.
  window.openInternationalLibrary=window.openEuropeStrategy;
  document.getElementById("openEuropeBtn").onclick=window.openEuropeStrategy;
  const lumiBoostEntry=document.getElementById("lumiBoostHomeEntry");
  if(lumiBoostEntry)syncLumiBoostProgress();
  window.addEventListener("nu-routine-replay-updated",()=>syncLumiBoostProgress());
  document.getElementById("openLumiBoostBtn")?.addEventListener("click",window.openLumiBoostStrategy);
  if(lumiBoostEntry){
    fetch("/api/lumispa-boost-status",{cache:"no-store",credentials:"same-origin"})
      .then(response=>{if(!response.ok)throw Error("Estado no disponible");return response.json();})
      .then(status=>{lumiBoostEntry.hidden=status.ready!==true;})
      .catch(()=>{lumiBoostEntry.hidden=true;});
  }
  document.addEventListener("click",event=>{
    const anchor=event.target.closest?.('a[href*="biblioteca-internacional.html"]');
    if(anchor){event.preventDefault();window.openEuropeStrategy();}
  },true);
  for(const type of ["nu-international-catalog-ready","nu-international-catalog-error"]){
    window.addEventListener(type,()=>{
      if(currentDay&&sheet.classList.contains("active"))showDay(currentDay.id,currentDay.day);
    });
  }
  window.addEventListener("nu-main-view-change",event=>{
    if(event.detail.view!=="europa"){
      currentDay=null;
      if(disposePilotPreview){disposePilotPreview();disposePilotPreview=null;}
    }
  });
  const style=create("style");
  style.textContent=`
    /* Imágenes, videos y posters heredan las medidas del visor canónico.
       Se conserva el nivel de superposición de los materiales internacionales. */
    .media-preview.is-international{z-index:300}
    .nu-il-group-heading{margin:16px 10px 8px;color:#33455f;font-size:14px;font-weight:750}
    .nu-il-row{width:100%;margin-bottom:8px}
    .nu-il-chevron{margin-left:auto;color:#3b82f6;font-size:20px;flex-shrink:0}
    .nu-il-days{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:8px 3px}
    .nu-il-day{border:1px solid #e6edf6;background:#fff;border-radius:13px;min-height:48px;color:#3565c4;font:600 14px system-ui;cursor:pointer}
    .nu-il-media-row{width:100%;display:flex;align-items:center;gap:12px;border:1px solid #e7edf5;background:#fff;border-radius:14px;padding:10px;margin:8px 0;text-align:left;color:inherit;cursor:pointer}
    .nu-il-thumbnail{width:60px;height:60px;border-radius:9px;background:#eef4fd;display:grid;place-items:center;overflow:hidden;flex-shrink:0}
    .nu-il-thumbnail img,.nu-il-thumbnail video{width:100%;height:100%;object-fit:cover}.nu-il-play{color:#3377d8;font-size:22px}
    .nu-il-thumbnail{position:relative}.nu-il-thumbnail .nu-il-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center;width:27px;height:27px;border-radius:50%;background:rgba(255,255,255,.95);color:#2869d5;font:700 13px system-ui;text-shadow:none;pointer-events:none}
    .nu-il-video-stage{display:block;width:100%;height:100%;max-height:100%;object-fit:contain}
    .nu-il-video-poster{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
    .nu-il-video-shell{position:relative;width:100%;height:100%;min-width:0;min-height:0;display:grid;place-items:center}
    .nu-il-play-overlay{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)!important;z-index:1;display:grid;place-items:center;width:48px;height:48px;border:1px solid #e3eaf4;border-radius:50%;padding:0;background:rgba(255,255,255,.96);color:#2869d5;font:700 20px system-ui;cursor:pointer;transition:none!important;animation:none!important;box-shadow:none!important}
    .nu-il-play-overlay:active,.nu-il-play-overlay:hover,.nu-il-play-overlay:focus{transform:translate(-50%,-50%)!important;transition:none!important;animation:none!important;box-shadow:none!important}
    .nu-il-media-copy{flex:1;display:grid;gap:3px}.nu-il-media-copy strong{font-size:13px}.nu-il-media-copy small{font-size:12px;color:#738094}
    .nu-il-stage{position:relative;background:#edf2f8;border-radius:12px;overflow:hidden;height:min(42dvh,360px);min-height:180px;display:grid;grid-template-rows:minmax(0,1fr);place-items:center}
    .nu-il-stage img,.nu-il-stage video{width:100%;height:100%;max-height:100%;object-fit:contain;display:block}
    .nu-il-video-error{position:absolute;z-index:2;left:8px;right:8px;bottom:6px;margin:0;border-radius:8px;background:rgba(255,255,255,.96);text-align:center}
    .nu-il-action-row{display:flex;gap:8px;margin-top:12px}
    .nu-il-action{flex:1;border:1px solid #dce6f4;border-radius:11px;min-height:42px;padding:7px;background:#fff;color:#2869d5;font:600 12px system-ui;cursor:pointer}
    .nu-il-action:disabled{opacity:.35;cursor:default}.nu-il-primary{background:#3475da;color:#fff;border-color:#3475da}
    .nu-il-notice,.nu-il-error{font-size:12px;color:#9b4d32;padding:10px}
  `;
  document.head.append(style);
})();

