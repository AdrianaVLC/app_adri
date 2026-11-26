import { PeripheralId, PeripheralItem, PeripheralQuizQuestion } from '../types/lab';

export const PERIPHERALS_BOARD_IMAGE =
  '/assets/aistudio/Generated_Image_November_17__2026_-_8_36PM_30e91abe.png';

export const PERIPHERALS: PeripheralItem[] = [
  {
    id: 'monitor',
    name: 'Monitor',
    category: 'Periférico de Saída',
    shortExplanation:
      'O monitor é o ecrã que mostra imagens, textos, vídeos e tudo o que estás a fazer no computador. Como envia informação visual do computador para ti, é um periférico de saída.',
    exampleTip: 'Quando vês um vídeo, abres uma apresentação ou lês um texto, estás a usar o monitor.',
    hotspot: {
      x: 36,
      y: 9,
      width: 27,
      height: 35.5,
      pinX: 49.5,
      pinY: 11,
    },
  },
  {
    id: 'teclado',
    name: 'Teclado',
    category: 'Periférico de Entrada',
    shortExplanation:
      'O teclado permite escrever letras, números, símbolos e dar atalhos ao computador. Como serve para introduzir informação no computador, é um periférico de entrada.',
    exampleTip: 'Usas o teclado para escrever um trabalho escolar, pesquisar na Internet ou jogar.',
    hotspot: {
      x: 25,
      y: 46,
      width: 29.2,
      height: 19,
      pinX: 39.5,
      pinY: 47,
    },
  },
  {
    id: 'rato',
    name: 'Rato',
    category: 'Periférico de Entrada',
    shortExplanation:
      'O rato move o ponteiro no ecrã e permite clicar, selecionar ícones, arrastar ficheiros e rodar páginas. É um periférico de entrada porque envia os teus movimentos e cliques ao computador.',
    exampleTip: 'Com um clique abres uma pasta ou escolhes uma opção num jogo educativo.',
    hotspot: {
      x: 54.8,
      y: 49.5,
      width: 11.7,
      height: 15.5,
      pinX: 60.5,
      pinY: 50,
    },
  },
  {
    id: 'impressora',
    name: 'Impressora',
    category: 'Periférico de Saída',
    shortExplanation:
      'A impressora passa textos, trabalhos e fotografias do computador para folhas de papel. É um periférico de saída porque faz sair informação do computador para o mundo real.',
    exampleTip: 'Depois de terminares um cartaz no computador, a impressora imprime-o em papel.',
    hotspot: {
      x: 76.5,
      y: 37.5,
      width: 19,
      height: 30.5,
      pinX: 86,
      pinY: 38.5,
    },
  },
  {
    id: 'auscultadores',
    name: 'Auscultadores',
    category: 'Periférico de Saída',
    shortExplanation:
      'Os auscultadores reproduzem o som do computador diretamente nos teus ouvidos, sem incomodar quem está ao lado. São um periférico de saída de áudio.',
    exampleTip: 'São ideais para ouvir uma explicação em vídeo, música ou aulas na sala de informática.',
    hotspot: {
      x: 64,
      y: 62,
      width: 12.5,
      height: 28,
      pinX: 70.2,
      pinY: 63,
    },
  },
  {
    id: 'microfone',
    name: 'Microfone',
    category: 'Periférico de Entrada',
    shortExplanation:
      'O microfone capta a tua voz e outros sons à tua volta para os enviar para dentro do computador. Como leva áudio para o computador, é um periférico de entrada.',
    exampleTip: 'Precisas do microfone para gravar voz num trabalho ou falar numa videochamada.',
    hotspot: {
      x: 11,
      y: 62,
      width: 8.5,
      height: 24,
      pinX: 15.2,
      pinY: 63,
    },
  },
  {
    id: 'webcam',
    name: 'Webcam',
    category: 'Periférico de Entrada',
    shortExplanation:
      'A webcam é uma pequena câmara que capta imagens e vídeo em direto para o computador. É um periférico de entrada porque envia a tua imagem para o sistema.',
    exampleTip: 'Usa-se em aulas online, videochamadas com a família ou para tirar fotografias no computador.',
    hotspot: {
      x: 9,
      y: 41,
      width: 11,
      height: 19,
      pinX: 14.5,
      pinY: 42,
    },
  },
];

