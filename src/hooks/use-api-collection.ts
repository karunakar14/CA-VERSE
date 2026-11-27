import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";

export function useApiCollection<T extends { id: string }>(resource: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await api.list<T>(resource));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load records");
    } finally {
      setLoading(false);
    }
  }, [resource]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const create = async (value: unknown) => {
    try {
      const created = await api.create<T>(resource, value);
      setItems((current) => [created, ...current]);
      return created;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to create record");
      return null;
    }
  };

  const update = async (value: T) => {
    try {
      const saved = await api.update<T>(resource, value.id, value);
      setItems((current) => current.map((item) => item.id === saved.id ? saved : item));
      return saved;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update record");
      return null;
    }
  };

  const remove = async (id: string) => {
    try {
      await api.remove(resource, id);
      setItems((current) => current.filter((item) => item.id !== id));
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete record");
      return false;
    }
  };

  return { items, setItems, loading, reload, create, update, remove };
}
