import { createContext, type PropsWithChildren, useContext, useMemo, useReducer } from 'react';

import type { TarotCardId, ThemeId } from '@/types';

export type CreateDraft = {
  themeId?: ThemeId;
  cardId?: TarotCardId;
  affirmationText: string;
  memo: string;
};

const initialDraft: CreateDraft = { affirmationText: '', memo: '' };

type Action =
  | { type: 'theme'; value: ThemeId }
  | { type: 'card'; value: TarotCardId }
  | { type: 'text'; value: string }
  | { type: 'memo'; value: string }
  | { type: 'reset' };

function reducer(state: CreateDraft, action: Action): CreateDraft {
  switch (action.type) {
    case 'theme':
      return { ...state, themeId: action.value };
    case 'card':
      return { ...state, cardId: action.value };
    case 'text':
      return { ...state, affirmationText: action.value };
    case 'memo':
      return { ...state, memo: action.value };
    case 'reset':
      return initialDraft;
  }
}

type CreateFlowValue = {
  draft: CreateDraft;
  setTheme: (value: ThemeId) => void;
  setCard: (value: TarotCardId) => void;
  setAffirmationText: (value: string) => void;
  setMemo: (value: string) => void;
  resetDraft: () => void;
};

const CreateFlowContext = createContext<CreateFlowValue | null>(null);

export function CreateFlowProvider({ children }: PropsWithChildren) {
  const [draft, dispatch] = useReducer(reducer, initialDraft);
  const value = useMemo<CreateFlowValue>(
    () => ({
      draft,
      setTheme: (next) => dispatch({ type: 'theme', value: next }),
      setCard: (next) => dispatch({ type: 'card', value: next }),
      setAffirmationText: (next) => dispatch({ type: 'text', value: next }),
      setMemo: (next) => dispatch({ type: 'memo', value: next }),
      resetDraft: () => dispatch({ type: 'reset' }),
    }),
    [draft],
  );

  return <CreateFlowContext.Provider value={value}>{children}</CreateFlowContext.Provider>;
}

export function useCreateFlow() {
  const value = useContext(CreateFlowContext);
  if (!value) throw new Error('useCreateFlow must be used within CreateFlowProvider');
  return value;
}