export const PERIPHERAL_MAP: Record<PeripheralId, PeripheralItem> = PERIPHERALS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PeripheralId, PeripheralItem>,
);

export const PERIPHERAL_QUIZ_QUESTIONS: PeripheralQuizQuestion[] = [
  {
    id: 'pq-1',
    order: 1,
    type: 'multiple_choice',
    typeLabel: 'Escolha múltipla',
    prompt: 'Qual destes periféricos serve para escrever letras, números e símbolos no computador?',
    options: [
      { id: 'teclado', label: 'Teclado' },
      { id: 'monitor', label: 'Monitor' },
      { id: 'auscultadores', label: 'Auscultadores' },
      { id: 'impressora', label: 'Impressora' },
    ],
    correctOptionId: 'teclado',
    explanationCorrect: 'Certo! O teclado é um periférico de entrada usado para escrever texto e comandos.',
    explanationIncorrect: 'O periférico indicado para escrever letras e números é o teclado.',
  },
  {
    id: 'pq-2',
    order: 2,
    type: 'board_click',
    typeLabel: 'Identificação no quadro',
    prompt: 'Clica no quadro interativo sobre o periférico que passa textos e imagens do computador para papel.',
    targetPeripheralId: 'impressora',
    explanationCorrect: 'Muito bem! A impressora é um periférico de saída que imprime documentos em papel.',
    explanationIncorrect: 'Procura do lado direito do quadro: é a impressora que imprime em folhas de papel.',
  },
  {
    id: 'pq-3',
    order: 3,
    type: 'true_false',
    typeLabel: 'Verdadeiro ou falso',
    prompt: 'O monitor e os auscultadores são periféricos de saída porque enviam imagens e som do computador para ti.',
    options: [
      { id: 'true', label: 'Verdadeiro' },
      { id: 'false', label: 'Falso' },
    ],
    correctOptionId: 'true',
    explanationCorrect: 'Verdadeiro! O monitor mostra imagens e os auscultadores reproduzem som vindos do computador.',
    explanationIncorrect: 'É verdadeiro: ambos fazem sair informação (imagem ou som) do computador para o utilizador.',
  },
  {
    id: 'pq-4',
    order: 4,
    type: 'multiple_choice',
    typeLabel: 'Escolha múltipla',
    prompt: 'Numa videochamada, que dois periféricos de entrada captam a tua voz e a tua imagem?',
    options: [
      { id: 'mic-cam', label: 'Microfone e webcam' },
      { id: 'rato-imp', label: 'Rato e impressora' },
      { id: 'mon-ausc', label: 'Monitor e auscultadores' },
      { id: 'tec-mon', label: 'Teclado e monitor' },
    ],
    correctOptionId: 'mic-cam',
    explanationCorrect: 'Exato! O microfone capta a voz e a webcam capta a imagem em vídeo.',
    explanationIncorrect: 'Para captar voz e imagem precisas do microfone e da webcam.',
  },
  {
    id: 'pq-5',
    order: 5,
    type: 'multiple_choice',
    typeLabel: 'Escolha múltipla',
    prompt: 'Qual é a função principal do rato quando trabalhas no computador?',
    options: [
      { id: 'move', label: 'Mover o ponteiro no ecrã, clicar e selecionar elementos' },
      { id: 'print', label: 'Imprimir fotografias a cores em papel' },
      { id: 'sound', label: 'Reproduzir música em voz alta na sala' },
      { id: 'video', label: 'Filmar o teu rosto durante uma aula online' },
    ],
    correctOptionId: 'move',
    explanationCorrect: 'Correto! O rato controla o ponteiro no ecrã para apontar, clicar e arrastar.',
    explanationIncorrect: 'O rato serve para mover o ponteiro no ecrã, clicar e selecionar botões ou ficheiros.',
  },
];
