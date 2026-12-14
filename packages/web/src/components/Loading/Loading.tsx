import { Center, Spinner, Text } from '@chakra-ui/react';
import type { AsyncState } from 'utils/useAsync';

/** Shows a spinner or an error for an AsyncState, or renders `children` with its value. */
export function Loading<T>({ state, children }: { state: AsyncState<T>; children: (value: T) => React.ReactNode }) {
  if (state.status === 'loading') {
    return (
      <Center flexGrow={1}>
        <Spinner size="xl" color="violet.500" />
      </Center>
    );
  }
  if (state.status === 'error') {
    console.error(state.error);
    return (
      <Center flexGrow={1}>
        <Text>Couldn&rsquo;t load the questions. Please refresh to try again.</Text>
      </Center>
    );
  }
  return <>{children(state.value)}</>;
}
