// ═══════════════════════════════════════
// APP — Interface com Biblioteca de Hatsus
// ═══════════════════════════════════════

const S = {
  tab: 'hatsu',
  hatsu: { nome:'', categoria:'', proficiencia:'otimo', desc:'', manifestacoes:[] },
  treinamento: { aprimorador:0, emissor:0, transmutador:0, manipulador:0, conjurador:0, especialista:0 },
  principaisSel: {},
  mh: null, tec: null,
  biblioteca: [], // array of saved hatsu objects
  bibSel: null    // index of selected hatsu in biblioteca
};

const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => [...ctx.querySelectorAll(sel)];
function emptyParte(nome) { return { nome:nome||'Base', ativacao:'acao_poder', efeitos:[], redutores:[], restricoes:[], desc:'' }; }
function emptyMH() { return { nome:'', tipo:'versatil', ordem:1, subcategoria:'', subOpcIdx:0, ativacao:'acao_poder', efeitos:[], redutores:[], restricoes:[], compras:[], tecnicas:[], partes:[], parteIdx:0, desc:'', _editIdx:null }; }
function emptyTec() { return { nome:'', tipoTec:'comum', grau:1, tipoAlvo:'unico', alcanceTipo:'toque', tipoDano:'', requisito:'acao_poder', efeitos:[], redutores:[], restricoes:[], desc:'' }; }


// ──── RICH TEXT EDITOR ────
function renderRTE(id, value, placeholder) {
  return '<div class="rte-wrap"><div class="rte-toolbar">'
    + '<button class="rte-btn" data-cmd="bold" title="Negrito"><b>B</b></button>'
    + '<button class="rte-btn" data-cmd="italic" title="It\u00E1lico"><i>I</i></button>'
    + '<button class="rte-btn" data-cmd="underline" title="Sublinhado"><u>U</u></button>'
    + '<button class="rte-btn" data-cmd="insertUnorderedList" title="Lista">\u2022 Lista</button>'
    + '<button class="rte-btn" data-cmd="insertOrderedList" title="Lista Numerada">1. Lista</button>'
    + '</div><div class="rte-body" contenteditable="true" id="' + id + '" data-placeholder="' + (placeholder||'') + '">'
    + (value||'') + '</div></div>';
}

function bindAllRTE() {
  document.querySelectorAll('.rte-toolbar').forEach(function(tb) {
    tb.querySelectorAll('.rte-btn').forEach(function(btn) {
      btn.onmousedown = function(e) { e.preventDefault(); };
      btn.onclick = function() {
        document.execCommand(btn.dataset.cmd, false, null);
        // Update active states
        tb.querySelectorAll('.rte-btn').forEach(function(b) {
          b.classList.toggle('active', document.queryCommandState(b.dataset.cmd));
        });
      };
    });
  });
}

function render() {
  const app = $('#app');
  app.innerHTML = `
    <header class="hdr"><div class="hdr-in">
      <div class="logo"><span class="logo-i">⬡</span><div><h1>Shingen-Ryu Builder</h1><small>Hunter Legacy 3.0 · Feito por Jotape</small></div></div>
      <nav class="tabs">${['hatsu','treino','mh','tecnica','bib','ref'].map(t =>
        `<button class="tab ${S.tab===t?'on':''}" data-t="${t}">${{hatsu:'◈ Hatsu',treino:'🎯 Treinamento',mh:'◇ Manifestação',tecnica:'⚔ Técnica',bib:'📚 Biblioteca',ref:'📖 Referência'}[t]}</button>`
      ).join('')}</nav>
    </div></header>
    <main class="main">${renderTab()}</main>
    <footer class="ftr"><span class="dim">discord: jpmotan</span></footer>`;
  bind();
}

function renderTab() {
  switch(S.tab) {
    case 'hatsu': return renderHatsu();
    case 'treino': return renderTreinamento();
    case 'mh': return renderMH();
    case 'tecnica': return renderTecnica();
    case 'bib': return renderBiblioteca();
    case 'ref': return renderRef();
  }
}

// ──── HATSU TAB ────
function renderHatsu() {
  const h = S.hatsu, prof = DATA.proficiencias.find(p=>p.id===h.proficiencia), cat = DATA.categorias.find(c=>c.id===h.categoria);
  const profCalc = h.categoria ? Engine.calcularProficiencia(S.treinamento, h.categoria) : null;
  const pico = h.categoria ? Engine.atingiuPico(S.treinamento, h.categoria) : false;
  return `<div class="grid2">
    <div class="pnl"><div class="pnl-h"><h2>Configuração do Hatsu</h2></div><div class="pnl-b">
      <div class="fg"><label>Nome do Hatsu</label><input class="inp" id="h-nome" value="${h.nome}" placeholder="Ex: Jajanken"></div>
      <div class="fg"><label>Descrição do Hatsu</label>${renderRTE("h-desc", h.desc, "Descreva o tema e funcionamento geral do Hatsu...")}</div>
      <div class="fg"><label>Categoria Principal</label>
        <div class="cat-grid">${DATA.categorias.map(c=>`<button class="cat-btn ${h.categoria===c.id?'sel':''}" data-v="${c.id}" style="--cc:${c.cor}"><b>${c.icon} ${c.nome}</b><small>${c.attr}</small></button>`).join('')}</div></div>
      <div class="fg"><label>Proficiência</label>
        <div class="prof-list">${DATA.proficiencias.map(p=>`<button class="prof-btn ${h.proficiencia===p.id?'sel':''}" data-v="${p.id}"><b>${p.nome}</b><small>Nível ${p.nivelMin}+ · ${p.manifestacoes} MH · ${p.dadoAura}</small></button>`).join('')}</div></div>
      ${h.categoria ? `<div class="info-box"><h3>Afinidades — ${cat.nome}</h3>
        <div class="aff-bars">${DATA.categorias.map(c=>{
          const a=DATA.afinidades[h.categoria]?.[c.id]||0, mx=DATA.nivelMaxPorAfinidade[a]||0, nv=S.treinamento[c.id]||0;
          return `<div class="aff-row"><span class="aff-l">${c.nome}</span><div class="aff-track"><div class="aff-fill" style="width:${a}%;background:${c.cor}"></div></div><span class="aff-v">${a}%</span><span class="aff-nv ${nv>0?'acc':''}">Nv.${nv}/${mx}</span></div>`;
        }).join('')}</div></div>` : ''}
      ${profCalc ? `<div class="info-box"><h3>Proficiência: <span class="acc">${profCalc.nome}</span></h3>
        ${pico ? '<p style="color:var(--grn);font-weight:600">★ ATINGIU O PICO</p>' : ''}</div>` : ''}
      ${h.categoria ? `<div class="info-box"><h3>Aspecto Inato</h3><p>${DATA.aspectosInatos.find(a=>a.categoria===h.categoria)?.desc||'—'}</p></div>` : ''}
    </div></div>
    <div class="pnl"><div class="pnl-h"><h2>Manifestações</h2><span class="badge">${h.manifestacoes.length}/${prof?.manifestacoes||1}</span></div><div class="pnl-b">
      ${h.manifestacoes.length===0?'<div class="empty"><p>Crie uma MH na aba "Manifestação".</p></div>':''}
      ${h.manifestacoes.map((m,i)=>{const sub=DATA.subcategorias.find(s=>s.id===m.subcategoria);
        return `<div class="mh-card"><div class="mh-top"><div><h3>${m.nome||'Sem Nome'}</h3><span class="tag ${m.tipo}">${m.tipo==='focada'?'Focada':'Versátil'}</span>${sub?`<span class="tag">${sub.nome}</span>`:''}</div><div class="mh-acts"><button class="ibtn edit-mh" data-i="${i}">✎</button><button class="ibtn del-mh" data-i="${i}">✕</button></div></div>
          <div class="mh-stats"><div class="st"><small>Custo</small><b>${m.custoFinal||0} PA</b></div><div class="st"><small>Efeitos</small><b>${m.efeitos?.length||0}</b></div>${m.tipo==='versatil'?`<div class="st"><small>Técnicas</small><b>${m.tecnicasComuns||0}C/${m.tecnicasAux||0}A</b></div>`:''}</div>
          ${(m.tecnicas||[]).length?`<div class="mh-tecs"><h4>Técnicas</h4>${m.tecnicas.map(t=>`<div class="tec-mini"><span>${t.nome}</span><small>${t.grau}ºG·${t.custoFinal||0}PA</small></div>`).join('')}</div>`:''}</div>`;}).join('')}
      ${prof&&h.manifestacoes.length<prof.manifestacoes&&h.categoria?`<button class="btn-dash" id="add-mh-h">+ Criar ${h.manifestacoes.length+1}ª Manifestação</button>`:''}
      ${!h.categoria?'<div class="warn">Selecione uma categoria primeiro.</div>':''}
      <div style="margin-top:1rem;display:flex;gap:.5rem;flex-wrap:wrap">
        <button class="btn acc" id="exp-pdf">📄 Download PDF</button>
        <button class="btn pri" id="exp-json">Exportar JSON</button>
        <button class="btn" id="imp-json">Importar JSON</button>
        <button class="btn" id="save-bib">📚 Salvar na Biblioteca</button>
        <input type="file" id="imp-file" accept=".json" style="display:none">
      </div>
    </div></div>
  </div>`;
}

