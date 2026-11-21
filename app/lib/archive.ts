"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { projectListSchema, type Project } from "./projects";

const storageKey = "paper-portfolio-v1";
const empty: Project[] = [];

function readProjects(): Project[] {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw === null ? empty : projectListSchema.parse(JSON.parse(raw));
  } catch {
    return empty;
  }
}

const useArchive = create<{ projects: Project[] }>(() => ({ projects: empty }));

function subscribe(notify: () => void) {
  const sync = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) {
      useArchive.setState({ projects: readProjects() });
    }
  };

  const unsubscribe = useArchive.subscribe(notify);
  useArchive.setState({ projects: readProjects() });
  window.addEventListener("storage", sync);
  return () => {
    window.removeEventListener("storage", sync);
    unsubscribe();
  };
}

export function useLocalProjects() {
  return useSyncExternalStore(
    subscribe,
    () => useArchive.getState().projects,
    () => empty,
  );
}

export function saveLocalProject(project: Project) {
  const current = readProjects();
  const exists = current.some(({ id }) => id === project.id);
  const next = exists
    ? current.map((item) => (item.id === project.id ? project : item))
    : [project, ...current];
  localStorage.setItem(storageKey, JSON.stringify(next));
  useArchive.setState({ projects: next });
}

export function removeLocalProject(id: string) {
  const next = readProjects().filter((item) => item.id !== id);
  localStorage.setItem(storageKey, JSON.stringify(next));
  useArchive.setState({ projects: next });
}
