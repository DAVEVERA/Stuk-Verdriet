"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import { danielaStory } from "@/lib/stories";

export function DanielaStoryPopout() {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button className="host-story-trigger" type="button" onClick={() => setIsOpen(true)}>
        Daniela&apos;s verhaal
      </button>
      {isOpen ? createPortal(
        <div className="story-popout-layer" role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <button className="story-popout-backdrop" type="button" aria-label="Sluit verhaal" onClick={() => setIsOpen(false)} />
          <article className="story-popout-panel">
            <header className="story-popout-header">
              <div>
                <p className="story-popout-kicker">Over de podcast maker</p>
                <h2 id={titleId}>Daniela</h2>
                <p className="story-popout-deck">Over Tycho, rouw, liefde, lichtpuntjes en het voortzetten van wat hij in beweging bracht.</p>
              </div>
              <button className="story-popout-close" type="button" aria-label="Sluit verhaal" onClick={() => setIsOpen(false)}>
                <X size={20} aria-hidden />
              </button>
            </header>
            <div className="story-popout-body">
              {danielaStory.map((block, index) => {
                if ("heading" in block) {
                  return (
                    <h3 className="story-popout-section-title" key={`${block.heading}-${index}`}>
                      {block.heading}
                    </h3>
                  );
                }

                if (block.type === "quote") {
                  return (
                    <blockquote className="story-popout-quote" key={`${block.text}-${index}`}>
                      {block.text}
                    </blockquote>
                  );
                }

                if (block.type === "visual" && block.image && block.imageAlt) {
                  return (
                    <figure className="story-popout-visual" key={`${block.image}-${index}`}>
                      <Image src={block.image} alt={block.imageAlt} width={1280} height={720} sizes="(max-width: 760px) calc(100vw - 48px), 720px" />
                    </figure>
                  );
                }

                return (
                  <p className={block.type === "intro" || block.type === "note" ? "story-popout-intro" : undefined} key={`${block.text}-${index}`}>
                    {block.text}
                  </p>
                );
              })}
            </div>
          </article>
        </div>,
        document.body
      ) : null}
    </>
  );
}