// ──── BIBLIOTECA TAB ────
function renderBiblioteca() {
  const sel = S.bibSel !== null ? S.biblioteca[S.bibSel] : null;
  return `<div class="bib-layout">
    <div class="bib-side">
      <div class="pnl"><div class="pnl-h"><h2>Meus Hatsus</h2><span class="badge">${S.biblioteca.length}</span></div><div class="pnl-b">
        <div style="display:flex;gap:.5rem;margin-bottom:1rem">
          <button class="btn pri sm" id="bib-imp">📁 Importar JSON</button>
          <input type="file" id="bib-imp-file" accept=".json" multiple style="display:none">
        </div>
        ${S.biblioteca.length === 0 ? '<div class="empty"><p>Nenhum Hatsu salvo. Importe JSONs ou salve pela aba Hatsu.</p></div>' : ''}
        <div class="bib-list">${S.biblioteca.map((b, i) => {
          const cat = DATA.categorias.find(c => c.id === (b.hatsu||b).categoria);
          const nome = (b.hatsu||b).nome || 'Sem Nome';
          const nMH = ((b.hatsu||b).manifestacoes||[]).length;
          const prof = DATA.proficiencias.find(p => p.id === (b.hatsu||b).proficiencia);
          return `<div class="bib-item ${S.bibSel===i?'sel':''}" data-bi="${i}">
            <div class="bib-item-top"><span class="bib-icon" style="color:${cat?.cor||'#888'}">${cat?.icon||'⬡'}</span>
              <div><b>${nome}</b><small class="dim">${cat?.nome||''} · ${prof?.nome||'Ótimo'} · ${nMH} MH</small></div></div>
            <button class="ibtn bib-del" data-bi="${i}" title="Remover">✕</button>
          </div>`;
        }).join('')}</div>
      </div></div>
    </div>
    <div class="bib-main">${sel ? renderHatsuView(sel) : '<div class="pnl"><div class="pnl-b"><div class="empty"><p>Selecione um Hatsu à esquerda para visualizar.</p></div></div></div>'}</div>
  </div>`;
}

function renderHatsuView(data) {
  const h = data.hatsu || data;
  const cat = DATA.categorias.find(c => c.id === h.categoria);
  const prof = DATA.proficiencias.find(p => p.id === h.proficiencia);
  const aspecto = DATA.aspectosInatos.find(a => a.categoria === h.categoria);

  let html = `<div class="hview">`;

  // Header
  html += `<div class="hv-header" style="border-color:${cat?.cor||'#888'}">
    <h1>${h.nome || 'Hatsu'} <small style="color:${cat?.cor||'#888'}">— ${cat?.nome || ''}</small></h1>
    <div class="hv-badges">
      <span class="hv-badge">${prof?.nome || 'Ótimo'}</span>
      <span class="hv-badge">${(h.manifestacoes||[]).length} MH</span>
      <span class="hv-badge" style="background:${cat?.cor||'#888'}">${cat?.icon||''} ${cat?.nome||''}</span>
    </div>
  </div>`;

  // Summary table
  html += `<table class="hv-table"><thead><tr><th>Nível</th><th>Habilidade</th><th>Subcategoria</th><th>Téc. Comuns</th><th>Téc. Aux.</th><th>Categorias</th></tr></thead><tbody>`;
  (h.manifestacoes||[]).forEach((m, i) => {
    const sub = DATA.subcategorias.find(s => s.id === m.subcategoria);
    const profReq = DATA.proficiencias[Math.min(i, DATA.proficiencias.length - 1)];
    html += `<tr><td>${profReq?.nivelMin||1}º</td><td><b>${m.nome||'MH'}</b></td><td>${sub?.nome||'—'}</td>
      <td>${(m.tecnicasComuns||0)||'—'}</td><td>${(m.tecnicasAux||0)||'—'}</td><td>${cat?.nome||''}</td></tr>`;
  });
  html += `</tbody></table>`;
  html += `<p class="hv-prof-line">Proficiência do Hatsu (${prof?.nome||'Ótimo'})</p>`;

  // Aspecto Inato
  if (aspecto) {
    html += `<div class="hv-section"><h2>Aspecto Inato</h2>
      <p><b>${aspecto.nome}:</b> ${aspecto.desc}</p></div>`;
  }

  // Hatsu description
  if (h.desc) {
    html += `<div class="hv-section"><h2>${(h.nome||'Hatsu').toUpperCase()}</h2>
      <div class="hv-desc">${h.desc}</div></div>`;
  }

  // Manifestações
  html += `<div class="hv-section"><h2>Manifestações de Habilidade</h2>`;
  (h.manifestacoes||[]).forEach((m, mIdx) => {
    const sub = DATA.subcategorias.find(s => s.id === m.subcategoria);
    const mod = DATA.mhModificadores.find(md => md.id === m.ativacao);
    const custos = Engine.calcularMH(m);

    html += `<div class="hv-mh">
      <div class="hv-mh-header"><h3>${m.nome||'MH'}</h3>
        <div class="hv-mh-tags">
          <span class="tag ${m.tipo}">${m.tipo==='focada'?'Focada':'Versátil'}</span>
          ${sub?`<span class="tag">${sub.nome}</span>`:''}
          <span class="tag">Custo: ${custos.custoFinal} PA</span>
          <span class="tag">${mod?.nome||'—'}</span>
        </div>
      </div>`;

    if (m.desc) html += `<div class="hv-desc">${m.desc}</div>`;

    // Efeitos
    if (m.efeitos?.length) {
      html += `<div class="hv-list"><h4>Efeitos</h4>`;
      m.efeitos.forEach(e => {
        html += `<div class="hv-li"><span class="hv-li-name">${e.nome}${e.opcNome?' ('+e.opcNome+')':''}${e.condNome?' → '+e.condNome:''}</span><span class="hv-li-cost">+${e.custoCalc||0} PA</span></div>`;
      });
      html += `</div>`;
    }

    // Redutores
    if (m.redutores?.length) {
      html += `<div class="hv-list red"><h4>Redutores</h4>`;
      m.redutores.forEach(r => {
        html += `<div class="hv-li"><span class="hv-li-name">${r.nome}${r.opcNome?' ('+r.opcNome+')':''}</span><span class="hv-li-cost grn">-${r.redCalc||0} PA</span></div>`;
      });
      html += `</div>`;
    }

    // Restrições
    if (m.restricoes?.length) {
      html += `<div class="hv-list res"><h4>Restrições</h4>`;
      m.restricoes.forEach(r => {
        html += `<div class="hv-li"><span class="hv-li-name">${r.nome}${r.opcNome?' ('+r.opcNome+')':''}</span><span class="hv-li-cost grn">-${r.redCalc||0} PA</span></div>`;
      });
      html += `</div>`;
    }

    // Técnicas
    if (m.tecnicas?.length) {
      html += `<div class="hv-tecs"><h4>Técnicas</h4>`;
      m.tecnicas.forEach(tec => {
        const gi = Engine.grauInfo(tec.grau);
        const ct = Engine.calcularTecnica(tec);
        const isAux = tec.tipoTec === 'auxiliar';
        const tipoDano = tec.tipoDano ? DATA.tiposDano.find(d => d.id === tec.tipoDano) : null;
        const alcMap = {esfera:gi.esfera,cilindro:gi.esfera,emanacao:gi.esfera,cone:gi.cone,linha:gi.linha};
        const alcVal = alcMap[tec.alcanceTipo] || gi.linha;
        const alcLabel = tec.alcanceTipo==='toque'?'Toque': tec.tipoAlvo==='pessoal'?'Pessoal': 'Até '+alcVal+'m, '+tec.alcanceTipo.charAt(0).toUpperCase()+tec.alcanceTipo.slice(1);
        const danoLabel = tipoDano ? (tec.tipoAlvo==='area'?gi.danoArea:gi.danoUnico)+' '+tipoDano.nome : 'Nenhum';

        html += `<div class="hv-tec-card">
          <div class="hv-tec-top">
            <div class="hv-tec-grau"><span class="hv-grau-num">${isAux?'Aux':tec.grau+'º'}</span><span class="hv-grau-label">${isAux?'':'Grau'}</span>
              <span class="hv-grau-pa">${ct.custoFinal}</span><span class="hv-grau-label">PA</span></div>
            <div class="hv-tec-info"><h5>${tec.nome||'Técnica'}</h5>
              ${tec.desc?`<p class="hv-tec-desc">${tec.desc}</p>`:''}
              ${tec.efeitos?.length?`<div class="hv-tec-effs">${tec.efeitos.map(e=>`<span class="hv-eff-tag">${e.nome}${e.opcNome?' ('+e.opcNome+')':''} +${e.custoCalc||0}PA</span>`).join('')}</div>`:''}
            </div>
          </div>
          <div class="hv-tec-stats">
            <div class="hv-stat"><span>Duração</span><b>Instantâneo</b></div>
            <div class="hv-stat"><span>Alcance</span><b>${alcLabel}</b></div>
            <div class="hv-stat"><span>Dano</span><b>${danoLabel}</b></div>
            <div class="hv-stat"><span>Requisito</span><b>${h.nome}, "${m.nome}", ${mod?.nome||'Ação de Poder'}</b></div>
            <div class="hv-stat"><span>Categoria</span><b>${cat?.nome||''}</b></div>
          </div>
        </div>`;
      });
      html += `</div>`;
    }

    html += `</div>`; // close hv-mh
  });

  html += `</div>`; // close hv-section
  html += `</div>`; // close hview
  return html;
}

