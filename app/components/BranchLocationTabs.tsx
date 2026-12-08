"use client";

import { useId, useState, type KeyboardEvent } from "react";

export type BranchLocation = {
  id: number;
  name: string;
  address: string;
  embedUrl: string;
  directionsUrl: string;
};

export function BranchLocationTabs({
  branches,
  initialBranchId,
  frameClassName,
}: {
  branches: BranchLocation[];
  initialBranchId?: number | null;
  frameClassName: string;
}) {
  const [activeBranchId, setActiveBranchId] = useState(
    () => branches.find((branch) => branch.id === initialBranchId)?.id ?? branches[0]?.id,
  );
  const tabListId = useId();
  const activeIndex = branches.findIndex((branch) => branch.id === activeBranchId);
  const activeBranch = branches[activeIndex] || branches[0];

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % branches.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + branches.length) % branches.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = branches.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    setActiveBranchId(branches[nextIndex].id);
    document.getElementById(`${tabListId}-tab-${branches[nextIndex].id}`)?.focus();
  }

  if (!activeBranch) return null;

  return (
    <div className="branch-location-tabs">
      {branches.length ? (
        <div className="branch-location-tab-list" role="tablist" aria-label="Branch locations">
          {branches.map((branch, index) => {
            const selected = branch.id === activeBranch.id;
            return (
              <button
                aria-controls={`${tabListId}-panel`}
                aria-selected={selected}
                className="branch-location-tab"
                id={`${tabListId}-tab-${branch.id}`}
                key={branch.id}
                onClick={() => setActiveBranchId(branch.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                role="tab"
                tabIndex={selected ? 0 : -1}
                type="button"
              >
                {branch.name}
              </button>
            );
          })}
        </div>
      ) : null}
      <section
        aria-labelledby={`${tabListId}-tab-${activeBranch.id}`}
        className="branch-location-panel"
        id={`${tabListId}-panel`}
        role="tabpanel"
        tabIndex={0}
      >
        <div className={frameClassName}>
          <iframe
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            src={activeBranch.embedUrl}
            title={`${activeBranch.name} location on Google Maps`}
          />
        </div>
        <div className="branch-location-details">
          <div>
            <h3>{activeBranch.name}</h3>
            {activeBranch.address ? <p>{activeBranch.address}</p> : null}
          </div>
          <a className="reference-button" href={activeBranch.directionsUrl} target="_blank" rel="noreferrer">
            Get directions
          </a>
        </div>
      </section>
    </div>
  );
}
