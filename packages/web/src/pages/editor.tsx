import { Editor } from 'components/Editor/Editor';
import { Loading } from 'components/Loading/Loading';
import { getAllExercises } from 'utils/exercises';
import { useAsync } from 'utils/useAsync';

export default function EditorPage() {
  const state = useAsync(getAllExercises);
  return <Loading state={state}>{(exercises) => <Editor exercises={exercises} />}</Loading>;
}
