// Guias de execução locais e links externos configuráveis por exercício.
function guide(id){
 const e=exerciseById(id);
 if(!e)return '';
 const configured=safeVideo(db.videos?.[id]||db.videos?.[e.name]);
 const url=configured||safeVideo(e.video);
 return `<p><b>Como executar:</b> ${esc(e.guide)}</p>${e.side?'<p><small>Realize a quantidade indicada em cada lado. Registre a carga usada por lado e as repetições por lado; só conclua a série depois dos dois lados.</small></p>':''}${url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${configured?'Ver vídeo cadastrado':'Ver demonstração do exercício'} ↗</a><small> (requer internet)</small>`:'<small>Sem demonstração cadastrada.</small>'}`;
}