// ──── TREINAMENTO TAB ──── (kept compact)
function renderTreinamento() {
  const h = S.hatsu;
  if (!h.categoria) return '<div class="pnl"><div class="pnl-b"><div class="warn">Selecione uma categoria na aba Hatsu primeiro.</div></div></div>';
  const catP = h.categoria;
  const profCalc = Engine.calcularProficiencia(S.treinamento, catP);
  const pico = Engine.atingiuPico(S.treinamento, catP);
  const maxPrinc = pico ? DATA.treinamentoRegras.maxPrincipaisComPico : DATA.treinamentoRegras.maxPrincipais;
  const totalPrinc = Engine.contarPrincipais(S.principaisSel);
  const totalNv3 = Engine.contarPrincipaisNv3(S.principaisSel);
  return `<div class="grid-lr">
    <div class="pnl pnl-lg"><div class="pnl-h"><h2>Treinamento de Categorias</h2></div><div class="pnl-b">
      <p class="dim" style="margin-bottom:1rem">Defina o nível por categoria. Principais: máx ${maxPrinc} (${DATA.treinamentoRegras.principaisNv3Obrigatorias} do Nv3).</p>
      ${DATA.categorias.map(cat => {
        const aff = Engine.afinidade(catP, cat.id);
        if (aff === 0 && catP !== 'especialista') return '';
        const maxNv = Engine.nivelMax(catP, cat.id); const maxBen = Engine.nivelMaxBeneficio(catP, cat.id);
        const nvAtual = S.treinamento[cat.id] || 0;
        const catHabs = DATA.habilidadesTreinamento[cat.id] || [];
        const allHabs = catHabs.map(h => ({...h, desbloqueado: h.nivel <= nvAtual, acessivel: h.nivel <= maxBen}));
        const selPrinc = S.principaisSel[cat.id] || [];
        return `<div class="treino-cat" style="border-left:3px solid ${cat.cor}">
          <div class="treino-hdr"><div><h3 style="color:${cat.cor}">${cat.icon} ${cat.nome}</h3>
            <small class="dim">${aff}% · Máx Nv${maxNv} · ${Engine.diasTreinamento(catP,cat.id)}d/treino</small></div>
            <div class="treino-nv"><button class="ibtn" data-cat="${cat.id}" data-dir="-1" ${nvAtual<=0?'disabled':''}>−</button><span class="nv-val">${nvAtual}</span><button class="ibtn" data-cat="${cat.id}" data-dir="1" ${nvAtual>=maxNv?'disabled':''}>+</button></div></div>
          <div class="nv-bar"><div class="nv-fill" style="width:${(nvAtual/10)*100}%;background:${cat.cor}"></div>${maxNv<10?`<div class="nv-limit" style="left:${(maxNv/10)*100}%"></div>`:''}</div>
          ${allHabs.length ? `<div class="hab-list">${allHabs.map(h => {
            const unlocked = h.desbloqueado; const isPrinc = h.tipo === 'principal';
            const isSelected = isPrinc && selPrinc.includes(h.nome);
            const canSelect = isPrinc && unlocked && h.acessivel && !isSelected && totalPrinc < maxPrinc;
            const isExcl = h.exclusiva; const canExcl = isExcl && aff === 100;
            const blocked = unlocked && !h.acessivel;
            return `<div class="hab-item ${unlocked?'unlocked':'locked'} ${blocked?'blocked':''} ${isSelected?'selected':''}">
              <div class="hab-left">${isPrinc ? `<button class="hab-check ${isSelected?'on':''}" data-cat="${cat.id}" data-nome="${h.nome}" ${(!canSelect&&!isSelected)||(isExcl&&!canExcl)?'disabled':''}>${isSelected?'✓':'○'}</button>` : '<span class="hab-dot">◆</span>'}
                <div><b>${h.nome}</b> <span class="tag-sm">${isPrinc?'Principal':'Menor'} · Nv${h.nivel}${isExcl?' · 100%':''}</span>${blocked?`<span class="tag-sm red">${'Benefício limitado'}</span>`:''}</div></div>
              <p class="dim hab-desc">${h.desc}</p></div>`;
          }).join('')}</div>` : ''}</div>`;
      }).join('')}
    </div></div>
    <div class="pnl pnl-side"><div class="pnl-h"><h2>Resumo</h2></div><div class="pnl-b">
      <div class="sum"><div class="sum-main"><small>PROFICIÊNCIA</small><b class="sum-val" style="font-size:1.3rem">${profCalc.nome}</b></div>
        <div class="sum-det">${profCalc.beneficios.map(b=>`<span>· ${b}</span>`).join('')}${typeof profCalc.reqSecundario==='number'?`<span class="warn-t">⚠ Secundárias precisam Nv${profCalc.reqSecundario}+</span>`:''}</div></div>
      <div class="sum"><small>PRINCIPAIS</small><div class="sum-det"><span>${totalPrinc}/${maxPrinc} · ${totalNv3}/${DATA.treinamentoRegras.principaisNv3Obrigatorias} do Nv3</span></div></div>
      ${pico ? `<div class="sum" style="border-color:var(--grn)"><small style="color:var(--grn)">★ PICO</small><div class="sum-det">${DATA.treinamentoRegras.atingindoPico.beneficios.map(b=>`<span class="grn">${b}</span>`).join('')}</div></div>` : ''}
    </div></div>
  </div>`;
}

