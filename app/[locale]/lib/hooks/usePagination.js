"use client";

import useSWRInfinite from "swr/infinite";

export default function usePagination({
  fetchPage,
  key = "pagination",
  limit = 20,
  enabled = true,
  initialPage,
} = {}) {
  const getKey = (pageIndex, previousPageData) => {
    if (!enabled || !fetchPage) return null;
    if (previousPageData && !previousPageData.hasMore) return null;

    return [key, pageIndex, limit];
  };
  const {
    data,
    error,
    isLoading,
    isValidating,
    mutate,
    setSize,
    size,
  } = useSWRInfinite(
    getKey,
    ([, pageIndex]) =>
      fetchPage({
        limit,
        offset: pageIndex * limit,
      }),
    {
      fallbackData: initialPage ? [initialPage] : undefined,
      revalidateIfStale: false,
      revalidateFirstPage: false,
      revalidateOnFocus: false,
      revalidateOnMount: !initialPage,
    },
  );
  const pages = data || [];
  const items = pages.flatMap((page) => page.items || page.hats || []);
  const lastPage = pages[pages.length - 1];
  const hasMore = Boolean(lastPage?.hasMore);
  const isLoadingMore =
    isValidating && pages.length > 0 && typeof data?.[size - 1] === "undefined";

  const loadMore = () => {
    if (!hasMore || isLoadingMore) return;

    setSize(size + 1);
  };

  const reset = () => {
    setSize(1);
    mutate();
  };

  const updateItem = (id, updater) => {
    mutate(
      (currentPages) => {
        const sourcePages =
          Array.isArray(currentPages) && currentPages.length
            ? currentPages
            : pages;

        return sourcePages.map((page) => {
          const pageItems = page.items || page.hats || [];
          const nextItems = pageItems.map((item) =>
            item.id === id
              ? typeof updater === "function"
                ? updater(item)
                : { ...item, ...updater }
              : item,
          );

          return {
            ...page,
            items: nextItems,
            hats: page.hats ? nextItems : page.hats,
          };
        });
      },
      false,
    );
  };

  return {
    error: error?.message || "",
    hasMore,
    isLoading,
    isLoadingMore,
    items,
    limit,
    loadMore,
    reset,
    updateItem,
  };
}
