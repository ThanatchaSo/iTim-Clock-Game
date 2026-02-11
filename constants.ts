import { Routine } from './types';

export const ROUTINES: Routine[] = [
  {
    id: 'sleep',
    name: 'Bedtime & Sleep',
    emoji: '😴',
    startHour: 20,
    endHour: 6,
    description: 'Shhh... everyone is sleeping. The moon is watching over us.',
    color: 'bg-indigo-900 text-indigo-100'
  },
  {
    id: 'wakeup',
    name: 'Wake Up & Breakfast',
    emoji: '🥞',
    startHour: 6,
    endHour: 8,
    description: 'Good morning! Time to brush teeth and eat yummy breakfast.',
    color: 'bg-orange-100 text-orange-800'
  },
  {
    id: 'school',
    name: 'School Time',
    emoji: '🎒',
    startHour: 8,
    endHour: 12,
    description: 'Learning new things and playing with friends at school.',
    color: 'bg-yellow-100 text-yellow-800'
  },
  {
    id: 'lunch',
    name: 'Lunch Time',
    emoji: '🥪',
    startHour: 12,
    endHour: 13,
    description: 'Yum yum! Time to refuel with a healthy lunch.',
    color: 'bg-green-100 text-green-800'
  },
  {
    id: 'play',
    name: 'Play & Activities',
    emoji: '🎨',
    startHour: 13,
    endHour: 17,
    description: 'Drawing, running, and playing games!',
    color: 'bg-blue-100 text-blue-800'
  },
  {
    id: 'dinner',
    name: 'Dinner & Bath',
    emoji: '🛁',
    startHour: 17,
    endHour: 20,
    description: 'Dinner with family and a warm bubble bath.',
    color: 'bg-purple-100 text-purple-800'
  }
];

export const getRoutineForTime = (totalMinutes: number): Routine => {
  const hour = Math.floor(totalMinutes / 60);
  
  // Handle the wrap-around case for sleep (20:00 to 06:00)
  const routine = ROUTINES.find(r => {
    if (r.startHour > r.endHour) {
      // Crosses midnight (e.g., 20 to 6)
      return hour >= r.startHour || hour < r.endHour;
    }
    return hour >= r.startHour && hour < r.endHour;
  });

  return routine || ROUTINES[0];
};