// ──── MH TAB ────
function renderMH() {
  if(!S.mh) S.mh = emptyMH();
  const m = S.mh, iF = m.tipo==='focada', iV = m.tipo==='versatil';
  const sub = DATA.subcategorias.find(s=>s.id===m.subcategoria);
  const custos = Engine.calcularMH(m); m.custoFinal = custos.custoFinal;

  // Initialize partes if focada and empty
  if (iF && (!m.partes || m.partes.length === 0)) { m.partes = [emptyParte('Base')]; m.parteIdx = 0; }
  if (iF && m.parteIdx >= m.partes.length) m.parteIdx = 0;

  let lim, limInfo;
  if(iF) { const l=Engine.limFocada(m.ordem); lim=l.paLimite; limInfo=`Limite Total: ${lim}PA \u00B7 Grau ${l.grauAlcance} \u00B7 M\u00E1x ${l.danoMax} dados`; }
  else { lim=Engine.limiteVersatil(m); limInfo=`Limite: ${lim}PA \u00B7 Benef. M\u00E1x: ${DATA.mhVersatil.paBeneficioMax}PA`; }
  const over = (iF ? custos.custoFinal : custos.custoEfeitos) > lim;

  // Current parte (for focada)
  const cp = iF ? (m.partes[m.parteIdx] || m.partes[0]) : null;
  const cpCalc = iF && cp ? Engine.calcularParte(cp) : null;

  let editorHTML = '';
  if (iF) {
    // ── FOCADA: Partes system ──
    editorHTML = `
      <hr class="div">
      <div class="sec-h"><h3>Habilidades Menores (Partes)</h3><button class="btn pri sm" id="add-parte">+ Nova Parte</button></div>
      <div class="partes-tabs">${m.partes.map((p,i) => `<button class="parte-tab ${m.parteIdx===i?'on':''}" data-pi="${i}"><span>${p.nome||'Parte '+(i+1)}</span>${m.partes.length>1?`<span class="ibtn parte-del" data-pi="${i}">\u00D7</span>`:''}</button>`).join('')}</div>

      <div class="parte-editor" style="border-left:3px solid var(--acc);padding-left:1rem;margin-top:.5rem">
        <div class="frow">
          <div class="fg f2"><label>Nome da Parte</label><input class="inp" id="p-nome" value="${cp.nome||''}" placeholder="Ex: Base, Remote Strike"></div>
          <div class="fg f1"><label>Ativa\u00E7\u00E3o</label><select class="inp" id="p-ativ">${DATA.mhModificadores.map(mod=>`<option ${cp.ativacao===mod.id?'selected ':' '}value="${mod.id}">${mod.nome} (${mod.ajuste>0?'+':''}${mod.ajuste} PA)</option>`).join('')}</select></div>
        </div>

        <div class="sec-h sm"><h4>Efeitos</h4><button class="btn pri sm" id="add-ef-parte">+ Efeito</button></div>
        ${renderItemList(cp.efeitos,'ef','parte')}

        <div class="sec-h sm"><h4>Redutores <small class="dim">(m\u00E1x 10 PA por parte)</small></h4><button class="btn sm" id="add-red-parte">+ Redutor</button></div>
        ${renderItemList(cp.redutores,'red','parte')}

        <div class="sec-h sm"><h4>Restri\u00E7\u00F5es</h4><button class="btn sm" id="add-res-parte">+ Restri\u00E7\u00E3o</button></div>
        ${renderItemList(cp.restricoes,'res','parte')}

        <div class="fg" style="margin-top:.5rem"><label>Descri\u00E7\u00E3o desta parte</label>${renderRTE("p-desc", cp.desc, "Descri\u00E7\u00E3o desta parte...")}</div>
      </div>`;
  } else {
    // ── VERSÁTIL: Original system ──
    editorHTML = `
      ${iV?`<div class="fg"><label>Comprar T\u00E9cnicas</label><div class="compras">${(m.compras||[]).map((c,i)=>`<div class="compra-i"><span>${c==='comum'?'3 Comuns':'1 Auxiliar'}</span><button class="ibtn rm-compra" data-i="${i}">\u00D7</button></div>`).join('')}<div class="ca"><button class="btn sm btn-dash" id="add-com" ${Engine.tecnicasCompradas(m).comuns>=9?'disabled':''}>+3 Comuns</button><button class="btn sm btn-dash" id="add-aux" ${Engine.tecnicasCompradas(m).auxiliares>=DATA.mhVersatil.maxAuxiliares?'disabled':''}>+1 Auxiliar</button></div></div></div>`:''}
      <hr class="div"><div class="sec-h"><h3>Efeitos</h3><button class="btn pri sm" id="add-ef-mh">+ Efeito</button></div>${renderItemList(m.efeitos,'ef','mh')}
      <hr class="div"><div class="sec-h"><h3>Restri\u00E7\u00F5es</h3><button class="btn sm" id="add-res-mh">+ Restri\u00E7\u00E3o</button></div>${renderItemList(m.restricoes,'res','mh')}`;
  }

  // ── SUMMARY for Focada with partes ──
  let summaryHTML = '';
  if (iF && custos.partesCalc) {
    summaryHTML = `
      <div class="sum ${over?'over':''}">
        <div class="sum-main"><small>CUSTO TOTAL</small><b class="sum-val">${custos.custoFinal} PA</b></div>
        <div class="sum-det">
          ${m.partes.map((p,i) => {
            const pc = custos.partesCalc[i];
            return `<span>${p.nome||'Parte '+(i+1)}: ${pc.custoFinal} PA (efeitos:${pc.custoEfeitos}, ativ:${pc.ajusteAtivacao>=0?'+':''}${pc.ajusteAtivacao}${pc.reducaoRedutores?', red:-'+pc.reducaoRedutores:''}${pc.reducaoRestricoes?', restr:-'+pc.reducaoRestricoes:''})</span>`;
          }).join('')}
          ${custos.reducaoSubcategoria?`<span class="grn">Subcategoria (geral): -${custos.reducaoSubcategoria} PA</span>`:''}
        </div>
        <div class="bar"><div class="bar-f ${over?'over':''}" style="width:${Math.min(100,(custos.custoFinal/Math.max(1,lim))*100)}%"></div></div>
        <small class="dim mono">${custos.custoFinal} / ${lim} PA ${over?'\u26A0 EXCEDIDO':''}</small>
      </div>`;
  } else {
    const ce = custos.custoEfeitos||0, aa = custos.ajusteAtivacao||0, rr = custos.reducaoRedutores||0, rres = custos.reducaoRestricoes||0, rs2 = custos.reducaoSubcategoria||0;
    summaryHTML = `
      <div class="sum ${over?'over':''}">
        <div class="sum-main"><small>CUSTO FINAL</small><b class="sum-val">${custos.custoFinal} PA</b></div>
        <div class="sum-det"><span>Efeitos: ${ce} PA</span>${aa?`<span>${aa>0?'+':''}${aa} PA (ativ.)</span>`:''}${rr?`<span class="grn">-${rr} PA (red.)</span>`:''}${rres?`<span class="grn">-${rres} PA (restr.)</span>`:''}${rs2?`<span class="grn">-${rs2} PA (subcat.)</span>`:''}</div>
        <div class="bar"><div class="bar-f ${over?'over':''}" style="width:${Math.min(100,(ce/Math.max(1,lim))*100)}%"></div></div>
        <small class="dim mono">${ce} / ${lim} PA</small>
      </div>`;
  }

  return `<div class="grid-lr">
    <div class="pnl pnl-lg"><div class="pnl-h"><h2>Manifesta\u00E7\u00E3o de Habilidade</h2><div class="hacts"><button class="btn sm" id="mh-rst">Limpar</button><button class="btn pri sm" id="mh-save">Salvar</button></div></div><div class="pnl-b">
      <div class="frow"><div class="fg f2"><label>Nome</label><input class="inp" id="mh-nome" value="${m.nome}" placeholder="Ex: Remote Punch"></div>
        <div class="fg f1"><label>Ordem</label><select class="inp" id="mh-ordem">${[1,2,3].map(i=>`<option ${m.ordem===i?'selected ':' '}value="${i}">${i}\u00AA</option>`).join('')}</select></div></div>
      <div class="fg"><label>Tipo</label><div class="tog">${[['focada','Focada','Divis\u00EDvel em partes'],['versatil','Vers\u00E1til','Com t\u00E9cnicas']].map(([v,n,d])=>`<button class="tog-btn ${m.tipo===v?'on':''}" data-mht="${v}"><b>${n}</b><small>${d}</small></button>`).join('')}</div></div>
      <div class="fg"><label>Subcategoria</label><select class="inp" id="mh-sub"><option value="">\u2014 Selecione \u2014</option>${DATA.subcategorias.map(s=>`<option ${m.subcategoria===s.id?'selected ':' '}value="${s.id}">${s.nome}</option>`).join('')}</select>
        ${sub?`<div class="sub-info"><b>${sub.nome}</b> \u2014 <em>${sub.req}</em><ul>${sub.beneficios.map(b=>`<li>${b}</li>`).join('')}</ul></div>`:''}</div>
      ${sub?.opcoes?`<div class="fg"><label>Op\u00E7\u00E3o</label><div class="radio-g">${sub.opcoes.map((o,i)=>`<label class="rl"><input type="radio" name="sub-opc" value="${i}" ${(m.subOpcIdx||0)===i?'checked':''}><span>${o.nome} (${iF?'-'+(o.redFocada||0):'+'+o.limVersatil} PA)</span></label>`).join('')}</div></div>`:''}
      ${!iF?`<div class="fg"><label>Ativa\u00E7\u00E3o</label><div class="tog sm-tog">${DATA.mhModificadores.map(mod=>`<button class="tog-btn sm ${m.ativacao===mod.id?'on':''}" data-mha="${mod.id}"><b>${mod.nome}</b><small>${mod.ajuste>0?'+':mod.ajuste===0?'':''}${mod.ajuste} PA</small></button>`).join('')}</div></div>`:''}
      ${editorHTML}
      <div class="fg" style="margin-top:1rem"><label>Descri\u00E7\u00E3o Geral da MH</label>${renderRTE("mh-desc", m.desc, "Descri\u00E7\u00E3o da manifesta\u00E7\u00E3o...")}</div>
    </div></div>
    <div class="pnl pnl-side"><div class="pnl-h"><h2>Resumo</h2></div><div class="pnl-b">
      ${summaryHTML}
      <p class="dim" style="font-size:.78rem">${limInfo}</p>
      ${iV?`<div class="sum"><small>T\u00E9cnicas</small><div class="sum-det"><span>Comuns: ${Engine.tecnicasCompradas(m).comuns} \u00B7 Aux: ${Engine.tecnicasCompradas(m).auxiliares}</span></div></div>`:''}
    </div></div>
  </div>`;
}

