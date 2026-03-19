// ═══════════════════════════════════════════════════════════
// HUNTER LEGACY — SHINGEN-RYŪ 3.0 (Atualizado 23/01/2026)
// DATABASE COMPLETO — Todas as mecânicas do manual
// ═══════════════════════════════════════════════════════════

const DATA = {

categorias: [
  { id:'aprimorador', nome:'Aprimorador', attr:'Força / Agilidade', cor:'#e8a534', icon:'💪',
    desc:'Reforça objetos, corpo e aura. Cura, defesa, combate direto.' },
  { id:'emissor', nome:'Emissor', attr:'Agilidade', cor:'#4a9eff', icon:'🔵',
    desc:'Separa e desloca aura. Ataques a distância, teletransporte, constructos.' },
  { id:'transmutador', nome:'Transmutador', attr:'Agilidade', cor:'#b44aff', icon:'💜',
    desc:'Modifica propriedades da aura. Elementos, armas de aura, versatilidade.' },
  { id:'manipulador', nome:'Manipulador', attr:'Sabedoria', cor:'#ff4a6a', icon:'❤️',
    desc:'Insere comandos na aura. Controle de criaturas, objetos, memórias.' },
  { id:'conjurador', nome:'Conjurador', attr:'Sabedoria', cor:'#4aff8b', icon:'💚',
    desc:'Materializa e transforma. Objetos, criaturas, clones, dimensões.' },
  { id:'especialista', nome:'Especialista', attr:'Presença', cor:'#ff9f4a', icon:'🔶',
    desc:'Poderes únicos. Previsão, roubo de Hatsu, manipulação de tempo/memória.' }
],

// Cores para PDF por categoria (header escuro, linha clara, header texto)
coresPDF: {
  aprimorador:  { header:[139,69,19],  row:[235,180,130], headerTxt:[255,255,255], accent:[180,100,30] },
  emissor:      { header:[140,120,40], row:[240,220,160], headerTxt:[255,255,255], accent:[160,130,30] },
  transmutador: { header:[80,50,120],  row:[200,180,220], headerTxt:[255,255,255], accent:[100,60,150] },
  manipulador:  { header:[20,80,60],   row:[150,230,200], headerTxt:[255,255,255], accent:[30,100,70] },
  conjurador:   { header:[40,100,100], row:[180,220,220], headerTxt:[255,255,255], accent:[50,120,120] },
  especialista: { header:[60,60,65],   row:[200,200,205], headerTxt:[255,255,255], accent:[80,80,85] }
},

afinidades: {
  aprimorador:  { aprimorador:100, emissor:80, transmutador:80, manipulador:60, conjurador:60, especialista:0 },
  emissor:      { aprimorador:80, emissor:100, transmutador:60, manipulador:80, conjurador:60, especialista:0 },
  transmutador: { aprimorador:80, emissor:60, transmutador:100, manipulador:60, conjurador:80, especialista:0 },
  manipulador:  { aprimorador:60, emissor:80, transmutador:60, manipulador:100, conjurador:80, especialista:0 },
  conjurador:   { aprimorador:60, emissor:60, transmutador:80, manipulador:80, conjurador:100, especialista:0 },
  especialista: { aprimorador:40, emissor:60, transmutador:60, manipulador:80, conjurador:80, especialista:100 }
},

// Nível máximo de treinamento por % — ATUALIZADO: 40%→Nv4
nivelMaxPorAfinidade: { 100:10, 80:8, 60:6, 40:4, 0:0 },

// Treinamento por afinidade — dias por tentativa
diasPorTentativa: { 100:1, 80:2, 60:3, 40:4 },

// Custo de PA para cada nível de treinamento
treinamentoCusto: [
  { nivel:1, pts:1, pa:15, cd:14 },
  { nivel:2, pts:2, pa:30, cd:16 },
  { nivel:3, pts:3, pa:45, cd:18 },
  { nivel:4, pts:4, pa:60, cd:20 },
  { nivel:5, pts:5, pa:90, cd:22 },
  { nivel:6, pts:6, pa:100, cd:24 },
  { nivel:7, pts:7, pa:120, cd:26 },
  { nivel:8, pts:8, pa:140, cd:28 },
  { nivel:9, pts:9, pa:160, cd:29 },
  { nivel:10, pts:10, pa:210, cd:30 }
],

proficiencias: [
  { id:'otimo', nome:'Ótimo', nivelMin:1, reqPrincipal:1, reqSecundario:'Necessário para efeitos', manifestacoes:1, dadoAura:'d6',
    beneficios:['1 Manifestação de Habilidade','Dados de aura: d4 → d6'] },
  { id:'excelente', nome:'Excelente', nivelMin:5, reqPrincipal:5, reqSecundario:3, manifestacoes:2, dadoAura:'d8',
    beneficios:['2ª Manifestação','Dados de aura: d6 → d8','Mod. principal em dano e cura'] },
  { id:'genial', nome:'Genial', nivelMin:9, reqPrincipal:7, reqSecundario:4, manifestacoes:2, dadoAura:'d10',
    beneficios:['Dados: d8 → d10','+2 dados extras em descanso','+4 Pontos de Atributo (máx 30)'] },
  { id:'ultimato', nome:'Ultimato', nivelMin:10, reqPrincipal:10, reqSecundario:6, manifestacoes:3, dadoAura:'d12',
    beneficios:['3ª Manifestação','Dados: d10 → d12','Estágio de Foco','Técnicas 6º-7º grau','+15 Pontos de Nen','+2 Atributo principal','Dano +1 passo (d10→d12)','+3 Talentos'] }
],

aspectosInatos: [
  { categoria:'aprimorador', nome:'Aura Vigorosa', desc:'Técnicas com dados de dano/redução/cura/PV temp: +valor adicional = nº de dados (máx nível). Aplica em Explosão Ofensiva/Defensiva.' },
  { categoria:'emissor', nome:'Aura Distante', desc:'Alcance Linha/Cone dobrado. Efeitos de alcance dobrados (exceto Alcance Variável/Estendido). Esfera/Cilindro: +1,5m × grau.' },
  { categoria:'transmutador', nome:'Aura Maléfica', desc:'Salvaguardas: +metade do bônus de proficiência na CD. Nv5: +1, Nv10: +2, Nv15: +3.' },
  { categoria:'conjurador', nome:'Aura Potente', desc:'Reduz ativação das MH de Ação de Poder para Ação Bônus/Reação (escolha 1). MH com Ação Bônus/Reação vira Inação (definir gatilho).' },
  { categoria:'manipulador', nome:'Versatilidade Manipuladora', desc:'Reação: transferir todo dano para criatura controlada a 9m. 1×/descanso. Alternativa: pegar Aura Distante.' },
  { categoria:'especialista', nome:'Aura Neutra', desc:'Recebe 1 aspecto inato de qualquer outra categoria.' }
],

graus: [
  { grau:1, nivel:1, paMax:2, danoUnico:'2d10', danoArea:'2d6', esfera:3, cone:6, linha:9 },
  { grau:2, nivel:3, paMax:4, danoUnico:'4d10', danoArea:'4d6', esfera:4.5, cone:9, linha:12 },
  { grau:3, nivel:6, paMax:6, danoUnico:'6d10', danoArea:'6d6', esfera:6, cone:12, linha:15 },
  { grau:4, nivel:9, paMax:8, danoUnico:'8d10', danoArea:'8d6', esfera:7.5, cone:15, linha:18 },
  { grau:5, nivel:12, paMax:10, danoUnico:'10d10', danoArea:'10d6', esfera:9, cone:18, linha:21 },
  { grau:6, nivel:16, paMax:12, danoUnico:'12d10', danoArea:'12d6', esfera:10.5, cone:21, linha:24, reqFoco:true },
  { grau:7, nivel:20, paMax:14, danoUnico:'14d10', danoArea:'14d6', esfera:12, cone:24, linha:27, reqFoco:true },
  { grau:8, nivel:24, paMax:16, danoUnico:'16d10', danoArea:'16d6', esfera:15, cone:33, linha:45, reqFoco:true },
  { grau:9, nivel:27, paMax:18, danoUnico:'18d10', danoArea:'18d6', esfera:18, cone:36, linha:60, reqFoco:true }
],

tecnicaAuxiliar: { paMax:15, esfera:9, cone:18, linha:21, requisito:'Ação Bônus ou Reação', dano:'Nenhum' },

// ATUALIZADO: limites de MH Focada
mhFocada: [
  { ordem:1, paLimite:15, grauAlcance:4, danoMax:20 },
  { ordem:2, paLimite:21, grauAlcance:7, danoMax:28 },
  { ordem:3, paLimite:28, grauAlcance:9, danoMax:36 }
],

// ATUALIZADO: max 4 auxiliares
mhVersatil: { paLimiteBase:8, paBeneficioMax:15, grauAlcance:2,
  compraTecnicas:{ comum:{ qtd:3, custoLimite:1 }, auxiliar:{ qtd:1, custoLimite:1 } },
  maxComuns:9, maxAuxiliares:4 },

mhModificadores: [
  { id:'inacao', nome:'Inação', ajuste:3, desc:'Sem ação necessária (+3 PA custo)' },
  { id:'acao_bonus', nome:'Ação Bônus', ajuste:0, desc:'Ativada com ação bônus' },
  { id:'reacao', nome:'Reação', ajuste:0, desc:'Ativada com reação' },
  { id:'acao_poder', nome:'Ação de Poder', ajuste:-3, desc:'Ativada com ação de poder (-3 PA)' }
],

// ──── SUBCATEGORIAS ATUALIZADAS ────
subcategorias: [
  { id:'amplificador', nome:'Amplificador', req:'Amplifica outra MH',
    beneficios:['-2 PA (1 MH req) ou -4 PA (2 MH req) Focada','Herda técnicas, tipo e benefícios (sem redução PA/técnicas)'],
    opcoes:[{nome:'1 MH requisito',redFocada:2},{nome:'2 MH requisito',redFocada:4}] },
  { id:'assombracao', nome:'Assombração', req:'Ativação após morte', redFocada:2, limVersatil:1,
    beneficios:['-2/+1 PA','Mín 3 restrições (≥6 PA)'], restricoesMin:3, restricoesPaMin:6 },
  { id:'barreira', nome:'Barreira', req:'Manifestação de Barreira', redFocada:3, limVersatil:2,
    beneficios:['-3/+2 PA','Ativa 1h fora de combate','Mín 1 restrição'], restricoesMin:1 },
  { id:'besta_nen', nome:'Besta de Nen', req:'Criar lacaios ou criaturas',
    beneficios:['Custo Criar Lacaio: metade (arred. cima)','Custo Gerar Criatura: metade','Se não criar lacaio: +2 Focada e Versátil, imortal','Subcategoria secundária possível'] },
  { id:'clonagem', nome:'Clonagem', req:'Gerar clones', redFocada:2, limVersatil:0,
    beneficios:['-2 PA Focada','Técnicas dano c/ clone: -2 PA'] },
  { id:'colaborativo', nome:'Colaborativo', req:'Precisa de outra criatura voluntária', limVersatil:2,
    beneficios:['Focada: -PA = ordem da MH (1/2/3)','+2 Versátil','Mín 1 restrição extra'], restricoesMin:1,
    usaOrdem:true },
  { id:'composto', nome:'Composto', req:'Efeito Múltiplos Caminhos (1ª MH)', limVersatil:2,
    beneficios:['+2 Versátil','Máx 5 PA benefícios Versátil','1 técnica/caminho grátis'] },
  { id:'contra_ativacao', nome:'Contra-Ativação', req:'Ativada por ação negativa contra você',
    beneficios:['-2/+2 (gatilho comum)','-3/+3 (metade da vida)','-6 Focada (morte, usa Aura Total)','Inação sem custo','Pode usar Ativação Punitiva'],
    opcoes:[{nome:'Gatilho Comum',redFocada:2,limVersatil:2},{nome:'Metade da Vida',redFocada:3,limVersatil:3},{nome:'Na Morte',redFocada:6,limVersatil:0}] },
  { id:'contratual', nome:'Contratual', req:'2+ pessoas para ativar',
    beneficios:['Mín 3 restrições (≥6 PA)'], restricoesMin:3, restricoesPaMin:6 },
  { id:'condicional', nome:'Condicional', req:'Condições complicadas com chance de falha', redFocada:2, limVersatil:2,
    beneficios:['-2/+2 PA','Técnicas: -2 PA (mín 1)','Mín 1 restrição'], restricoesMin:1 },
  { id:'criacao', nome:'Criação', req:'Conjurar ou transformar algo', redFocada:2, limVersatil:1,
    beneficios:['-2/+1 PA','Técnicas não ofensivas: -1 PA','Mín 1 restrição'], restricoesMin:1 },
  { id:'defensivo', nome:'Defensivo', req:'Defesa ou cura', limVersatil:2,
    beneficios:['Focada: -PA = ordem (1/2/3)','+2 Versátil','Técnicas sem dano: -2 PA','Reduções de dano não podem ser ignoradas'],
    usaOrdem:true },
  { id:'dimensional', nome:'Dimensional', req:'Dimensão Completa ou Simples', redFocada:2, limVersatil:2,
    beneficios:['-2/+2 PA','Custo dimensão: metade','Técnicas na dimensão: +1 dado ou -1 PA','Mín 2 restrições'], restricoesMin:2 },
  { id:'emprestimo', nome:'Empréstimo', req:'Emprestar habilidades',
    beneficios:['Mín 2 restrições (≥3 PA)'], restricoesMin:2, restricoesPaMin:3 },
  { id:'especializado', nome:'Especializado', req:'Não se encaixa em outras', redFocada:2, limVersatil:1,
    beneficios:['-2/+1 PA'] },
  { id:'exorcismo', nome:'Exorcismo', req:'MH Focada de exorcismo',
    beneficios:['Restrição imposta enquanto carrega maldição','Exorciza Assombração, Contrato, Supressor, Maldição'] },
  { id:'limitador', nome:'Limitador', req:'Afeta atributos/PV/PA máximos',
    beneficios:['Limitações sempre ativas','+3 comuns grátis (Versátil) com -1 PA','Pode ultrapassar 15 PA benefícios','-2 PA dano Focada'],
    tecnicasBonusComuns:3 },
  { id:'maldicao', nome:'Maldição', req:'MH Focada',
    beneficios:['Mín 2 restrições','Remoção apenas por Exorcismo','Sistema de níveis 1-10'], restricoesMin:2 },
  { id:'manipulacao_coercitiva', nome:'Manip. Coercitiva', req:'Controle total de criatura', redFocada:2, limVersatil:2,
    beneficios:['-2/+2 PA','Mín restrições ≥10 PA'], restricoesPaMin:10 },
  { id:'manipulacao_pseudo', nome:'Manip. Pseudo-Coercitiva', req:'Controle parcial', redFocada:2, limVersatil:2,
    beneficios:['-2/+2 PA','Mín 2 restrições'], restricoesMin:2 },
  { id:'manipulacao_solicita', nome:'Manip. Solícita', req:'Sugestão/memórias', redFocada:2, limVersatil:2,
    beneficios:['-2/+2 PA','Mín 1 restrição'], restricoesMin:1 },
  { id:'manipulativo', nome:'Manipulativo', req:'Manipular item/substância/criatura não conjurada', redFocada:2, limVersatil:2,
    beneficios:['-2/+2 PA','Ofensivo: -PA = ordem da MH','Necessita item/substância/criatura'],
    usaOrdemOfensivo:true },
  { id:'mina_terrestre', nome:'Mina Terrestre', req:'Efeito dormente para ativação', redFocada:1, limVersatil:1,
    beneficios:['-1/+1 PA','Duração "Especial" em dormentes'] },
  { id:'ofensivo', nome:'Ofensivo', req:'Nenhum',
    beneficios:['+3 comuns grátis (Versátil)','Versátil: +2 dados dano em técnicas','Focada: +dados = ordem (1/2/3)','Versátil: -custo = metade grau (arred. baixo)'],
    tecnicasBonusComuns:3, usaOrdemFocadaDano:true, bonusDanoVersatil:2, reducaoGrauVersatil:true },
  { id:'parasita', nome:'Parasita', req:'Besta parasita', redFocada:2, limVersatil:1,
    beneficios:['-2/+1 PA','Gerar Criatura: metade','Besta consome 5 PA/6h','Mín 2 restrições (≥3 PA)'], restricoesMin:2, restricoesPaMin:3 },
  { id:'roubo', nome:'Roubo', req:'MH Focada de roubo',
    beneficios:['Mín 4 restrições','Inclui Técnica Passível (permanente)','Mín 14 PA restrições (permanente)'], restricoesMin:4 },
  { id:'roubo_temporario', nome:'Roubo Temporário', req:'Manifestação de roubo',
    beneficios:['Mín 3 restrições','Mín 8 PA restrições'], restricoesMin:3, restricoesPaMin:8 },
  { id:'sacrificial', nome:'Sacrificial', req:'Sacrificar recurso', redFocada:3, limVersatil:2,
    beneficios:['-3/+2 PA','Mín 1 restrição'], restricoesMin:1 },
  { id:'sensorial', nome:'Sensorial', req:'Aprimorar sentidos', redFocada:2, limVersatil:2,
    beneficios:['-2/+2 PA','Alcance triplicado (sensoriais)','Benefícios do En','Mín 1 restrição'], restricoesMin:1 },
  { id:'simbiotico', nome:'Simbiótico', req:'Múltiplas pessoas para ativar', redFocada:3, limVersatil:2,
    beneficios:['-3/+2 PA','Mín 2 restrições (≥3 PA)'], restricoesMin:2, restricoesPaMin:3 },
  { id:'suporte', nome:'Suporte', req:'Não ofensiva, sem aumento defesa', redFocada:3, limVersatil:2,
    beneficios:['-3/+2 PA','Técnicas ≤6 PA: -2 PA','Técnicas 9-15 PA: -3 PA','+3 auxiliares grátis','Sem ofensivo'],
    restricoesMin:1, tecnicasBonusAuxiliares:3 },
  { id:'suporte_curativo', nome:'Suporte Curativo', req:'Habilidade de cura', redFocada:2, limVersatil:1,
    beneficios:['-2/+1 PA','Custo "Adicionar Cura" metade (limitado)','Sem ofensivo'] },
  { id:'supressor', nome:'Supressor', req:'Supressão de Aura na MH',
    beneficios:['Limite para Supressão de Aura','Mín 3 restrições (≥12 PA)'], restricoesMin:3, restricoesPaMin:12 },
  { id:'taxa_difusiva', nome:'Taxa Difusiva', req:'Acumular recurso de criaturas', limVersatil:1,
    beneficios:['+1 Versátil','Mín 3 restrições'], restricoesMin:3 },
  { id:'teletransportador', nome:'Teletransportador', req:'Mecânica de teletransporte', redFocada:2, limVersatil:2,
    beneficios:['-2/+2 PA','"Teletransporte Limitado" 4 PA fixo','Sem reações ao teletransportar','Mín 1 restrição'], restricoesMin:1 }
],

// ──── CONDIÇÕES (do Livro do Jogador 3.0) ────
condicoes: [
  { id:'agarrado', nome:'Agarrado', pa:1, desc:'Deslocamento 0; sem bônus ao deslocamento' },
  { id:'alucinado', nome:'Alucinado', pa:2, desc:'Ataca qualquer criatura próxima. ND -2' },
  { id:'amedrontado', nome:'Amedrontado', pa:2, desc:'Desvantagem em Testes e ataques (fonte em visão)' },
  { id:'apaixonado', nome:'Apaixonado', pa:3, desc:'Não ataca quem apaixonou; vantagem social' },
  { id:'atordoado', nome:'Atordoado', pa:6, desc:'Incapacitado; sem ação de poder; falha STR/AGI; ataques com vantagem' },
  { id:'bebado', nome:'Bêbado', pa:1, desc:'Desvantagem em salvaguardas e AGI' },
  { id:'caido', nome:'Caído', pa:1, desc:'Rasteja; desvantagem nos ataques; ataques a 1,5m com vantagem' },
  { id:'cego', nome:'Cego', pa:3, desc:'Falha testes de visão; ataques contra com vantagem' },
  { id:'congelado', nome:'Congelado', pa:6, desc:'Incapacitado; resistência total; peso ×5' },
  { id:'desidratado', nome:'Desidratado', pa:2, desc:'Deslocamento metade; 1 exaustão/h; só Ação ou Bônus' },
  { id:'empoderado', nome:'Empoderado', pa:4, desc:'Ataques 1d12; PA falhos não descontados; ignora terreno difícil' },
  { id:'enfeiticado', nome:'Enfeitiçado', pa:2, desc:'Não ataca quem enfeitiçou; vantagem social' },
  { id:'estremecido', nome:'Estremecido', pa:3, desc:'Desvantagem ataques; perde concentração; +1,5m/1,5m' },
  { id:'exausto', nome:'Exausto', pa:4, desc:'-2 d20; -1,5m desloc. Colateral: 2 PA/nível. Até 3 acúmulos' },
  { id:'envenenado', nome:'Envenenado', pa:1, desc:'Desvantagem em ataques e Testes de Atributo' },
  { id:'enfurecido', nome:'Enfurecido', pa:2, desc:'Ataca fonte; desvantagem; +1d4 corpo-a-corpo vs fonte' },
  { id:'impedido', nome:'Impedido', pa:2, desc:'Deslocamento 0; ataques contra com vantagem; desvantagem AGI' },
  { id:'incapacitado', nome:'Incapacitado', pa:3, desc:'Não realiza ações nem reações' },
  { id:'inconsciente', nome:'Inconsciente', pa:8, desc:'Incapacitado; falha STR/AGI; ataques 1,5m = crítico' },
  { id:'invisivel', nome:'Invisível', pa:5, desc:'Ataques contra desvantagem; ataques com vantagem' },
  { id:'hipotermico', nome:'Hipotérmico', pa:3, desc:'Desvantagem AGI, Testes e ataques' },
  { id:'letargico', nome:'Letárgico', pa:3, desc:'Deslocamento metade; dano reduzido metade' },
  { id:'paralisado', nome:'Paralisado', pa:8, desc:'Incapacitado; sem ação bônus/poder; falha STR/AGI; 1,5m = crítico' },
  { id:'pesado', nome:'Pesado', pa:2, desc:'Deslocamento metade; desvantagem corpo-a-corpo' },
  { id:'petrificado', nome:'Petrificado', pa:10, desc:'Sólido; peso ×10; incapacitado; resistência total' },
  { id:'queimado', nome:'Queimado', pa:3, desc:'1d6 Fogo contínuo; perde concentração; causa Queimadura' },
  { id:'sangramento', nome:'Sangramento', pa:1, desc:'1d6 Cortante contínuo; acumula até 3×' },
  { id:'sonolento', nome:'Sonolento', pa:4, desc:'Sem Bônus/Reações; desvantagem AGI/SAB; máx 1 ataque' },
  { id:'sufocado', nome:'Sufocado', pa:2, desc:'Sem fala; desvantagem AGI' },
  { id:'surdo', nome:'Surdo', pa:1, desc:'Falha testes de audição' },
  { id:'_custom', nome:'Condição Personalizada', pa:0, desc:'Condição criada pelo jogador (custo definido pelo Narrador).', custom:true }
],

tiposDano: [
  { id:'contundente', nome:'Contundente', pa:0, grupo:'fisico' },
  { id:'cortante', nome:'Cortante', pa:0, grupo:'fisico' },
  { id:'perfurante', nome:'Perfurante', pa:0, grupo:'fisico' },
  { id:'acido', nome:'Ácido', pa:1, grupo:'elemental' },
  { id:'eletrico', nome:'Elétrico', pa:1, grupo:'elemental' },
  { id:'fogo', nome:'Fogo', pa:1, grupo:'elemental' },
  { id:'frio', nome:'Frio', pa:1, grupo:'elemental' },
  { id:'veneno', nome:'Veneno', pa:1, grupo:'elemental' },
  { id:'psiquico', nome:'Psíquico', pa:2, grupo:'superior', nota:'2 PA ou metade do grau (mín 1)' },
  { id:'energia', nome:'Energia', pa:2, grupo:'superior', nota:'2 PA ou metade do grau (mín 1)' },
  { id:'trovejante', nome:'Trovejante', pa:2, grupo:'superior', nota:'2 PA ou metade do grau (mín 1)' },
  { id:'verdadeiro', nome:'Verdadeiro', pa:3, grupo:'supremo', nota:'3 PA ou metade do grau (mín 3)' }
],

exaustao: [
  { grau:1, nivel:1, d20:-2, desloc:-1.5 },
  { grau:2, nivel:2, d20:-4, desloc:-3 },
  { grau:3, nivel:3, d20:-6, desloc:-4.5 },
  { grau:4, nivel:4, d20:-8, desloc:-6 },
  { grau:5, nivel:5, d20:-10, desloc:-7.5 },
  { grau:6, nivel:6, d20:null, desloc:-9, especial:'Aura Esgotada' },
  { grau:7, nivel:7, d20:null, desloc:null, especial:'Morte' }
],

// ──── EFEITOS PADRÃO (ATUALIZADOS) ────
efeitosPadrao: [
  // CONTROLE
  { id:'aumentar_alcance_cac', nome:'Aumentar Alcance C-a-C', grupo:'Controle', custo:1, custoTipo:'por_3m', param:{nome:'Metros',min:3,max:12,passo:3}, desc:'Aumenta alcance corpo-a-corpo. 1PA/3m (dobro p/ 100% emissão). Máx 12m.', dur:'2 PA' },
  { id:'adicionar_condicao', nome:'Adicionar Condição', grupo:'Controle', custoTipo:'condicao', desc:'Impõe condição (Salvaguarda).', dur:'Metade PA condição (arred. cima)' },
  { id:'adicionar_empurrao', nome:'Adicionar Empurrão', grupo:'Controle', custo:1, custoTipo:'por_3m', param:{nome:'Metros',min:3,max:18,passo:3}, desc:'Empurra criatura. 1d8/3m se bater obstáculo (máx 6d8).', dur:'N/A' },
  { id:'adicionar_vantagem', nome:'Adicionar Vantagem/Desvantagem', grupo:'Controle', custo:2, custoTipo:'fixo', desc:'Vantagem ou desvantagem em ataques/técnicas/Salvaguardas/Testes (2 PA cada tipo).', dur:'2 PA (1 rolagem/turno, dobro para 2, etc.)' },
  { id:'aumentar_cd', nome:'Aumentar CD', grupo:'Controle', custo:1, custoTipo:'por_ponto', param:{nome:'Bônus CD',min:1,max:3}, desc:'Aumenta CD da técnica (máx +3). Paga por cada Salvaguarda.', dur:'2 PA (todas técnicas)' },
  { id:'condicao_area', nome:'Condição/Efeito em Área', grupo:'Controle', custoTipo:'metade_grau_cima', desc:'Condição em todas criaturas da área.', dur:'Metade PA condição (arred. baixo)' },
  { id:'condicao_extra', nome:'Condição/Efeito Extra', grupo:'Controle', custoTipo:'condicao', desc:'2ª condição/efeito (máx 2).', dur:'1 PA', exig:'Já ter condição/efeito' },
  { id:'controle_cirurgico', nome:'Controle Cirúrgico', grupo:'Controle', custo:1, custoTipo:'fixo', desc:'Aliados na área protegidos (= mod. principal criaturas).', dur:'1 PA', exig:'Salvaguarda em área' },
  { id:'criar_lacaio_suporte', nome:'Criar Lacaio de Suporte', grupo:'Controle', custo:4, custoTipo:'fixo', desc:'Lacaio (1h): CR10, 20PV, 9m. Ajuda/Objeto/Esquiva.', dur:'Incluso', catReq:[{cat:'emissor',nivel:2},{cat:'conjurador',nivel:2}] },
  { id:'criar_lacaio_combate', nome:'Criar Lacaio de Combate', grupo:'Controle', custo:8, custoTipo:'fixo', desc:'Lacaio (1min): CR15, 50PV, 9m, Ataque 1×. +2PA/1CR, +1PA/10PV, +1PA/3m.', dur:'Incluso', catReq:[{cat:'emissor',nivel:3},{cat:'conjurador',nivel:3}] },
  { id:'disputa_honrosa', nome:'Disputa Honrosa', grupo:'Controle', custo:4, custoTipo:'fixo', desc:'Criatura sem vantagem/desvantagem contra você (1 min).', dur:'Incluso' },
  { id:'modificar_terreno', nome:'Modificar Terreno', grupo:'Controle', custo:1, custoTipo:'fixo', desc:'Terreno vira terreno difícil.', dur:'2 PA' },
  { id:'reducao_pv_max', nome:'Redução de PV Máximos', grupo:'Controle', custo:12, custoTipo:'fixo', desc:'Metade do dano retirado dos PV máximos.', dur:'Incluso' },
  { id:'regra_imposta', nome:'Regra Imposta', grupo:'Controle', custo:25, custoTipo:'fixo', desc:'Quebre = morte ou preço. Mín 3 restrições.', catReq:[{cat:'emissor',nivel:6},{cat:'manipulador',nivel:6},{cat:'conjurador',nivel:6}], dur:'N/A' },
  { id:'santuario', nome:'Santuário', grupo:'Controle', custo:8, custoTipo:'fixo', desc:'Zona sem dano (1 min+). Não Ofensivo.', dur:'2 PA', catReq:[{cat:'conjurador',nivel:3},{cat:'manipulador',nivel:3}] },
  { id:'supressao_aura', nome:'Supressão de Aura', grupo:'Controle', custo:20, custoTipo:'fixo', desc:'Força Zetsu. Metade com Grupo Específico. Mín 4 restrições.', dur:'4 PA', catReq:[{cat:'conjurador',nivel:6},{cat:'manipulador',nivel:6},{cat:'especialista',nivel:6}] },
  { id:'tecnica_dominada', nome:'Técnica Dominada', grupo:'Controle', custo:1, custoTipo:'fixo', custoMH:0, desc:'Altera custo por uso. Ultrapassa grau em +1.', dur:'N/A', exig:'Dano/cura/redução/PV temp' },
  { id:'tecnica_rapida', nome:'Técnica Rápida', grupo:'Controle', custoTipo:'metade_grau_cima', desc:'Ação Bônus ou Reação.', dur:'3 PA (1 técnica/turno)', exig:'Ação de Poder' },

  // OFENSIVO
  { id:'acerto_automatico', nome:'Acerto Automático', grupo:'Ofensivo', custo:3, custoTipo:'fixo', desc:'Acerta automaticamente (sem críticos).', dur:'4 PA (1 acerto/turno em técnicas)' },
  { id:'adicionar_critico', nome:'Adicionar Crítico', grupo:'Ofensivo', custoTipo:'opcoes', opcoes:[{nome:'19-20',custo:1},{nome:'18-20',custo:3}], desc:'Aumenta margem crítica. Dobra em Defensivos.', dur:'2 PA (afeta todas técnicas)' },
  { id:'adicionar_modificador', nome:'Adicionar Modificador', grupo:'Ofensivo', custo:1, custoTipo:'fixo', desc:'Mod. Categoria em curas/escudos/dano indireto.', dur:'1 PA', catReq:[{cat:'aprimorador',nivel:1}] },
  { id:'ataque_destruidor', nome:'Ataque Destruidor', grupo:'Ofensivo', custo:2, custoTipo:'fixo', desc:'Ataques comuns viram ataque de técnica (limitações). MH Focada Ofensiva.', dur:'N/A' },
  { id:'ataque_cerco', nome:'Ataque de Cerco', grupo:'Ofensivo', custoTipo:'opcoes', opcoes:[{nome:'Dobro',custo:1},{nome:'Triplo',custo:2}], desc:'Dobro/triplo em estruturas.', dur:'N/A', catReq:[{cat:'aprimorador',nivel:2}] },
  { id:'ataques_multiplos', nome:'Ataques Múltiplos', grupo:'Ofensivo', custoTipo:'opcoes', opcoes:[{nome:'1 ataque',custo:3},{nome:'2 ataques',custo:6}], desc:'Ataques normais adicionais (req. ação bônus).', dur:'6 PA (1×/rodada)', catReq:[{cat:'aprimorador',nivel:4},{cat:'emissor',nivel:4}] },
  { id:'aumentar_acerto', nome:'Aumentar Acerto', grupo:'Ofensivo', custo:1, custoTipo:'por_ponto', param:{nome:'Bônus',min:1,max:5}, desc:'+acerto (máx +5).', dur:'2 PA' },
  { id:'destruidor_escudos', nome:'Destruidor de Escudos', grupo:'Ofensivo', custo:3, custoTipo:'fixo', desc:'Dobro dano em redução base 2d8 (Ten).', dur:'3 PA', catReq:[{cat:'aprimorador',nivel:3}], exig:'Ofensivo/Limitador/Especializado' },
  { id:'ignorar_transferencia', nome:'Ignorar Transferência', grupo:'Ofensivo', custo:3, custoTipo:'fixo', desc:'Ignora transferência de dano.', dur:'5 PA (exceto MH)', catReq:[{cat:'emissor',nivel:4}], exig:'Ofensivo/Limitador/Especializado' },
  { id:'quebra_defesa', nome:'Quebra de Defesa', grupo:'Ofensivo', custo:3, custoTipo:'fixo', desc:'Ignora aumento de CR.', dur:'5 PA (exceto MH)', catReq:[{cat:'emissor',nivel:4}], exig:'Ofensivo/Limitador/Especializado' },
  { id:'morte', nome:'Morte', grupo:'Ofensivo', custo:30, custoTipo:'fixo', desc:'Mata instantaneamente. Mín 4 restrições. ND ≤ nível-3.', dur:'N/A' },
  { id:'mudar_alcance', nome:'Mudar Alcance', grupo:'Ofensivo', custoTipo:'opcoes', opcoes:[{nome:'9m',custo:1},{nome:'12m',custo:2},{nome:'15m',custo:3},{nome:'18m',custo:4}], desc:'Corpo-a-corpo → distância.', dur:'1 PA' },
  { id:'dano_adicional', nome:'Dano Adicional', grupo:'Ofensivo', custo:1, custoTipo:'por_ponto', param:{nome:'Dados',min:1,max:7}, desc:'Dados de dano extras (máx 7, 2 em MH). Sem dano direto.', dur:'3 PA', catReq:[{cat:'aprimorador',nivel:3}] },
  { id:'dano_fixo', nome:'Dano Fixo', grupo:'Ofensivo', custo:2, custoTipo:'por_ponto', param:{nome:'Passos',min:1,max:3}, desc:'Arma de aura ou +dano arma (máx 2d6).', dur:'Incluso' },
  { id:'dano_continuo', nome:'Dano Contínuo', grupo:'Ofensivo', custoTipo:'metade_grau_cima', desc:'Dano contínuo em área (máx dados = grau). Req Duração Prolongada.', dur:'Incluso (máx 1 min)' },
  { id:'destruicao_instantanea', nome:'Destruição Instantânea', grupo:'Ofensivo', custoTipo:'opcoes', opcoes:[{nome:'Médio-',custo:3},{nome:'Grande',custo:6},{nome:'Enorme',custo:10},{nome:'Imenso',custo:15}], desc:'Destrói objetos/estruturas.', dur:'N/A', catReq:[{cat:'conjurador',nivel:3}] },
  { id:'ricochete', nome:'Ricochete', grupo:'Ofensivo', custoTipo:'opcoes', opcoes:[{nome:'+9m ao acertar',custo:3},{nome:'Reseta alcance',custo:5}], desc:'Alcance após acertar alvo. Único: -1 passo dano.', dur:'N/A', catReq:[{cat:'transmutador',nivel:3}] },
  { id:'remocao_acao', nome:'Remoção de Ação', grupo:'Ofensivo', custoTipo:'opcoes', opcoes:[{nome:'Ação Bônus/Reação',custo:2},{nome:'Ação',custo:3},{nome:'Ação de Poder',custo:4}], desc:'Alvo perde ação (Salvaguarda).', dur:'N/A' },

  // SUPORTE
  { id:'adicionar_cura', nome:'Adicionar Cura', grupo:'Suporte', custo:2, custoTipo:'por_ponto', param:{nome:'Dados',min:1,max:20}, desc:'2PA/1d10(único) ou 1d6(área). Custo ≥ metade dados.', dur:'Usar Cura Contínua', catReq:[{cat:'aprimorador',nivel:3}] },
  { id:'adicionar_resistencia', nome:'Adicionar Resistência', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'1 tipo elemental',custo:1},{nome:'Todos (exceto Verdadeiro+1)',custo:6}], desc:'Resistência a dano.', dur:'4 PA (1 min)', catReq:[{cat:'aprimorador',nivel:2}] },
  { id:'adicionar_voo', nome:'Adicionar Voo', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'9m (+3m/PA)',custo:2},{nome:'= deslocamento',custo:4}], desc:'Deslocamento de voo.', dur:'2 PA' },
  { id:'adicionar_pv_temp', nome:'Adicionar PV Temporários', grupo:'Suporte', custo:1, custoTipo:'por_ponto', param:{nome:'Dados',min:1,max:20}, desc:'1PA/1d10(único) ou 1d6(área). Máx 4 dados em MH.', dur:'2 PA' },
  { id:'alterar_aparencia', nome:'Alterar Aparência', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'Voz',custo:3},{nome:'Aparência',custo:8},{nome:'Completo',custo:15},{nome:'Perfeito (Espec.)',custo:20}], desc:'Muda voz/aparência/corpo (1h).', dur:'Incluso', catReq:[{cat:'emissor',nivel:4},{cat:'conjurador',nivel:4},{cat:'manipulador',nivel:4},{cat:'especialista',nivel:4}] },
  { id:'aumentar_cr', nome:'Aumentar CR', grupo:'Suporte', custo:5, custoTipo:'fixo', desc:'+3 CR (máx 30). 5 PA fixo.', dur:'2 PA' },
  { id:'aumentar_movimento', nome:'Aumentar Movimento', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'+3m',custo:1},{nome:'+6m',custo:2}], desc:'Aumenta deslocamento.', dur:'1 PA', catReq:[{cat:'aprimorador',nivel:1}] },
  { id:'aura_invisivel', nome:'Aura Invisível', grupo:'Suporte', custo:2, custoTipo:'fixo', desc:'Imperceptível sem Gyo.', dur:'Incluso', exig:'Sem dano/condições' },
  { id:'bonus_pericia', nome:'Bônus de Perícia', grupo:'Suporte', custo:1, custoTipo:'por_ponto', param:{nome:'+3 por PA (máx +12)',min:1,max:4}, desc:'+3/PA em 1 perícia (não Nen/Sorte/Sobrenatural).', dur:'2 PA' },
  { id:'contencao_individual', nome:'Contenção Individual', grupo:'Suporte', custo:1, custoTipo:'por_ponto', param:{nome:'Pares de d8',min:1,max:25}, desc:'1PA/2d8 (máx 50d8). MH: máx 6d8, 1 ataque.', dur:'2 PA (por d8)', catReq:[{cat:'aprimorador',nivel:2}] },
  { id:'contencao_coletivo', nome:'Contenção Coletiva', grupo:'Suporte', custo:1, custoTipo:'por_ponto', param:{nome:'Dados d8',min:1,max:15}, desc:'1PA/1d8 (máx 15d8). Cone 12m atrás de você.', dur:'N/A', catReq:[{cat:'aprimorador',nivel:1}] },
  { id:'contencao_especifica', nome:'Contenção Específica', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'1-5 pontos (1PA/pt)',custo:5},{nome:'6-10 (2PA/pt)',custo:20},{nome:'11-30 (3PA/pt)',custo:90}], desc:'Reduz dano fixo. Hatsu sem ofensivo. Req Defensivo.', dur:'10 PA' },
  { id:'cura_continua', nome:'Cura Contínua', grupo:'Suporte', custoTipo:'metade_grau_cima_plus2', desc:'Cura por turno (1d6/1d4). Máx dados = grau. 2+metade grau PA.', dur:'Incluso (máx 1 min)', catReq:[{cat:'aprimorador',nivel:5}] },
  { id:'ignorar_imunidade', nome:'Ignorar Imunidade', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'1 tipo',custo:1},{nome:'Todos',custo:3}], desc:'Imunidade → resistência.', dur:'1 PA' },
  { id:'ignorar_terreno', nome:'Ignorar Terreno', grupo:'Suporte', custo:1, custoTipo:'fixo', desc:'Ignora terreno difícil (1 min).', dur:'1 PA' },
  { id:'imunidade_exaustao', nome:'Imunidade a Exaustão', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'Até 3º nível (2PA/nv)',custo:6},{nome:'Até 5º (4PA p/ 4º-5º)',custo:14}], desc:'Ignora níveis de exaustão.', dur:'2 PA', catReq:[{cat:'aprimorador',nivel:3}] },
  { id:'localizador', nome:'Localizador', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'Criatura marcada',custo:12},{nome:'Objeto marcado',custo:15}], desc:'Achar criatura/objeto (req. pertence). Dobra se nunca viu.', dur:'N/A', catReq:[{cat:'emissor',nivel:3}], exig:'2+ restrições' },
  { id:'movimento_rapido', nome:'Movimento Rápido', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'A.O.',custo:1},{nome:'A.O. Superior',custo:2}], desc:'Ignora reações do movimento.', dur:'1 PA', catReq:[{cat:'aprimorador',nivel:1}] },
  { id:'movimento_imparavel', nome:'Movimento Imparável', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'Condições ≤3PA',custo:4,custoMH:2},{nome:'Qualquer (exc. Petri/Congel)',custo:8,custoMH:4}], desc:'Imunidade a redução deslocamento.', dur:'2 PA' },
  { id:'movimento_grupo', nome:'Movimento em Grupo', grupo:'Suporte', custo:1, custoTipo:'por_ponto', param:{nome:'Criaturas',min:1,max:6}, desc:'Leva criaturas voluntárias.', dur:'2 PA' },
  { id:'percepcao_especial', nome:'Percepção Especial', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'Noturna',custo:2},{nome:'Calor/Tremor',custo:6},{nome:'Sentido Cego',custo:8},{nome:'Visão Verdadeira',custo:10},{nome:'Sentido Verdadeiro',custo:12}], desc:'Visão/sentido especial. Base 18m +1PA/6m. Metade se En.', dur:'3 PA' },
  { id:'reducao_fixa', nome:'Redução Fixa', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'Metade do dano',custo:9},{nome:'Todo dano',custo:18}], desc:'Reduz dano de 1 ataque. Se todo+duração: sem ações.', dur:'N/A' },
  { id:'reducao_movimento', nome:'Redução de Movimento', grupo:'Suporte', custoTipo:'opcoes', opcoes:[{nome:'Metade',custo:1},{nome:'Zero',custo:2}], desc:'Diminui deslocamento.', dur:'2 PA' },
  { id:'remocao_doencas', nome:'Remoção de Doenças', grupo:'Suporte', custo:15, custoTipo:'fixo', desc:'Remove doenças (exceto Maldição).', dur:'N/A', catReq:[{cat:'aprimorador',nivel:3}], exig:'MH de cura' },
  { id:'resistencia_absoluta', nome:'Resistência Absoluta', grupo:'Suporte', custo:2, custoTipo:'por_ponto', param:{nome:'Resistências',min:1,max:5}, desc:'Resistência não pode ser ignorada. 2PA/resistência.', dur:'Incluso', exig:'Defensivo ou Limitador (≥12 PA red.)' },
  { id:'exorcismo_ef', nome:'Exorcismo', grupo:'Suporte', custo:7, custoTipo:'fixo', desc:'Remove efeitos persistentes de Nen. +5PA/nível acima do 1º.', dur:'N/A', exig:'MH Focada' },
  { id:'_custom_ef', nome:'Efeito Personalizado', grupo:'Personalizado', custoTipo:'variavel_custom', desc:'Efeito criado pelo jogador com aprovação do Narrador. Defina nome e custo.', custom:true },
],

