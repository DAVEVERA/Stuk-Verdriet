"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import type { StoryBlock } from "@/lib/stories";

export type BoardMemberPopoutProps = {
  triggerLabel: string;
  kicker: string;
  title: string;
  deck: string;
  blocks: StoryBlock[];
};

/**
 * Pop-out met de eigen tekst van een bestuurslid. Gebruikt dezelfde opmaak als de
 * verhalen op de homepage, zodat de site één pop-outpatroon houdt.
 */
export function BoardMemberPopout({ triggerLabel, kicker, title, deck, blocks }: BoardMemberPopoutProps) {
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
        {triggerLabel}
      </button>
      {isOpen
        ? createPortal(
            <div className="story-popout-layer" role="dialog" aria-modal="true" aria-labelledby={titleId}>
              <button
                className="story-popout-backdrop"
                type="button"
                aria-label="Sluit tekst"
                onClick={() => setIsOpen(false)}
              />
              <article className="story-popout-panel">
                <header className="story-popout-header">
                  <div>
                    <p className="story-popout-kicker">{kicker}</p>
                    <h2 id={titleId}>{title}</h2>
                    <p className="story-popout-deck">{deck}</p>
                  </div>
                  <button
                    className="story-popout-close"
                    type="button"
                    aria-label="Sluit tekst"
                    onClick={() => setIsOpen(false)}
                  >
                    <X size={20} aria-hidden />
                  </button>
                </header>
                <div className="story-popout-body">
                  {blocks.map((block, index) => {
                    if (block.heading) {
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
                          <Image
                            src={block.image}
                            alt={block.imageAlt}
                            width={1280}
                            height={720}
                            sizes="(max-width: 760px) calc(100vw - 48px), 720px"
                          />
                        </figure>
                      );
                    }

                    return (
                      <p
                        className={block.type === "intro" || block.type === "note" ? "story-popout-intro" : undefined}
                        key={`${block.text}-${index}`}
                      >
                        {block.text}
                      </p>
                    );
                  })}
                </div>
              </article>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
