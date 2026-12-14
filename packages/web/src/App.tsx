import '@fontsource/atkinson-hyperlegible';

import { ChakraProvider } from '@chakra-ui/react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { theme } from 'theme/theme';
import { PageContainer } from 'components/PageContainer/PageContainer';
import { QuizProvider } from 'components/Quiz/QuizProvider';
import { Landing } from 'components/Landing/Landing';
import { Quiz as QuizSetup } from 'components/Quiz/QuizSetup';
import { Results } from 'components/Results/Results';
import QuizPage from 'pages/quiz';
import EditorPage from 'pages/editor';
import Contact from 'pages/contact';

export function App() {
  return (
    <ChakraProvider theme={theme}>
      <BrowserRouter>
        <QuizProvider>
          <PageContainer>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/quiz-setup" element={<QuizSetup />} />
              <Route path="/quiz" element={<QuizPage />} />
              <Route path="/results" element={<Results />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/editor" element={<EditorPage />} />
              <Route path="*" element={<Landing />} />
            </Routes>
          </PageContainer>
        </QuizProvider>
      </BrowserRouter>
    </ChakraProvider>
  );
}
