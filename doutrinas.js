/* ══════════════════════════════════════════════════════
   DOUTRINAS DE COMBATE E ASSINATURAS DE PERFIL
   Livro D_M_6: pág. 28–31 (Doutrinas e Assinaturas), pág. 14 (gasto de PD e
   Familiaridade de Perfil Extra), pág. 16 (Doutrina Inicial), pág. 50 (Trocar/Ativar
   Doutrina, Progressão) e pág. 22–24 (Proficiência das Formas, por Perfil de arma).
   Funções puras: sem DOM e sem estado global.
══════════════════════════════════════════════════════ */

/* ───────── Regras de aquisição ───────── */
export const DOUTRINAS_MAX          = 2;    // "Um personagem pode dominar no máximo 2 Doutrinas"
export const DOUTRINA_PRIMEIRA_PD   = 3;    // pág. 16/50: a primeira é liberada (grátis) ao chegar a 3 PD
export const DOUTRINA_SEGUNDA_PD    = 14;   // pág. 50: "Aquisição da Segunda Escola de Doutrina" aos 14 PD
export const CUSTO_PRIMEIRA_DOUTRINA = 0;
export const CUSTO_SEGUNDA_DOUTRINA = 2;
export const CUSTO_REF_DOUTRINA     = 1;
export const TROCA_DOUTRINA         = '1 Ação Menor (1 FA)';
export const SEGUNDA_FORMA_PD       = 10;   // pág. 50: "Aquisição da Segunda Forma"
export const CUSTO_PROF_FORMA       = 1;    // pág. 22: Proficiência e Refinamento custam 1 PD cada
export const CUSTO_REF_FORMA        = 1;

/** Os Refinamentos das Doutrinas só valem com a Doutrina ATIVA (confirmado pelo autor). */
export const REFINO_EXIGE_DOUTRINA_ATIVA = true;

/* ───────── As sete escolas (D_M_6, pág. 28–31 do livro) ─────────
   Cada escola tem Princípio (passivo enquanto ativa), Manobra, Fragilidade
   (em vigor enquanto ativa, junto com o Princípio) e Refinamento (1 PD). */
