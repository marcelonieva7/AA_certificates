import { useCallback, useEffect, useMemo, useState } from "react";

import { TemplateRepository } from "@/db/repository/templates";
import { useDB } from '@/hooks/useDB';

import type { Template, NewTemplate } from "../types";

type Props = {
  lazy?: boolean
  type?: Template['type']
}

function processTemplates(templates: Template[]): Template[];
function processTemplates(templates: Template): Template;

function processTemplates(templates: Template[] | Template) {
  if (Array.isArray(templates)) {

    return templates.map(t => {
      if (t.backgroundBlob) {
        return {
          ...t,
          backgroundUrl: URL.createObjectURL(t.backgroundBlob)
        };
      }
      return t;
    })
  }
  const { backgroundUrl, backgroundBlob, ...templateData } = templates

  return {
    ...templateData,
    backgroundUrl: backgroundBlob ? URL.createObjectURL(backgroundBlob) : backgroundUrl
  }
}

export const useTemplate = ({ lazy = false, type }: Props = {}) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [currentTemplate, setCurrentTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const db = useDB();

  const repository = useMemo(() => {
    return new TemplateRepository(db);
  }, [db]);

  useEffect(() => {
    if (lazy) return;

    setLoading(true);
    repository.getAll(type)
      .then(t => setTemplates(processTemplates(t)))
      .catch(err => setError(err))
      .finally(() => setLoading(false));
  }, [repository, lazy, type]);

  const getById = useCallback(async (id: Template['id']) => {
    const template = await repository.getById(id)
    setCurrentTemplate(template && processTemplates(template));
  }, [repository]);

  const addTemplate = useCallback(async (newTemplate: NewTemplate) => {
    const id = await repository.add(newTemplate);
    setTemplates(prev => [...prev, { ...newTemplate, id }]);
  }, [repository]);

  const clearTemplates = useCallback(async () => {
    await repository.clear();
    setTemplates([]);
    setCurrentTemplate(null)
  }, [repository]);

  const addManyTemplates = useCallback(async (templates: NewTemplate[]) => {
    await repository.addMany(templates);
    const newTemplates = await repository.getAll()
    setTemplates(processTemplates(newTemplates));
  }, [repository]);

  const updateTemplate = useCallback(async (template: Template) => {
    await repository.update(template);
    setTemplates(prev => prev.map(u => u.id === template.id ? template : u));
    setCurrentTemplate(prev => prev?.id === template.id ? template : prev);

  }, [repository]);

  const deleteTemplate = useCallback(async (id: number) => {
    await repository.delete(id);
    setTemplates(prev => prev.filter(u => u.id !== id));
    setCurrentTemplate(prev => (prev?.id === id ? null : prev));

  }, [repository]);

  const reloadTemplates = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const freshData = await repository.getAll(type);
      setTemplates(processTemplates(freshData));
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Load error"));
    } finally {
      setLoading(false);
    }

  }, [repository, type]);


  return {
    templates,
    loading,
    error,
    getById,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    reloadTemplates,
    currentTemplate,
    addManyTemplates,
    clearTemplates
  };
}