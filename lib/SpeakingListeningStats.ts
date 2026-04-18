import AsyncStorage from "@react-native-async-storage/async-storage";

const STATS_KEY = "speaking_listening_stats";

const MINUTES_PER_QUESTION = 0.5;
const MINUTES_PER_CONVERSATION_TURN = 1;

export interface SpeakingListeningStats {
  minutesSpoken: number;
  minutesListened: number;
  lastUpdate: string;
  questionAnswered: number;
  questionListened: number;
  conversationsTurns: number;
}

const readStats = async (): Promise<SpeakingListeningStats> => {
  try {
    const raw = await AsyncStorage.getItem(STATS_KEY);
    if (!raw) {
      return getDefaultStats();
    }

    return JSON.parse(raw) as SpeakingListeningStats;
  } catch (error) {
    return getDefaultStats();
  }
};

const writeStats = async (stats: SpeakingListeningStats) => {
  await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
};

const getDefaultStats = (): SpeakingListeningStats => ({
  minutesSpoken: 0,
  minutesListened: 0,
  lastUpdate: new Date().toISOString(),
  questionAnswered: 0,
  questionListened: 0,
  conversationsTurns: 0,
});

export const recordQuestionAnswers = async () => {
  const stats = await readStats();

  stats.questionAnswered += 1;
  stats.minutesSpoken = stats.questionAnswered * MINUTES_PER_QUESTION;
  stats.lastUpdate = new Date().toISOString();

  await writeStats(stats);
};

export const recordQuestionListened = async () => {
  const stats = await readStats();

  stats.questionListened += 1;
  stats.minutesListened = stats.questionListened * MINUTES_PER_QUESTION;
  stats.lastUpdate = new Date().toISOString();

  await writeStats(stats);
};

export const recordConversationTurn = async () => {
  const stats = await readStats();

  stats.conversationsTurns += 1;
  stats.minutesSpoken += MINUTES_PER_CONVERSATION_TURN;
  stats.minutesSpoken += MINUTES_PER_CONVERSATION_TURN;
  stats.lastUpdate = new Date().toISOString();

  await writeStats(stats);
};

export const getWeeklyStats = async () => {
  const stats = await readStats();

  return {
    minutesSpoken: Math.round(stats.minutesSpoken * 10) / 10,
    minutesListened: Math.round(stats.minutesListened * 10) / 10,
    weeklyChange: {
      spoken: 0,
      listened: 0,
    },
  };
};