export const DOUTRINAS = [
  {
    id: 'eixo', nome: 'Doutrina do Eixo',
    principio: {
      nome: 'Base Firme',
      texto: 'Você ignora penalidades ou desvantagens causadas por estar cercado por múltiplos inimigos na mesma Zona e recebe +1 em testes para Desarmar ou resistir a ser Empurrado ou Agarrado.',
    },
    manobra: {
      nome: 'Varredura de Contenção', custo: '2 FA', recarga: '2 Turnos',
      texto: 'Realiza uma única rolagem de ataque contra até dois alvos dentro do alcance da sua arma (em Zona Adjacente/Curta para corpo-a-corpo, ou na mesma Zona para armas de Disparo). O primeiro alvo sofre dano completo; o segundo sofre apenas o dado da arma (sem somar atributo). Nenhum alvo atingido pode realizar Ataques de Oportunidade contra você até o início do seu próximo turno.',
    },
    fragilidade: {
      nome: 'Ângulos Abertos',
      texto: 'Faltam linhas especializadas para duelos técnicos. Contra um único inimigo isolado (sem outros adversários em até Zona Curta), você não recebe nenhum benefício desta Doutrina.',
    },
    refinamento: {
      nome: 'Quebra de Formação',
      texto: 'Ao obter Fluidez na Varredura de Contenção, você pode forçar um dos alvos atingidos a realizar um teste de Força (ND 15) ou sofrer Desarmado ou Empurrado (1 Zona para trás).',
    },
  },
  {
    id: 'fio', nome: 'Doutrina do Fio',
    principio: {
      nome: 'Linha de Duelo',
      texto: 'Quando apenas um inimigo estiver engajado com você (sem outros adversários em Zona Adjacente), você recebe +1 nas rolagens de ataque e +1 em Aparar contra esse alvo.',
    },
    manobra: {
      nome: 'Toque Cirúrgico', custo: '+1 FA no Ataque', recarga: '2 Turnos',
      texto: 'Desfere um golpe milimétrico em uma brecha da defesa adversária. Se acertar com Fluidez, o ataque ignora 2 pontos de RD (não acumula com outras fontes; vale o maior valor) ou causa +1d4 de dano extra contra Barreira Mágica, e aplica a condição Exposto até o fim da rodada.',
    },
    fragilidade: {
      nome: 'Guarda Estreita',
      texto: 'Se dois ou mais inimigos atacarem você na mesma rodada, o seu Princípio é anulado imediatamente e você sofre -1 em Aparar contra todos os ataques subsequentes ao primeiro.',
    },
    refinamento: {
      nome: 'Desarme de Ritmo',
      texto: 'Uma vez por turno, ao vencer uma disputa de Aparar em combate 1v1, você quebra a postura do atacante: escolha impor -2 na próxima Reação dele contra você nesta rodada ou retirar 1 FA dele no próximo turno.',
    },
  },
  {
    id: 'egide', nome: 'Doutrina da Égide',
    principio: {
      nome: 'Ângulo Fechado',
      texto: 'Você pode usar a reação Aparar (Redirecionamento ou Força) também contra ataques de Disparo Mecânico ou Balístico vindos de até Zona Média (desviando a linha de tiro ou usando ângulos com sua arma ou escudo). Caso possua a proficiência Vigilância Soberana (Oficial de Comando) com arma balística de uma mão, você pode aplicar sua perícia Agilidade para Aparar esses disparos até Zona Média. Adicionalmente, se você não trocar de Zona durante o seu turno, recebe +1 em todas as Reações até o início do próximo turno.',
    },
    manobra: {
      nome: 'Muralha Paciente', custo: '1 FA', duracao: 'Até início do próximo turno', recarga: '2 Turnos',
      texto: 'Assume guarda fechada e econômica. Sua primeira reação de Aparar ou Esquivar até o início do próximo turno custa 0 FA, e qualquer inimigo que falhar em um ataque contra você — ou acertar gerando Atrito — sofre a condição Vulnerável até o fim da rodada.',
    },
    fragilidade: {
      nome: 'Inércia Defensiva',
      texto: 'Postura estritamente reativa. Se você realizar mais de uma ação de ataque durante o seu turno, perde imediatamente o bônus do Princípio até o início do próximo turno.',
    },
    refinamento: {
      nome: 'Resiliência da Muralha',
      texto: 'Sempre que obtiver Fluidez em uma reação defensiva bem-sucedida, você recupera 5 pontos de Barreira Mágica (caso possua) ou recebe a condição Difração contra o próximo dano sofrido até o fim da rodada.',
    },
  },
  {
    id: 'contrapeso', nome: 'Doutrina do Contrapeso',
    principio: {
      nome: 'Carga de Retorno',
      texto: 'Sempre que você aparar um ataque com sucesso ou absorver dano na sua Barreira Mágica ou Cobertura, acumula Impulso até o fim do seu próximo turno: seu próximo ataque contra aquele agressor recebe +1 no acerto e impõe -2 na reação Aparar dele.',
    },
    manobra: {
      nome: 'Devolução Brutal', custo: 'Conforme efeito', recarga: '2 Turnos',
      texto: 'Escolha o efeito conforme o mecanismo da arma empunhada: Quebra de Guarda (Corpo-a-Corpo | Custo: +1 FA no ataque): Descarrega peso total no golpe; se acertar, causa +1d4 extra contra Barreiras Mágicas e força um teste de Força (ND 15) ou aplica Empurrado (1 Zona para trás). Fogo de Resposta (Disparo | Reação Global — Custo: 1 FA): Imediatamente após evitar um disparo vindo de até Zona Média (via Esquivar, Aparar ou Cobertura), dispara de volta contra o atirador sem penalidade de distância. (Nota: não pode ser ativada no mesmo golpe em que disparar outra reação de contra-ataque, como o refinamento Contragolpe.)',
    },
    fragilidade: {
      nome: 'Base Plantada',
      texto: 'Sua postura é pesada e ancorada no chão para absorver recuo e impacto; você sofre -1 em testes de Esquivar (Agilidade).',
    },
    refinamento: {
      nome: 'Impacto Esmagador',
      texto: 'Ao acertar um alvo com Impulso ativo obtendo Fluidez, o golpe ignora metade da Redução de Dano (RD) do traje do alvo (não acumula com outras fontes que ignoram RD; vale o maior valor).',
    },
  },
  {
    id: 'impulso', nome: 'Doutrina do Impulso',
    principio: {
      nome: 'Aceleração Cinética',
      texto: 'Reduz em 1 ponto a penalidade de Peso da sua arma na Iniciativa (Pesado passa a -1, Médio a 0, Leve a +1; máximo de +1). Mover-se durante uma ação de ataque não aciona Ataques de Oportunidade do alvo que você está atacando.',
    },
    manobra: {
      nome: 'Assalto em Trânsito', custo: '2 FA no Ataque', recarga: '2 Turnos',
      texto: 'Move-se até uma Zona Média (sem gasto adicional de FA por deslocamento) e realiza um ataque em qualquer ponto do trajeto, somando +1d4 de dano pelo impacto cinético do avanço.',
    },
    fragilidade: {
      nome: 'Dependência de Espaço',
      texto: 'Seu estilo exige fluxo contínuo. Em turnos nos quais você não trocar de Zona — ou enquanto estiver sob as condições Imobilizado ou Agarrado — você sofre -1 em todas as Reações.',
    },
    refinamento: {
      nome: 'Rebote Tático',
      texto: 'Uma vez por turno, ao acertar um ataque após ter trocado de Zona, você pode recuar imediatamente para uma Zona Adjacente livre ou assumir Cobertura (se disponível no cenário) como Ação Livre.',
    },
  },
  {
    id: 'sintese', nome: 'Doutrina da Síntese',
    principio: {
      nome: 'Fluxo Contínuo',
      texto: 'Sempre que você utilizar um Traço (Ordem, Ruína ou Adrenalina) ou uma Diretriz de Drone e realizar um ataque com arma no mesmo turno, recebe +1 na rolagem da segunda ação. Alternar entre o Modo Principal e o Modo Secundário de uma arma com o módulo Transformação nunca exige teste nem quebra Concentração.',
    },
    manobra: {
      nome: 'Cadência Integrada', custo: '2 FA', recarga: '2 Turnos',
      texto: 'Executa 1 ataque com arma e 1 Traço (de custo 1 FA) ou 1 Diretriz de Drone em sequência contínua, recebendo o benefício conforme a combinação escolhida: Arma + Traço: Reduz em 1 ponto o gasto de recurso do Traço (mínimo 1 de Fonte de Poder ou Tensão; para Ruína, gera 1 ponto a menos de Corrupção, mínimo 1) e concede a condição Focado até o próximo turno. Arma + Diretriz de Drone: Não há desconto de recurso mágico, mas o ataque e a diretriz ocorrem em ritmo contínuo sob o mesmo comando e você recebe a condição Focado até o próximo turno (protegendo a Concentração do drone).',
    },
    fragilidade: {
      nome: 'Dependência Híbrida',
      texto: 'Sem picos puramente marciais. Em turnos nos quais você não ativar nenhum Traço, Diretriz de Drone ou módulo ativo de arma (como Anomalia ou Anticorrupção), não recebe nenhum benefício desta Doutrina.',
    },
    refinamento: {
      nome: 'Mente Blindada',
      texto: 'Enquanto mantiver um Traço ou Drone em Concentração, você pode usar Razão ou Instinto (no lugar de Físico/Precisão) para realizar Aparar, e trata o primeiro resultado de Atrito em testes de Concentração por cena como Fluidez.',
    },
  },
  {
    id: 'fratura', nome: 'Doutrina da Fratura',
    principio: {
      nome: 'Sobretensão',
      texto: 'Antes de rolar um ataque, você pode declarar Sobretensão: recebe Vantagem no acerto ou +1d4 no dano, mas entrega automaticamente 1 Fonte de Dissonância ao Guia Mestre e sofre -2 em todas as suas Reações até o início do próximo turno.',
    },
    manobra: {
      /* O livro (D_M_6) repete aqui o nome "Assalto em Trânsito", que também é a Manobra do Impulso. */
      nome: 'Assalto em Trânsito', custo: '2 FA', recarga: '2 Turnos',
      texto: 'Um ataque feroz e imprevisível que ignora bônus defensivos de Doutrinas e de Cobertura comum (não pesada) do alvo. Se o ataque acertar gerando Atrito, a violência da investida força o alvo a realizar um teste de Resistência Mental (ND 15) ou ficar Intimidado, e expande a margem de Axioma do seu próximo golpe nesta cena (um dado 10 e outro 9+).',
    },
    fragilidade: {
      nome: 'Espiral de Dissonância',
      texto: 'Seu estilo alimenta o caos ao redor. Sempre que você falhar em um ataque ou reação enquanto estiver nesta Doutrina, o Guia Mestre recebe +1 Fonte de Dissonância adicional e você sofre -1 em testes de Resistência Mental até o fim da rodada (aplicável inclusive a testes de Corrupção).',
    },
    refinamento: {
      nome: 'Instinto do Limiar',
      texto: 'Quando estiver no limiar — Barreira Mágica zerada, metade da Vida máxima ou menos, ou Corrupção/Tensão em 6 ou mais — a penalidade de Sobretensão nas Reações cai para -1 e seus golpes causam +1d4 extra contra alvos que já sofreram dano direto na Vida.',
    },
  },
];

