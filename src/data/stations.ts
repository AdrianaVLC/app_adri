import { StationDefinition } from '../types/lab';

/**
 * Registo modular de estações do Laboratório de Informática.
 * Para adicionar novas estações no futuro, basta acrescentar um novo objeto a esta lista
 * e ligar o respetivo módulo de atividade no router de estações.
 */
export const STATIONS: StationDefinition[] = [
  {
    id: 'por-dentro-do-computador',
    title: 'Por Dentro do Computador',
    subtitle: 'Estação 01 · Arquitetura e Hardware',
    description:
      'Abre a torre do computador, descobre os seus componentes essenciais e compreende como trabalham em equipa para processar informação.',
    targetGrades: '5.º e 6.º anos',
    estimatedMinutes: 15,
    available: true,
    imageUrl: '/src/assets/images/station_computer_interior_1794919528999.jpg',
    topics: ['Placa-Mãe', 'Processador (CPU)', 'Memória RAM', 'Armazenamento SSD', 'Placa Gráfica', 'Fonte e Arrefecimento'],
    componentCount: 7,
    challengeCount: 12,
  },
  {
    id: 'conhece-os-perifericos',
    title: 'Conhece os Periféricos',
    subtitle: 'Estação 02 · Entrada e Saída',
    description:
      'Explora um quadro interativo com os principais periféricos do computador, ouve explicações curtas em voz alta e resolve o questionário final.',
    targetGrades: '5.º e 6.º anos',
    estimatedMinutes: 10,
    available: true,
    imageUrl: '/assets/aistudio/Generated_Image_November_17__2026_-_8_36PM_30e91abe.png',
    topics: ['Teclado e Rato', 'Monitor e Impressora', 'Áudio e Vídeo'],
    componentCount: 7,
    challengeCount: 5,
  },
  {
    id: 'professor-tutor',
    title: 'Professor Tutor',
    subtitle: 'Estação 03 · Inteligência Artificial Educativa',
    description:
      'Cola o teu código ou descreve a tua dúvida de programação. O professor tutor ajuda-te a pensar e a descobrir a solução através de perguntas e pistas, sem nunca dar a resposta feita.',
    targetGrades: '10.º ano',
    estimatedMinutes: 20,
    available: true,
    imageUrl: '',
    topics: ['Lógica de Programação', 'Resolução de Problemas', 'Método Socrático', 'Pensamento Computacional'],
    componentCount: 1,
    challengeCount: 10,
  },
  {
    id: 'conversao-binario-decimal',
    title: 'Conversão Binário para Decimal',
    subtitle: 'Estação 04 · Aritmética Computacional',
    description:
      'Pratica a conversão entre o sistema binário e o sistema decimal com exercícios aleatórios em três níveis e visualização passo a passo.',
    targetGrades: '10.º ano',
    estimatedMinutes: 15,
    available: true,
    imageUrl: '',
    topics: ['Sistema Binário', 'Potências de 2', 'Conversão Numérica'],
    componentCount: 1,
    challengeCount: 15,
  },
  {
    id: 'redes-e-internet',
    title: 'Redes e Internet',
    subtitle: 'Estação 05 · Comunicação Digital',
    description:
      'Acompanha o caminho dos dados entre o teu computador, o router e os servidores da Internet de forma simples e visual.',
    targetGrades: '5.º e 6.º anos',
    estimatedMinutes: 15,
    available: false,
    topics: ['Router e Wi-Fi', 'Pacotes de Dados', 'Servidores'],
  },
  {
    id: 'seguranca-digital',
    title: 'Segurança Digital',
    subtitle: 'Estação 06 · Boas Práticas Online',
    description:
      'Aprende a criar palavras-passe fortes, reconhecer armadilhas na Internet e proteger a tua privacidade no dia a dia.',
    targetGrades: '5.º e 6.º anos',
    estimatedMinutes: 12,
    available: false,
    topics: ['Palavras-passe', 'Privacidade', 'Navegação Segura'],
  },
];
