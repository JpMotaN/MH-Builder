// ═══════════════════════════════════════
// PDF EXPORT — com cores, config e layout
// ═══════════════════════════════════════

// HTML to plain text (for rich text descriptions)
function htmlToText(html) {
  if (!html) return '';
  var tmp = document.createElement('div');
  tmp.innerHTML = html;
  // Convert lists to dashed items
  var lis = tmp.querySelectorAll('li');
  for (var i = 0; i < lis.length; i++) {
    lis[i].textContent = '- ' + lis[i].textContent;
  }
  return (tmp.textContent || tmp.innerText || '').trim();
}

// Default config
var pdfConfig = {
  fonte: 'helvetica',
  usarCores: true,
  mostrarEfeitos: true,
  corFundoCustom: null,
  corHeaderCustom: null
};

// ── CONFIG MODAL ──
function showPDFConfigModal(callback) {
  var ov = document.createElement('div'); ov.className = 'modal-ov';
  var cat = DATA.categorias.find(function(c){return c.id===S.hatsu.categoria;});
  var cores = DATA.coresPDF[S.hatsu.categoria] || DATA.coresPDF.aprimorador;

  ov.innerHTML = '<div class="modal modal-sm" style="max-width:460px"><div class="modal-h"><h2>Configurar PDF</h2><button class="ibtn modal-x">\u00D7</button></div>'
    + '<div class="modal-b">'
    + '<div class="fg"><label>Fonte</label><select class="inp" id="pdf-font">'
    + '<option value="helvetica">Helvetica (Padr\u00E3o)</option>'
    + '<option value="times">Times New Roman</option>'
    + '<option value="courier">Courier (Monospace)</option>'
    + '</select></div>'
    + '<div class="fg"><label><input type="checkbox" id="pdf-cores" checked> Usar cores da categoria (' + (cat?cat.nome:'') + ')</label></div>'
    + '<div class="fg"><label><input type="checkbox" id="pdf-efeitos" checked> Mostrar lista de efeitos/redutores/restri\u00E7\u00F5es</label>'
    + '<p class="dim" style="font-size:.75rem;margin-top:.2rem">Desmarque para PDF limpo, s\u00F3 com descri\u00E7\u00F5es.</p></div>'
    + '<button class="btn pri" id="pdf-go" style="margin-top:1rem;width:100%">Gerar PDF</button>'
    + '</div></div>';
  document.body.appendChild(ov);

  var mx = ov.querySelector('.modal-x'); if(mx) mx.onclick = function(){ ov.remove(); };
  ov.onclick = function(e){ if(e.target===ov) ov.remove(); };

  var goBtn = ov.querySelector('#pdf-go');
  goBtn.onclick = function() {
    pdfConfig.fonte = ov.querySelector('#pdf-font').value;
    pdfConfig.usarCores = ov.querySelector('#pdf-cores').checked;
    pdfConfig.mostrarEfeitos = ov.querySelector('#pdf-efeitos').checked;
    ov.remove();
    callback();
  };
}

// ── MAIN EXPORT ──
function exportHatsuPDF() {
  var h = S.hatsu;
  if (!h.categoria || !h.manifestacoes.length) { alert('Crie pelo menos uma Manifesta\u00E7\u00E3o!'); return; }
  if (!window.jspdf) { alert('jsPDF n\u00E3o carregou. Verifique internet e recarregue.'); return; }
  showPDFConfigModal(function(){ generatePDF(); });
}