// ──── TÉCNICA TAB ────
function renderTecnica() {
  if(!S.tec) S.tec = emptyTec();
  const t = S.tec, gi = Engine.grauInfo(t.grau), custos = Engine.calcularTecnica(t);
  t.custoFinal = custos.custoFinal; const over = custos.custoFinal > gi.paMax;
  return `<div class="grid-lr">
    <div class="pnl pnl-lg"><div class="pnl-h"><h2>Criar Técnica</h2><div class="hacts"><button class="btn sm" id="tec-rst">Limpar</button><button class="btn pri sm" id="tec-save">Salvar na MH</button></div></div><div class="pnl-b">
      <div class="frow"><div class="fg f2"><label>Nome</label><input class="inp" id="t-nome" value="${t.nome}" placeholder="Ex: Gū"></div>
        <div class="fg f1"><label>Tipo</label><div class="tog sm-tog">${[['comum','Comum'],['auxiliar','Auxiliar']].map(([v,n])=>`<button class="tog-btn sm ${t.tipoTec===v?'on':''}" data-tt="${v}"><b>${n}</b></button>`).join('')}</div></div></div>
      <div class="fg"><label>Grau</label><div class="grau-g">${DATA.graus.map(g=>`<button class="grau-btn ${t.grau===g.grau?'sel':''}" data-g="${g.grau}"><b>${g.grau}º</b><small>${g.paMax}PA·Nv${g.nivel}</small></button>`).join('')}</div></div>
      <div class="frow">
        <div class="fg f1"><label>Alvo</label><select class="inp" id="t-alvo">${[['unico','Único'],['area','Área'],['pessoal','Pessoal']].map(([v,n])=>`<option ${t.tipoAlvo===v?'selected ':' '}value="${v}">${n}</option>`).join('')}</select></div>
        <div class="fg f1"><label>Alcance</label><select class="inp" id="t-alc">${['toque','linha','cone','esfera','cilindro','emanacao'].map(v=>`<option ${t.alcanceTipo===v?'selected ':' '}value="${v}">${v[0].toUpperCase()+v.slice(1)}</option>`).join('')}</select></div>
        <div class="fg f1"><label>Tipo Dano</label><select class="inp" id="t-dano"><option value="">Sem dano</option>${DATA.tiposDano.map(d=>`<option ${t.tipoDano===d.id?'selected ':' '}value="${d.id}">${d.nome} ${d.pa?'(+'+d.pa+'PA)':''}</option>`).join('')}</select></div></div>
      <hr class="div"><div class="sec-h"><h3>Efeitos</h3><button class="btn pri sm" id="add-ef-tec">+ Efeito</button></div>${renderItemList(t.efeitos,'ef','tec')}
      <hr class="div"><div class="sec-h"><h3>Redutores</h3><button class="btn sm" id="add-red-tec">+ Redutor</button></div>${renderItemList(t.redutores,'red','tec')}
      <hr class="div"><div class="sec-h"><h3>Restrições</h3><button class="btn sm" id="add-res-tec">+ Restrição</button></div>${renderItemList(t.restricoes,'res','tec')}
      <div class="fg" style="margin-top:1rem"><label>Descrição</label>${renderRTE("t-desc", t.desc, "Descri\u00E7\u00E3o da t\u00E9cnica...")}</div>
    </div></div>
    <div class="pnl pnl-side"><div class="pnl-h"><h2>Resumo</h2></div><div class="pnl-b">
      <div class="sum ${over?'over':''}"><div class="sum-main"><small>CUSTO FINAL</small><b class="sum-val">${custos.custoFinal} PA</b></div>
        <div class="sum-det"><span>Efeitos: ${custos.custoEfeitos} PA</span>${custos.custoDano?`<span>Dano: +${custos.custoDano} PA</span>`:''}${custos.redRedutores?`<span class="grn">-${custos.redRedutores} (red.)</span>`:''}${custos.redRestricoes?`<span class="grn">-${custos.redRestricoes} (restr.)</span>`:''}</div>
        <div class="bar"><div class="bar-f ${over?'over':''}" style="width:${Math.min(100,(custos.custoFinal/gi.paMax)*100)}%"></div></div>
        <small class="dim mono">${custos.custoFinal} / ${gi.paMax} PA</small></div>
    </div></div>
  </div>`;
}

