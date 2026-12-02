// ELITE Entertainment — marcador de publicação para sincronizar a versão atual com a Cloudflare.
const commands = [
['Primeiro vídeo, do jeito padrão','Primeiros passos','Edita o vídeo da pasta [PASTA DOS VÍDEOS]. É sobre [PRODUTO] e o clique vai pra [DESTINO DO CLIQUE]. Pode fazer tudo e me mostrar pronto.'],
['Testar se a instalação deu certo','Primeiros passos','Edita o vídeo de teste que está na pasta EDIT-IA-PRO/teste.'],
['Anúncio pro Instagram e Facebook','Anúncios','Edita o vídeo da pasta [PASTA DOS VÍDEOS] como anúncio pro Instagram e Facebook, de 20 a 40 segundos. É sobre [PRODUTO] e o clique vai pra [DESTINO DO CLIQUE]. Quero gancho escrito na tela nos primeiros segundos, legenda animada e uma chamada no final. Antes de fechar, me avisa se alguma frase pode ser reprovada pela Meta.'],
['Reels de conteúdo','Conteúdo','Edita o vídeo da pasta [PASTA DOS VÍDEOS] como Reels de conteúdo, sem chamada de venda no final. Legenda animada, zoom nos cortes e uma trilha bem baixinha, se eu tiver uma.'],
['Explicando com imagem em cima','Composição visual','Edita o vídeo da pasta [PASTA DOS VÍDEOS] com tela dividida: nos trechos em que eu falo de [ASSUNTO], põe as imagens da pasta [PASTA DAS IMAGENS] em cima e eu embaixo. No resto, só eu em tela cheia.'],
['Tela verde','Composição visual','Edita o vídeo da pasta [PASTA DOS VÍDEOS] com tela verde: eu recortado no canto direito e as imagens da pasta [PASTA DAS IMAGENS] passando no fundo.'],
['Juntar várias tomadas','Montagem','Na pasta [PASTA DOS VÍDEOS] eu gravei o mesmo texto várias vezes. Escolhe a melhor tomada de cada frase e monta um vídeo só. Me conta de qual arquivo saiu cada parte.'],
['Anúncio com animação','Anúncios','/editor-video Edita o vídeo da pasta [PASTA DOS VÍDEOS] como anúncio pro Instagram e Facebook, de [DURAÇÃO] segundos, em 9:16. É sobre [PRODUTO] e o clique vai pra [DESTINO DO CLIQUE]. Quero corte sem respiro, legenda, animações que entram na palavra certa, prova na tela com as imagens da pasta [PASTA DAS IMAGENS] e efeitos sonoros só nos momentos fortes. Me mostra o plano em blocos e uma amostra de uns 10 segundos antes do vídeo inteiro.'],
['Reels dinâmico','Conteúdo','/editor-video Edita o vídeo da pasta [PASTA DOS VÍDEOS] como Reels de conteúdo, dinâmico, sem chamada de venda no final. Troca de enquadramento a cada frase, texto grande nas palavras fortes e animação só onde ajuda a entender. Trilha baixinha embaixo da voz. Me mostra uma amostra antes.'],
['VSL curta','Anúncios','/editor-video Edita o vídeo da pasta [PASTA DOS VÍDEOS] como VSL curta, de uns [DURAÇÃO] minutos, pra página de vendas de [PRODUTO]. Corte sem respiro, legenda, prova na tela nos momentos de demonstração e animações simples nos números e nas listas. Sem promessa de ganho escrita na tela. Me mostra o plano em blocos e uma amostra antes.'],
['Aula com abertura de impacto','Conteúdo','/editor-video Edita a aula da pasta [PASTA DOS VÍDEOS]. Só o primeiro minuto com efeitos, zoom e texto na tela. No resto, só tira fala errada, repetição e respiro, pra ficar curta e dinâmica. Se tiver trecho com um vídeo tocando na tela, não corta o áudio dele.'],
['Prova ocupando a tela','Composição visual','/editor-video No vídeo da pasta [PASTA DOS VÍDEOS], quando eu falar de [ASSUNTO], põe a imagem [ARQUIVO DA IMAGEM] ocupando a tela, comigo numa moldura pequena no canto. Nos outros trechos, eu em tela cheia.'],
['Frases fortes escritas na tela','Animações','/editor-video No vídeo da pasta [PASTA DOS VÍDEOS], escreve na tela, em letras grandes, as frases mais fortes do jeito que eu falo, palavra por palavra. Fora do meu rosto e dentro da área segura do Reels.'],
['Explicação animada em tela cheia','Animações','/editor-video Entre [INÍCIO] e [FIM] do vídeo da pasta [PASTA DOS VÍDEOS], troca a minha imagem por uma animação em tela cheia que mostra [O QUE EXPLICAR], sincronizada com a minha fala. Minha voz continua por baixo.'],
['Cartão pequeno por cima de mim','Animações','/editor-video No vídeo da pasta [PASTA DOS VÍDEOS], quando eu falar de [ASSUNTO], mostra um cartão pequeno acima da minha cabeça com [O QUE MOSTRAR], comigo em tela cheia. O cartão não cobre o meu rosto nem as minhas mãos.'],
['Barra digitando o seu pedido pra IA','Animações','/editor-video No vídeo da pasta [PASTA DOS VÍDEOS], quando eu falo o pedido que faço para a IA ([O PEDIDO]), mostra uma barra digitando esse pedido junto com a minha voz e, na palavra [A PALAVRA DO RESULTADO], o botão envia e aparece [O RESULTADO].'],
['Medidor com agulha','Animações','/editor-video No vídeo da pasta [PASTA DOS VÍDEOS], quando eu falo de [O QUE: custo, risco, nível, nota], mostra um medidor com a agulha indo para [A ZONA OU O VALOR] e a leitura [O TEXTO].'],
['Busca digitada com chamada','Animações','/editor-video No vídeo da pasta [PASTA DOS VÍDEOS], quando eu falo o que [QUEM] busca ([O TERMO]), mostra uma barra de busca digitando esse termo junto com a minha voz e, na palavra [A PALAVRA DO RESULTADO], um cartão de resultado com [TÍTULO] e [LINHA CURTA]. Quando eu falo [A PALAVRA DA CHAMADA], entra o selo "Comenta [PALAVRA]".'],
['Lista de pontos no bloco de notas','Animações','/editor-video No vídeo da pasta [PASTA DOS VÍDEOS], quando eu falo os pontos ([OS ITENS]), escreve cada um num bloco de notas na hora em que eu falo e, quando eu falo [A PALAVRA DO CHECK], a bolinha vira check. O último item fica em destaque.'],
['Escolher o visual','Personalização','/editor-video Edita o vídeo da pasta [PASTA DOS VÍDEOS] no visual [ESCOLHA: escuro com laranja, claro e leve (papelaria) ou azul-marinho (noite)]. Pode fazer tudo e me mostrar pronto.'],
['Medir um vídeo de referência','Referências','/editor-video Quero parecido com esse vídeo: [LINK DA REFERÊNCIA]. Mede o estilo dele (ritmo dos cortes, legenda, cores, efeitos e trilha) e me mostra num resumo curto o que dá pra usar no meu. Não copia o conteúdo.'],
['Editar no estilo da referência','Referências','/editor-video Edita o vídeo da pasta [PASTA DOS VÍDEOS] usando o estilo que você mediu da referência [LINK DA REFERÊNCIA]. Mantém a minha fala e as minhas imagens, adapta ritmo, legenda e animações. Amostra antes do vídeo inteiro.'],
['Mudar só um trecho','Ajustes','Entre [INÍCIO] e [FIM], [O QUE MUDAR]. Mantém o resto como está.'],
['Tirar as pausas que sobraram','Ajustes','Deixa mais seco: pausas de no máximo 0,15 segundo entre as frases e começa direto na primeira palavra.'],
['Deixar mais curto','Ajustes','Deixa o vídeo com no máximo [SEGUNDOS] segundos. Tira primeiro as frases que repetem a mesma ideia e mantém o gancho e a chamada.'],
['Trocar o gancho','Ajustes','Troca o texto do gancho por: [NOVO GANCHO]. Mantém todo o resto que eu aprovei.'],
['Está parado','Ajustes','Está parado. Deixa mais dinâmico sem encher de coisa: zoom nas palavras fortes e uma troca visual a cada 2 a 4 segundos.'],
['Tem coisa demais na tela','Ajustes','Está poluído. Tira o que não ajuda e deixa uma ideia por vez na tela.'],
['Texto em cima do rosto','Ajustes','O texto está em cima do meu rosto em [TEMPO]. Arruma pela posição do meu rosto no vídeo todo.'],
['Palavra errada na legenda','Ajustes','Na legenda, onde está [ERRADO] o certo é [CERTO]. Confere as outras palavras difíceis também.'],
['Animação num ponto específico','Animações','Em [TEMPO], quando eu falo "[PALAVRA]", põe [TIPO DE ANIMAÇÃO: lista, número, notificação, carimbo].'],
['Mudar de formato','Ajustes','Faz esse mesmo vídeo em [16:9 ou 9:16] sem perder nenhum texto.'],
['Efeito sonoro só no essencial','Áudio','Deixa só [5 ou 6] efeitos sonoros no vídeo, nos momentos mais fortes. Tira o resto.'],
['Som em cada animação','Áudio','Põe um som em cada animação, combinando com o movimento (pop, deslize, impacto), com o pico no quadro em que a animação acontece.'],
['Trilha no volume certo','Áudio','A trilha está [alta ou sumida]. Deixa uns [22] dB abaixo da minha voz, abaixando quando eu falo.'],
['Usar a minha música','Áudio','Usa a música [ARQUIVO DA MÚSICA] como trilha, bem baixinha embaixo da minha voz.'],
['Limpar barulho de fundo','Áudio','O áudio tem barulho de fundo. Limpa o ruído e me mostra um pedaço antes de aplicar no vídeo todo.'],
['Aprovado, pode seguir','Aprovação','Aprovado. Faz o vídeo inteiro nesse padrão e guarda o padrão pros próximos.'],
['Mesmo estilo em outro vídeo','Aprovação','Edita o vídeo da pasta [PASTA DOS VÍDEOS] com o mesmo estilo que eu aprovei no vídeo da pasta [PASTA DO VÍDEO APROVADO]: mesma legenda, gancho, cor, animações e trilha.'],
['Várias aberturas pra testar','Montagem','Faz uma versão pra cada gancho da pasta [PASTA DOS GANCHOS], com o mesmo corpo do vídeo da pasta [PASTA DOS VÍDEOS].'],
['Continua a edição','Aprovação','Continua a edição do vídeo da pasta [PASTA DOS VÍDEOS] de onde a gente parou.'],
['Editar o vídeo que eu anexei','Primeiros passos','Edita esse vídeo que eu anexei. É sobre [PRODUTO] e o clique vai pra [DESTINO DO CLIQUE]. Corta as pausas e os erros e fica com a melhor tomada. Como estou no celular, me mostra o corte pra eu assistir aqui antes de pôr legenda.'],
['Escolher o estilo pelo nome','Personalização','Aprovado o corte. Pro estilo quero: legenda [LEGENDA], gancho [GANCHO] com o texto "[TEXTO DO GANCHO]" e cor de destaque [COR].'],
['Conferir antes de postar','Revisão','Antes de eu postar, confere o vídeo final da pasta [PASTA DOS VÍDEOS]: tem alguma frase, texto ou imagem que a Meta pode reprovar? Me diz o que trocar.']
];
const titles={home:'Painel inicial',assistant:'Assistente IA',music:'Laboratório musical',video:'Editor de vídeos',library:'Biblioteca de comandos',styles:'Estilos visuais',projects:'Projetos e histórico',songs:'Biblioteca de músicas',favorites:'Favoritos',account:'Minha conta',artists:'Artistas',departments:'Departamentos IA',admin:'Administração','artist-memory':'Minha memória artística','artist-history':'Histórico da IA'};
const oldFavorites=JSON.parse(localStorage.getItem('elite-favs')||'[]');
const commandKey=c=>c[1]+'::'+c[0];
let favorites=oldFavorites.map(value=>typeof value==='number'&&commands[value]?commandKey(commands[value]):value).filter(value=>typeof value==='string');
function saveLocalFavorites(){localStorage.setItem('elite-favs',JSON.stringify(favorites))}
async function loadFavorites(){try{const response=await fetch('/api/favorites',{credentials:'same-origin'});const data=await response.json();if(!response.ok)throw new Error(data.error||'Não foi possível carregar os favoritos.');favorites=data.favorites||[];saveLocalFavorites();renderCommands();renderFavorites();}catch(error){console.error('Favoritos:',error);}}
function show(view){document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));document.getElementById('view-'+view).classList.add('active');document.querySelectorAll('.nav').forEach(x=>x.classList.toggle('active',x.dataset.view===view));document.getElementById('pageTitle').textContent=titles[view];if(view==='favorites')renderFavorites();}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>show(b.dataset.view));document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
const cat=document.getElementById('category');[...new Set(commands.map(c=>c[1]))].sort().forEach(c=>cat.add(new Option(c,c)));
function card(c){let idx=commands.indexOf(c),key=commandKey(c),fav=favorites.includes(key);return `<article class="command"><h3>${c[0]}</h3><div class="eyebrow">${c[1]}</div><p>${c[2].replaceAll('<','&lt;').replaceAll('>','&gt;')}</p><div class="cmd-actions"><button onclick="copyCommand(${idx})">Copiar comando</button><button onclick="sendCommand(${idx})">Enviar à IA</button><button class="${fav?'fav':''}" onclick="toggleFav(${idx})">${fav?'★ Favorito':'☆ Favoritar'}</button></div></article>`}
function renderCommands(){let q=document.getElementById('search').value.toLowerCase(),c=cat.value;document.getElementById('commands').innerHTML=commands.filter(x=>(c==='all'||x[1]===c)&&(`${x[0]} ${x[2]}`).toLowerCase().includes(q)).map(card).join('')}
function renderFavorites(){document.getElementById('favoritesList').innerHTML=favorites.map(key=>commands.find(c=>commandKey(c)===key)).filter(Boolean).map(card).join('')||'<p class="muted">Você ainda não favoritou comandos.</p>'}
window.copyCommand=i=>navigator.clipboard.writeText(commands[i][2]);window.sendCommand=i=>{document.getElementById('mode').value='Planejamento de edição';document.getElementById('prompt').value=commands[i][2];show('assistant')};window.toggleFav=async i=>{const key=commandKey(commands[i]),isFav=favorites.includes(key);try{const response=await fetch(isFav?'/api/favorites/'+encodeURIComponent(key):'/api/favorites',{method:isFav?'DELETE':'POST',credentials:'same-origin',headers:isFav?{}:{'Content-Type':'application/json'},body:isFav?undefined:JSON.stringify({command_key:key})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Não foi possível atualizar o favorito.');favorites=isFav?favorites.filter(x=>x!==key):[...favorites,key];saveLocalFavorites();renderCommands();renderFavorites();}catch(error){alert(error.message)}};
document.getElementById('search').oninput=renderCommands;cat.onchange=renderCommands;renderCommands();
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{document.getElementById('mode').value=b.dataset.mode;show('assistant')});
let assistantUser=null;
const assistantArtist=document.getElementById('assistantArtist');
async function loadAssistantArtists(){try{const response=await fetch('/api/admin/dashboard',{credentials:'same-origin'});const data=await response.json();if(!response.ok)throw new Error(data.error||'Não foi possível carregar os artistas.');const selected=assistantArtist.value;assistantArtist.innerHTML='<option value="">Selecione o artista</option>'+data.artists.map(a=>'<option value="'+escapeProject(a.id)+'">'+escapeProject(a.name)+'</option>').join('');if(data.artists.some(a=>a.id===selected))assistantArtist.value=selected;}catch(error){document.getElementById('aiStatus').textContent=error.message;}}
window.addEventListener('elite:authenticated',event=>{assistantUser=event.detail?.user||null;loadFavorites();document.getElementById('assistantArtistWrap').hidden=assistantUser?.role!=='admin';if(assistantUser?.role==='admin')loadAssistantArtists();});
document.getElementById('askAI').onclick=async()=>{let prompt=document.getElementById('prompt').value.trim(),status=document.getElementById('aiStatus'),answer=document.getElementById('answer');if(!prompt){status.textContent='Escreva sua solicitação primeiro.';return}if(assistantUser?.role==='admin'&&!assistantArtist.value){status.textContent='Selecione um artista para esta conversa.';return}status.textContent='A IA está trabalhando...';answer.hidden=true;try{let r=await fetch('/api/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:document.getElementById('mode').value,prompt,...(assistantUser?.role==='admin'?{artist_id:assistantArtist.value}:{})})});let data=await r.json();if(!r.ok){if(r.status===401)throw new Error('Sua sessão expirou. Entre novamente para usar a IA.');throw new Error(data.error||'Falha na solicitação')}answer.textContent=data.answer;answer.hidden=false;status.textContent='Resposta recebida.'}catch(e){status.textContent=e.message.includes('404')?'A rota da IA não foi encontrada. Verifique a publicação do Worker.':e.message}}
const projectStatus=document.getElementById('projectStatus');
const projectArtist=document.getElementById('projectArtist');
const projectTitle=document.getElementById('projectName');
const projectNotes=document.getElementById('projectNotes');
const saveProjectButton=document.getElementById('saveProject');
const cancelProjectButton=document.getElementById('cancelProject');
const escapeProject=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let projectUser=null;
let editingProjectId=null;
async function projectRequest(url,options={}){const response=await fetch(url,{credentials:'same-origin',...options,headers:{...(options.headers||{}),...(options.body?{'Content-Type':'application/json'}:{})}});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'Não foi possível carregar os projetos.');return data;}
function resetProjectEditor(){editingProjectId=null;projectTitle.value='';projectNotes.value='';saveProjectButton.textContent='Salvar projeto na nuvem';cancelProjectButton.hidden=true;}
async function loadProjectArtists(){if(!projectUser||projectUser.role!=='admin')return;try{const data=await projectRequest('/api/admin/dashboard');const selected=projectArtist.value;projectArtist.innerHTML='<option value="">Selecione o artista</option>'+data.artists.map(a=>'<option value="'+escapeProject(a.id)+'">'+escapeProject(a.name)+'</option>').join('');if(data.artists.some(a=>a.id===selected))projectArtist.value=selected;}catch(error){projectStatus.textContent=error.message;}}
async function openProject(projectId){try{projectStatus.textContent='Abrindo projeto...';const data=await projectRequest('/api/projects/'+encodeURIComponent(projectId));editingProjectId=data.project.id;projectTitle.value=data.project.title||'';projectNotes.value=data.project.description||'';saveProjectButton.textContent='Salvar alterações';cancelProjectButton.hidden=false;projectStatus.textContent='Projeto aberto para edição.';projectTitle.focus();}catch(error){projectStatus.textContent=error.message;}}
async function renderProjects(){const list=document.getElementById('projectList');if(!projectUser){list.innerHTML='<p class="muted">Entre para visualizar seus projetos.</p>';return;}try{let url='/api/projects';if(projectUser.role==='admin'){if(!projectArtist.value){list.innerHTML='<p class="muted">Selecione um artista para visualizar os projetos.</p>';return;}url+='?artist_id='+encodeURIComponent(projectArtist.value);}const data=await projectRequest(url);list.innerHTML=data.projects.map(p=>'<article class="project"><button type="button" class="project-open" data-project-id="'+escapeProject(p.id)+'"><span><b>'+escapeProject(p.title)+'</b><small> · '+escapeProject(p.created_at||'')+'</small></span><span aria-hidden="true">Abrir e editar →</span></button><div>'+escapeProject(p.description||'').replaceAll('\n','<br>')+'</div></article>').join('')||'<p class="muted">Nenhum projeto salvo para este artista.</p>';list.querySelectorAll('[data-project-id]').forEach(button=>button.addEventListener('click',()=>openProject(button.dataset.projectId)));}catch(error){projectStatus.textContent=error.message;}}
saveProjectButton.onclick=async()=>{const title=projectTitle.value.trim(),description=projectNotes.value.trim();if(!title){projectStatus.textContent='Informe o nome do projeto.';return;}if(projectUser?.role==='admin'&&!projectArtist.value){projectStatus.textContent='Selecione um artista antes de salvar.';return;}saveProjectButton.disabled=true;projectStatus.textContent=editingProjectId?'Salvando alterações...':'Salvando na nuvem...';try{const body={title,description};let url='/api/projects',method='POST';if(editingProjectId){url+='/'+encodeURIComponent(editingProjectId);method='PUT';}else if(projectUser?.role==='admin'){body.artist_id=projectArtist.value;}await projectRequest(url,{method,body:JSON.stringify(body)});projectStatus.textContent=editingProjectId?'Alterações salvas na nuvem.':'Projeto salvo na nuvem.';resetProjectEditor();await renderProjects();}catch(error){projectStatus.textContent=error.message;}finally{saveProjectButton.disabled=false;}};
cancelProjectButton.onclick=()=>{resetProjectEditor();projectStatus.textContent='Edição cancelada.';};
projectArtist.addEventListener('change',()=>{resetProjectEditor();renderProjects();});
window.addEventListener('elite:authenticated',event=>{projectUser=event.detail?.user||null;document.getElementById('projectArtistWrap').hidden=projectUser?.role!=='admin';if(projectUser?.role==='admin')loadProjectArtists().then(renderProjects);else renderProjects();});

const musicCreateButton=document.getElementById('musicCreate');
if(musicCreateButton){
  musicCreateButton.addEventListener('click',()=>{
    const goal=document.getElementById('musicGoal').value;
    const style=document.getElementById('musicStyle').value;
    const theme=document.getElementById('musicTheme').value.trim();
    const structure=document.getElementById('musicStructure').value;
    const notes=document.getElementById('musicNotes').value.trim();
    const status=document.getElementById('musicLabStatus');
    if(!theme&&!notes){
      status.textContent='Conte pelo menos um tema ou uma ideia para começar.';
      document.getElementById('musicTheme').focus();
      return;
    }
    const request=[
      'Quero desenvolver uma criação musical no Laboratório Musical da ELITE Entertainment.',
      'OBJETIVO: '+goal+'.',
      'DIREÇÃO MUSICAL: '+style+'.',
      'TEMA OU SENTIMENTO: '+(theme||'Use a ideia descrita abaixo para identificar o tema.'),
      'ESTRUTURA: '+structure+'.',
      'IDEIA E DETALHES: '+(notes||'Não foram adicionados detalhes extras.'),
      'ORIENTAÇÕES: respeite a identidade e as informações permanentes deste artista; não invente fatos pessoais. Entregue uma primeira proposta organizada e explique brevemente as escolhas criativas. Evite clichês e priorize originalidade.'
    ].join('\\n\\n');
    document.getElementById('mode').value='Composição musical';
    document.getElementById('prompt').value=request;
    status.textContent='Pedido preparado. Abrindo a Assistente IA...';
    show('assistant');
    document.getElementById('aiStatus').textContent='Seu briefing do Laboratório Musical está pronto para enviar.';
    document.getElementById('prompt').focus();
  });
}


// Biblioteca de músicas: cada conta de artista acessa somente seu próprio catálogo.
const songForm=document.getElementById('songForm');
if(songForm){
  const songTitle=document.getElementById('songTitle');
  const songLyrics=document.getElementById('songLyrics');
  const songStatus=document.getElementById('songStatus');
  const songCategory=document.getElementById('songCategory');
  const songCategoryFilter=document.getElementById('songCategoryFilter');
  const songMessage=document.getElementById('songStatusMessage');
  const songsList=document.getElementById('songsList');
  const songSearch=document.getElementById('songSearch');
  const songStatusFilter=document.getElementById('songStatusFilter');
  const songSort=document.getElementById('songSort');
  if(songSearch)songSearch.addEventListener('input',renderSongCards);
  if(songStatusFilter)songStatusFilter.addEventListener('change',renderSongCards);
  if(songCategoryFilter)songCategoryFilter.addEventListener('change',renderSongCards);
  if(songSort)songSort.addEventListener('change',renderSongCards);
  const songArtist=document.getElementById('songArtist');
  const songSave=document.getElementById('saveSong');
  const songCancel=document.getElementById('cancelSongEdit');
  let songUser=null;
  let editingSongId=null;
  const songEscape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const songRequest=async(url,options={})=>{const response=await fetch(url,{credentials:'same-origin',...options,headers:{...(options.headers||{}),...(options.body?{'Content-Type':'application/json'}:{})}});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||'Não foi possível acessar a biblioteca.');return data;};
  const statusLabel=value=>({'rascunho':'Rascunho','em_producao':'Em produção','lancada':'Lançada'}[value]||'Rascunho');
  const categoryLabel=value=>({'single':'Single','ep':'EP','album':'Álbum','projeto':'Projeto'}[value]||'Single');
  function resetSongForm(){editingSongId=null;songForm.reset();songStatus.value='rascunho';songCategory.value='single';songSave.textContent='Salvar música';songCancel.hidden=true;}
  async function loadSongArtists(){if(songUser?.role!=='admin')return;try{const data=await songRequest('/api/admin/dashboard');const selected=songArtist.value;songArtist.innerHTML='<option value="">Selecione o artista</option>'+data.artists.map(a=>'<option value="'+songEscape(a.id)+'">'+songEscape(a.name)+'</option>').join('');if(data.artists.some(a=>a.id===selected))songArtist.value=selected;}catch(error){songMessage.textContent=error.message;}}
  let cachedSongs=[];
  function renderSongCards(){const query=(songSearch?.value||'').trim().toLocaleLowerCase('pt-BR');const selectedStatus=songStatusFilter?.value||'all';const selectedCategory=songCategoryFilter?.value||'all';const sortMode=songSort?.value||'newest';const filtered=cachedSongs.filter(song=>String(song.title||'').toLocaleLowerCase('pt-BR').includes(query)&&(selectedStatus==='all'||song.status===selectedStatus)&&(selectedCategory==='all'||(song.category||'single')===selectedCategory));filtered.sort((a,b)=>{if(sortMode==='title')return String(a.title||'').localeCompare(String(b.title||''),'pt-BR',{sensitivity:'base'});const dateA=Date.parse(a.updated_at||a.created_at||'')||0;const dateB=Date.parse(b.updated_at||b.created_at||'')||0;return sortMode==='oldest'?dateA-dateB:dateB-dateA;});songsList.innerHTML=filtered.map(song=>'<article class="song-card"><div class="song-card-head"><strong>'+songEscape(song.title)+'</strong><span class="song-badge">'+categoryLabel(song.category||'single')+'</span><span class="song-badge status-'+songEscape(song.status)+'">'+statusLabel(song.status)+'</span></div><p class="muted">Atualizada em '+songEscape(song.updated_at||song.created_at||'')+'</p><p class="song-preview">'+songEscape(song.lyrics||'Sem letra adicionada ainda.').slice(0,240)+'</p><div class="song-card-actions"><button type="button" class="song-edit" data-song-id="'+songEscape(song.id)+'">Abrir e editar →</button><button type="button" class="song-delete" data-song-delete="'+songEscape(song.id)+'">Excluir</button></div></article>').join('')||(query||selectedStatus!=='all'||selectedCategory!=='all'?'<p class="muted">Nenhuma música encontrada com esses filtros.</p>':'<p class="muted">Nenhuma música cadastrada ainda. Crie a primeira acima.</p>');songsList.querySelectorAll('[data-song-id]').forEach(button=>button.addEventListener('click',()=>openSong(button.dataset.songId)));songsList.querySelectorAll('[data-song-delete]').forEach(button=>button.addEventListener('click',()=>deleteSong(button.dataset.songDelete)));}
  async function renderSongs(){if(!songUser){songsList.innerHTML='<p class="muted">Entre para visualizar suas músicas.</p>';return;}try{let url='/api/songs';if(songUser.role==='admin'){if(!songArtist.value){cachedSongs=[];songsList.innerHTML='<p class="muted">Selecione um artista para visualizar a biblioteca.</p>';return;}url+='?artist_id='+encodeURIComponent(songArtist.value);}const data=await songRequest(url);cachedSongs=data.songs||[];renderSongCards();}catch(error){songMessage.textContent=error.message;}}
  async function deleteSong(id){if(!window.confirm('Tem certeza de que deseja excluir esta música? Esta ação não poderá ser desfeita.'))return;try{songMessage.textContent='Excluindo música...';await songRequest('/api/songs/'+encodeURIComponent(id),{method:'DELETE'});if(editingSongId===id)resetSongForm();songMessage.textContent='Música excluída da biblioteca.';await renderSongs();}catch(error){songMessage.textContent=error.message;}}
  async function openSong(id){try{songMessage.textContent='Abrindo música...';const data=await songRequest('/api/songs/'+encodeURIComponent(id));editingSongId=data.song.id;songTitle.value=data.song.title||'';songLyrics.value=data.song.lyrics||'';songStatus.value=data.song.status||'rascunho';songCategory.value=data.song.category||'single';songSave.textContent='Salvar alterações';songCancel.hidden=false;songMessage.textContent='Música aberta para edição.';songTitle.focus();}catch(error){songMessage.textContent=error.message;}}
  songForm.addEventListener('submit',async event=>{event.preventDefault();const title=songTitle.value.trim();if(!title){songMessage.textContent='Informe o título da música.';return;}if(songUser?.role==='admin'&&!songArtist.value){songMessage.textContent='Selecione um artista antes de salvar.';return;}const body={title,lyrics:songLyrics.value,status:songStatus.value,category:songCategory.value};if(songUser?.role==='admin'&&!editingSongId)body.artist_id=songArtist.value;songSave.disabled=true;songMessage.textContent=editingSongId?'Salvando alterações...':'Salvando música...';try{let url='/api/songs',method='POST';if(editingSongId){url+='/'+encodeURIComponent(editingSongId);method='PUT';}await songRequest(url,{method,body:JSON.stringify(body)});songMessage.textContent=editingSongId?'Alterações salvas.':'Música salva na biblioteca.';resetSongForm();await renderSongs();}catch(error){songMessage.textContent=error.message;}finally{songSave.disabled=false;}});
  songCancel.addEventListener('click',()=>{resetSongForm();songMessage.textContent='Edição cancelada.';});
  songArtist.addEventListener('change',()=>{resetSongForm();renderSongs();});
  window.addEventListener('elite:authenticated',event=>{songUser=event.detail?.user||null;document.getElementById('songArtistWrap').hidden=songUser?.role!=='admin';if(songUser?.role==='admin')loadSongArtists().then(renderSongs);else renderSongs();});
}