export const doutrina = id => DOUTRINAS.find(d => d.id === id) || null;

/**
 * Escolas da versão anterior do livro (D_M_3 a D_M_5) → escola atual mais próxima.
 * Agitação: a redução de Peso na Iniciativa foi para o Impulso.
 * Serenidade: "não trocar de Zona dá +1 nas Reações" foi para a Égide.
 * Ardil: o Refinamento de limiar (Barreira zerada / metade da Vida) foi para a Fratura.
 */
export const DOUTRINAS_LEGADAS = { agitacao: 'impulso', serenidade: 'egide', ardil: 'fratura' };

/* ───────── Assinaturas dos oito perfis (D_M_6, pág. 31 do livro) ───────── */
export const ASSINATURAS = {
  'Lâmina': {
    foco: 'Pressão de corte & precisão letal', manobra: 'Corte de Abertura', custo: '+1 FA', recarga: '2 Turnos',
    efeito: 'Ao acertar a Vida, aplica +1 acúmulo de Sangramento mesmo sem Fluidez. Se parar na Barreira Mágica, o alvo fica Exposto até o fim da rodada.',
  },
  'Haste': {
    foco: 'Controle de distância & varredura', manobra: 'Varredura de Alcance', custo: '+2 FA', recarga: '2 Turnos',
    efeito: 'Ao acertar um alvo em Zona Curta ou Adjacente, força um teste de Força (ND 15) ou aplica Empurrado (1 Zona) e limita o deslocamento do alvo a no máximo 1 Zona no próximo turno dele.',
  },
  'Maça': {
    foco: 'Esmagamento & quebra de defesa', manobra: 'Quebra-Guarda', custo: '+1 FA', recarga: '2 Turnos',
    efeito: 'O peso do golpe impõe -2 na reação Aparar do alvo. Em acerto com Fluidez, aplica Desnorteado por 1 turno.',
  },
  'Punho': {
    foco: 'Pressão contínua em curta distância', manobra: 'Combinação Curta', custo: '+1 FA', recarga: '2 Turnos',
    efeito: 'Ao acertar um ataque em Zona Adjacente, pode imediatamente tentar Agarrar o alvo ou desferir um golpe secundário automático que causa 1d4 de dano de Impacto (sem somar atributo).',
  },
  'Flexível': {
    foco: 'Contorno de defesas e captura', manobra: 'Enlace', custo: '+1 FA', recarga: '2 Turnos',
    efeito: 'Seu ataque ignora bônus de Escudo. Em acerto, pode abdicar do dano para forçar um teste oposto (atributo de ataque vs Força ou Agilidade do alvo) para aplicar Desarmado ou puxar o alvo da Zona Curta para Adjacente.',
  },
  'Cano': {
    foco: 'Cadência, recuo & supressão', manobra: 'Rajada/Supressão', custo: '+1 FA e 2 Cargas extras', recarga: '2 Turnos',
    efeito: 'Escolha: (a) Duplo Disparo: +1d4 no dano, mas sofre -1 no acerto pelo recuo; ou (b) Supressão: sem causar dano, força o alvo no alcance a sofrer -2 em ataques e Concentração até o próximo turno dele, salvo se buscar Cobertura.',
  },
  'Arco': {
    foco: 'Tensão silenciosa & ponto vital', manobra: 'Tensão Crítica', custo: '+1 FA', recarga: '2 Turnos',
    efeito: 'O disparo ignora Cobertura comum e não revela sua posição automaticamente em falha de ataque furtivo se o alvo falhar em Percepção. Em Fluidez, a margem de Axioma expande para um dado 10 e outro 9+.',
  },
  'Defesa': {
    foco: 'Proteção de equipe & impacto', manobra: 'Muralha/Aríete', custo: '+1 FA', recarga: '2 Turnos',
    efeito: 'Escolha: (a) Interceptar (Reação): realiza Aparar no lugar de um aliado em Zona Adjacente; ou (b) Aríete: ao acertar um ataque de escudo após mover-se para Zona Adjacente, o alvo faz teste de Força (ND 15) ou fica Vulnerável e Empurrado.',
  },
};
export const PERFIS = Object.keys(ASSINATURAS);

