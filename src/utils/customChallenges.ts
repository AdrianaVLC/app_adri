import { COMPONENT_MAP, COMPUTER_COMPONENTS } from '../data/computerComponents';
import {
  ComputerComponentId,
  CustomChallenge,
  CustomChallengeQuestion,
  CustomQuestionType,
  DifficultyLevel,
} from '../types/lab';

const STORAGE_KEY = 'lab_informatica_custom_challenges_v1';

export const LEVEL_LABELS: Record<DifficultyLevel, string> = {
  apoio: 'Apoio',
  base: 'Base',
  aprofundamento: 'Aprofundamento',
};

export const LEVEL_DESCRIPTIONS: Record<DifficultyLevel, string> = {
  apoio: 'Identificação visual dos componentes principais com enunciados diretos.',
  base: 'Identificação e funções com possibilidade de nota simples e pista de ajuda.',
  aprofundamento: 'Questões mais exigentes sobre funções e ligações, sem pistas imediatas.',
};

export const QUESTION_TYPE_LABELS: Record<CustomQuestionType, string> = {
  multiple_choice: 'Escolha múltipla',
  true_false: 'Verdadeiro ou falso',
  diagram_click: 'Identificação no diagrama',
  image_choice: 'Identificação pela imagem',
  fill_blank: 'Preenchimento de espaços',
};

