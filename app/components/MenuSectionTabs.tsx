"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type MenuSection = {
  id: string;
  label: string;
  children?: { id: string; label: string }[];
};

type MenuSectionTabsProps = {
  sections: MenuSection[];
};

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24">
      <path
        d={direction === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.4"
      />
    </svg>
  );
}

function ScrollButton({ direction, visible, onClick }: { direction: "left" | "right"; visible: boolean; onClick: () => void }) {
  if (!visible) return null;
  const sideClass = direction === "left" ? "left-0" : "right-0";
  const fadeClass = direction === "left"
    ? "left-0 bg-gradient-to-r from-[#fbfaf7] via-[#fbfaf7]/95 to-transparent"
    : "right-0 bg-gradient-to-l from-[#fbfaf7] via-[#fbfaf7]/95 to-transparent";

  return (
    <>
      <span aria-hidden="true" className={`pointer-events-none absolute inset-y-0 z-10 w-12 ${fadeClass}`} />
      <button
        aria-label={direction === "left" ? "Scroll categories left" : "Scroll categories right"}
        className={`absolute ${sideClass} top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-stone-200 bg-white text-stone-800 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-800 focus:outline-none focus:ring-2 focus:ring-red-200`}
        type="button"
        onClick={onClick}
      >
        <ChevronIcon direction={direction} />
      </button>
    </>
  );
}

function ScrollChipRow({
  sections,
  activeId,
  onSelect,
  variant = "category",
}: {
  sections: { id: string; label: string }[];
  activeId?: string;
  onSelect: (id: string) => void;
  variant?: "category" | "subcategory";
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef(new Map<string, HTMLAnchorElement>());
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const node = scrollRef.current;
    if (!node) return;
    const maxScrollLeft = Math.max(0, node.scrollWidth - node.clientWidth);
    setCanScrollLeft(node.scrollLeft > 2);
    setCanScrollRight(node.scrollLeft < maxScrollLeft - 2);
  }, []);

  function slide(direction: "left" | "right") {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollBy({
      left: (direction === "right" ? 1 : -1) * Math.max(180, Math.floor(node.clientWidth * 0.72)),
      behavior: "smooth",
    });
  }

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    let frame = requestAnimationFrame(updateScrollState);
    const resizeObserver = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateScrollState);
    });
    resizeObserver.observe(node);
    node.addEventListener("scroll", updateScrollState, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      node.removeEventListener("scroll", updateScrollState);
    };
  }, [sections, updateScrollState]);

  useEffect(() => {
    if (!activeId) return;
    const node = scrollRef.current;
    const activeChip = chipRefs.current.get(activeId);
    if (!node || !activeChip) return;
    const nodeRect = node.getBoundingClientRect();
    const chipRect = activeChip.getBoundingClientRect();
    const leftOverflow = chipRect.left < nodeRect.left + 36;
    const rightOverflow = chipRect.right > nodeRect.right - 36;
    if (!leftOverflow && !rightOverflow) return;

    const targetLeft = activeChip.offsetLeft - Math.max(0, Math.floor((node.clientWidth - activeChip.offsetWidth) / 2));
    node.scrollTo({ left: targetLeft, behavior: "smooth" });
    window.setTimeout(updateScrollState, 260);
  }, [activeId, sections, updateScrollState]);

  if (!sections.length) return null;

  const linkClass = variant === "subcategory"
    ? "px-2.5 py-2 text-xs text-stone-600 hover:text-red-800"
    : "px-3 py-3 text-sm text-stone-700 hover:text-red-800 sm:px-4";
  const activeLinkClass = variant === "subcategory" ? "text-red-800" : "text-stone-950";
  const underlineClass = variant === "subcategory" ? "h-0.5 bg-amber-400" : "h-1 bg-red-700";

  return (
    <div className="relative min-w-0 overflow-hidden">
      <ScrollButton direction="left" visible={canScrollLeft} onClick={() => slide("left")} />
      <ScrollButton direction="right" visible={canScrollRight} onClick={() => slide("right")} />
      <div
        className="flex min-w-0 gap-1 overflow-x-auto scroll-smooth pl-2 pr-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        ref={scrollRef}
      >
        {sections.map((section) => (
          <a
            aria-current={activeId === section.id ? "true" : undefined}
            className={`relative shrink-0 whitespace-nowrap font-black transition ${linkClass} ${activeId === section.id ? activeLinkClass : ""}`}
            href={`#${section.id}`}
            key={section.id}
            onClick={() => onSelect(section.id)}
            ref={(element) => {
              if (element) chipRefs.current.set(section.id, element);
              else chipRefs.current.delete(section.id);
            }}
          >
            {section.label}
            <span
              aria-hidden="true"
              className={`absolute inset-x-2 bottom-0 rounded-full ${underlineClass} transition-transform duration-200 ${
                activeId === section.id ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </a>
        ))}
      </div>
    </div>
  );
}

export function MenuSectionTabs({ sections }: MenuSectionTabsProps) {
  const [activeId, setActiveId] = useState(sections[0]?.id || "");
  const childToParent = useMemo(() => {
    const map = new Map<string, string>();
    sections.forEach((section) => section.children?.forEach((child) => map.set(child.id, section.id)));
    return map;
  }, [sections]);
  const activeParentId = childToParent.get(activeId) || activeId;
  const activeChildren = useMemo(() => sections.find((section) => section.id === activeParentId)?.children || [], [activeParentId, sections]);
  const hasActiveChildren = activeChildren.length > 0;

  useEffect(() => {
    const ids = sections.flatMap((section) => [section.id, ...(section.children || []).map((child) => child.id)]);
    const nodes = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!nodes.length) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))[0];
      if (visible?.target.id) setActiveId(visible.target.id);
    }, { rootMargin: "-42% 0px -48% 0px", threshold: 0.01 });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav className="sticky top-25 z-30 -mx-4 mb-8 border-y border-red-900/10 bg-[#fbfaf7]/96 px-0 pt-1 shadow-sm backdrop-blur sm:-mx-6 lg:top-[110px] lg:py-2 lg:shadow-none">
      <div className="relative mx-auto grid max-w-7xl min-w-0 gap-1">
        <ScrollChipRow sections={sections} activeId={activeParentId} onSelect={setActiveId} />
        <div className={`min-w-0 overflow-hidden border-t border-red-900/10 transition-[max-height,opacity] duration-200 ease-out motion-reduce:transition-none ${hasActiveChildren ? "max-h-14 opacity-100" : "max-h-0 opacity-0"}`}>
          <div className="min-w-0">
            <ScrollChipRow sections={activeChildren} activeId={activeId} onSelect={setActiveId} variant="subcategory" />
          </div>
        </div>
      </div>
    </nav>
  );
}