/* ───────── Descrição estruturada da arma ───────── */
const CLASSE_POR_NOME = {
  'pequena': 'peq', 'uma mão': 'uma', 'média': 'uma', 'media': 'uma',
  'duas mãos': 'duas', 'grande': 'duas', 'escudo': 'esc',
};
const MEC_POR_NOME = { 'corpo-a-corpo': 'cac', 'disparo mecânico': 'mec', 'disparo balístico': 'bal' };
const MEC_DO_PERFIL = { 'Cano': 'bal', 'Arco': 'mec' };
export const CLASSES = { peq: 'Pequena', uma: 'Uma Mão / Média', duas: 'Duas Mãos / Grande', esc: 'Escudo' };
export const TIPOS_DANO = ['Cortante', 'Perfurante', 'Impacto', 'Balístico'];

/**
 * Lê perfil, classe, mecanismo, tipo de dano e o módulo Alcance de um item do Arsenal.
 * Usa os campos salvos pela Forja (profile, weaponClass, mechanism, damageType) e,
 * para armas antigas da Forja, o texto da descrição ("Duas Mãos · Lâmina · Corpo-a-corpo · Cortante.").
 * Campos desconhecidos ficam null.
 */
export function descreverArma(item = {}) {
  const w = {
    perfil: PERFIS.includes(item.profile) ? item.profile : null,
    classe: CLASSES[item.weaponClass] ? item.weaponClass : null,
    mec:    ['cac', 'mec', 'bal'].includes(item.mechanism) ? item.mechanism : null,
    tipo:   TIPOS_DANO.includes(item.damageType) ? item.damageType : null,
  };
  const partes = String(item.description || '').split('.')[0].split('·').map(s => s.trim());
  if (partes.length >= 4) {
    const [cl, pf, mc, tp] = partes;
    if (!w.classe && CLASSE_POR_NOME[cl.toLowerCase()]) w.classe = CLASSE_POR_NOME[cl.toLowerCase()];
    if (!w.perfil && PERFIS.includes(pf)) w.perfil = pf;
    if (!w.mec && MEC_POR_NOME[mc.toLowerCase()]) w.mec = MEC_POR_NOME[mc.toLowerCase()];
    if (!w.tipo && TIPOS_DANO.includes(tp)) w.tipo = tp;
  }
  if (!w.mec && w.perfil) w.mec = MEC_DO_PERFIL[w.perfil] || 'cac';
  if (!w.classe && w.perfil === 'Defesa') w.classe = 'esc';
  w.alcance = /\bAlcance\b(?!\s+(Médio|Longo))/i.test(item.modules || '');
  return w;
}