// ──── EFEITOS DE CATEGORIA (ATUALIZADOS) ────
efeitosCategoria: [
  // APRIMORADOR
  { id:'aura_impetuosa', nome:'Aura Impetuosa', catPrincipal:'aprimorador', nivel:4, custo:6, desc:'Gera aura adicional = bônus proficiência.', dur:'6 PA' },
  { id:'cura_completa', nome:'Cura Completa', catPrincipal:'aprimorador', nivel:10, custo:26, desc:'Recupera PV ao máximo (50% próximo uso).', dur:'N/A' },
  { id:'cura_parcial', nome:'Cura Parcial', catPrincipal:'aprimorador', nivel:6, custo:13, desc:'Recupera metade PV (25% próximo uso).', dur:'N/A' },
  { id:'imunidade_ferimentos', nome:'Imunidade a Ferimentos', catPrincipal:'aprimorador', nivel:4, custo:2, desc:'Imune a feridas brutais/persistentes.', dur:'2 PA' },
  { id:'imunidade_critico', nome:'Imunidade a Crítico', catPrincipal:'aprimorador', nivel:4, custo:4, desc:'Nega 1 acerto crítico.', dur:'4 PA' },
  { id:'regeneracao_constante', nome:'Regeneração Constante', catPrincipal:'aprimorador', nivel:4, custo:6, desc:'Cura 2×nível/turno (máx 16×nível). MH principal de cura.', dur:'MH only' },
  { id:'remocao_condicao', nome:'Remoção de Condição', catPrincipal:'aprimorador', nivel:4, custoTipo:'opcoes', opcoes:[{nome:'Todas',custo:10},{nome:'Falha CON',custo:6}], desc:'Remove condição.', dur:'N/A' },
  { id:'defesa_absoluta', nome:'Defesa Absoluta', catPrincipal:'aprimorador', nivel:4, custo:10, desc:'+1 CR por nível treinamento Aprimo (máx 30).', dur:'3 PA' },
  { id:'aumento_atributo_perm', nome:'Aumento Atributo Permanente', catPrincipal:'aprimorador', nivel:5, custo:2, custoTipo:'por_ponto', param:{nome:'Pontos',min:1,max:5}, desc:'+1 atributo permanente (não Espírito).', dur:'N/A' },
  { id:'atributo_fixo', nome:'Atributo Fixo', catPrincipal:'aprimorador', nivel:7, custo:20, desc:'1 atributo = 30 (não Espírito).', dur:'N/A' },

  // EMISSÃO
  { id:'teletransporte_total', nome:'Teletransporte Total', catPrincipal:'emissor', nivel:7, custo:6, desc:'1.000m × PA. ×100 se 10min preparando. Portal fica aberto 1 turno se >1km.', dur:'N/A' },
  { id:'teletransporte_parcial', nome:'Teletransporte Parcial', catPrincipal:'emissor', nivel:5, custoTipo:'opcoes', opcoes:[{nome:'6m (+1PA/3m)',custo:1},{nome:'Local marcado',custo:3}], desc:'Parte do corpo. Sem completar travessia.', dur:'3 PA' },
  { id:'teletransporte_limitado', nome:'Teletransporte Limitado', catPrincipal:'emissor', nivel:4, custoTipo:'opcoes', opcoes:[{nome:'6m',custo:2},{nome:'+3m',custo:1},{nome:'Alcance técnica',custo:4}], desc:'Teletransporte si/objetos (máx 60m). Ação de poder se >21m.', dur:'N/A' },
  { id:'aumentar_alcance', nome:'Aumentar Alcance (Distância)', catPrincipal:'emissor', nivel:1, custo:1, custoTipo:'por_3m', desc:'+1PA/3m em Linha c/ jogada de ataque.', dur:'N/A' },
  { id:'alcance_estendido', nome:'Alcance Estendido', catPrincipal:'emissor', nivel:3, custo:2, desc:'Alcance = nível×1,5m (mín 3m). MH obrigatória.', dur:'N/A' },
  { id:'alcance_variavel', nome:'Alcance Variável', catPrincipal:'emissor', nivel:5, custo:4, desc:'Alcance = nível×3m (mín 3m). MH obrigatória.', dur:'N/A' },
  { id:'aumentar_area', nome:'Aumentar Área', catPrincipal:'emissor', nivel:1, custo:1, custoTipo:'por_3m', desc:'+1PA/3m para Cone/Esfera/Cilindro/Linha.', dur:'N/A' },
  { id:'transferir_ataque', nome:'Transferir Ataque', catPrincipal:'emissor', nivel:6, custo:2, desc:'Transfere ataque (reação). ×8 para técnicas.', dur:'N/A' },
  { id:'marca_transporte', nome:'Marca de Transporte', catPrincipal:'emissor', nivel:3, custo:0, desc:'Marca local/objeto. 5 PA da Aura Máxima. Duração Especial.', dur:'Especial' },
  { id:'bloqueio_teletransporte', nome:'Bloqueio de Teletransporte', catPrincipal:'emissor', nivel:6, custo:10, desc:'Esfera: sem teletransporte dentro/fora.', dur:'N/A' },
  { id:'compartilhar_sentidos', nome:'Compartilhar Sentidos', catPrincipal:'emissor', nivel:3, custo:4, desc:'Vê/ouve através de criatura/conjuração/constructo.', dur:'2 PA' },

  // TRANSMUTAÇÃO
  { id:'adicionar_propriedade', nome:'Adicionar Propriedade', catPrincipal:'transmutador', nivel:1, custo:1, desc:'+1 elemento/propriedade por nível treinamento. Imitação perfeita: nv4+.', dur:'N/A' },
  { id:'avatar', nome:'Avatar', catPrincipal:'transmutador', nivel:6, custo:8, desc:'Forma de aura. PV = 10×nível. Mín 4 PA em efeitos extras. 30min cooldown.', dur:'4 PA' },
  { id:'critico_aprimorado', nome:'Crítico Aprimorado', catPrincipal:'transmutador', nivel:3, custoTipo:'opcoes', opcoes:[{nome:'+3 dados (≤3ºG)',custo:1},{nome:'+6 dados (4º+G)',custo:2}], desc:'Dados extras em crítico. Dobra em duração prolongada.', dur:'3 PA' },
  { id:'moldar_aura', nome:'Moldar Aura', catPrincipal:'transmutador', nivel:3, custo:1, custoTipo:'por_ponto', param:{nome:'Passos',min:1,max:4}, desc:'Arma de aura. +1PA/passo (máx 1d12). 1 min.', dur:'Incluso' },
  { id:'forma_aura', nome:'Forma de Aura', catPrincipal:'transmutador', nivel:5, custo:4, desc:'Parte animal/transformação. 2 Traços Simples + 1 Específico.', dur:'N/A' },

  // MANIPULAÇÃO
  { id:'gerar_criatura', nome:'Gerar Criatura', catPrincipal:'manipulador', nivel:4, custo:14, desc:'Lacaio poderoso (1min): PV=metade, CR15, 9m. Usa técnicas. +2PA/CR(máx24), +1PA/3m(máx18m).', dur:'Incluso', catReqExtra:[{cat:'conjurador',nivel:4},{cat:'emissor',nivel:4}] },
  { id:'lacaio_adicional', nome:'Lacaio Adicional', catPrincipal:'manipulador', nivel:3, custoTipo:'opcoes', opcoes:[{nome:'MH',custo:1},{nome:'Técnica',custo:2}], desc:'Lacaios = mod. categoria.', dur:'Custo Lacaio Suporte', catReqExtra:[{cat:'conjurador',nivel:3},{cat:'emissor',nivel:3}] },
  { id:'criar_inteligencia', nome:'Criar Inteligência', catPrincipal:'manipulador', nivel:4, custo:2, desc:'Lacaio comunica (fala através ou inteligência criança 10 anos).', dur:'N/A' },
  { id:'dominar_criatura', nome:'Dominar Criatura', catPrincipal:'manipulador', nivel:6, custoTipo:'opcoes', opcoes:[{nome:'Normal',custo:26},{nome:'Com Passível',custo:13}], desc:'Controla criatura ND ≤ nível+5. MH Coercitiva.', dur:'N/A' },
  { id:'controle_remoto', nome:'Controle Remoto', catPrincipal:'manipulador', nivel:2, custo:2, desc:'Controla conjuração como extensão do corpo.', dur:'Incluso', catReqExtra:[{cat:'emissor',nivel:1}] },
  { id:'detectar_mentiras', nome:'Detectar Mentiras', catPrincipal:'manipulador', nivel:4, custo:8, desc:'Detecta verdade/mentira (positivo/negativo). Req Suporte.', dur:'4 PA' },

  // CONJURAÇÃO
  { id:'alterar_tamanho', nome:'Alterar Tamanho', catPrincipal:'conjurador', nivel:3, custoTipo:'opcoes', opcoes:[{nome:'Grande',custo:1},{nome:'Enorme',custo:2},{nome:'Imenso',custo:4}], desc:'Altera tamanho de ser/constructo/objeto.', dur:'2 PA' },
  { id:'criar_objeto', nome:'Criar Objeto', catPrincipal:'conjurador', nivel:3, custoTipo:'opcoes', opcoes:[{nome:'Armas',custo:1},{nome:'Armas Fogo',custo:2},{nome:'Armas Avançadas',custo:4},{nome:'Obj Peq-',custo:1},{nome:'Obj Grande-',custo:2},{nome:'Obj Enorme',custo:4},{nome:'Obj Imenso',custo:8}], desc:'Cria itens fixos. +2 objetos/nível acima 3º.', dur:'2 PA' },
  { id:'criar_veiculo', nome:'Criar Veículo', catPrincipal:'conjurador', nivel:4, custoTipo:'opcoes', opcoes:[{nome:'Comum',custo:8},{nome:'Militar',custo:24}], desc:'1 veículo (+2 níveis/veículo extra). 5 PA/min combustível.', dur:'4 PA (1h)' },
  { id:'multiplos_caminhos', nome:'Múltiplos Caminhos', catPrincipal:'conjurador', nivel:8, custo:10, desc:'Diversas formas (máx 5). Tudo 80%. Máx 2 combate.', dur:'N/A' },
  { id:'criacao_indestrutivel', nome:'Criação Indestrutível', catPrincipal:'conjurador', nivel:6, custoTipo:'opcoes', opcoes:[{nome:'Armas',custo:3},{nome:'Obj peq',custo:5},{nome:'Enormes-',custo:8},{nome:'Dimensões',custo:12}], desc:'Conjuração indestrutível. 3+ restrições.', dur:'4 PA' },
  { id:'consertar_objeto', nome:'Consertar Objeto', catPrincipal:'conjurador', nivel:4, custo:1, custoTipo:'por_ponto', param:{nome:'Cat. tamanho',min:1,max:6}, desc:'Repara objeto. +1PA/cat. acima miúdo.', dur:'N/A' },
  { id:'clone_perfeito', nome:'Clone Perfeito', catPrincipal:'conjurador', nivel:8, custo:18, desc:'Clone: PV=metade, 1 ação/turno. 2× destruído = descanso.', dur:'N/A', catReqExtra:[{cat:'manipulador',nivel:6}] },
  { id:'clone_imperfeito', nome:'Clone Imperfeito', catPrincipal:'conjurador', nivel:6, custo:18, desc:'Clone diferenciável. Requer Concentração.', dur:'N/A', catReqExtra:[{cat:'manipulador',nivel:4}] },
  { id:'dimensao_simples', nome:'Dimensão Simples', catPrincipal:'conjurador', nivel:4, custo:4, desc:'Dimensão sem regras. Entrada/saída livre.', dur:'4 PA (4h)' },
  { id:'dimensao_completa', nome:'Dimensão Completa', catPrincipal:'conjurador', nivel:7, custo:18, desc:'Dimensão c/ regras. 9m raio, 300m³. 3 efeitos 1PA. 400PV CR12.', dur:'N/A' },

  // ESPECIALIZAÇÃO
  { id:'roubo_permanente', nome:'Roubo Permanente', catPrincipal:'especialista', nivel:9, custo:25, desc:'Rouba Hatsu permanente. Múltiplas regras obrigatórias.', dur:'N/A' },
  { id:'roubo_temporario_ef', nome:'Roubo Temporário', catPrincipal:'especialista', nivel:6, custo:16, desc:'Rouba Hatsu temporário (1 por vez).', dur:'N/A' },
  { id:'emprestimo_ef', nome:'Empréstimo', catPrincipal:'especialista', nivel:4, custo:12, desc:'Pega emprestado Hatsu (1h). Voluntária. 2+ restrições.', dur:'N/A' },
  { id:'reviver_alvo', nome:'Reviver Alvo', catPrincipal:'especialista', nivel:8, custo:25, desc:'Revive criatura morta há <1 min.', dur:'N/A' },
  { id:'visao_futura', nome:'Visão Futura', catPrincipal:'especialista', nivel:6, custo:6, desc:'Vê 1 rodada à frente (ou 3 dias fora combate). Efeitos extras por PA.', dur:'4 PA' },
],

