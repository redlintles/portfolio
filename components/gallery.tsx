import type { Dictionary, Project } from "@/lib/content";
import { translate } from "@/lib/content";
import { mediaUrl, projectMediaUrl } from "@/lib/media";
import { MediaGallery } from "@/components/media-viewer";
import type { ViewerLabels, ViewerMedia } from "@/components/media-viewer";

/**
 * Project gallery for the detail page: screenshots in a fixed-size grid with the caption
 * revealed on hover or keyboard focus, followed by demonstration videos with native controls.
 * Clicking any media opens the full-screen viewer (`components/media-viewer.tsx`).
 * Addresses and captions are resolved here, on the server, before reaching the client.
 */
export function ProjectGallery({ project, copy }: { project: Project; copy: Dictionary }) {
  const hasImages = project.image_links.length > 0;
  const hasVideos = project.video_links.length > 0;
  const name = translate(copy, project.project_name);
  // Images first, then videos: the viewer and its thumbnails follow this order.
  const media: ViewerMedia[] = [
    ...project.image_links.map((image) => ({
      kind: "image" as const,
      src: projectMediaUrl(image.link),
      description: translate(copy, image.description),
    })),
    ...project.video_links.map((video) => ({
      kind: "video" as const,
      src: projectMediaUrl(video.link),
      description: translate(copy, video.description),
    })),
  ];
  const labels: ViewerLabels = {
    images: copy.images,
    video: copy.video,
    newTab: copy.newTab,
    videoFallback: copy.videoFallback,
    viewer: copy.galleryViewer,
    close: copy.galleryClose,
    thumbnails: copy.galleryThumbnails,
    expand: copy.galleryExpand,
    previous: copy.galleryPrevious,
    next: copy.galleryNext,
  };
  return (
    <section className="gallery" aria-labelledby="project-gallery">
      <h2 className="gallery__title" id="project-gallery">
        {copy.gallery}
      </h2>

      {/* Conceptual artwork stands in for screenshots; its label is always visible. */}
      {!hasImages && project.illustration_link && (
        <ul className="gallery__grid">
          <li>
            <figure className="gallery__item">
              <img
                className="gallery__image"
                src={mediaUrl(project.illustration_link)}
                alt={`${name} — ${copy.illustration}`}
              />
              <figcaption className="gallery__caption">{copy.illustration}</figcaption>
            </figure>
          </li>
        </ul>
      )}

      {/* Screenshots and videos share one grid component and the full-screen viewer. */}
      {(hasImages || hasVideos) && <MediaGallery media={media} labels={labels} />}

      {!hasImages && !project.illustration_link && !hasVideos && (
        <p className="gallery__placeholder">{copy.noImages}</p>
      )}
    </section>
  );
}
