import { getAllExercises } from 'utils/exercises';

export { Editor as default } from 'components/Editor/Editor';

export async function getServerSideProps() {
  return {
    props: { exercises: await getAllExercises() },
  };
}