function generatePDF() {
  try {
    var h = S.hatsu;
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ unit: 'mm', format: 'a4' });
    var W = 210, H = 297, ML = 14, MR = 14, PW = W - ML - MR;
    var Y = 14;
    var cat = DATA.categorias.find(function(c){return c.id===h.categoria;});
    var prof = DATA.proficiencias.find(function(p){return p.id===h.proficiencia;});
    var aspecto = DATA.aspectosInatos.find(function(a){return a.categoria===h.categoria;});
    var cores = DATA.coresPDF[h.categoria] || DATA.coresPDF.aprimorador;
    var cfg = pdfConfig;
    var useCor = cfg.usarCores;
    var showEf = cfg.mostrarEfeitos;

    // Colors
    var cH = useCor ? cores.header : [60,60,60]; // header bg
    var cHT = useCor ? cores.headerTxt : [255,255,255]; // header text
    var cR = useCor ? cores.row : [245,245,245]; // row bg
    var cA = useCor ? cores.accent : [80,80,80]; // accent
    var cBlack = [0,0,0]; var cWhite = [255,255,255]; var cGray = [120,120,120];

    function sf(style, size) {
      doc.setFontSize(size || 9);
      var f = cfg.fonte || 'helvetica';
      if (style === 'b') doc.setFont(f, 'bold');
      else if (style === 'i') doc.setFont(f, 'italic');
      else if (style === 'bi') doc.setFont(f, 'bolditalic');
      else doc.setFont(f, 'normal');
    }
    function np(n) { if (Y + (n||15) > H - 14) { doc.addPage(); Y = 14; } }
    function heading(text) {
      np(14); sf('b', 12); doc.setTextColor.apply(doc, cBlack);
      doc.text(text, ML, Y); Y += 1;
      doc.setDrawColor.apply(doc, cBlack); doc.setLineWidth(0.5);
      doc.line(ML, Y, ML + PW, Y); Y += 5;
    }
    function writeText(text, x, mw, sz, bold) {
      sf(bold?'b':'n', sz||9); doc.setTextColor.apply(doc, cBlack);
      var lines = doc.splitTextToSize(text||'', mw);
      for (var i=0;i<lines.length;i++) { np(5); doc.text(lines[i], x, Y); Y += (sz||9)*0.42; }
    }
    function bullet(text, x, mw) {
      np(5); sf('n', 8.5); doc.setTextColor.apply(doc, cBlack);
      var lines = doc.splitTextToSize(text||'', mw-5);
      for (var i=0;i<lines.length;i++) { np(4); doc.text((i===0?'- ':' ')+lines[i], x, Y); Y += 3.6; }
    }

    // ══ 1. TITLE BAR ══
    doc.setFillColor.apply(doc, cH);
    doc.rect(ML, Y-4, PW, 10, 'F');
    sf('b', 14); doc.setTextColor.apply(doc, cHT);
    doc.text((h.nome||'Hatsu') + ' - ' + (cat?cat.nome:''), W/2, Y+2, {align:'center'});
    Y += 10;

    // ══ 2. SUMMARY TABLE ══
    var tHead = ['Prof.', 'Habilidades', 'Tipo', 'Subcategoria', 'Categorias', 'Treinamentos'];
    var tBody = [];
    for (var mi=0; mi<h.manifestacoes.length; mi++) {
      var m = h.manifestacoes[mi];
      var sub = DATA.subcategorias.find(function(s){return s.id===m.subcategoria;});
      var profReq = DATA.proficiencias[Math.min(mi, DATA.proficiencias.length-1)];
      // Each MH can have multiple category rows
      var catRows = [[cat?cat.nome:'', 'N\u00EDvel 1']];
      // Placeholder - in real use, user would define categories+levels per MH
      tBody.push([
        {content: profReq?profReq.nome:'', styles:{fontStyle:'bold',halign:'center'}},
        {content: m.nome||'MH', styles:{fontStyle:'bold'}},
        m.tipo==='focada'?'Focado':'Vers\u00E1til',
        sub?sub.nome:'-',
        {content: cat?cat.nome:'', styles:{fontStyle:'bold'}},
        ''
      ]);
    }

    doc.autoTable({
      startY: Y, margin:{left:ML,right:MR},
      head: [tHead], body: tBody,
      styles: {fontSize:9, cellPadding:2, lineColor:cBlack, lineWidth:0.3, textColor:cBlack, font:cfg.fonte},
      headStyles: {fillColor:cH, textColor:cHT, fontStyle:'bold', halign:'center', fontSize:10},
      bodyStyles: {fillColor: useCor?cR:cWhite},
      alternateRowStyles: {fillColor: useCor?[255,255,255]:cWhite},
      theme: 'grid'
    });
    Y = doc.lastAutoTable.finalY + 3;

    // Proficiency line
    sf('bi', 10); doc.setTextColor.apply(doc, cBlack);
    doc.text('Profici\u00EAncia do Hatsu (' + (prof?prof.nome:'\u00D3timo') + ')', W/2, Y, {align:'center'});
    Y += 8;

    // ══ 3. ASPECTO INATO ══
    heading('ASPECTO INATO');
    if (aspecto) {
      sf('b', 9.5); doc.setTextColor.apply(doc, cBlack);
      var prefix = aspecto.nome + ': ';
      doc.text(prefix, ML, Y);
      var pw = doc.getTextWidth(prefix);
      sf('n', 9); var dl = doc.splitTextToSize(aspecto.desc||'', PW-pw);
      if (dl[0]) doc.text(dl[0], ML+pw, Y); Y += 4;
      for (var di=1; di<dl.length; di++) { np(5); doc.text(dl[di], ML, Y); Y += 3.8; }
      Y += 3;
    }

    // ══ 4. HATSU DESC ══
    heading((h.nome||'HATSU').toUpperCase());
    if (h.desc) { writeText(htmlToText(h.desc), ML, PW); Y += 3; }

    // ══ 5. MANIFESTACOES ══
    heading('MANIFESTA\u00C7\u00D5ES DE HABILIDADE');

    for (var mIdx=0; mIdx<h.manifestacoes.length; mIdx++) {
      var mh = h.manifestacoes[mIdx];
      var mhSub = DATA.subcategorias.find(function(s){return s.id===mh.subcategoria;});
      var mhMod = DATA.mhModificadores.find(function(md){return md.id===mh.ativacao;});
      var custos = Engine.calcularMH(mh);

      np(20); sf('b', 10); doc.setTextColor.apply(doc, cBlack);
      doc.text((mh.nome||'MH') + ':', ML, Y);
      var nw = doc.getTextWidth((mh.nome||'MH') + ': ');
      sf('n', 8.5); doc.setTextColor.apply(doc, cGray);
      doc.text((mh.tipo==='focada'?'Focada':'Vers\u00E1til') + ' - Custo: ' + custos.custoFinal + ' PA', ML+nw, Y);
      Y += 5; doc.setTextColor.apply(doc, cBlack);

      if (mh.desc) { writeText(htmlToText(mh.desc), ML, PW); Y += 2; }

      if (showEf) {
        // Partes (Focada divided)
        if (mh.partes && mh.partes.length > 0) {
          for (var pi=0; pi<mh.partes.length; pi++) {
            var parte = mh.partes[pi];
            var pc = Engine.calcularParte(parte);
            var pm = DATA.mhModificadores.find(function(md){return md.id===parte.ativacao;});
            np(12); sf('b', 9); doc.setTextColor.apply(doc, cA);
            doc.text((parte.nome||'Parte '+(pi+1)) + ' (' + (pm?pm.nome:'') + ', ' + pc.custoFinal + ' PA):', ML+2, Y);
            Y += 4; doc.setTextColor.apply(doc, cBlack);
            if (parte.desc) { writeText(htmlToText(parte.desc), ML+2, PW-4); Y += 1; }
            if (parte.efeitos&&parte.efeitos.length) { sf('b',8.5); doc.text('Efeitos:', ML+4, Y); Y+=3.5; for(var i=0;i<parte.efeitos.length;i++) bullet(parte.efeitos[i].nome+(parte.efeitos[i].condNome?' -> '+parte.efeitos[i].condNome:'')+': +'+((parte.efeitos[i].custoCalc||0))+' PA', ML+6, PW-8); }
            if (parte.redutores&&parte.redutores.length) { sf('b',8.5); doc.text('Redutores:', ML+4, Y); Y+=3.5; for(var i=0;i<parte.redutores.length;i++) bullet(parte.redutores[i].nome+': -'+(parte.redutores[i].redCalc||0)+' PA', ML+6, PW-8); }
            if (parte.restricoes&&parte.restricoes.length) { sf('b',8.5); doc.text('Restri\u00E7\u00F5es:', ML+4, Y); Y+=3.5; for(var i=0;i<parte.restricoes.length;i++) bullet(parte.restricoes[i].nome+': -'+(parte.restricoes[i].redCalc||0)+' PA', ML+6, PW-8); }
            Y += 3;
          }
        } else {
          // Direct efeitos
          if (mh.efeitos&&mh.efeitos.length) { np(8); sf('b',9); doc.text('Efeitos:', ML, Y); Y+=4; for(var i=0;i<mh.efeitos.length;i++) { var e=mh.efeitos[i]; bullet(e.nome+(e.condNome?' -> '+e.condNome:'')+': +'+(e.custoCalc||0)+' PA', ML+2, PW-2); } Y+=1; }
          if (mh.redutores&&mh.redutores.length) { np(8); sf('b',9); doc.text('Redutores:', ML, Y); Y+=4; for(var i=0;i<mh.redutores.length;i++) bullet(mh.redutores[i].nome+': -'+(mh.redutores[i].redCalc||0)+' PA', ML+2, PW-2); Y+=1; }
          if (mh.restricoes&&mh.restricoes.length) { np(8); sf('b',9); doc.text('Restri\u00E7\u00F5es:', ML, Y); Y+=4; for(var i=0;i<mh.restricoes.length;i++) bullet(mh.restricoes[i].nome+': -'+(mh.restricoes[i].redCalc||0)+' PA', ML+2, PW-2); Y+=1; }
        }
      }
      Y += 4;

      // ── TECNICAS ──
      if (mh.tecnicas && mh.tecnicas.length) {
        np(15);
        heading('T\u00C9CNICAS ' + (mh.tipo==='versatil'?'DO ':'DA ') + (mh.nome||'MH').toUpperCase());
        sf('n', 8.5); doc.text('Voc\u00EA \u00E9 proficiente em t\u00E9cnicas com o ' + (mh.nome||'MH') + ', podendo adicionar seu b\u00F4nus de profici\u00EAncia.', ML, Y);
        Y += 6;

        for (var ti=0; ti<mh.tecnicas.length; ti++) {
          var tec = mh.tecnicas[ti];
          var gi = Engine.grauInfo(tec.grau);
          var ct = Engine.calcularTecnica(tec);
          var isAux = tec.tipoTec === 'auxiliar';
          var tipoDano = tec.tipoDano ? DATA.tiposDano.find(function(d){return d.id===tec.tipoDano;}) : null;

          np(60);

          // Technique name header bar
          doc.setFillColor.apply(doc, cH);
          doc.rect(ML, Y-3, PW, 8, 'F');
          sf('b', 11); doc.setTextColor.apply(doc, cHT);
          doc.text(tec.nome||'T\u00E9cnica', W/2, Y+2, {align:'center'});
          Y += 9;

          // Description
          doc.setTextColor.apply(doc, cBlack);
          if (tec.desc) { writeText(htmlToText(tec.desc), ML, PW); Y += 1; }

          // Efeitos in description if showing
          if (showEf && tec.efeitos && tec.efeitos.length) {
            for (var tei=0; tei<tec.efeitos.length; tei++) {
              bullet(tec.efeitos[tei].nome+(tec.efeitos[tei].opcNome?' ('+tec.efeitos[tei].opcNome+')':'')+': +'+(tec.efeitos[tei].custoCalc||0)+' PA', ML+2, PW-4);
            }
            Y += 1;
          }
          Y += 2;

          // Stats table with grau/PA on left
          var leftW = 26;
          var alcMap = {esfera:gi.esfera,cilindro:gi.esfera,emanacao:gi.esfera,cone:gi.cone,linha:gi.linha};
          var alcVal = alcMap[tec.alcanceTipo]||gi.linha;
          var alcLabel = tec.alcanceTipo==='toque'?'Toque':tec.tipoAlvo==='pessoal'?'Pessoal':'At\u00E9 '+alcVal+'m, '+tec.alcanceTipo.charAt(0).toUpperCase()+tec.alcanceTipo.slice(1);
          var danoLabel = tipoDano ? (tec.tipoAlvo==='area'?gi.danoArea:gi.danoUnico)+' de dano '+tipoDano.nome : 'Nenhum';
          var catLabel = cat ? cat.nome : '';

          var statsRows = [
            ['Dura\u00E7\u00E3o', 'Instant\u00E2neo'],
            ['Alcance', alcLabel],
            ['Requisito', (h.nome||'Hatsu') + ', "' + (mh.nome||'MH') + '", ' + (mhMod?mhMod.nome:'A\u00E7\u00E3o de Poder')],
            ['Dano', danoLabel],
            ['Categoria', catLabel]
          ];

          var tableStartY = Y;
          doc.autoTable({
            startY: Y, margin:{left:ML+leftW, right:MR},
            body: statsRows,
            columnStyles: {0:{fontStyle:'bold', cellWidth:22, halign:'right'}, 1:{}},
            styles: {fontSize:8, cellPadding:1.3, lineColor:cBlack, lineWidth:0.2, textColor:cBlack, font:cfg.fonte},
            bodyStyles: {fillColor: useCor ? cR : cWhite},
            didParseCell: function(data) {
              // Bold category name
              if (data.row.index===4 && data.column.index===1) data.cell.styles.fontStyle='bold';
            },
            theme: 'grid'
          });
          var tableEndY = doc.lastAutoTable.finalY;
          var midY = tableStartY + (tableEndY-tableStartY)/2;

          // Grau/PA box on left
          doc.setDrawColor.apply(doc, cBlack); doc.setLineWidth(0.2);
          doc.rect(ML, tableStartY, leftW, tableEndY-tableStartY);
          sf('b', 14); doc.setTextColor.apply(doc, cBlack);
          doc.text(isAux?'T\u00E9cnica':tec.grau+'\u00BA', ML+leftW/2, midY-4, {align:'center'});
          sf('b', 9);
          doc.text(isAux?'Auxiliar':'Grau', ML+leftW/2, midY, {align:'center'});
          sf('b', 14);
          doc.text(String(ct.custoFinal), ML+leftW/2, midY+6, {align:'center'});
          sf('n', 7);
          doc.text('Pontos de Aura', ML+leftW/2, midY+10, {align:'center'});

          Y = tableEndY + 2;

          // Ataque Combinado
          sf('bi', 8); doc.setTextColor.apply(doc, cBlack);
          doc.text('Ataque Combinado Poss\u00EDvel', W/2, Y, {align:'center'});
          Y += 8;
        }
      }
    }

    // ══ FOOTER ══
    var pages = doc.internal.getNumberOfPages();
    for (var p=1; p<=pages; p++) {
      doc.setPage(p);
      sf('n', 7); doc.setTextColor(150,150,150);
      doc.text('Feito por Jotape - discord: jpmotan - Shingen-Ryu Builder', W/2, H-8, {align:'center'});
      doc.text(p+'/'+pages, W-MR, H-8, {align:'right'});
    }

    doc.save((h.nome||'Hatsu')+'.pdf');

  } catch(err) {
    console.error('PDF Error:', err);
    alert('Erro ao gerar PDF: ' + err.message);
  }
}