/* ───────── Proficiência de arma de cada Forma (D_M_4, pág. 22–24) ─────────
   Cada Forma nomeia os Perfis em que é proficiente (D_M_5). Todos os oito
   Perfis são cobertos por ao menos uma Forma. */
const porPerfil = (...perfis) => ({ perfis, armas: `Perfis ${perfis.join(' e ')}`, ok: w => perfis.includes(w.perfil) });

export const PROFICIENCIA_FORMA = {
  'Vanguarda Operacional':  porPerfil('Defesa', 'Lâmina'),   // Baluarte Tático (Defesas & Espadas)
  'Purificador Clínico':    porPerfil('Punho', 'Haste'),     // Anatomia Prática (Punhos & Hastes)
  'Batedor de Perímetro':   porPerfil('Haste', 'Arco'),      // Olhos de Rapina (Hastes & Arcos)
  'Sapeador Industrial':    porPerfil('Maça', 'Defesa'),     // Força Bruta (Maças & Defesas)
  'Oficial de Comando':     porPerfil('Cano'),               // Vigilância Soberana (Canos)
  'Espectro Operacional':   porPerfil('Lâmina', 'Flexível'), // Predador Invisível (Lâminas & Flexíveis)
  'Engenheiro de Sistemas': porPerfil('Cano'),               // Interfaces Integradas (Canos)
};

