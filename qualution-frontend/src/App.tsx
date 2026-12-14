import React, { useState, useEffect } from 'react';
import { IDEPage } from './pages/IDEPage';
import { ThemeProvider } from './features/theme/ThemeContext';
import { AuthProvider } from './features/auth/AuthContext';
import { LoginModal } from './features/auth/LoginModal';
import { SignUpModal } from './features/auth/SignUpModal';
import type { CircuitRequest } from './features/circuit/types';
import { QUANTUM_CURRICULUM, type LessonModule } from './features/learning/curriculumData';

export type AppView = 'ide';

export interface AppProps {
  initialCircuit?: CircuitRequest;
  initialRoute?: string;
  initialLessonId?: string;
  initialTheoryLessonId?: string;
}

const THEORY_TO_PRACTICAL_MAP: Record<string, string> = {
  's1-theory-what-is-quantum': 's1-initialize-measure',
  's1-theory-qubits-states': 's1-x-gate',
  's1-theory-computational-basis': 's1-initialize-measure',
  's1-theory-superposition': 's1-hadamard-superposition',
  's1-theory-measurement-probability': 's1-single-qubit-challenge',
  's1-theory-phase-shift': 's1-z-phase',
  's1-theory-interference': 's1-gate-ordering',
  's1-theory-multi-qubit': 's2-bell-state-entanglement',
  's1-theory-entanglement': 's2-bell-state-entanglement',
  's1-theory-grover': 'lesson-8-grovers-search',
  'lesson-8-grovers-search': 'lesson-8-grovers-search',
  'lesson-8': 'lesson-8-grovers-search',
  's2-grover-search': 'lesson-8-grovers-search',
  'grover-2q-11': 'lesson-8-grovers-search',
  'grover-2q': 'lesson-8-grovers-search',
  'grover-algorithm': 'lesson-8-grovers-search',
  'grover': 'lesson-8-grovers-search',
  's1-theory-assessment': 's1-assessment',
};

export const App: React.FC<AppProps> = ({ initialCircuit, initialRoute, initialLessonId }) => {
  const parseLessonId = (routeStr?: string): string | undefined => {
    if (initialLessonId) return initialLessonId;
    if (routeStr && (routeStr.includes('lesson=') || routeStr.includes('assessment='))) {
      const match = routeStr.match(/[?&](?:lesson|assessment)=([a-zA-Z0-9_-]+)/);
      if (match) return match[1];
    }
    if (typeof window !== 'undefined') {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const qLesson = searchParams.get('lesson') || searchParams.get('assessment');
        if (qLesson) return qLesson;

        const qTheory = searchParams.get('theory');
        if (qTheory && THEORY_TO_PRACTICAL_MAP[qTheory]) {
          return THEORY_TO_PRACTICAL_MAP[qTheory];
        }

        if (window.location.hash.includes('lesson=') || window.location.hash.includes('assessment=')) {
          const hashPart = window.location.hash.split('?')[1];
          if (hashPart) {
            const hashParams = new URLSearchParams(hashPart);
            const hLesson = hashParams.get('lesson') || hashParams.get('assessment');
            if (hLesson) return hLesson;
          }
        }
      } catch {
        // Ignore
      }
    }
    return undefined;
  };

  const resolveAssessment = (lessonId?: string): LessonModule | null => {
    if (!lessonId) return null;
    return QUANTUM_CURRICULUM.find((m) => m.id === lessonId) || null;
  };

  const [activeAssessment, setActiveAssessment] = useState<LessonModule | null>(() => {
    const lId = parseLessonId(initialRoute);
    return resolveAssessment(lId);
  });
  const [activeCircuit, setActiveCircuit] = useState<CircuitRequest | undefined>(initialCircuit);
  const [activeLessonId, setActiveLessonId] = useState<string | undefined>(() => parseLessonId(initialRoute));
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignUpModalOpen, setIsSignUpModalOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onPopState = () => {
      const lId = parseLessonId();
      setActiveLessonId(lId);
      setActiveAssessment(resolveAssessment(lId));
    };

    const onLogout = () => {
      setActiveLessonId(undefined);
      setActiveAssessment(null);
      setActiveCircuit(undefined);
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    window.addEventListener('qualution:logout', onLogout);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
      window.removeEventListener('qualution:logout', onLogout);
    };
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <IDEPage
          initialCircuit={activeCircuit}
          initialLessonId={activeLessonId}
          activeAssessment={activeAssessment}
        />

        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onSwitchToSignUp={() => {
            setIsLoginModalOpen(false);
            setIsSignUpModalOpen(true);
          }}
        />

        <SignUpModal
          isOpen={isSignUpModalOpen}
          onClose={() => setIsSignUpModalOpen(false)}
          onSwitchToLogin={() => {
            setIsSignUpModalOpen(false);
            setIsLoginModalOpen(true);
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
