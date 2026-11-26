import { ComputerComponent, ComputerComponentId } from '../types/lab';

export const COMPUTER_COMPONENTS: ComputerComponent[] = [
  {
    id: 'motherboard',
    name: 'Placa-Mãe (Motherboard)',
    shortName: 'Placa-Mãe',
    category: 'Ligação Central',
    simpleExplanation:
      'É a placa principal do computador. Todas as outras peças ligam-se a ela através de encaixes e caminhos elétricos para poderem comunicar entre si.',
    functionSummary: 'Interliga todos os componentes internos para que trabalhem em conjunto.',
    analogy: 'Pensa nela como as estradas e o esqueleto de uma cidade: ligam todos os edifícios entre si.',
    keyTip: 'É a maior placa plana dentro da caixa do computador, onde encaixam o processador, a RAM e as placas.',
    pinX: 255,
    pinY: 132,
  },
  {
    id: 'cpu',
    name: 'Processador (CPU)',
    shortName: 'Processador (CPU)',
    category: 'Processamento',
    simpleExplanation:
      'É o «cérebro» do computador. Lê as instruções dos programas, faz milhões de cálculos por segundo e dá ordens aos restantes componentes.',
    functionSummary: 'Executa instruções e realiza cálculos para fazer funcionar os programas.',
    analogy: 'Funciona como o cérebro humano: pensa, decide e coordena todas as ações.',
    keyTip: 'É um pequeno chip quadrado instalado no centro da placa-mãe.',
    pinX: 315,
    pinY: 190,
  },
  {
    id: 'cooling',
    name: 'Sistema de Arrefecimento',
    shortName: 'Arrefecimento',
    category: 'Controlo Térmico',
    simpleExplanation:
      'É composto por um dissipador metálico e ventoinhas que afastam o calor do processador e da caixa, evitando que o computador aqueça demasiado.',
    functionSummary: 'Mantém a temperatura segura ao retirar o calor produzido pelo computador.',
    analogy: 'É como uma ventoinha num dia quente que refresca o computador enquanto ele trabalha.',
    keyTip: 'Reconheces este componente pelas pás giratórias da ventoinha e pelas lâminas metálicas.',
    pinX: 112,
    pinY: 165,
  },
  {
    id: 'ram',
    name: 'Memória RAM',
    shortName: 'Memória RAM',
    category: 'Memória Temporária',
    simpleExplanation:
      'Guarda temporariamente os dados e os programas que estás a usar neste exato momento. É muito rápida, mas apaga-se quando desligas o computador.',
    functionSummary: 'Armazena temporariamente os dados dos programas abertos para acesso rápido.',
    analogy: 'É como a secretária onde tens os cadernos abertos enquanto estudas: quando arrumas tudo, fica vazia.',
    keyTip: 'São barras compridas e estreitas encaixadas na vertical ao lado do processador.',
    pinX: 468,
    pinY: 178,
  },
  {
    id: 'gpu',
    name: 'Placa Gráfica (GPU)',
    shortName: 'Placa Gráfica',
    category: 'Imagem e Vídeo',
    simpleExplanation:
      'Transforma dados em imagens, vídeos e gráficos 3D para o monitor mostrar. É essencial para ver filmes com fluidez, editar vídeo e jogar.',
    functionSummary: 'Processa gráficos, vídeos e imagens para apresentar no monitor.',
    analogy: 'É como um ilustrador muito rápido que desenha cada imagem que aparece no ecrã.',
    keyTip: 'Tem formato horizontal comprido, costuma ter duas ventoinhas por baixo e liga-se ao monitor.',
    pinX: 332,
    pinY: 320,
  },
  {
    id: 'storage',
    name: 'Armazenamento (SSD / Disco)',
    shortName: 'Disco SSD',
    category: 'Memória Permanente',
    simpleExplanation:
      'Guarda os teus ficheiros, fotografias, jogos e o sistema operativo de forma permanente. Mesmo quando desligas o computador, nada se perde.',
    functionSummary: 'Guarda ficheiros, programas e o sistema operativo de forma permanente.',
    analogy: 'É como uma estante ou mochila onde guardas os teus livros para usar noutro dia.',
    keyTip: 'Nos computadores atuais costuma ser uma unidade retangular compacta (SSD) ligada aos cabos de dados.',
    pinX: 650,
    pinY: 235,
  },
  {
    id: 'psu',
    name: 'Fonte de Alimentação (PSU)',
    shortName: 'Fonte de Alimentação',
    category: 'Energia',
    simpleExplanation:
      'Recebe a eletricidade da tomada da parede e transforma-a na corrente elétrica segura e certa para alimentar cada componente do computador.',
    functionSummary: 'Fornece e regula a energia elétrica necessária para todo o computador funcionar.',
    analogy: 'É como o posto de energia que distribui eletricidade segura por todas as divisões de uma casa.',
    keyTip: 'Fica na parte inferior da caixa com vários cabos de alimentação a sair para as outras peças.',
    pinX: 625,
    pinY: 422,
  },
];

export const COMPONENT_MAP: Record<ComputerComponentId, ComputerComponent> =
  COMPUTER_COMPONENTS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<ComputerComponentId, ComputerComponent>,
  );