/* ───────── Bônus de dano do tipo físico (pág. 50–51) ─────────
   "Insira o dano adicional do tipo físico — Balístico, Cortante, Impacto e
   Perfurante — se tiver Proficiência na arma." */
export const BONUS_TIPO_DANO = { Cortante: 1, Impacto: 1, Perfurante: 1, 'Balístico': 1 };

/** +1 do tipo de dano quando a arma é proficiente (Proficiência da Forma comprada). */
export function bonusDeProficiencia(agente, item) {
  const w = descreverArma(item);
  if (!w.tipo || !BONUS_TIPO_DANO[w.tipo]) return null;
  const formas = formasProficientes(agente, item);
  return formas.length ? { valor: BONUS_TIPO_DANO[w.tipo], tipo: w.tipo, formas } : null;
}

/* ───────── Estado derivado do histórico de compras (devLog) ───────── */

/** Doutrinas adquiridas, na ordem de compra: [{ id, entrada, refinada }]. */
export function doutrinasAdquiridas(agente) {
  const log = agente.devLog || [];
  return log.filter(e => e.tipo === 'doutrina' && doutrina(e.doutrinaId)).map(e => ({
    id: e.doutrinaId, entrada: e.id,
    refinada: log.some(r => r.tipo === 'refDoutrina' && r.doutrinaId === e.doutrinaId),
  }));
}

/** Doutrina ativa (objeto), só se o personagem a possuir. */
export function doutrinaAtiva(agente) {
  const id = agente.doutrinaAtiva;
  if (!id || !doutrinasAdquiridas(agente).some(d => d.id === id)) return null;
  return doutrina(id);
}