// ──── REF TAB ────
function renderRef() {
  return `<div class="ref-grid">
    <div class="pnl"><div class="pnl-h"><h2>Graus de Técnica</h2></div><div class="pnl-b"><table class="rtbl"><thead><tr><th>G</th><th>Nv</th><th>PA</th><th>D(1)</th><th>D(Á)</th><th>Esf</th><th>Cone</th><th>Lin</th></tr></thead><tbody>${DATA.graus.map(g=>`<tr><td><b>${g.grau}º</b></td><td>${g.nivel}</td><td>${g.paMax}</td><td>${g.danoUnico}</td><td>${g.danoArea}</td><td>${g.esfera}m</td><td>${g.cone}m</td><td>${g.linha}m</td></tr>`).join('')}</tbody></table></div></div>
    <div class="pnl"><div class="pnl-h"><h2>Condições</h2></div><div class="pnl-b"><div class="cond-grid">${DATA.condicoes.filter(c=>!c.custom).map(c=>`<div class="cond-card"><div class="cond-h"><span>${c.nome}</span><span class="cond-pa">${c.pa}PA</span></div><p class="dim">${c.desc}</p></div>`).join('')}</div></div></div>
    <div class="pnl"><div class="pnl-h"><h2>Subcategorias</h2></div><div class="pnl-b">${DATA.subcategorias.map(s=>`<details class="sub-det"><summary><span>${s.nome}</span></summary><div class="sub-c"><p><b>Req:</b> ${s.req}</p><ul>${s.beneficios.map(b=>`<li>${b}</li>`).join('')}</ul></div></details>`).join('')}</div></div>
    <div class="pnl"><div class="pnl-h"><h2>Habilidades de Treinamento</h2></div><div class="pnl-b">${Object.entries(DATA.habilidadesTreinamento).map(([catId,habs])=>{const c=DATA.categorias.find(c=>c.id===catId);return `<h3 style="color:${c?.cor};margin:1rem 0 .5rem">${c?.icon} ${c?.nome}</h3>${habs.map(h=>`<div class="ef-ref"><b>${h.nome}</b> <span class="tag-sm">${h.tipo==='principal'?'Principal':'Menor'}·Nv${h.nivel}</span><p class="dim">${h.desc}</p></div>`).join('')}`;}).join('')}</div></div>
    <div class="pnl"><div class="pnl-h"><h2>Aspectos Inatos</h2></div><div class="pnl-b">${DATA.aspectosInatos.map(a=>{const c=DATA.categorias.find(c=>c.id===a.categoria);return `<div class="ef-ref"><b style="color:${c?.cor}">${c?.icon} ${a.nome}</b><p class="dim">${a.desc}</p></div>`;}).join('')}</div></div>
  </div>`;
}

// ──── ITEM LIST ────
function renderItemList(items, tipo, ctx) {
  if(!items?.length) return `<div class="empty sm"><small class="dim">Nenhum.</small></div>`;
  return `<div class="ilist">${items.map((it,i)=>`<div class="icard ${tipo==='ef'?'ef-c':tipo==='red'?'red-c':'res-c'}"><div class="imain"><div class="iinfo"><b>${it.nome||it.id}</b>${it.opcNome?`<small class="acc">${it.opcNome}</small>`:''}${it.condNome?`<small class="acc">→ ${it.condNome}</small>`:''}</div><span class="icost ${tipo!=='ef'?'grn':''}">${tipo==='ef'?'+':'−'}${it[tipo==='ef'?'custoCalc':'redCalc']||0} PA</span></div><button class="ibtn rm-item" data-tipo="${tipo}" data-ctx="${ctx}" data-i="${i}">✕</button></div>`).join('')}
    ${tipo!=='ef'?`<div class="red-tot"><span>Total:</span><span class="grn">-${Math.min(tipo==='red'?10:Infinity,items.reduce((s,r)=>s+(r.redCalc||0),0))} PA</span></div>`:''}</div>`;
}

// ──── MODALS ────
function showPickerModal(title, items, onPick) {
  const ov = document.createElement('div'); ov.className = 'modal-ov';
  ov.innerHTML = `<div class="modal"><div class="modal-h"><h2>${title}</h2><button class="ibtn modal-x">✕</button></div>
    <div class="modal-b"><input class="inp" id="m-search" placeholder="Buscar..." autofocus>
      <div class="m-tabs">${[...new Set(items.map(i=>i._grupo||'Geral'))].map((g,i)=>`<button class="m-tab ${i===0?'on':''}" data-g="${g}">${g}</button>`).join('')}</div>
      <div id="m-list"></div></div></div>`;
  document.body.appendChild(ov);
  const renderList = (grupo, filter='') => {
    const f = items.filter(i => (i._grupo||'Geral')===grupo && (!filter || i.nome.toLowerCase().includes(filter.toLowerCase())));
    $('#m-list',ov).innerHTML = f.map(it=>`<div class="m-item ${it._disabled?'disabled':''}" data-id="${it.id}"><div class="m-item-h"><b>${it.nome}</b>${it._custo?`<span class="tag-sm">${it._custo}</span>`:''}${it._disabled?`<span class="tag-sm red">${it._disMsg}</span>`:''}</div><p class="dim" style="font-size:.75rem">${it.desc||''}</p>${it.dur?`<p style="font-size:.7rem;color:var(--grn)">Duração: ${it.dur}</p>`:''}</div>`).join('') || '<p class="dim">Nenhum encontrado.</p>';
    $$('.m-item:not(.disabled)',ov).forEach(el => el.onclick = () => { ov.remove(); onPick(items.find(i=>i.id===el.dataset.id)); });
  };
  const fg = [...new Set(items.map(i=>i._grupo||'Geral'))][0]; renderList(fg);
  $$('.m-tab',ov).forEach(tab => tab.onclick = () => { $$('.m-tab',ov).forEach(t=>t.classList.remove('on')); tab.classList.add('on'); renderList(tab.dataset.g, $('#m-search',ov).value); });
  $('#m-search',ov).oninput = e => { const g = $('.m-tab.on',ov)?.dataset.g || fg; renderList(g, e.target.value); };
  $('.modal-x',ov).onclick = () => ov.remove(); ov.onclick = e => { if(e.target===ov) ov.remove(); };
}

function showConfigModal(item, isEfeito, callback) {
  const ov = document.createElement('div'); ov.className = 'modal-ov';
  let configHTML = ''; const t = item.custoTipo || item.redTipo;
  if(t==='variavel_custom') configHTML = `<div class="fg"><label>Nome</label><input class="inp" id="cfg-nome" placeholder="Ex: Efeito Especial"></div><div class="fg"><label>${isEfeito?'Custo em PA':'Redução em PA'}</label><input type="number" class="inp" id="cfg-val" min="1" max="50" value="1"></div>`;
  else if(t==='condicao') configHTML = `<div class="fg"><label>Condição</label><select class="inp" id="cfg-cond">${DATA.condicoes.filter(c=>!c.custom).map(c=>`<option value="${c.id}" data-pa="${c.pa}">${c.nome} (${c.pa} PA)</option>`).join('')}<option value="_custom">— Personalizada —</option></select><div id="cfg-custom-cond" style="display:none;margin-top:.5rem"><input class="inp" id="cfg-cond-nome" placeholder="Nome da condição" style="margin-bottom:.5rem"><input type="number" class="inp" id="cfg-cond-pa" min="1" max="20" value="1" placeholder="Custo PA"></div></div>`;
  else if(t==='opcoes') { const opts = item.opcoes || []; configHTML = `<div class="fg"><label>Opção</label><div class="radio-g">${opts.map((o,i)=>`<label class="rl"><input type="radio" name="cfg-op" value="${i}" ${i===0?'checked':''}><span>${o.nome} (${isEfeito?'+':'-'}${o.custo||o.red||0} PA)</span></label>`).join('')}</div></div>`; }
  else if(item.param) configHTML = `<div class="fg"><label>${item.param.nome}: <span id="cfg-vd">${item.param.min}</span></label><input type="range" class="inp-range" id="cfg-val" min="${item.param.min}" max="${item.param.max}" step="${item.param.passo||1}" value="${item.param.min}"><div class="range-i"><span>${item.param.min}</span><span>${item.param.max}</span></div></div>`;
  else if(t==='variavel'||t==='por_dano'||t==='por_pa_rodada'||t==='por_10_aura') configHTML = `<div class="fg"><label>Valor</label><input type="number" class="inp" id="cfg-val" min="${item.min||1}" max="${item.max||200}" value="${item.min||1}"></div>`;
  else if(t==='por_nivel_exaustao') configHTML = `<div class="fg"><label>Níveis de Exaustão</label><input type="number" class="inp" id="cfg-val" min="1" max="5" value="1"></div>`;
  else if(t==='metade_custo') configHTML = `<div class="fg"><label>Custo da técnica requisito</label><input type="number" class="inp" id="cfg-val" min="1" max="20" value="2"></div>`;

  ov.innerHTML = `<div class="modal modal-sm"><div class="modal-h"><h2>${item.nome}</h2><button class="ibtn modal-x">✕</button></div>
    <div class="modal-b"><p class="dim">${item.desc||''}</p>${configHTML}<button class="btn pri" id="cfg-ok" style="margin-top:1rem;width:100%">Confirmar</button></div></div>`;
  document.body.appendChild(ov);
  const range = $('#cfg-val',ov); if(range?.type==='range') range.oninput = () => { $('#cfg-vd',ov).textContent = range.value; };
  const condSel=$('#cfg-cond',ov); if(condSel) condSel.onchange=()=>{const cd=$('#cfg-custom-cond',ov);if(cd)cd.style.display=condSel.value==='_custom'?'block':'none';};
  $('.modal-x',ov).onclick = () => ov.remove();
  $('#cfg-ok',ov).onclick = () => {
    const result = { id:item.id, nome:item.nome }; const isMH = S.tab==='mh'; const grau = S.tec?.grau || 1;
    if(t==='variavel_custom') { result.nome=$('#cfg-nome',ov)?.value||'Personalizado'; result[isEfeito?'custoCalc':'redCalc']=parseInt($('#cfg-val',ov)?.value||1); }
    else if(t==='condicao') { const sel=$('#cfg-cond',ov); if(sel.value==='_custom'){result.condNome=$('#cfg-cond-nome',ov)?.value||'Condição';result[isEfeito?'custoCalc':'redCalc']=parseInt($('#cfg-cond-pa',ov)?.value||1);} else{const cond=DATA.condicoes.find(c=>c.id===sel.value);result[isEfeito?'custoCalc':'redCalc']=cond?.pa||0;result.condNome=cond?.nome;} }
    else if(t==='opcoes') { const sel=$('input[name="cfg-op"]:checked',ov); const idx=sel?parseInt(sel.value):0; const op=(item.opcoes||[])[idx]; result.opcNome=op?.nome; if(isEfeito) result.custoCalc=Engine.custoEfeito(item,{opcIdx:idx,isMH,grau}); else result.redCalc=Engine.reducao(item,{opcIdx:idx,isMH,grau}); }
    else if(item.param||['variavel','por_dano','por_pa_rodada','por_10_aura','por_nivel_exaustao','metade_custo'].includes(t)) { const val=parseInt($('#cfg-val',ov)?.value||1); result.valor=val; if(isEfeito) result.custoCalc=Engine.custoEfeito(item,{valor:val,isMH,grau}); else result.redCalc=Engine.reducao(item,{valor:val,isMH,grau}); }
    else { if(isEfeito) result.custoCalc=Engine.custoEfeito(item,{isMH,grau}); else result.redCalc=Engine.reducao(item,{isMH,grau}); }
    callback(result); ov.remove();
  };
}