// ──── REDUTORES (máx 10 PA, só Focada + Técnica Exaustiva em Versátil) ────
redutores: [
  { id:'concentracao_crucial', nome:'Concentração Crucial', red:6, redMH:2, desc:'Requer Concentração. 2 PA/rodada (MH: grátis). Exig: Duração Prolongada.' },
  { id:'efeito_colateral', nome:'Efeito Colateral', redTipo:'variavel', desc:'Dano/condição/efeito a si mesmo. Red = PA do efeito. Dano: 1PA/d8.' },
  { id:'reduzir_area', nome:'Reduzir Área', red:1, redTipo:'por_3m', desc:'-1PA/3m reduzidos. Exig: Técnica em área.' },
  { id:'reduzir_passo', nome:'Reduzir Passo de Dano', redTipo:'opcoes', opcoes:[{nome:'Ataques comuns',red:1},{nome:'Por 3 dados base',red:1}], desc:'Reduz passo de dano (d10→d8→d6→d4).' },
  { id:'tecnica_dependente', nome:'Técnica Dependente', redTipo:'metade_custo', desc:'Requer outra técnica ativa. Red = metade custo (mín 1, máx 3). MH: fixo 1.' },
  { id:'tecnica_demorada', nome:'Técnica Demorada', red:3, desc:'Requer Ação de Poder. Exig: Auxiliar.' },
  { id:'tecnica_indomavel', nome:'Técnica Indomável', redTipo:'igual_grau', desc:'Dado → d8. Quem passar = sem dano. Red = grau.' },
  { id:'tecnica_exaustiva', nome:'Técnica Exaustiva', red:4, redTipo:'por_nivel_exaustao', desc:'-4 PA/nível exaustão ao final.', param:{nome:'Níveis',min:1,max:5} },
  { id:'exaustao_insistente', nome:'Exaustão Insistente', red:1, redTipo:'por_nivel_exaustao', desc:'-1 PA/nível. Só descanso longo. Exig: Exaustiva.' },
  { id:'letargia_constante', nome:'Letargia Constante', red:2, redTipo:'por_nivel_exaustao', desc:'-2 PA/nível. 16h descanso, 1 por vez. Exig: Exaustiva+Insistente.' },
  { id:'uso_unico', nome:'Uso Único', redTipo:'opcoes', opcoes:[{nome:'Instantânea',red:3},{nome:'Duração > rodada',red:1}], desc:'1× por descanso longo.' },
  { id:'tecnica_nao_ofensiva', nome:'Técnica Não Ofensiva', redTipo:'opcoes', opcoes:[{nome:'Técnica Aprimorada',red:2},{nome:'Auxiliar',red:1}], desc:'Sem dano direto/indireto.' },
  { id:'requisito_limitador', nome:'Requisito Limitador', redTipo:'variavel', desc:'-1 a -5 PA (Narrador).', min:1, max:5 },
],

