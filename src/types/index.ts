// Recipe Logging Types

export interface CookLog {
  id: string;
  createdAt: string;
  updatedAt: string;
  serveDate: string;
  serveTime: string;
  pizzaCount: number;
  includeExtra: boolean;

  // Step completion tracking
  completedSteps: Record<string, boolean>;

  // Measurements and notes per step
  measurements: Record<string, string>;

  // General notes for the cook session
  notes: CookNote[];

  // AI-generated summary of changes/observations
  aiSummary?: string;

  // Status of the cook
  status: 'planning' | 'in_progress' | 'completed' | 'archived';
}

export interface CookNote {
  id: string;
  timestamp: string;
  content: string;
  category: 'observation' | 'issue' | 'success' | 'adjustment' | 'general';
  stepId?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface Ingredients {
  totalBalls: number;
  extraBalls: number;
  totalDough: number;

  // Dough ingredients
  poolishFlour: number;
  poolishWater: number;
  poolishYeast: number;
  mainFlour: number;
  mainWater: number;
  salt: number;
  mainYeast: number;
  oil: number;
  totalPoolish: number;
  containerOil: number;

  // Sauce ingredients
  sauceCans: number;
  sauceTomatoes: number;
  sauceSalt: number;
  sauceKombu: number;
  sauceShiitake: number;
  sauceBakingSoda: string;
  sauceBasil: number;
  saucePortions: number;
  saucePortionSize: number;

  // Garlic
  garlicCubes: number;
  garlicTotal: number;
  garlicCloves: number;
  garlicOil: number;
  garlicSalt: string;

  // Cheese
  lowMoistureMozz: number;
  freshMozz: number;

  // Finishing
  parmigiano: number;
  maldonSalt: string;
  evoo: number;
  basil: string;
}

export interface ScheduleTimes {
  poolishTime: Date;
  mixingTime: Date;
  firstFoldTime: Date;
  secondFoldTime: Date;
  bulkEndTime: Date;
  shapingTime: Date;
  garlicCubeTime: Date;
  sauceTime: Date;
  temperTime: Date;
  serveDate: Date;
}
