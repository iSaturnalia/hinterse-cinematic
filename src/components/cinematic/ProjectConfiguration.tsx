'use client';

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import FormExample from '@/components/ui/FormExample';

type ProjectConfiguration = {
  paint: string | null;
  setPaint: Dispatch<SetStateAction<string | null>>;
};

const ConfigurationContext = createContext<ProjectConfiguration | null>(null);

export function ProjectConfigurationProvider({ children }: { children: ReactNode }) {
  const [paint, setPaint] = useState<string | null>(null);
  return <ConfigurationContext.Provider value={{ paint, setPaint }}>{children}</ConfigurationContext.Provider>;
}

export function useProjectConfiguration() {
  const configuration = useContext(ConfigurationContext);
  if (!configuration) throw new Error('ProjectConfigurationProvider is required.');
  return configuration;
}

export function ProjectForm() {
  const { paint, setPaint } = useProjectConfiguration();
  return <FormExample paint={paint} onDetachPaint={() => setPaint(null)} />;
}