/** A Doutrina está ativa e com o Refinamento comprado? */
export function refinoValendo(agente, id) {
  const tem = doutrinasAdquiridas(agente).find(d => d.id === id);
  if (!tem?.refinada) return false;
  return REFINO_EXIGE_DOUTRINA_ATIVA ? agente.doutrinaAtiva === id : true;
}

/** Próxima Doutrina que pode ser adquirida: posição, custo, PD exigido e se está liberada. */
export function proximaDoutrina(agente) {
  const n = doutrinasAdquiridas(agente).length;
  if (n >= DOUTRINAS_MAX) return { posicao: null, ok: false, motivo: `Máximo de ${DOUTRINAS_MAX} Doutrinas` };
  const posicao = n + 1;
  const custo   = posicao === 1 ? CUSTO_PRIMEIRA_DOUTRINA : CUSTO_SEGUNDA_DOUTRINA;
  const liberaEm = posicao === 1 ? DOUTRINA_PRIMEIRA_PD : DOUTRINA_SEGUNDA_PD;
  return { posicao, custo, liberaEm };
}

/** PD acumulado mínimo para manter o que já foi adquirido (marcos das Doutrinas). */
export function pdMinimoDoutrinas(agente) {
  const n = doutrinasAdquiridas(agente).length;
  return n >= 2 ? DOUTRINA_SEGUNDA_PD : n >= 1 ? DOUTRINA_PRIMEIRA_PD : 0;
}

/** Formas da ficha que podem receber Proficiência/Refinamento agora. */
export function formasElegiveis(agente) {
  const out = [];
  if (agente.formaPrimaria && PROFICIENCIA_FORMA[agente.formaPrimaria]) {
    out.push({ forma: agente.formaPrimaria, posicao: 'primaria', liberada: true });
  }
  if (agente.formaSecundaria && PROFICIENCIA_FORMA[agente.formaSecundaria] && agente.formaSecundaria !== agente.formaPrimaria) {
    out.push({ forma: agente.formaSecundaria, posicao: 'secundaria', liberada: (agente.devDesenvolvimento || 0) >= SEGUNDA_FORMA_PD });
  }
  return out;
}

/** A Forma (atualmente escolhida na ficha) teve a Proficiência comprada? */
export function temProficienciaDaForma(agente, forma) {
  const atuais = [agente.formaPrimaria, agente.formaSecundaria].filter(Boolean);
  return atuais.includes(forma) && (agente.devLog || []).some(e => e.tipo === 'formaProf' && e.forma === forma);
}

export function temRefinoDaForma(agente, forma) {
  return (agente.devLog || []).some(e => e.tipo === 'formaRef' && e.forma === forma);
}

/** Formas com Proficiência comprada que cobrem esta arma. */
export function formasProficientes(agente, item) {
  const w = descreverArma(item);
  return [agente.formaPrimaria, agente.formaSecundaria]
    .filter((f, i, arr) => f && arr.indexOf(f) === i)
    .filter(f => temProficienciaDaForma(agente, f) && PROFICIENCIA_FORMA[f]?.ok(w));
}

/* ───────── Familiaridade de Perfil Extra (D_M_6, pág. 14 e 31) ─────────
   1 PD por perfil: libera a Assinatura daquele perfil mesmo sem a
   Proficiência da Forma. Não dá o +1 de dano do tipo (isso é da Proficiência). */
export const CUSTO_FAMILIARIDADE = 1;

/** Perfis com Familiaridade comprada. */
export function perfisFamiliares(agente) {
  return [...new Set((agente.devLog || []).filter(e => e.tipo === 'familiaridade' && PERFIS.includes(e.perfil)).map(e => e.perfil))];
}

/** Perfis cobertos pela Proficiência (comprada) das Formas atuais. */
export function perfisDasFormas(agente) {
  const out = new Set();
  [agente.formaPrimaria, agente.formaSecundaria].forEach(f => {
    if (f && temProficienciaDaForma(agente, f)) (PROFICIENCIA_FORMA[f]?.perfis || []).forEach(p => out.add(p));
  });
  return [...out];
}

