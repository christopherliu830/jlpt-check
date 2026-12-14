import '@fontsource/atkinson-hyperlegible';

import React from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import type { AppProps } from 'next/app';
import { theme } from 'theme/theme';
import { PageContainer } from 'components/PageContainer/PageContainer';
import { QuizProvider } from 'components/Quiz/QuizProvider';

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <ChakraProvider theme={theme}>
      <QuizProvider>
        <PageContainer>
          <Component {...pageProps} />
        </PageContainer>
      </QuizProvider>
    </ChakraProvider>
  );
}

export default MyApp;