export function loadCustomChallenges(): CustomChallenge[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveCustomChallenges(challenges: CustomChallenge[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(challenges));
  } catch {
    // Ignorar falha de armazenamento caso o navegador bloqueie localStorage
  }
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultOptionsForComponent(
  targetId: ComputerComponentId,
): { id: string; label: string }[] {
  const target = COMPONENT_MAP[targetId];
  const distractors = COMPUTER_COMPONENTS.filter((c) => c.id !== targetId).slice(0, 3);
  return [
    { id: target.id, label: target.name },
    ...distractors.map((d) => ({ id: d.id, label: d.name })),
  ];
}

export function createBlankQuestion(
  index: number,
  level: DifficultyLevel,
  type: CustomQuestionType = 'multiple_choice',
): CustomChallengeQuestion {
  const component = COMPUTER_COMPONENTS[index % COMPUTER_COMPONENTS.length];
  const base: CustomChallengeQuestion = {
    id: createId(`q${index + 1}`),
    type,
    prompt: '',
    targetComponentId: component.id,
    simpleContext: level === 'base' ? '' : undefined,
    clue: level === 'aprofundamento' ? undefined : '',
    feedbackCorrect: '',
    feedbackIncorrect: '',
  };

  if (type === 'multiple_choice') {
    return {
      ...base,
      options: [
        { id: 'opt-1', label: '' },
        { id: 'opt-2', label: '' },
        { id: 'opt-3', label: '' },
        { id: 'opt-4', label: '' },
      ],
      correctOptionId: 'opt-1',
    };
  }

  if (type === 'true_false') {
    return {
      ...base,
      options: [
        { id: 'true', label: 'Verdadeiro' },
        { id: 'false', label: 'Falso' },
      ],
      correctOptionId: 'true',
    };
  }

  if (type === 'image_choice') {
    return {
      ...base,
      prompt: 'Observa a imagem do componente. Como se chama esta peça?',
      options: createDefaultOptionsForComponent(component.id),
      correctOptionId: component.id,
    };
  }

  if (type === 'diagram_click') {
    return {
      ...base,
      prompt: `No diagrama do computador, clica diretamente em: ${component.shortName}.`,
    };
  }

  // fill_blank
  return {
    ...base,
    prompt: 'Completa a frase com o termo correto.',
    sentenceBefore: 'O componente responsável por esta função é ',
    sentenceAfter: '.',
    correctWord: component.shortName,
    wordBank: [
      component.shortName,
      ...COMPUTER_COMPONENTS.filter((c) => c.id !== component.id)
        .slice(0, 3)
        .map((c) => c.shortName),
    ],
  };
}

export function convertQuestionType(
  question: CustomChallengeQuestion,
  nextType: CustomQuestionType,
  level: DifficultyLevel,
): CustomChallengeQuestion {
  if (question.type === nextType) return question;
  const fresh = createBlankQuestion(0, level, nextType);
  const comp = COMPONENT_MAP[question.targetComponentId];

  if (nextType === 'image_choice') {
    return {
      ...fresh,
      id: question.id,
      targetComponentId: question.targetComponentId,
      prompt:
        question.prompt.trim() ||
        'Observa a imagem do componente (sem legenda). Qual é o seu nome?',
      options: createDefaultOptionsForComponent(question.targetComponentId),
      correctOptionId: question.targetComponentId,
      simpleContext: question.simpleContext,
      clue: question.clue,
      feedbackCorrect: question.feedbackCorrect,
      feedbackIncorrect: question.feedbackIncorrect,
    };
  }

  if (nextType === 'diagram_click') {
    return {
      ...fresh,
      id: question.id,
      targetComponentId: question.targetComponentId,
      prompt:
        question.prompt.trim() ||
        `Clica diretamente no diagrama onde se encontra o componente: ${comp.shortName}.`,
      simpleContext: question.simpleContext,
      clue: question.clue,
      feedbackCorrect: question.feedbackCorrect,
      feedbackIncorrect: question.feedbackIncorrect,
    };
  }

  if (nextType === 'true_false') {
    return {
      ...fresh,
      id: question.id,
      targetComponentId: question.targetComponentId,
      prompt: question.prompt,
      simpleContext: question.simpleContext,
      clue: question.clue,
      feedbackCorrect: question.feedbackCorrect,
      feedbackIncorrect: question.feedbackIncorrect,
    };
  }

  if (nextType === 'fill_blank') {
    return {
      ...fresh,
      id: question.id,
      targetComponentId: question.targetComponentId,
      prompt: question.prompt.trim() || 'Completa a frase com o termo correto.',
      simpleContext: question.simpleContext,
      clue: question.clue,
      feedbackCorrect: question.feedbackCorrect,
      feedbackIncorrect: question.feedbackIncorrect,
    };
  }

  return {
    ...fresh,
    id: question.id,
    targetComponentId: question.targetComponentId,
    prompt: question.prompt,
    simpleContext: question.simpleContext,
    clue: question.clue,
    feedbackCorrect: question.feedbackCorrect,
    feedbackIncorrect: question.feedbackIncorrect,
  };
}

interface QuestionTemplate {
  type: CustomQuestionType;
  targetComponentId: ComputerComponentId;
  prompt: string;
  simpleContext?: string;
  clue?: string;
  options?: { id: string; label: string }[];
  correctOptionId?: string;
  sentenceBefore?: string;
  sentenceAfter?: string;
  correctWord?: string;
  wordBank?: string[];
  feedbackCorrect: string;
  feedbackIncorrect: string;
}

const SUGGESTION_TEMPLATES: Record<DifficultyLevel, QuestionTemplate[]> = {
  apoio: [
    {
      type: 'image_choice',
      targetComponentId: 'cpu',
      prompt: 'Observa a imagem do chip quadrado. Que componente está representado?',
      options: createDefaultOptionsForComponent('cpu'),
      correctOptionId: 'cpu',
      clue: 'É conhecido como o «cérebro» do computador.',
      feedbackCorrect: 'Muito bem! Este chip é o Processador (CPU).',
      feedbackIncorrect: 'Observa o formato quadrado com contactos metálicos: é o Processador (CPU).',
    },
    {
      type: 'diagram_click',
      targetComponentId: 'ram',
      prompt: 'No diagrama do computador, clica na Memória RAM.',
      clue: 'Procura as barras verticais compridas ao lado do processador.',
      feedbackCorrect: 'Correto! Encontraste a Memória RAM.',
      feedbackIncorrect: 'A Memória RAM está encaixada na vertical, logo à direita do processador.',
    },
    {
      type: 'true_false',
      targetComponentId: 'psu',
      prompt: 'A Fonte de Alimentação fornece energia elétrica segura a todos os componentes do computador.',
      options: [
        { id: 'true', label: 'Verdadeiro' },
        { id: 'false', label: 'Falso' },
      ],
      correctOptionId: 'true',
      feedbackCorrect: 'Verdadeiro! Sem energia elétrica da Fonte, nenhuma peça funciona.',
      feedbackIncorrect: 'A afirmação é verdadeira: a Fonte de Alimentação leva energia a toda a torre.',
    },
    {
      type: 'image_choice',
      targetComponentId: 'gpu',
      prompt: 'Observa esta placa comprida com duas ventoinhas. Qual é o seu nome?',
      options: createDefaultOptionsForComponent('gpu'),
      correctOptionId: 'gpu',
      clue: 'É a peça que envia as imagens para o monitor.',
      feedbackCorrect: 'Certo! É a Placa Gráfica (GPU).',
      feedbackIncorrect: 'Esta placa horizontal com duas ventoinhas é a Placa Gráfica (GPU).',
    },
    {
      type: 'fill_blank',
      targetComponentId: 'motherboard',
      prompt: 'Completa a frase com o nome do componente correto.',
      sentenceBefore: 'Todas as peças do interior da torre encaixam na ',
      sentenceAfter: '.',
      correctWord: 'Placa-Mãe',
      wordBank: ['Placa-Mãe', 'Ventoinha', 'Memória RAM', 'Fonte de Alimentação'],
      feedbackCorrect: 'Exato! A Placa-Mãe liga todas as peças entre si.',
      feedbackIncorrect: 'A grande placa onde tudo encaixa chama-se Placa-Mãe.',
    },
    {
      type: 'diagram_click',
      targetComponentId: 'cooling',
      prompt: 'Clica no Sistema de Arrefecimento dentro do diagrama do computador.',
      clue: 'Procura a ventoinha instalada na parte esquerda da torre.',
      feedbackCorrect: 'Excelente! Identificaste o Sistema de Arrefecimento.',
      feedbackIncorrect: 'Procura a ventoinha redonda no lado esquerdo da caixa.',
    },
    {
      type: 'multiple_choice',
      targetComponentId: 'storage',
      prompt: 'Qual destes componentes guarda as tuas fotografias e jogos mesmo quando desligas o computador?',
      options: [
        { id: 'a', label: 'Armazenamento (SSD / Disco)' },
        { id: 'b', label: 'Ventoinha' },
        { id: 'c', label: 'Fonte de Alimentação' },
        { id: 'd', label: 'Cabo do monitor' },
      ],
      correctOptionId: 'a',
      feedbackCorrect: 'Correto! O Armazenamento (SSD / Disco) guarda tudo de forma permanente.',
      feedbackIncorrect: 'Os ficheiros ficam guardados permanentemente no Armazenamento (SSD / Disco).',
    },
  ],
  base: [
    {
      type: 'multiple_choice',
      targetComponentId: 'ram',
      prompt: 'Quando abres vários programas ao mesmo tempo, qual é a memória que guarda esses dados temporariamente?',
      simpleContext: 'Esta memória é muito rápida, mas esvazia-se sempre que o computador é desligado.',
      clue: 'Lembra-te da analogia da secretária de trabalho.',
      options: [
        { id: 'a', label: 'Memória RAM' },
        { id: 'b', label: 'Disco SSD' },
        { id: 'c', label: 'Fonte de Alimentação' },
        { id: 'd', label: 'Sistema de Arrefecimento' },
      ],
      correctOptionId: 'a',
      feedbackCorrect: 'Correto! A Memória RAM guarda temporariamente os programas abertos.',
      feedbackIncorrect: 'Quem guarda os programas em uso de forma temporária é a Memória RAM.',
    },
    {
      type: 'diagram_click',
      targetComponentId: 'motherboard',
      prompt: 'Clica na grande placa eletrónica que interliga o processador, a RAM e a placa gráfica.',
      simpleContext: 'Sem esta placa principal, os restantes componentes não conseguem comunicar entre si.',
      clue: 'É a maior placa situada no fundo da torre.',
      feedbackCorrect: 'Muito bem! Identificaste a Placa-Mãe.',
      feedbackIncorrect: 'Clica na placa azul-escura maior por trás do processador e da RAM.',
    },
    {
      type: 'true_false',
      targetComponentId: 'storage',
      prompt: 'Os ficheiros guardados num Disco SSD apagam-se automaticamente sempre que desligas o computador da tomada.',
      simpleContext: 'O SSD funciona como memória permanente.',
      options: [
        { id: 'true', label: 'Verdadeiro' },
        { id: 'false', label: 'Falso' },
      ],
      correctOptionId: 'false',
      feedbackCorrect: 'Falso! O Disco SSD mantém os ficheiros guardados mesmo sem eletricidade.',
      feedbackIncorrect: 'É falso: quem se apaga ao desligar é a RAM, não o Disco SSD.',
    },
    {
      type: 'image_choice',
      targetComponentId: 'psu',
      prompt: 'Que componente está ilustrado e tem como função converter a eletricidade da tomada?',
      simpleContext: 'A corrente da parede é demasiado forte e precisa de ser adaptada para as peças eletrónicas.',
      clue: 'Tem uma ventoinha e vários cabos de alimentação.',
      options: createDefaultOptionsForComponent('psu'),
      correctOptionId: 'psu',
      feedbackCorrect: 'Certo! É a Fonte de Alimentação (PSU).',
      feedbackIncorrect: 'A caixa metálica com cabos de energia é a Fonte de Alimentação (PSU).',
    },
    {
      type: 'fill_blank',
      targetComponentId: 'cpu',
      prompt: 'Completa a frase sobre o funcionamento do computador.',
      simpleContext: 'Este componente lê as instruções de cada aplicação que abres.',
      sentenceBefore: 'O componente que executa os cálculos e coordena as tarefas é o ',
      sentenceAfter: '.',
      correctWord: 'Processador (CPU)',
      wordBank: ['Processador (CPU)', 'Disco SSD', 'Monitor', 'Sistema de Arrefecimento'],
      feedbackCorrect: 'Exato! O Processador (CPU) executa as instruções dos programas.',
      feedbackIncorrect: 'Quem realiza os cálculos e coordena as tarefas é o Processador (CPU).',
    },
    {
      type: 'diagram_click',
      targetComponentId: 'gpu',
      prompt: 'Um aluno quer ligar o monitor para jogar e editar vídeo. Clica no componente que processa as imagens.',
      simpleContext: 'Este componente transforma dados em gráficos e vídeos.',
      clue: 'Fica encaixado na horizontal abaixo do processador.',
      feedbackCorrect: 'Ótimo! A Placa Gráfica processa imagens e vídeos.',
      feedbackIncorrect: 'Procura a placa horizontal comprida com duas ventoinhas no centro.',
    },
    {
      type: 'multiple_choice',
      targetComponentId: 'cooling',
      prompt: 'Para que serve o dissipador metálico e a ventoinha junto ao processador?',
      simpleContext: 'Quando trabalha depressa, o processador liberta muito calor.',
      options: [
        { id: 'a', label: 'Para retirar o calor e evitar o sobreaquecimento' },
        { id: 'b', label: 'Para guardar fotografias de férias' },
        { id: 'c', label: 'Para melhorar o som das colunas' },
        { id: 'd', label: 'Para ligar o computador à rede Wi-Fi' },
      ],
      correctOptionId: 'a',
      feedbackCorrect: 'Correto! O arrefecimento protege os circuitos contra o excesso de calor.',
      feedbackIncorrect: 'O dissipador e a ventoinha servem para retirar o calor e proteger os circuitos.',
    },
  ],
  aprofundamento: [
    {
      type: 'multiple_choice',
      targetComponentId: 'ram',
      prompt: 'Porque é que o processador recorre à Memória RAM em vez de ler continuamente os dados diretamente do disco durante uma tarefa?',
      options: [
        { id: 'a', label: 'Porque a RAM oferece velocidades de acesso muito superiores para dados ativos' },
        { id: 'b', label: 'Porque a RAM guarda os dados permanentemente sem eletricidade' },
        { id: 'c', label: 'Porque o disco não consegue armazenar o sistema operativo' },
        { id: 'd', label: 'Porque a RAM substitui a placa gráfica nos cálculos 3D' },
      ],
      correctOptionId: 'a',
      feedbackCorrect: 'Excelente! A elevada velocidade da RAM evita atrasos no processamento.',
      feedbackIncorrect: 'A RAM distingue-se pela rapidez de acesso aos dados dos programas abertos.',
    },
    {
      type: 'true_false',
      targetComponentId: 'psu',
      prompt: 'A Fonte de Alimentação envia diretamente os 230 V da tomada da parede para os circuitos do processador sem qualquer conversão.',
      options: [
        { id: 'true', label: 'Verdadeiro' },
        { id: 'false', label: 'Falso' },
      ],
      correctOptionId: 'false',
      feedbackCorrect: 'Falso! A Fonte de Alimentação converte a corrente alternada em tensões contínuas baixas e seguras.',
      feedbackIncorrect: 'É falso: a Fonte transforma a tensão da tomada para valores seguros para a eletrónica.',
    },
    {
      type: 'diagram_click',
      targetComponentId: 'storage',
      prompt: 'Identifica no diagrama o componente de memória não volátil onde reside o sistema operativo.',
      feedbackCorrect: 'Correto! O Disco SSD é o armazenamento não volátil.',
      feedbackIncorrect: 'A memória não volátil (SSD) encontra-se na baía direita da torre.',
    },
    {
      type: 'fill_blank',
      targetComponentId: 'ram',
      prompt: 'Completa a afirmação técnica com o termo adequado.',
      sentenceBefore: 'A Memória RAM é classificada como memória ',
      sentenceAfter: ' porque perde o seu conteúdo na ausência de energia elétrica.',
      correctWord: 'volátil',
      wordBank: ['volátil', 'permanente', 'ótica', 'térmica'],
      feedbackCorrect: 'Exato! «Volátil» significa que os dados dependem de alimentação elétrica contínua.',
      feedbackIncorrect: 'Em informática, uma memória que apaga os dados ao desligar designa-se por volátil.',
    },
    {
      type: 'multiple_choice',
      targetComponentId: 'motherboard',
      prompt: 'Se um módulo de Memória RAM estiver mal encaixado, porque falha o arranque do computador?',
      options: [
        { id: 'a', label: 'Porque a Placa-Mãe não consegue estabelecer a ligação elétrica entre o CPU e a RAM' },
        { id: 'b', label: 'Porque a ventoinha deixa de rodar por falta de ficheiros' },
        { id: 'c', label: 'Porque o Disco SSD apaga o sistema operativo' },
        { id: 'd', label: 'Porque o monitor consome toda a energia da fonte' },
      ],
      correctOptionId: 'a',
      feedbackCorrect: 'Muito bem! A Placa-Mãe assegura a comunicação física entre o CPU e a RAM.',
      feedbackIncorrect: 'O encaixe perfeito na Placa-Mãe é indispensável para o CPU comunicar com a RAM.',
    },
    {
      type: 'diagram_click',
      targetComponentId: 'cpu',
      prompt: 'Seleciona no diagrama a unidade central que interpreta instruções e coordena operações.',
      feedbackCorrect: 'Correto! O Processador (CPU) está no socket central da Placa-Mãe.',
      feedbackIncorrect: 'O Processador (CPU) ocupa o socket quadrado no centro da Placa-Mãe.',
    },
    {
      type: 'image_choice',
      targetComponentId: 'cooling',
      prompt: 'Analisa a ilustração. Que papel técnico desempenha este conjunto na estabilidade do sistema?',
      options: [
        { id: 'cooling', label: 'Dissipar calor para impedir danos térmicos e perda de desempenho' },
        { id: 'psu', label: 'Regular a tensão elétrica vinda da tomada' },
        { id: 'storage', label: 'Guardar cópias de segurança do sistema operativo' },
        { id: 'motherboard', label: 'Interligar os barramentos PCIe e os módulos de memória' },
      ],
      correctOptionId: 'cooling',
      feedbackCorrect: 'Exato! O arrefecimento dissipa o calor gerado pelo trabalho intenso dos circuitos.',
      feedbackIncorrect: 'Este conjunto dissipa calor para proteger o processador contra sobreaquecimento.',
    },
  ],
};

export function generateSuggestedQuestions(
  level: DifficultyLevel,
  count: number,
): CustomChallengeQuestion[] {
  const pool = SUGGESTION_TEMPLATES[level];
  const result: CustomChallengeQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const tpl = pool[i % pool.length];
    result.push({
      id: createId(`q${i + 1}`),
      type: tpl.type,
      prompt: tpl.prompt,
      targetComponentId: tpl.targetComponentId,
      simpleContext: tpl.simpleContext,
      clue: tpl.clue,
      options: tpl.options ? tpl.options.map((o) => ({ ...o })) : undefined,
      correctOptionId: tpl.correctOptionId,
      sentenceBefore: tpl.sentenceBefore,
      sentenceAfter: tpl.sentenceAfter,
      correctWord: tpl.correctWord,
      wordBank: tpl.wordBank ? [...tpl.wordBank] : undefined,
      feedbackCorrect: tpl.feedbackCorrect,
      feedbackIncorrect: tpl.feedbackIncorrect,
    });
  }

  return result;
}

