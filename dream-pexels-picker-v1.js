(function () {
  "use strict";
  function open({onSelect,onUpload}) {
    if (document.getElementById("nuPexelsPicker")) return;
    const dialog=document.createElement("dialog");
    dialog.id="nuPexelsPicker";dialog.className="nu-dream-wall nu-pexels-picker";
    dialog.setAttribute("aria-labelledby","nuPexelsTitle");
    dialog.innerHTML='<div class="nu-dream-wall-head"><h2 id="nuPexelsTitle">Buscar fotos</h2><button type="button" data-close aria-label="Cerrar">×</button></div>'+
      '<p>Encontrá una imagen para tu mapa de sueños.</p>'+
      '<form><label>¿Qué estás buscando?<input type="search" name="q" minlength="2" maxlength="80" placeholder="Ej. viaje a París" required></label><button type="submit">Buscar</button></form>'+
      '<p class="nu-pexels-credit"><a href="https://www.pexels.com/" target="_blank" rel="noopener noreferrer">Fotos de Pexels</a></p>'+
      '<p data-status role="status"></p><div class="nu-pexels-results"></div>'+
      '<button type="button" data-more hidden>Ver más fotos</button><button type="button" data-upload>Usar una foto propia</button>';
    const form=dialog.querySelector("form"),status=dialog.querySelector("[data-status]"),
      results=dialog.querySelector(".nu-pexels-results"),more=dialog.querySelector("[data-more]");
    let controller=null,active=true,query="",page=1,busy=false;
    dialog.querySelector("[data-close]").onclick=()=>dialog.close();
    dialog.querySelector("[data-upload]").onclick=()=>{dialog.close();onUpload?.()};
    dialog.addEventListener("close",()=>{active=false;controller?.abort();dialog.remove()},{once:true});
    async function search(next=false) {
      if (busy && next) return;
      const q=form.elements.q.value.trim();
      if(q.length<2)return;
      controller?.abort();controller=new AbortController();const request=controller;
      if(!next){query=q;page=1;results.replaceChildren()}
      else page++;
      busy=true;more.hidden=true;status.textContent="Buscando fotos…";
      try {
        const response=await fetch("/api/dream-pexels/search?"+new URLSearchParams({q:query,page:String(page)}),{signal:request.signal});
        const body=await response.json();
        if(!response.ok)throw Error(body.error||"No pudimos buscar fotos.");
        if(!active||request!==controller)return;
        for(const photo of body.results||[]) {
          const card=document.createElement("div");card.className="nu-pexels-card";
          const button=document.createElement("button");button.type="button";
          button.setAttribute("aria-label","Elegir "+(photo.title||"foto de "+photo.creator));
          const img=document.createElement("img");img.src=photo.thumbnail;img.alt=photo.title||"";img.loading="lazy";
          button.append(img);card.append(button);
          const credit=document.createElement("a");credit.href=photo.landing;credit.target="_blank";credit.rel="noopener noreferrer";
          credit.textContent=photo.creator+" / Pexels";card.append(credit);
          button.onclick=async()=>{
            if(busy)return;busy=true;button.disabled=true;status.textContent="Agregando foto…";
            try {
              const r=await fetch("/api/dream-pexels/"+encodeURIComponent(photo.id)+"/image",{signal:request.signal});
              if(!r.ok)throw Error("No se pudo agregar esta foto. Probá con otra.");
              const blob=await r.blob();
              if(!active)return;
              const added=await onSelect?.(blob,{provider:"pexels",creator:photo.creator,landing:photo.landing});
              if(added!==false&&active)dialog.close();
            }catch(error){if(active)status.textContent=error.message||"No se pudo agregar la foto."}
            finally{busy=false;button.disabled=false}
          };
          results.append(card);
        }
        status.textContent=results.children.length?"Elegí una foto.":"No encontramos fotos. Probá otra búsqueda.";
        more.hidden=!body.hasNext;
      }catch(error){
        if(active&&request===controller&&error.name!=="AbortError"){
          status.textContent=error.message||"No pudimos buscar fotos.";
          if(next){page--;more.hidden=false}
        }
      }finally{if(request===controller)busy=false}
    }
    form.onsubmit=e=>{e.preventDefault();search()};
    more.onclick=()=>search(true);
    document.body.append(dialog);dialog.showModal();form.elements.q.focus();
  }
  window.NuPexelsPicker={open};
})();
