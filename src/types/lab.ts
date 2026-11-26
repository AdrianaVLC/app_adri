export type DifficultyLevel = 'apoio' | 'base' | 'aprofundamento';

export type ActivityPhase = 'exploracao' | 'desafios' | 'questionario';

export type ComputerComponentId =
  | 'motherboard'
  | 'cpu'
  | 'ram'
  | 'storage'
  | 'gpu'
  | 'psu'
  | 'cooling';

export interface StationDefinition {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  targetGrades: string;
  estimatedMinutes: number;
  available: boolean;
  imageUrl?: string;
  topics: string[];
  componentCount?: number;
  challengeCount?: number;
}

export interface ComputerComponent {
  id: ComputerComponentId;
  name: string;
  shortName: string;
  category: string;
  simpleExplanation: string;
  functionSummary: string;
  analogy: string;
  keyTip: string;
  /** Pin coordinates inside the 800x520 SVG diagram viewBox */
  pinX: number;
  pinY: number;
}

export type ChallengeType =
  | 'image_choice'       // Look at an unlabeled component illustration and choose the correct name
  | 'diagram_click'      // Click directly on the component in the unlabeled computer diagram
  | 'clue_function'      // Identify component or function with optional clue button (Base)
  | 'pair_functions';    // Associate components with their functions without explanations (Aprofundamento)

export interface ChallengePairItem {
  id: string;
  componentId: ComputerComponentId;
  componentLabel: string;
  functionLabel: string;
}

export interface ChallengeItem {
  id: string;
  level: DifficultyLevel;
  order: number;
  type: ChallengeType;
  prompt: string;
  instruction: string;
  /** Used in image_choice to show an unlabeled component visual */
  visualComponentId?: ComputerComponentId;
  /** Optional simple explanation shown directly in Base level */
  simpleContext?: string;
  /** Optional clue revealed when clicking "Ver pista" (Base level) */
  clue?: string;
  /** Multiple choice options (for image_choice and clue_function) */
  options?: { id: string; label: string }[];
  correctOptionId?: string;
  /** Target component ID (for diagram_click and tracking identified components) */
  targetComponentId: ComputerComponentId;
  /** For pair_functions challenges */
  pairs?: ChallengePairItem[];
  feedbackCorrect: string;
  feedbackIncorrect: string;
}

export type QuizQuestionType =
  | 'multiple_choice'
  | 'image_identify'
  | 'association'
  | 'true_false'
  | 'fill_blank'
  | 'matching';

export interface MatchPair {
  id: string;
  leftText: string;
  rightText: string;
  componentId?: ComputerComponentId;
}

export interface QuizQuestion {
  id: string;
  level: DifficultyLevel;
  order: number;
  type: QuizQuestionType;
  typeLabel: string;
  prompt: string;
  targetComponentId?: ComputerComponentId;
  /** Multiple choice or True/False options */
  options?: { id: string; label: string }[];
  correctOptionId?: string;
  /** Image identify: target component on unlabeled diagram */
  diagramTargetId?: ComputerComponentId;
  /** Fill in the blank: sentence split around {blank} */
  sentenceBefore?: string;
  sentenceAfter?: string;
  wordBank?: string[];
  correctWord?: string;
  /** Association or Matching: 3 pairs */
  pairs?: MatchPair[];
  explanationCorrect: string;
  explanationIncorrect: string;
}

export interface ChallengeAttemptRecord {
  challengeId: string;
  level: DifficultyLevel;
  isCorrect: boolean;
  attempts: number;
}

export interface QuizAnswerRecord {
  questionId: string;
  isCorrect: boolean;
  selectedOptionId?: string | null;
  selectedDiagramId?: ComputerComponentId | null;
  selectedBlankWord?: string | null;
  pairMap?: Record<string, string>;
}

export interface StarEvaluation {
  stars: 1 | 2 | 3 | 4 | 5;
  message: string;
  percentage: number;
}

export type CustomQuestionType =
  | 'multiple_choice'
  | 'true_false'
  | 'diagram_click'
  | 'image_choice'
  | 'fill_blank';

export interface CustomChallengeQuestion {
  id: string;
  type: CustomQuestionType;
  prompt: string;
  targetComponentId: ComputerComponentId;
  simpleContext?: string;
  clue?: string;
  options?: { id: string; label: string }[];
  correctOptionId?: string;
  sentenceBefore?: string;
  sentenceAfter?: string;
  wordBank?: string[];
  correctWord?: string;
  feedbackCorrect?: string;
  feedbackIncorrect?: string;
}

export interface CustomChallenge {
  id: string;
  title: string;
  level: DifficultyLevel;
  questionCount: number;
  questions: CustomChallengeQuestion[];
  createdAt: string;
  updatedAt: string;
}

export type PeripheralId =
  | 'monitor'
  | 'teclado'
  | 'rato'
  | 'impressora'
  | 'auscultadores'
  | 'microfone'
  | 'webcam';

export interface PeripheralHotspot {
  /** Posição e dimensões em percentagem (0-100) sobre a imagem do quadro interativo */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Coordenadas do ponto indicador em percentagem (0-100) */
  pinX: number;
  pinY: number;
}

export interface PeripheralItem {
  id: PeripheralId;
  name: string;
  category: 'Periférico de Entrada' | 'Periférico de Saída';
  shortExplanation: string;
  exampleTip: string;
  hotspot: PeripheralHotspot;
}

export interface PeripheralQuizQuestion {
  id: string;
  order: number;
  type: 'multiple_choice' | 'true_false' | 'board_click';
  typeLabel: string;
  prompt: string;
  options?: { id: string; label: string }[];
  correctOptionId?: string;
  targetPeripheralId?: PeripheralId;
  explanationCorrect: string;
  explanationIncorrect: string;
}