// ──── RESTRIÇÕES (sem limite de quantidade) ────
restricoes: [
  { id:'ativacao_punitiva', nome:'Ativação Punitiva', redTipo:'por_dano', desc:'-1 PA/7 dano sofrido.' },
  { id:'custo_constante', nome:'Custo Constante', redTipo:'por_pa_rodada', desc:'-2 PA por cada 1 PA consumido/rodada.' },
  { id:'componente_necessario', nome:'Componente Necessário', redTipo:'opcoes', opcoes:[{nome:'$1.000',red:1},{nome:'$2.000',red:2},{nome:'$4.000',red:3},{nome:'$10.000',red:4}], desc:'Item consumido. Sem duração indefinida.' },
  { id:'movimento_necessario', nome:'Movimento Necessário', redTipo:'opcoes', opcoes:[{nome:'Ação Bônus',red:1},{nome:'Ação de Poder',red:3},{nome:'Por ataque',red:1}], desc:'Ritual/gesto antes de ativar.' },
  { id:'explicar_habilidade', nome:'Explicar Habilidade', red:4, desc:'Explica tudo. Sem dano/condição direta.' },
  { id:'desativacao', nome:'Desativação', red:4, desc:'Forma de desativar. Exig: Explicar Habilidade.' },
  { id:'grupo_especifico', nome:'Grupo Específico', red:10, desc:'Só grupo ≤20. Fora = morte. MH + auxiliar.' },
  { id:'pessoa_especifica', nome:'Pessoa Específica', red:3, desc:'Beneficia 1 pessoa (não você). MH/auxiliar.' },
  { id:'corte_vitalidade', nome:'Corte de Vitalidade', redTipo:'opcoes', opcoes:[{nome:'-1 CON atual',red:3},{nome:'-1 CON atual+máx',red:8}], desc:'Custo em CON. Mín 16 CON. MH.' },
  { id:'habilidade_inorganica', nome:'Habilidade Inorgânica', red:3, desc:'Não afeta criaturas/Nen.' },
  { id:'limitacao_critica', nome:'Limitação Crítica', redTipo:'opcoes', opcoes:[{nome:'Qualquer crítico',red:1},{nome:'20 natural',red:2},{nome:'20 nat sem mod/vantagem',red:4}], desc:'Efeito só em crítico.' },
  { id:'objeto_especifico', nome:'Objeto Específico', redTipo:'opcoes', opcoes:[{nome:'Comum',red:1},{nome:'Incomum',red:2},{nome:'Raro',red:3},{nome:'Muito Raro',red:4},{nome:'Perfeito',red:6}], desc:'Item de runas de Nen.' },
  { id:'palavra_chave', nome:'Palavra-Chave', red:1, desc:'Toque + palavra específica.' },
  { id:'presenciar', nome:'Presenciar', red:2, desc:'Ver técnica sendo ativada.' },
  { id:'resposta', nome:'Resposta', redTipo:'opcoes', opcoes:[{nome:'Simples',red:1},{nome:'Específica',red:2},{nome:'Rara',red:4}], desc:'Ativa com resposta correta.' },
  { id:'recarga', nome:'Recarga', red:4, desc:'1 ponto/min. Máx 10× bônus prof.' },
  { id:'tecnica_aleatoria', nome:'Técnica Aleatória', redTipo:'opcoes', opcoes:[{nome:'2 opções',red:2},{nome:'4 opções',red:3},{nome:'8 opções',red:6}], desc:'Efeito aleatório, sem escolha.' },
  { id:'tecnica_devoradora', nome:'Técnica Devoradora', redTipo:'opcoes', opcoes:[{nome:'1h sem Nen',red:6},{nome:'8h sem Nen',red:10},{nome:'1 semana',red:20}], desc:'Fica sem Nen após duração.' },
  { id:'tempo_conjuracao', nome:'Tempo de Conjuração', redTipo:'opcoes', opcoes:[{nome:'1 min',red:2},{nome:'1 hora',red:4},{nome:'8 horas',red:6}], desc:'Canalizar antes. Req 1min+.' },
  { id:'treinamento_requerido', nome:'Treinamento Requerido', redTipo:'opcoes', opcoes:[{nome:'Princípio Perito',red:1},{nome:'Princípio Mestre',red:2}], desc:'Precisa de princípio específico.' },
  { id:'limitacao_alcance', nome:'Limitação de Alcance', redTipo:'opcoes', opcoes:[{nome:'120m',red:1},{nome:'60m',red:2},{nome:'30m',red:3},{nome:'15m',red:4}], desc:'Conjuração não se afasta. -2 nível Emissão necessário.' },
  { id:'reducao_vitalidade', nome:'Redução de Vitalidade', redTipo:'por_10_aura', desc:'-1 PA por 10 Aura máxima sacrificada. Recupera em descanso longo.' },
  { id:'tecnica_passivel', nome:'Técnica Passível', red:2, desc:'Só em Incapacitado/Inconsciente 0 PV.' },
  { id:'requisito_limitador_r', nome:'Requisito Limitador', redTipo:'variavel', desc:'-1 a -8 PA (Narrador).', min:1, max:8 },
  { id:'ambiente_requerido', nome:'Ambiente Requerido', redTipo:'opcoes', opcoes:[{nome:'Clima extremo',red:5},{nome:'Clima pesado',red:3},{nome:'Grande qtd. elemento',red:2}], desc:'Ambiente específico.' },
  { id:'sacrificio_carne', nome:'Sacrifício da Carne', redTipo:'opcoes', opcoes:[{nome:'Olfato',red:1},{nome:'5 dedos/Audição',red:2},{nome:'Uma mão',red:3},{nome:'Braço/Perna',red:4},{nome:'Visão',red:5},{nome:'Duas pernas',red:6}], desc:'Sacrifica parte do corpo.' },
  { id:'_custom_res', nome:'Restrição Personalizada', redTipo:'variavel_custom', desc:'Restrição criada pelo jogador com aprovação do Narrador. Defina nome e redução.', custom:true },
]

};

