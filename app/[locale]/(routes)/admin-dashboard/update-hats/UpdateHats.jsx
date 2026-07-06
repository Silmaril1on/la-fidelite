"use client";

import { useCallback, useState } from "react";
import EmptyData from "@/app/[locale]/components/containers/EmptyData";
import usePagination from "@/app/[locale]/lib/hooks/usePagination";
import HatCard from "../../../components/containers/HatCard";
import CreateBudgetModal from "./CreateBudgetModal";

const fetchAdminHats = async ({ limit, offset }) => {
  const response = await fetch(
    `/api/hats?view=admin-list&limit=${limit}&offset=${offset}`,
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Could not load hats.");
  }

  return {
    items: result.hats,
    hasMore: result.hasMore,
    nextOffset: result.nextOffset,
  };
};

const UpdateHats = ({ initialPage }) => {
  const [budgetHat, setBudgetHat] = useState(null);

  const fetchPage = useCallback(
    ({ limit, offset }) => fetchAdminHats({ limit, offset }),
    [],
  );

  const {
    error,
    hasMore,
    isLoading,
    isLoadingMore,
    items: hats,
    loadMore,
  } = usePagination({
    key: "admin-hats",
    fetchPage,
    initialPage,
  });

  const emptyStateProps = {
    title: "Update hats",
    subTitle: "Edit existing hats and product media.",
    variant: "adminPanel",
  };

  if (isLoading) {
    return (
      <EmptyData
        {...emptyStateProps}
        isLoading
        loadingMessage="Loading hats..."
      />
    );
  }

  if (!hats.length) {
    return (
      <EmptyData {...emptyStateProps} message="No hats found.">
        {error && <p className="text-sm font-bold text-crimson">{error}</p>}
      </EmptyData>
    );
  }

  return (
    <section className="flex h-full w-full flex-col rounded-md bg-primary-bg p-3">
      <div className="leading-none">
        <h2 className="text-2xl font-bold text-primary-text">Update hats</h2>
        <p className="text-sm leading-none text-secondary-text">
          Edit existing hats and product media.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {hats.map((hat) => (
            <HatCard
              key={hat.id}
              hat={hat}
              variant="admin"
              editHref={`/admin-dashboard/create-hats?hatId=${hat.id}`}
              onBudgetClick={setBudgetHat}
            />
          ))}
        </div>

        {hasMore && (
          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={loadMore}
              disabled={isLoadingMore}
              className="inline-flex h-11 items-center justify-center bg-secondary-bg px-5 text-xs font-bold uppercase text-secondary-text transition-colors hover:bg-chocolate disabled:cursor-wait disabled:opacity-70"
            >
              {isLoadingMore ? "Loading..." : "Load more"}
            </button>
          </div>
        )}
      </div>

      {error && <p className="text-sm font-bold text-crimson">{error}</p>}

      <CreateBudgetModal
        hat={budgetHat}
        isOpen={Boolean(budgetHat)}
        onClose={() => setBudgetHat(null)}
      />
    </section>
  );
};

export default UpdateHats;
