"use client";
import { useCallback, useState } from "react";
import SectionContainer from "@/app/[locale]/components/containers/SectionContainer";
import usePagination from "@/app/[locale]/lib/hooks/usePagination";
import HatCard from "../components/HatCard";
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

  return (
    <SectionContainer
      className="rounded-md bg-primary-bg h-full"
      title="Update hats"
      subTitle="Edit existing hats and product media."
      innerLayout="mt-5 flex flex-col gap-3"
      hasMore={hasMore}
      isLoadingMore={isLoadingMore}
      onLoadMore={loadMore}
    >
      {isLoading ? (
        <div className="flex min-h-52 items-center justify-center text-sm font-bold uppercase text-secondary-text">
          Loading hats...
        </div>
      ) : hats.length ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {hats.map((hat) => (
            <HatCard
              key={hat.id}
              hat={hat}
              editHref={`/admin-dashboard/create-hats?hatId=${hat.id}`}
              onBudgetClick={setBudgetHat}
            />
          ))}
        </div>
      ) : (
        <div className="flex min-h-52 items-center justify-center border border-chino text-sm font-bold uppercase text-secondary-text">
          No hats found.
        </div>
      )}

      {error && <p className="text-sm font-bold text-crimson">{error}</p>}

      <CreateBudgetModal
        hat={budgetHat}
        isOpen={Boolean(budgetHat)}
        onClose={() => setBudgetHat(null)}
      />
    </SectionContainer>
  );
};

export default UpdateHats;