// ──── HABILIDADES DE TREINAMENTO POR CATEGORIA ────
// tipo: 'principal' (Nv 3,6,10 — máx 4+1 exclusiva) ou 'menor' (Nv 2,5,8 — sem limite, substitui)
DATA.habilidadesTreinamento = {
  aprimorador: [
    { nivel:2, tipo:'menor', nome:'Robusto ★', desc:'PV adicional = 1× nível de personagem (+1 PV/nível futuro).' },
    { nivel:3, tipo:'principal', nome:'Ofensiva Aprimorada', desc:'Dado de dano base → d12. +1 dado no "Explosão Ofensiva" para cada 2 níveis de treinamento de aprimorador.' },
    { nivel:5, tipo:'menor', nome:'Robusto ★★', desc:'PV adicional = 2× nível (+2 PV/nível). Substitui ★.' },
    { nivel:6, tipo:'principal', nome:'Resistência Aprimorada', desc:'3 Pontos de Armadura no Foco Defensivo por nível de treinamento de aprimorador.' },
    { nivel:8, tipo:'menor', nome:'Robusto ★★★', desc:'PV adicional = 3× nível (+3 PV/nível). Substitui ★★.' },
    { nivel:10, tipo:'principal', nome:'Corpo Aprimorado', exclusiva:true, desc:'Por 3 PA: Voz Aprimorada (ouvida a 3km), Musculatura (3× carga), Atributos (+1d4 perícia) ou Regeneração (1 dado de vida).' }
  ],
  emissor: [
    { nivel:2, tipo:'menor', nome:'Agilidade Avançada ★', desc:'+1,5m deslocamento (máx +15m). Ignora "Ataque de Oportunidade".' },
    { nivel:3, tipo:'principal', nome:'Emissão Treinada', desc:'Ataques comuns viram distância (3m). +1,5m/nível de treinamento emissor.' },
    { nivel:5, tipo:'menor', nome:'Agilidade Avançada ★★', desc:'+3m deslocamento (máx +15m). Ignora A.O. Superior. Substitui ★.' },
    { nivel:6, tipo:'principal', nome:'Reabsorção de Aura', desc:'Consome aura máxima → lacaio/constructo dura até cancelar. Reabsorve aura se >metade vivos. Ou: reabsorve metade da aura de técnica ao tocar.' },
    { nivel:8, tipo:'menor', nome:'Agilidade Avançada ★★★', desc:'+6m deslocamento (máx +18m). Ignora terreno difícil + A.O. Superior. Substitui ★★.' },
    { nivel:10, tipo:'principal', nome:'Atravessar Matéria', exclusiva:true, desc:'1×/descanso: técnica ignora objetos/estruturas. Acerto auto se alvo surpreso, senão jogada de ataque.' }
  ],
  transmutador: [
    { nivel:2, tipo:'menor', nome:'Aumentar Densidade ★', desc:'CR +1 (máx 25). Aplicado por último.' },
    { nivel:3, tipo:'principal', nome:'Aura Traiçoeira', desc:'Muda dano entre Contundente/Cortante/Perfurante com armas de aura. +1 dano Jogo Sujo/Manto Elemental por 2 níveis treinamento.' },
    { nivel:5, tipo:'menor', nome:'Aumentar Densidade ★★', desc:'CR +2 (máx 28). Substitui ★.' },
    { nivel:6, tipo:'principal', nome:'Transmutação Sutil', desc:'Ação bônus + 5 PA: ignora resistência da criatura e qualquer aumento de CR até fim do turno.' },
    { nivel:8, tipo:'menor', nome:'Aumentar Densidade ★★★', desc:'CR +3 (máx 30). Substitui ★★.' },
    { nivel:10, tipo:'principal', nome:'Perícia Transmutadora', exclusiva:true, desc:'Escolhe 1 elemento + 1 condição: resistência + vantagem. Ou imunidade a 1. Forma de aura: 3 PA → +3m alcance Toque.' }
  ],
  conjurador: [
    { nivel:2, tipo:'menor', nome:'Aura Adaptável ★', desc:'+3× Mod. Espírito em PV adicionais.' },
    { nivel:3, tipo:'principal', nome:'Foco Conjurador', desc:'Conjura itens "Pequeno". +1 cat. tamanho/2 níveis. -1 PA MH conjuração (não dano)/2 níveis.' },
    { nivel:5, tipo:'menor', nome:'Aura Adaptável ★★', desc:'+4× Mod. Espírito em PV. Substitui ★.' },
    { nivel:6, tipo:'principal', nome:'Mudando o Jogo', desc:'Falha acerto → sucesso (×bônus prof/descanso longo, mín 4h).' },
    { nivel:8, tipo:'menor', nome:'Aura Adaptável ★★★', desc:'+5× Mod. Espírito em PV. Substitui ★★.' },
    { nivel:10, tipo:'principal', nome:'Liberação Conjuradora', exclusiva:true, desc:'Primeiros 2 dados conjurador = PA gerado. Dados de aura funcionam como dados de conjurador.' }
  ],
  manipulador: [
    { nivel:2, tipo:'menor', nome:'Aura Controlada ★', desc:'3×/descanso longo: rolar 2× dado de dano, escolher o maior.' },
    { nivel:3, tipo:'principal', nome:'Objeto Configurado', desc:'Objetos com comandos Nen: 30 PA + 3 CR/nível treinamento. +1 item/nível acima do 3º.' },
    { nivel:5, tipo:'menor', nome:'Aura Controlada ★★', desc:'5×/descanso longo: rolar 2× dado dano. Substitui ★.' },
    { nivel:6, tipo:'principal', nome:'Criação de Ego', desc:'Lacaio/objeto fala como pessoa. Pode atacar e usar técnicas através dele. Máx 1 objeto ou 5 lacaios.' },
    { nivel:8, tipo:'menor', nome:'Aura Controlada ★★★', desc:'Sempre: rolar 2× dado dano, escolher maior. Substitui ★★.' },
    { nivel:10, tipo:'principal', nome:'Comandos Avançados', exclusiva:true, desc:'-3 PA MH (mín 1) ou -1 PA técnicas. Criaturas/objetos controlados agem mesmo inconsciente. Objeto sem PV/CR: 150 PV, CR 20.' }
  ],
  especialista: [
    { nivel:3, tipo:'principal', nome:'Ativação Eficiente', desc:'Até 4 técnicas com espec. (se não for espec.). -3 PA MH (mín metade custo) ou -1 PA técnicas. Só especialistas. Não acumula.' },
    { nivel:6, tipo:'principal', nome:'Entendimento', desc:'Metade Pts Treinamento para categorias < nível espec. No Nv10 de uma categoria: 2ª habilidade principal.' },
    { nivel:10, tipo:'principal', nome:'Movimento Especializado', exclusiva:true, desc:'3×/descanso longo: Movimento Empoderado alternativo → Ação de Poder ao invés de bônus.' }
  ]
};

// Regras do sistema de treinamento
DATA.treinamentoRegras = {
  maxPrincipais: 4,
  maxPrincipaisComPico: 6,
  principaisNv3Obrigatorias: 2, // 2 das 4 devem ser do nv3
  exclusivaSo100: true, // nv10 exclusiva só com 100% afinidade
  // Especialista: pode treinar até nv10 em qualquer cat, mas benefícios limitados pela afinidade
  especialistaTreinaAte10: true,
  atingindoPico: {
    nome: 'Atingindo o Pico',
    desc: 'Treinar todas categorias ao nível máximo possível pela afinidade.',
    beneficios: ['Manifestação Espontânea: recebe habilidade inata (se não tiver)', 'Grande Mestre: máx Principais 4 → 6']
  }
};