// ──── PICKERS ────
function addTo(ctx, tipo, result) {
  if (ctx==='parte') { S.mh.partes[S.mh.parteIdx][tipo].push(result); }
  else { (ctx==='mh'?S.mh:S.tec)[tipo].push(result); }
  render();
}

function openEfeitoPicker(ctx) {
  const cat = S.hatsu.categoria; if(!cat) { alert('Selecione uma categoria!'); return; }
  const items = Engine.efeitosDisponiveis(cat, null, S.treinamento).map(e => ({ ...e,
    _grupo: e.tipo==='categoria' ? '⚡ '+e.grupo : e.grupo,
    _custo: e.custo !== undefined ? '+'+e.custo+'PA' : e.custoTipo,
    _disabled: !e.acesso.pode, _disMsg: e.acesso.msg || '' }));
  showPickerModal('Adicionar Efeito', items, item => {
    if(item.custom || item.custoTipo==='variavel_custom') { showConfigModal(item, true, r => addTo(ctx,'efeitos',r)); return; }
    const nc = item.custoTipo && !['fixo','metade_grau_cima','metade_grau_cima_plus2'].includes(item.custoTipo);
    if(nc || item.param) { showConfigModal(item, true, r => addTo(ctx,'efeitos',r)); }
    else { addTo(ctx,'efeitos',{id:item.id,nome:item.nome,custoCalc:Engine.custoEfeito(item,{isMH:ctx==='mh',grau:S.tec?.grau||1})}); }
  });
}

function openRedutorPicker(ctx) {
  const custom = {id:'_custom_red',nome:'Redutor Personalizado',redTipo:'variavel_custom',desc:'Defina nome e redução.',_grupo:'Redutores',_custo:'Custom'};
  const items = [...DATA.redutores.map(r => ({...r, _grupo:'Redutores', _custo: r.red?'-'+r.red+'PA':(r.redTipo||'Var.')})), custom];
  showPickerModal('Adicionar Redutor', items, item => {
    if(item.redTipo||item.param) showConfigModal(item, false, r => addTo(ctx,'redutores',r));
    else addTo(ctx,'redutores',{id:item.id,nome:item.nome,redCalc:Engine.reducao(item,{isMH:ctx==='mh'})});
  });
}

function openRestricaoPicker(ctx) {
  const items = DATA.restricoes.map(r => ({...r, _grupo:'Restrições', _custo: r.red?'-'+r.red+'PA':(r.redTipo||'Var.')}));
  showPickerModal('Adicionar Restrição', items, item => {
    if(item.redTipo||item.param) showConfigModal(item, false, r => addTo(ctx,'restricoes',r));
    else addTo(ctx,'restricoes',{id:item.id,nome:item.nome,redCalc:item.red||0});
  });
}

