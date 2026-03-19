// ═══════════════════════════════════════
// ENGINE — Cálculos, validações, limites
// Inclui sistema completo de treinamento
// ═══════════════════════════════════════

const Engine = {

  // ──── TREINAMENTO ────

  nivelMax(catPrincipal, catAlvo) {
    if (catPrincipal === 'especialista' && DATA.afinidades.especialista[catAlvo] > 0) return 10;
    const aff = DATA.afinidades[catPrincipal]?.[catAlvo] || 0;
    return DATA.nivelMaxPorAfinidade[aff] || 0;
  },

  nivelMaxBeneficio(catPrincipal, catAlvo) {
    const aff = DATA.afinidades[catPrincipal]?.[catAlvo] || 0;
    return DATA.nivelMaxPorAfinidade[aff] || 0;
  },

  afinidade(catPrincipal, catAlvo) {
    return DATA.afinidades[catPrincipal]?.[catAlvo] || 0;
  },

  diasTreinamento(catPrincipal, catAlvo) {
    const aff = this.afinidade(catPrincipal, catAlvo);
    return DATA.diasPorTentativa[aff] || 99;
  },

  habilidadesDesbloqueadas(catId, nivelTreino, catPrincipal) {
    const habs = DATA.habilidadesTreinamento[catId] || [];
    const maxBen = this.nivelMaxBeneficio(catPrincipal, catId);
    return habs.filter(h => h.nivel <= nivelTreino).map(h => ({
      ...h,
      acessivel: h.nivel <= maxBen,
      bloqueado: h.nivel > maxBen,
      msgBloqueio: h.nivel > maxBen ? `Benefício limitado (${this.afinidade(catPrincipal, catId)}%)` : ''
    }));
  },

  calcularProficiencia(treinamento, catPrincipal) {
    // Proficiência é determinada pelo nível da categoria principal.
    // Requisito de secundárias depende das categorias que a MH usa (responsabilidade do jogador verificar).
    const nvP = treinamento[catPrincipal] || 0;
    let atual = DATA.proficiencias[0];
    for (const p of DATA.proficiencias) {
      if (nvP >= p.reqPrincipal) atual = p;
    }
    return atual;
  },

  atingiuPico(treinamento, catPrincipal) {
    for (const cat of DATA.categorias) {
      if (cat.id === 'especialista' && catPrincipal !== 'especialista') continue;
      const max = this.nivelMax(catPrincipal, cat.id);
      const atual = treinamento[cat.id] || 0;
      if (max > 0 && atual < max) return false;
    }
    return true;
  },

  contarPrincipais(ps) { return Object.values(ps).reduce((s, a) => s + a.length, 0); },

  contarPrincipaisNv3(ps) {
    let c = 0;
    for (const [catId, nomes] of Object.entries(ps)) {
      const habs = DATA.habilidadesTreinamento[catId] || [];
      nomes.forEach(n => { const h = habs.find(h => h.nome === n); if (h && h.nivel === 3) c++; });
    }
    return c;
  },

  // ──── VALIDAÇÃO ────

  podeUsarEfeitoCategoria(efeito, catPrincipal, treinamento) {
    const cat = efeito.catPrincipal;
    const nivelReq = efeito.nivel;
    const maxNivel = this.nivelMax(catPrincipal, cat);
    const nivelAtual = treinamento ? (treinamento[cat] || 0) : maxNivel;
    // Especialista pode usar efeitos de qualquer categoria (treina até nv10)
    if (catPrincipal !== 'especialista' && maxNivel < nivelReq) return { pode: false, msg: `Requer ${this.nomeCategoria(cat)} nv${nivelReq}, máx ${maxNivel} (${this.afinidade(catPrincipal, cat)}%)` };
    if (treinamento && nivelAtual < nivelReq) return { pode: false, msg: `Requer ${this.nomeCategoria(cat)} nv${nivelReq}, atual: ${nivelAtual}` };
    if (efeito.catReqExtra) {
      for (const req of efeito.catReqExtra) {
        const mx = this.nivelMax(catPrincipal, req.cat);
        const nv = treinamento ? (treinamento[req.cat] || 0) : mx;
        if (mx < req.nivel) return { pode: false, msg: `+ ${this.nomeCategoria(req.cat)} nv${req.nivel}, máx ${mx}` };
        if (treinamento && nv < req.nivel) return { pode: false, msg: `+ ${this.nomeCategoria(req.cat)} nv${req.nivel}, atual: ${nv}` };
      }
    }
    return { pode: true };
  },

  podeUsarEfeitoPadrao(efeito, catPrincipal, treinamento) {
    if (!efeito.catReq) return { pode: true };
    for (const req of efeito.catReq) {
      const nv = treinamento ? (treinamento[req.cat] || 0) : this.nivelMax(catPrincipal, req.cat);
      if (nv >= req.nivel) return { pode: true };
    }
    const reqs = efeito.catReq.map(r => {
      const nv = treinamento ? (treinamento[r.cat] || 0) : 0;
      return `${this.nomeCategoria(r.cat)} nv${r.nivel}(atual:${nv})`;
    }).join(' ou ');
    return { pode: false, msg: `Requer: ${reqs}` };
  },

  // ──── CÁLCULOS ────

  grauInfo(grau) { return DATA.graus.find(g => g.grau === grau) || DATA.graus[0]; },
  limFocada(ordem) { return DATA.mhFocada.find(m => m.ordem === ordem) || DATA.mhFocada[0]; },

  custoEfeito(efeito, opts = {}) {
    const { grau = 1, valor = 1, opcIdx = 0, isMH = false } = opts;
    const t = efeito.custoTipo || 'fixo';
    if (t === 'fixo') return isMH && efeito.custoMH !== undefined ? efeito.custoMH : (efeito.custo || 0);
    if (t === 'condicao') return opts.custoCondicao || 0;
    if (t === 'por_3m') return Math.ceil(valor / 3) * (efeito.custo || 1);
    if (t === 'por_ponto') return valor * (efeito.custo || 1);
    if (t === 'opcoes') { const op = efeito.opcoes?.[opcIdx]; return op ? (isMH && op.custoMH !== undefined ? op.custoMH : (op.custo || 0)) : 0; }
    if (t === 'metade_grau_cima') return Math.ceil(grau / 2);
    if (t === 'metade_grau_cima_plus2') return 2 + Math.ceil(grau / 2);
    return efeito.custo || 0;
  },

  reducao(item, opts = {}) {
    const { valor = 1, opcIdx = 0, isMH = false, grau = 1 } = opts;
    const t = item.redTipo;
    if (!t) return isMH && item.redMH !== undefined ? item.redMH : (item.red || 0);
    if (t === 'variavel') return valor;
    if (t === 'por_nivel_exaustao') return (item.red || 0) * valor;
    if (t === 'por_3m') return Math.ceil(valor / 3) * (item.red || 1);
    if (t === 'por_dano') return Math.floor(valor / 7);
    if (t === 'por_pa_rodada') return valor * 2;
    if (t === 'por_10_aura') return Math.floor(valor / 10);
    if (t === 'metade_custo') return isMH ? 1 : Math.max(1, Math.min(3, Math.floor(valor / 2)));
    if (t === 'igual_grau') return grau;
    if (t === 'opcoes') return item.opcoes?.[opcIdx]?.red || 0;
    return item.red || 0;
  },

  // Calcula custo de uma parte individual de MH Focada
  calcularParte(parte) {
    let custoEfeitos = 0, reducaoRedutores = 0, reducaoRestricoes = 0;
    (parte.efeitos || []).forEach(e => { custoEfeitos += e.custoCalc || 0; });
    (parte.redutores || []).forEach(r => { reducaoRedutores += r.redCalc || 0; });
    reducaoRedutores = Math.min(reducaoRedutores, 10);
    (parte.restricoes || []).forEach(r => { reducaoRestricoes += r.redCalc || 0; });
    const mod = DATA.mhModificadores.find(m => m.id === parte.ativacao) || DATA.mhModificadores[3];
    const ajusteAtivacao = mod.ajuste || 0;
    const custoFinal = Math.max(1, custoEfeitos + ajusteAtivacao - reducaoRedutores - reducaoRestricoes);
    return { custoEfeitos, reducaoRedutores, reducaoRestricoes, ajusteAtivacao, custoFinal };
  },

  // Calcula custo total de MH (suporta partes para Focada)
  calcularMH(mh) {
    if (mh.tipo === 'focada' && mh.partes && mh.partes.length > 0) {
      // Sistema de partes
      let totalEfeitos = 0, totalFinal = 0;
      const partesCalc = mh.partes.map(p => {
        const c = this.calcularParte(p);
        totalEfeitos += c.custoEfeitos;
        totalFinal += c.custoFinal;
        return c;
      });
      // Redutor geral da subcategoria (aplicado 1x no total)
      let reducaoSubcategoria = 0;
      const sub = DATA.subcategorias.find(s => s.id === mh.subcategoria);
      if (sub) {
        if (sub.opcoes && mh.subOpcIdx !== undefined) reducaoSubcategoria = sub.opcoes[mh.subOpcIdx]?.redFocada || 0;
        else if (sub.usaOrdem) reducaoSubcategoria = mh.ordem || 1;
        else reducaoSubcategoria = sub.redFocada || 0;
      }
      const custoFinal = Math.max(0, totalFinal - reducaoSubcategoria);
      return { custoEfeitos: totalEfeitos, reducaoSubcategoria, custoFinal, partesCalc, totalPartes: mh.partes.length };
    }

    // Fallback: MH sem partes (Versátil ou Focada simples)
    let custoEfeitos = 0, reducaoRedutores = 0, reducaoRestricoes = 0, reducaoSubcategoria = 0;
    (mh.efeitos || []).forEach(e => { custoEfeitos += e.custoCalc || 0; });
    // Redutores: só Focada (regra 1.11)
    if (mh.tipo === 'focada') {
      (mh.redutores || []).forEach(r => { reducaoRedutores += r.redCalc || 0; });
      reducaoRedutores = Math.min(reducaoRedutores, 10);
    }
    // Restrições: funcionam em qualquer tipo (sem limite)
    (mh.restricoes || []).forEach(r => { reducaoRestricoes += r.redCalc || 0; });
    const sub = DATA.subcategorias.find(s => s.id === mh.subcategoria);
    if (sub && mh.tipo === 'focada') {
      if (sub.opcoes && mh.subOpcIdx !== undefined) reducaoSubcategoria = sub.opcoes[mh.subOpcIdx]?.redFocada || 0;
      else if (sub.usaOrdem) reducaoSubcategoria = mh.ordem || 1;
      else reducaoSubcategoria = sub.redFocada || 0;
    }
    // Versátil: subcategoria aumenta o limite, não reduz custo direto
    if (sub && mh.tipo === 'versatil') { /* limVersatil handled in limiteVersatil() */ }
    const mod = DATA.mhModificadores.find(m => m.id === mh.ativacao) || DATA.mhModificadores[1];
    const ajusteAtivacao = mod.ajuste || 0;
    const custoFinal = Math.max(0, custoEfeitos + ajusteAtivacao - reducaoRedutores - reducaoRestricoes - reducaoSubcategoria);
    return { custoEfeitos, reducaoRedutores, reducaoRestricoes, reducaoSubcategoria, ajusteAtivacao, custoFinal };
  },

  limiteVersatil(mh) {
    let base = DATA.mhVersatil.paLimiteBase;
    const sub = DATA.subcategorias.find(s => s.id === mh.subcategoria);
    if (sub) { if (sub.opcoes && mh.subOpcIdx !== undefined) base += sub.opcoes[mh.subOpcIdx]?.limVersatil || 0; else base += sub.limVersatil || 0; }
    (mh.compras || []).forEach(() => { base -= 1; });
    return base;
  },

  tecnicasCompradas(mh) {
    let comuns = 0, auxiliares = 0;
    (mh.compras || []).forEach(c => { if (c === 'comum') comuns += 3; else auxiliares += 1; });
    const sub = DATA.subcategorias.find(s => s.id === mh.subcategoria);
    if (sub?.tecnicasBonusComuns) comuns += sub.tecnicasBonusComuns;
    if (sub?.tecnicasBonusAuxiliares) auxiliares += sub.tecnicasBonusAuxiliares;
    return { comuns: Math.min(comuns, 9), auxiliares: Math.min(auxiliares, DATA.mhVersatil.maxAuxiliares) };
  },

  calcularTecnica(tec) {
    let custoEfeitos = 0;
    (tec.efeitos || []).forEach(e => { custoEfeitos += e.custoCalc || 0; });
    const redRedutores = Math.min(10, (tec.redutores || []).reduce((s, r) => s + (r.redCalc || 0), 0));
    const redRestricoes = (tec.restricoes || []).reduce((s, r) => s + (r.redCalc || 0), 0);
    let custoDano = 0;
    if (tec.tipoDano) { const td = DATA.tiposDano.find(d => d.id === tec.tipoDano); if (td) custoDano = td.pa; }
    const custoFinal = Math.max(1, custoEfeitos + custoDano - redRedutores - redRestricoes);
    return { custoEfeitos, custoDano, reducaoTotal: redRedutores + redRestricoes, redRedutores, redRestricoes, custoFinal };
  },

  efeitosDisponiveis(catPrincipal, grupo, treinamento) {
    const padrao = DATA.efeitosPadrao.filter(e => !grupo || e.grupo === grupo).map(e => ({
      ...e, tipo: 'padrao', acesso: this.podeUsarEfeitoPadrao(e, catPrincipal, treinamento)
    }));
    const categoria = DATA.efeitosCategoria.map(e => ({
      ...e, tipo: 'categoria', grupo: this.nomeCategoria(e.catPrincipal),
      acesso: this.podeUsarEfeitoCategoria(e, catPrincipal, treinamento)
    }));
    return [...padrao, ...categoria];
  },

  nomeCategoria(id) { return DATA.categorias.find(c => c.id === id)?.nome || id; }
};
