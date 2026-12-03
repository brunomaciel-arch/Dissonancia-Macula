/* ══════════════════════════════════════════════════════
   DOUTRINAS DE COMBATE E ASSINATURAS DE PERFIL
   Livro D_M_3: pág. 28–29 (Doutrinas e Assinaturas), pág. 14 (gasto de PD),
   pág. 16 (Doutrina Inicial), pág. 48 (Trocar/Ativar Doutrina), pág. 50 (Progressão)
   e pág. 22–24 (Proficiência das Formas, por Perfil de arma — D_M_5).
   Funções puras: sem DOM e sem estado global.
══════════════════════════════════════════════════════ */

/* ───────── Regras de aquisição ───────── */
export const DOUTRINAS_MAX          = 2;    // "Apenas DUAS doutrinas podem ser desbloqueadas"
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

/* ───────── As três escolas (pág. 28–29) ───────── */
export const DOUTRINAS = [
  {
    id: 'agitacao', nome: 'Doutrina da Agitação',
    foco: 'Focada em encerrar o confronto antes mesmo do adversário reagir.',
    principio: {
      nome: 'Aposta de Ruptura',
      texto: 'Reduz a penalidade de Peso da sua arma na Iniciativa em 1 ponto (armas Pesadas passam a -1, Médias a 0, Leves a +1, máximo de +1). Antes de rolar um ataque, você pode declarar Comprometimento: recebe +2 no acerto ou +1d4 no dano, mas sofre -2 em todas as Reações até o início do seu próximo turno.',
    },
    manobra: {
      nome: 'Investida Relâmpago', custo: '2 FA', recarga: '2 Turnos', ataque: true,
      texto: 'Move-se até uma Zona Curta em linha reta em direção ao alvo (ou ajusta a mira sem se mover, para armas de disparo) e realiza um ataque. Se obtiver Fluidez, o golpe é veloz demais para ser bloqueado: o alvo não pode usar a reação Aparar (apenas Esquivar) e, se acertar uma Barreira Mágica, causa +1d4 de dano extra.',
    },
    refinamento: {
      nome: 'Primeira Linha',
      texto: 'Na primeira rodada de combate, se você agir antes do alvo escolhido, trata o seu primeiro resultado de Atrito em um ataque contra ele como Fluidez (não gera Fonte de Dissonância para o Mestre e concede o +1 FA normalmente).',
    },
  },
  {
    id: 'serenidade', nome: 'Doutrina da Serenidade',
    foco: 'Baseada na economia de movimento e anulação da força adversária.',
    principio: {
      nome: 'Centro Imóvel',
      texto: 'Se você não trocar de Zona durante o seu turno, recebe +1 em testes de Aparar e Esquivar até o início do próximo turno. Sempre que obtiver Fluidez em uma reação defensiva bem-sucedida, o atacante sofre a condição Vulnerável até o fim do seu próximo turno.',
    },
    manobra: {
      nome: 'Fluxo Reverso', custo: '1 FA em Reação (Reação Global)', recarga: '2 Turnos', ataque: true,
      texto: 'Imediatamente após evitar um ataque de um inimigo que esteja dentro do alcance da sua arma, você desfere um contra-ataque direto. Realize uma rolagem de ataque comum; o alvo sofre -2 na própria Reação contra este golpe.',
    },
    refinamento: {
      nome: 'Leitura de Padrão',
      texto: 'Sempre que declarar uma Ação Retida cujo gatilho seja a ação ou movimento de um inimigo, você realiza o teste da ação retida com Vantagem.',
    },
  },
  {
    id: 'ardil', nome: 'Doutrina do Ardil',
    foco: 'Ensinada na mistura de combate sujo, leitura de terreno e trocas de distância.',
    principio: {
      nome: 'Caos Controlado',
      texto: 'Você ignora desvantagens causadas por atacar estando caído, em terreno difícil ou com armas improvisadas. Uma vez por turno, ao obter Atrito em um ataque bem-sucedido, o Guia Mestre recebe a Fonte de Dissonância normalmente, mas você aproveita a bagunça do golpe para se mover até uma Zona Adjacente sem acionar Ataques de Oportunidade.',
    },
    manobra: {
      nome: 'Finta Suja', custo: '1 FA', recarga: '2 Turnos', ataque: false,
      texto: 'Usa qualquer mudança ou meio de distração para quebrar o ritmo do oponente. Faça um teste de Engano ou Prestidigitação contra Intuição ou Percepção do alvo em até Zona Curta. Em sucesso, o alvo sofre Desvantagem na próxima Reação contra você nesta rodada, e você pode sacar/trocar uma arma ou usar um Consumível como Ação Livre.',
    },
    refinamento: {
      nome: 'Instinto de Sobrevivência',
      texto: 'Sempre que sua Barreira Mágica estiver zerada (ou quando estiver abaixo da metade da Vida máxima, caso não possua Barreira), você recebe +1 em rolagens de ataque e reação, e pode executar a Assinatura de Perfil de qualquer arma que empunhar, mesmo sem proficiência.',
    },
  },
];