/**
 * Limiar (Refinamento da Fratura — Instinto do Limiar): Barreira Mágica zerada,
 * metade da Vida máxima ou menos, ou Corrupção/Tensão em 6 ou mais.
 * "Barreira zerada" só conta para quem possui Barreira (Adrenalina não possui).
 */
export function noLimiar(agente) {
  const bmMax = ((agente.attrs?.raz || 0) + (agente.attrs?.ins || 0)) * 5;
  const temBarreira = agente.charType !== 'adrenalina' && bmMax > 0;
  if (temBarreira && (agente.bmCur || 0) <= 0) return true;
  if ((agente.vidaMax || 0) > 0 && (agente.vidaCur || 0) <= (agente.vidaMax || 0) / 2) return true;
  if ((agente.charType === 'ruina' || agente.charType === 'adrenalina') && (agente.fonteCur || 0) >= 6) return true;
  return false;
}

export function instintoDoLimiar(agente) {
  return refinoValendo(agente, 'fratura') && noLimiar(agente);
}

/**
 * Assinatura de uma arma do Arsenal e se pode ser usada agora.
 * { perfil, assinatura, liberada, via: 'forma' | 'familiaridade' | null, formas, motivo, arma }
 */
export function assinaturaDaArma(agente, item) {
  const arma = descreverArma(item);
  if (!arma.perfil) {
    return { perfil: null, assinatura: null, liberada: false, via: null, formas: [], arma,
             motivo: 'Informe o Perfil da arma para descobrir a Assinatura.' };
  }
  const assinatura = ASSINATURAS[arma.perfil];
  const formas = formasProficientes(agente, item);
  if (formas.length) return { perfil: arma.perfil, assinatura, liberada: true, via: 'forma', formas, arma, motivo: '' };
  if (perfisFamiliares(agente).includes(arma.perfil)) {
    return { perfil: arma.perfil, assinatura, liberada: true, via: 'familiaridade', formas, arma, motivo: '' };
  }
  const algumaProf = [agente.formaPrimaria, agente.formaSecundaria].some(f => f && temProficienciaDaForma(agente, f));
  const motivo = !agente.formaPrimaria
    ? `Escolha a Forma na aba ID e compre a Proficiência dela, ou compre Familiaridade com ${arma.perfil} (1 PD).`
    : !algumaProf
      ? `Compre a Proficiência da sua Forma ou a Familiaridade com ${arma.perfil} (1 PD cada, cartão Desenvolvimento).`
      : `Suas Formas não cobrem ${arma.perfil}. Compre a Familiaridade de Perfil Extra (1 PD, cartão Desenvolvimento).`;
  return { perfil: arma.perfil, assinatura, liberada: false, via: null, formas, arma, motivo };
}

/** Peso na Iniciativa com a Doutrina do Impulso ativa: reduz a penalidade em 1, máximo +1. */
export function pesoNaIniciativa(agente, peso) {
  if (agente?.doutrinaAtiva === 'impulso' && doutrinaAtiva(agente)) return Math.min(1, peso + 1);
  return peso;
}

/** Converte as escolas antigas (Agitação, Serenidade, Ardil) no histórico e na Doutrina ativa. */
export function migrarDoutrinasLegadas(agente) {
  let mudou = false;
  (agente.devLog || []).forEach(e => {
    if ((e?.tipo === 'doutrina' || e?.tipo === 'refDoutrina') && DOUTRINAS_LEGADAS[e.doutrinaId]) {
      e.doutrinaOriginal = e.doutrinaId;
      e.doutrinaId = DOUTRINAS_LEGADAS[e.doutrinaId];
      mudou = true;
    }
  });
  if (DOUTRINAS_LEGADAS[agente.doutrinaAtiva]) { agente.doutrinaAtiva = DOUTRINAS_LEGADAS[agente.doutrinaAtiva]; mudou = true; }
  return mudou;
}