export function validateCustomChallenge(
  title: string,
  questions: CustomChallengeQuestion[],
): { valid: boolean; error?: string; invalidQuestionIndex?: number } {
  if (!title.trim()) {
    return { valid: false, error: 'Indica um título para o desafio personalizado.' };
  }
  if (questions.length < 1) {
    return { valid: false, error: 'Define pelo menos 1 pergunta para o desafio.' };
  }

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (!q.prompt.trim()) {
      return {
        valid: false,
        error: `A pergunta ${i + 1} precisa de um enunciado.`,
        invalidQuestionIndex: i,
      };
    }

    if (q.type === 'multiple_choice' || q.type === 'image_choice') {
      const opts = q.options ?? [];
      if (opts.length < 2 || opts.some((o) => !o.label.trim())) {
        return {
          valid: false,
          error: `Preenche todas as opções de resposta da pergunta ${i + 1}.`,
          invalidQuestionIndex: i,
        };
      }
      if (!q.correctOptionId || !opts.some((o) => o.id === q.correctOptionId)) {
        return {
          valid: false,
          error: `Seleciona a opção correta na pergunta ${i + 1}.`,
          invalidQuestionIndex: i,
        };
      }
    }

    if (q.type === 'fill_blank') {
      if (!q.correctWord?.trim()) {
        return {
          valid: false,
          error: `Indica a palavra correta para o espaço da pergunta ${i + 1}.`,
          invalidQuestionIndex: i,
        };
      }
      if (!q.sentenceBefore?.trim() && !q.sentenceAfter?.trim()) {
        return {
          valid: false,
          error: `Escreve o texto da frase da pergunta ${i + 1}.`,
          invalidQuestionIndex: i,
        };
      }
    }
  }

  return { valid: true };
}
