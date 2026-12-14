import type { GetServerSideProps } from 'next';
import { getAllExercises, pickQuizExercises, type Exercise } from 'utils/exercises';

export { Quiz as default } from 'components/Quiz/Quiz';

export const getServerSideProps: GetServerSideProps<{ exercises: Record<number, Exercise[]> }> = async () => {
  // Up to 15 random exercises of each difficulty, so every quiz is different.
  return {
    props: { exercises: pickQuizExercises(await getAllExercises()) },
  };
};
