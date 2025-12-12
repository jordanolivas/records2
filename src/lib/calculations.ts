import { Ingredients, ScheduleTimes } from '@/types';

// Calculate all timing points working backwards from serve time
export function calculateSchedule(serveDate: Date): ScheduleTimes {
  const temperTime = new Date(serveDate);
  temperTime.setHours(temperTime.getHours() - 2);

  const shapingTime = new Date(serveDate);
  shapingTime.setHours(shapingTime.getHours() - 32);

  const bulkEndTime = new Date(shapingTime);
  bulkEndTime.setMinutes(bulkEndTime.getMinutes() - 30);

  const secondFoldTime = new Date(bulkEndTime);
  secondFoldTime.setHours(secondFoldTime.getHours() - 1);

  const firstFoldTime = new Date(secondFoldTime);
  firstFoldTime.setMinutes(firstFoldTime.getMinutes() - 30);

  const mixingTime = new Date(firstFoldTime);
  mixingTime.setMinutes(mixingTime.getMinutes() - 30);

  const poolishTime = new Date(mixingTime);
  poolishTime.setHours(poolishTime.getHours() - 13);

  const garlicCubeTime = new Date(serveDate);
  garlicCubeTime.setDate(garlicCubeTime.getDate() - 1);
  garlicCubeTime.setHours(9, 0, 0, 0);

  const sauceTime = new Date(temperTime);
  sauceTime.setMinutes(sauceTime.getMinutes() - 30);

  return {
    poolishTime,
    mixingTime,
    firstFoldTime,
    secondFoldTime,
    bulkEndTime,
    shapingTime,
    garlicCubeTime,
    sauceTime,
    temperTime,
    serveDate,
  };
}

// Calculate ingredient quantities based on EIGENSTATE recipe
export function calculateIngredients(doughBalls: number, includeExtra: boolean): Ingredients {
  const extraBalls = includeExtra ? Math.ceil(doughBalls * 0.05) : 0;
  const totalBalls = doughBalls + extraBalls;

  // Base EIGENSTATE recipe ratios for 260g balls
  const perBall = {
    totalFlour: 168,
    totalWater: 114,
    salt: 3.8,
    poolishYeast: 0.11,
    mainYeast: 0.2,
    oil: 3.3,
  };

  // Calculate totals
  const totalFlour = perBall.totalFlour * totalBalls;
  const poolishFlour = Math.round(totalFlour * 0.25);
  const mainFlour = Math.round(totalFlour - poolishFlour);

  const totalWater = perBall.totalWater * totalBalls;
  const poolishWater = Math.round(poolishFlour);
  const mainWater = Math.round(totalWater - poolishWater);

  // Sauce calculations
  const saucePortionSize = 95;
  const portionsPerCan = Math.floor(800 / saucePortionSize);
  const saucePortionsNeeded = doughBalls;
  const cansNeeded = Math.ceil(saucePortionsNeeded / portionsPerCan);
  const totalSaucePortions = cansNeeded * portionsPerCan;

  const saucePerCan = {
    tomatoes: 800,
    salt: 8,
    kombu: 2,
    shiitake: 5,
    bakingSoda: 1.2,
    basil: 7,
  };

  return {
    totalBalls,
    extraBalls,
    totalDough: totalBalls * 260,

    poolishFlour,
    poolishWater,
    poolishYeast: Math.round(perBall.poolishYeast * totalBalls * 10) / 10,
    mainFlour,
    mainWater,
    salt: Math.round(perBall.salt * totalBalls * 10) / 10,
    mainYeast: Math.round(perBall.mainYeast * totalBalls * 10) / 10,
    oil: Math.round(perBall.oil * totalBalls * 10) / 10,
    totalPoolish: poolishFlour + poolishWater,
    containerOil: 10,

    sauceCans: cansNeeded,
    sauceTomatoes: cansNeeded * saucePerCan.tomatoes,
    sauceSalt: cansNeeded * saucePerCan.salt,
    sauceKombu: cansNeeded * saucePerCan.kombu,
    sauceShiitake: cansNeeded * saucePerCan.shiitake,
    sauceBakingSoda: (cansNeeded * saucePerCan.bakingSoda).toFixed(1),
    sauceBasil: cansNeeded * saucePerCan.basil,
    saucePortions: totalSaucePortions,
    saucePortionSize,

    garlicCubes: Math.ceil(doughBalls * 1.25),
    garlicTotal: Math.ceil(doughBalls * 1.25) * 6,
    garlicCloves: Math.ceil(doughBalls * 1.25),
    garlicOil: Math.max(5, Math.ceil(doughBalls * 1.25 * 0.833)),
    garlicSalt: (Math.ceil(doughBalls * 1.25) * 6 * 0.01).toFixed(1),

    lowMoistureMozz: 70,
    freshMozz: 30,

    parmigiano: 5,
    maldonSalt: 'pinch',
    evoo: 5,
    basil: '36 small leaves',
  };
}

// Format date with day of week
export function formatDate(date: Date): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

// Format time
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

// Generate unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
