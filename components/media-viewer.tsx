"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { FiChevronLeft, FiChevronRight, FiMaximize2, FiPlay, FiX } from "react-icons/fi";
import { ExternalLink } from "@/components/external-link";

/** One screenshot or video, with its address already resolved and caption translated. */
export type ViewerMedia = {
  kind: "image" | "video";
  src: string;
  description: string;
};

/** Localized texts used by the gallery grid and the full-screen viewer. */
export type ViewerLabels = {
  images: string;
  video: string;
  newTab: string;
  videoFallback: string;
  viewer: string;
  close: string;
  thumbnails: string;
  expand: string;
  previous: string;
  next: string;
};

/**
 * Starting frame for video thumbnails. Without a time fragment some browsers (Safari)
 * leave a paused video blank instead of drawing its first frame.
 */
function posterFrame(src: string): string {
  return src.includes("#") ? src : `${src}#t=0.1`;
}

/**
 * Gallery grid plus a full-screen viewer. Clicking a screenshot (or the expand button of a
 * video) opens a modal `<dialog>` with the selected media enlarged, a dark backdrop, a close
 * button in the top-left corner, side arrows and a row of thumbnails for every image and video.
 * The viewer never advances on its own: media changes through the thumbnails, the side arrows
 * or the keyboard's left and right arrow keys, wrapping around at both ends.
 *
 * The native `<dialog>` provides the focus trap, the Esc key and focus restoration on close.
 */
export function MediaGallery({ media, labels }: { media: ViewerMedia[]; labels: ViewerLabels }) {
  /** Index of the media shown in the viewer, or `null` while the viewer is closed. */
  const [active, setActive] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const thumbnailsRef = useRef<HTMLUListElement>(null);

  const images = media.filter((item) => item.kind === "image");
  const videos = media.filter((item) => item.kind === "video");

  // Open the dialog as a modal the first time a media item is selected.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && active !== null && !dialog.open) dialog.showModal();
  }, [active]);

  // Keep the selected thumbnail visible when the row is wider than the screen.
  useEffect(() => {
    if (active === null || !thumbnailsRef.current) return;
    const current = thumbnailsRef.current.children[active];
    current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  /** Close through the dialog so the Esc key and the button share the `close` handler. */
  function closeViewer() {
    dialogRef.current?.close();
  }

  /** Move `step` positions (-1 or 1), wrapping from the last item to the first and back. */
  function moveBy(step: number) {
    setActive((index) => (index === null ? null : (index + step + media.length) % media.length));
  }

  /**
   * Left and right arrow keys switch media while the viewer is open. A focused video keeps
   * the arrows for seeking, as the native player expects.
   */
  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.target instanceof HTMLVideoElement) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveBy(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveBy(1);
    }
  }

  const current = active === null ? null : media[active];

  return (
    <>
      {images.length > 0 && (
        <>
          <h3 className="gallery__subtitle">{labels.images}</h3>
          <ul className="gallery__grid">
            {images.map((image, index) => (
              <li key={`${index}-${image.src.slice(0, 30)}`}>
                {/* Images come first in `media`, so the grid index is also the viewer index. */}
                <button
                  className="gallery__item gallery__trigger"
                  type="button"
                  onClick={() => setActive(index)}
                >
                  <img
                    className="gallery__image"
                    src={image.src}
                    alt={image.description}
                    loading="lazy"
                  />
                  {/* The alt text already announces the description to screen readers. */}
                  <span className="gallery__caption gallery__caption--reveal" aria-hidden="true">
                    {image.description}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {videos.length > 0 && (
        <>
          <h3 className="gallery__subtitle">{labels.video}</h3>
          <ul className="gallery__grid gallery__grid--videos">
            {videos.map((video, index) => (
              <li key={`${index}-${video.src}`}>
                <figure className="gallery__video">
                  <video className="gallery__player" src={video.src} controls preload="metadata">
                    {/* Shown only by browsers that cannot play the file. */}
                    <ExternalLink href={video.src} newTabLabel={labels.newTab}>
                      {labels.videoFallback}
                    </ExternalLink>
                  </video>
                  <figcaption className="gallery__video-caption">
                    <span>{video.description}</span>
                    <button
                      className="gallery__expand"
                      type="button"
                      onClick={() => setActive(images.length + index)}
                    >
                      <FiMaximize2 aria-hidden="true" />
                      {labels.expand}
                    </button>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </>
      )}

      <dialog
        className="lightbox"
        ref={dialogRef}
        aria-label={labels.viewer}
        onClose={() => setActive(null)}
        onKeyDown={handleKeyDown}
      >
        {current !== null && active !== null && (
          <>
            <button
              className="lightbox__close"
              type="button"
              aria-label={labels.close}
              onClick={closeViewer}
            >
              <FiX aria-hidden="true" />
            </button>
            <p className="lightbox__counter">
              {active + 1} / {media.length}
            </p>

            {/* Clicking the dark area around the media also closes the viewer. */}
            <figure
              className="lightbox__stage"
              onClick={(event) => {
                if (event.target === event.currentTarget) closeViewer();
              }}
            >
              {current.kind === "image" ? (
                <img className="lightbox__media" src={current.src} alt={current.description} />
              ) : (
                // The key remounts the player, so switching media stops the previous video.
                <video
                  key={`${active}-${current.src}`}
                  className="lightbox__media"
                  src={current.src}
                  controls
                  preload="metadata"
                >
                  <ExternalLink href={current.src} newTabLabel={labels.newTab}>
                    {labels.videoFallback}
                  </ExternalLink>
                </video>
              )}
              <figcaption className="lightbox__caption">{current.description}</figcaption>

              {/* Side arrows appear only when there is something to switch to. */}
              {media.length > 1 && (
                <>
                  <button
                    className="lightbox__arrow lightbox__arrow--previous"
                    type="button"
                    aria-label={labels.previous}
                    onClick={() => moveBy(-1)}
                  >
                    <FiChevronLeft aria-hidden="true" />
                  </button>
                  <button
                    className="lightbox__arrow lightbox__arrow--next"
                    type="button"
                    aria-label={labels.next}
                    onClick={() => moveBy(1)}
                  >
                    <FiChevronRight aria-hidden="true" />
                  </button>
                </>
              )}
            </figure>

            <ul className="lightbox__thumbnails" ref={thumbnailsRef} aria-label={labels.thumbnails}>
              {media.map((item, index) => {
                const selected = index === active;
                return (
                  <li key={`${index}-${item.src.slice(0, 30)}`}>
                    <button
                      className={
                        selected
                          ? "lightbox__thumbnail lightbox__thumbnail--active"
                          : "lightbox__thumbnail"
                      }
                      type="button"
                      aria-label={item.description}
                      aria-current={selected ? "true" : undefined}
                      onClick={() => setActive(index)}
                    >
                      {item.kind === "image" ? (
                        <img className="lightbox__thumbnail-media" src={item.src} alt="" />
                      ) : (
                        <>
                          <video
                            className="lightbox__thumbnail-media"
                            src={posterFrame(item.src)}
                            preload="metadata"
                            muted
                            playsInline
                            tabIndex={-1}
                            aria-hidden="true"
                          />
                          <span className="lightbox__thumbnail-icon" aria-hidden="true">
                            <FiPlay />
                          </span>
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </dialog>
    </>
  );
}
