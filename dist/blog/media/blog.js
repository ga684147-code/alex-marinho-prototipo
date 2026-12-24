(() => {
  const input = document.querySelector('#busca');
  if (input) {
    const cards = [...document.querySelectorAll('.library .entry')];
    const buttons = [...document.querySelectorAll('[data-category]')];
    const more = document.querySelector('#mais');
    const reset = document.querySelector('#reset');
    const total = document.querySelector('#total');
    const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    const params = new URLSearchParams(location.search);
    const requested = params.get('categoria') || '';
    const key = ({Sites:'sites','Gestão':'gestao'})[requested] || requested;
    let category = buttons.some(b=>b.dataset.category===key) ? key : '';
    let limit = 6;
    input.value = params.get('q') || '';
    function render(updateUrl=true) {
      const query = normalize(input.value);
      const active = !!(query || category);
      let count = 0;
      buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.category===category));
      for(const card of cards){
        const match = (active || !card.hasAttribute('data-feature'))
          && (!category || card.dataset.tags.split(' ').includes(category))
          && query.split(/\s+/).every(word=>normalize(card.dataset.search).includes(word));
        card.hidden = !match || ++count>limit;
      }
      
      total.textContent = count+(count===1?' resultado':' resultados');
      document.querySelector('#vazio').hidden = count!==0;
      more.hidden = count<=limit;
      reset.hidden = !active;
      if(updateUrl && location.protocol!=='file:'){
        const url = new URL(location.href);
        if(category) url.searchParams.set('categoria',category); else url.searchParams.delete('categoria');
        if(query) url.searchParams.set('q',input.value.trim()); else url.searchParams.delete('q');
        history.replaceState(null,'',url);
      }
    }
    function apply(key,clear=false){
      category=key;
      limit=6;
      if(clear) input.value='';
      render();
    }
    buttons.forEach(button => button.onclick = () => {
      apply(button.dataset.category);
      document.querySelector('#explorar').scrollIntoView();
    });
    input.oninput=()=>apply(category);
    reset.onclick=()=>{apply('',true); input.focus()};
    more.onclick=()=>{
      const previous = cards.filter(c=>!c.hidden).length;
      limit+=6;
      render();
      cards.filter(c=>!c.hidden)[previous]?.querySelector('a').focus();
    };
    document.querySelectorAll('[data-topic]').forEach(link=>{
      if(!buttons.some(b=>b.dataset.category===link.dataset.topic)){
        link.removeAttribute('href');
        link.querySelector('h3').textContent=link.querySelector('h3').textContent.replace(' ↗','');
      }
    });
    render(false);
  }
  const share = document.querySelector('.share');
  if (!share) return;
  const status = document.querySelector('.share-status');
  const title = document.querySelector('.post h1').textContent;
  const url = new URL(location.pathname, location.href).href;
  const encoded = encodeURIComponent(url);
  const destinations = {
    WhatsApp: 'https://wa.me/?text=' + encodeURIComponent(title + ' ' + url),
    LinkedIn: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encoded,
    Facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + encoded
  };
  share.addEventListener('click', async event => {
    const channel = event.target.closest('button')?.dataset.share;
    if (!channel) return;
    const local = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
    if (channel === 'Copiar link') {
      try {
        await navigator.clipboard.writeText(url);
        status.textContent = local ? 'Endereço local copiado. Disponível apenas neste computador.' : 'Link copiado.';
      } catch {
        status.textContent = 'Copie o endereço na barra do navegador.';
      }
    } else if (local) {
      status.textContent = 'O compartilhamento nas redes estará disponível quando o artigo for publicado.';
    } else {
      window.open(destinations[channel], '_blank', 'noopener,noreferrer');
    }
  });
})();
