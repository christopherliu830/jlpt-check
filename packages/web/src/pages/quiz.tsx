import { Quiz } from 'components/Quiz/Quiz';
import { Loading } from 'components/Loading/Loading';
import { getAllExercises, pickQuizExercises } from 'utils/exercises';
import { useAsync } from 'utils/useAsync';

export default function QuizPage() {
  // Up to 15 random exercises of each difficulty, so every quiz is different.
  const state = useAsync(async () => pickQuizExercises(await getAllExercises()));
  return <Loading state={state}>{(exercises) => <Quiz exercises={exercises} />}</Loading>;
}