// ──── SAVE / EXPORT ────
function saveMH() { const m=S.mh; if(!m.nome){alert('Dê um nome!');return;} m.custoFinal=Engine.calcularMH(m).custoFinal; const tc=Engine.tecnicasCompradas(m); m.tecnicasComuns=tc.comuns; m.tecnicasAux=tc.auxiliares; if(m._editIdx!==null&&m._editIdx!==undefined){S.hatsu.manifestacoes[m._editIdx]={...m};delete S.hatsu.manifestacoes[m._editIdx]._editIdx;} else S.hatsu.manifestacoes.push({...m}); S.mh=emptyMH(); S.tab='hatsu'; render(); }
function saveTecnica() { const t=S.tec; if(!t.nome){alert('Dê um nome!');return;} t.custoFinal=Engine.calcularTecnica(t).custoFinal; const lastMH=S.hatsu.manifestacoes[S.hatsu.manifestacoes.length-1]; if(!lastMH){alert('Crie uma MH primeiro!');return;} lastMH.tecnicas=lastMH.tecnicas||[]; lastMH.tecnicas.push({...t}); S.tec=emptyTec(); render(); alert('"'+t.nome+'" salva em "'+lastMH.nome+'"'); }
function exportJSON() { const d=JSON.stringify({hatsu:S.hatsu,treinamento:S.treinamento,principaisSel:S.principaisSel},null,2); const b=new Blob([d],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=(S.hatsu.nome||'hatsu')+'.json'; a.click(); }
function importJSON(e) { const f=e.target.files[0]; if(!f)return; const r=new FileReader(); r.onload=ev=>{try{const d=JSON.parse(ev.target.result);S.hatsu=d.hatsu||d;S.treinamento=d.treinamento||S.treinamento;S.principaisSel=d.principaisSel||{};render();}catch{alert('JSON inválido');}}; r.readAsText(f); }
function saveToBib() { if(!S.hatsu.nome||!S.hatsu.manifestacoes.length){alert('Configure o Hatsu primeiro!');return;} S.biblioteca.push({hatsu:JSON.parse(JSON.stringify(S.hatsu)),treinamento:JSON.parse(JSON.stringify(S.treinamento))}); alert('"'+S.hatsu.nome+'" salvo na Biblioteca!'); render(); }
function importToBib(e) {
  const files = e.target.files; if(!files.length) return;
  for(let i=0;i<files.length;i++) {
    const r = new FileReader();
    r.onload = ev => { try { const d = JSON.parse(ev.target.result); S.biblioteca.push(d); if(i===files.length-1) render(); } catch { alert('JSON inválido: '+files[i].name); } };
    r.readAsText(files[i]);
  }
}

// ──── BIND ────
function bind() {
  $$('.tab').forEach(b => b.onclick = () => { S.tab = b.dataset.t; render(); });
  $$('.cat-btn').forEach(b => b.onclick = () => { S.hatsu.categoria=b.dataset.v; render(); });
  $$('.prof-btn').forEach(b => b.onclick = () => { S.hatsu.proficiencia=b.dataset.v; render(); });
  $('#h-nome')?.addEventListener('change', e => S.hatsu.nome=e.target.value);
  if($('#h-desc')) $('#h-desc').oninput = function() { S.hatsu.desc = this.innerHTML; };
  $('#add-mh-h')?.addEventListener('click', () => { S.mh=emptyMH(); S.tab='mh'; render(); });
  $$('.edit-mh').forEach(b => b.onclick = e => { e.stopPropagation(); S.mh={...S.hatsu.manifestacoes[b.dataset.i],_editIdx:parseInt(b.dataset.i)}; S.tab='mh'; render(); });
  $$('.del-mh').forEach(b => b.onclick = e => { e.stopPropagation(); if(confirm('Remover?')){S.hatsu.manifestacoes.splice(b.dataset.i,1);render();}});
  $('#exp-json')?.addEventListener('click', exportJSON);
  $('#exp-pdf')?.addEventListener('click', exportHatsuPDF);
  $('#imp-json')?.addEventListener('click', () => $('#imp-file')?.click());
  $('#imp-file')?.addEventListener('change', importJSON);
  $('#save-bib')?.addEventListener('click', saveToBib);

  // Biblioteca
  $$('.bib-item').forEach(b => b.onclick = e => { if(!e.target.classList.contains('bib-del')){S.bibSel=parseInt(b.dataset.bi); render();}});
  $$('.bib-del').forEach(b => b.onclick = e => { e.stopPropagation(); S.biblioteca.splice(parseInt(b.dataset.bi),1); S.bibSel=null; render(); });
  $('#bib-imp')?.addEventListener('click', () => $('#bib-imp-file')?.click());
  $('#bib-imp-file')?.addEventListener('change', importToBib);

  // Treinamento
  $$('[data-cat][data-dir]').forEach(b => b.onclick = () => { const cat=b.dataset.cat, dir=parseInt(b.dataset.dir), max=Engine.nivelMax(S.hatsu.categoria,cat); S.treinamento[cat]=Math.max(0,Math.min(max,(S.treinamento[cat]||0)+dir)); render(); });
  $$('.hab-check').forEach(b => b.onclick = () => { const cat=b.dataset.cat, nome=b.dataset.nome; if(!S.principaisSel[cat])S.principaisSel[cat]=[]; const idx=S.principaisSel[cat].indexOf(nome); if(idx>=0)S.principaisSel[cat].splice(idx,1);else S.principaisSel[cat].push(nome); render(); });

  // MH
  $('#mh-nome')?.addEventListener('change', e => S.mh.nome=e.target.value);
  if($('#mh-desc')) $('#mh-desc').oninput = function() { S.mh.desc = this.innerHTML; };
  $('#mh-ordem')?.addEventListener('change', e => { S.mh.ordem=parseInt(e.target.value); render(); });
  $('#mh-sub')?.addEventListener('change', e => { S.mh.subcategoria=e.target.value; S.mh.subOpcIdx=0; render(); });
  $$('[data-mht]').forEach(b => b.onclick = () => { S.mh.tipo=b.dataset.mht; if(S.mh.tipo==='focada'&&(!S.mh.partes||!S.mh.partes.length)){S.mh.partes=[emptyParte('Base')];S.mh.parteIdx=0;} render(); });
  $$('[data-mha]').forEach(b => b.onclick = () => { S.mh.ativacao=b.dataset.mha; render(); });
  $$('input[name="sub-opc"]').forEach(r => r.onchange = () => { S.mh.subOpcIdx=parseInt(r.value); render(); });
  $('#add-com')?.addEventListener('click', () => { S.mh.compras.push('comum'); render(); });
  $('#add-aux')?.addEventListener('click', () => { S.mh.compras.push('auxiliar'); render(); });
  $$('.rm-compra').forEach(b => b.onclick = () => { S.mh.compras.splice(b.dataset.i,1); render(); });
  $('#mh-rst')?.addEventListener('click', () => { if(confirm('Limpar?')){S.mh=emptyMH();render();}});
  $('#mh-save')?.addEventListener('click', saveMH);
  $('#add-ef-mh')?.addEventListener('click', () => openEfeitoPicker('mh'));
  $('#add-red-mh')?.addEventListener('click', () => openRedutorPicker('mh'));
  $('#add-res-mh')?.addEventListener('click', () => openRestricaoPicker('mh'));

  // Partes (Focada)
  $$('.parte-tab').forEach(b => b.onclick = e => { if(!e.target.classList.contains('parte-del')){S.mh.parteIdx=parseInt(b.dataset.pi);render();} });
  $$('.parte-del').forEach(b => b.onclick = e => { e.stopPropagation(); const i=parseInt(b.dataset.pi); S.mh.partes.splice(i,1); if(S.mh.parteIdx>=S.mh.partes.length)S.mh.parteIdx=Math.max(0,S.mh.partes.length-1); render(); });
  $('#add-parte')?.addEventListener('click', () => { S.mh.partes.push(emptyParte('Parte '+(S.mh.partes.length+1))); S.mh.parteIdx=S.mh.partes.length-1; render(); });
  $('#p-nome')?.addEventListener('change', e => { S.mh.partes[S.mh.parteIdx].nome=e.target.value; render(); });
  if($('#p-desc')) $('#p-desc').oninput = function() { S.mh.partes[S.mh.parteIdx].desc = this.innerHTML; };
  $('#p-ativ')?.addEventListener('change', e => { S.mh.partes[S.mh.parteIdx].ativacao=e.target.value; render(); });
  $('#add-ef-parte')?.addEventListener('click', () => openEfeitoPicker('parte'));
  $('#add-red-parte')?.addEventListener('click', () => openRedutorPicker('parte'));
  $('#add-res-parte')?.addEventListener('click', () => openRestricaoPicker('parte'));

  // Técnica
  $('#t-nome')?.addEventListener('change', e => S.tec.nome=e.target.value);
  if($('#t-desc')) $('#t-desc').oninput = function() { S.tec.desc = this.innerHTML; };
  $$('[data-tt]').forEach(b => b.onclick = () => { S.tec.tipoTec=b.dataset.tt; render(); });
  $$('.grau-btn').forEach(b => b.onclick = () => { S.tec.grau=parseInt(b.dataset.g); render(); });
  ['t-alvo','t-alc','t-dano'].forEach(id => { const el=$('#'+id); if(el) el.onchange=()=>{const k={['t-alvo']:'tipoAlvo',['t-alc']:'alcanceTipo',['t-dano']:'tipoDano'}[id];S.tec[k]=el.value;render();}; });
  $('#tec-rst')?.addEventListener('click', () => { if(confirm('Limpar?')){S.tec=emptyTec();render();}});
  $('#tec-save')?.addEventListener('click', saveTecnica);
  $('#add-ef-tec')?.addEventListener('click', () => openEfeitoPicker('tec'));
  $('#add-red-tec')?.addEventListener('click', () => openRedutorPicker('tec'));
  $('#add-res-tec')?.addEventListener('click', () => openRestricaoPicker('tec'));

  $$('.rm-item').forEach(b => b.onclick = () => {
    const {tipo,ctx,i}=b.dataset; const arr=tipo==='ef'?'efeitos':tipo==='red'?'redutores':'restricoes';
    if(ctx==='parte') S.mh.partes[S.mh.parteIdx][arr].splice(parseInt(i),1);
    else (ctx==='mh'?S.mh:S.tec)[arr].splice(parseInt(i),1);
    render();
  });
}

document.addEventListener('DOMContentLoaded', render);

// After each render, bind RTE toolbars
var _origRender = render;
render = function() { _origRender(); bindAllRTE(); };