export const doutrina = id => DOUTRINAS.find(d => d.id === id) || null;

/* ───────── Assinaturas dos oito perfis (pág. 29) ───────── */
export const ASSINATURAS = {
  'Lâmina': {
    foco: 'Pressão de corte & precisão letal', manobra: 'Corte de Abertura', custo: '+1 FA', recarga: '2 Turnos',
    efeito: 'Ao acertar a Vida, aplica +1 acúmulo de Sangramento mesmo sem Fluidez. Se parar na Barreira Mágica, o alvo fica Exposto até o fim da rodada.',
  },
  'Haste': {
    foco: 'Controle de distância & varredura', manobra: 'Varredura de Alcance', custo: '+2 FA', recarga: '2 Turnos',
    efeito: 'Realiza uma única rolagem de ataque contra até dois alvos em até Zona Curta, ou foca em um alvo para forçar um teste de Força (ND 15) ou aplicar Empurrado.',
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
    efeito: 'O disparo ignora Cobertura comum e não revela sua posição automaticamente em falha de ataque furtivo se o alvo falhar em Percepção. Em Fluidez, o intervalo de Axioma expande para um dado 10 e outro 9.',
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

/**
 * Refinamento do Ardil — Instinto de Sobrevivência: Barreira zerada, ou Vida abaixo
 * da metade para quem não possui Barreira (Adrenalina, ou Barreira máxima 0).
 */
export function instintoDeSobrevivencia(agente) {
  if (!refinoValendo(agente, 'ardil')) return false;
  const bmMax = ((agente.attrs?.raz || 0) + (agente.attrs?.ins || 0)) * 5;
  const temBarreira = agente.charType !== 'adrenalina' && bmMax > 0;
  if (temBarreira) return (agente.bmCur || 0) <= 0;
  return (agente.vidaCur || 0) < (agente.vidaMax || 0) / 2;
}

/**
 * Assinatura de uma arma do Arsenal e se pode ser usada agora.
 * { perfil, assinatura, liberada, via: 'forma' | 'instinto' | null, formas, motivo, arma }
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
  if (instintoDeSobrevivencia(agente)) {
    return { perfil: arma.perfil, assinatura, liberada: true, via: 'instinto', formas, arma, motivo: '' };
  }
  const semProf = [agente.formaPrimaria, agente.formaSecundaria].filter(f => f && !temProficienciaDaForma(agente, f));
  const motivo = !agente.formaPrimaria
    ? 'Escolha a Forma na aba ID e compre a Proficiência dela (1 PD).'
    : semProf.length && ![agente.formaPrimaria, agente.formaSecundaria].some(f => f && temProficienciaDaForma(agente, f))
      ? 'Compre a Proficiência da sua Forma (1 PD, cartão Desenvolvimento).'
      : 'Arma não proficiente para as suas Formas.';
  return { perfil: arma.perfil, assinatura, liberada: false, via: null, formas, arma, motivo };
}

/** Peso na Iniciativa com a Doutrina da Agitação ativa: reduz a penalidade em 1, máximo +1. */
export function pesoNaIniciativa(agente, peso) {
  if (agente?.doutrinaAtiva === 'agitacao' && doutrinaAtiva(agente)) return Math.min(1, peso + 1);
  return peso;
}
