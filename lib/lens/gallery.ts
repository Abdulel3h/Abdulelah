import { picture, type Texture } from "@/lib/lens/gl";
import { pictures, type Picture, type PictureId } from "@/lib/lens/pictures";

/**
 * The real pictures the lens holds. A still is fetched when its chapter comes
 * near; its clip only when the chapter is on stage, and it plays only while it
 * can be seen and the page's motion is on. Where a clip cannot play, or the
 * reader saves data, the still stays.
 */

type Hung = {
  shot: Picture;
  still: Texture | null;
  clip: Texture | null;
  video: HTMLVideoElement | null;
  /** The clip stands at a frame that has not been drawn. */
  fresh: boolean;
  /** Goes up whenever the picture changes. */
  stamp: number;
};

export type Look = { texture: Texture; shot: Picture; stamp: number };

const saves = () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

/** `wake` asks for a frame; `arrived` says a still has arrived, so its clip may begin even if the reader is not scrolling. */
export function gallery(gl: WebGL2RenderingContext, wake: () => void, arrived: () => void) {
  const hung: Partial<Record<PictureId, Hung>> = {};
  let gone = false;

  const each = (work: (one: Hung, id: PictureId) => void) => (Object.keys(hung) as PictureId[]).forEach((id) => work(hung[id]!, id));

  /** Fetches the still and decodes it off to one side. */
  function hang(id: PictureId): Hung {
    const kept = hung[id];

    if (kept) return kept;

    const one: Hung = { shot: pictures[id], still: null, clip: null, video: null, fresh: false, stamp: 0 };

    hung[id] = one;
    fetch(one.shot.still)
      .then((answer) => (answer.ok ? answer.blob() : Promise.reject(new Error(`lens: ${answer.status}`))))
      .then((blob) => createImageBitmap(blob))
      .then((bitmap) => {
        if (!gone && !gl.isContextLost()) {
          one.still = picture(gl, bitmap, null, true);
          one.stamp += 1;
          arrived();
          wake();
        }

        bitmap.close();
      })
      // The opening goes on showing the sky.
      .catch(() => undefined);

    return one;
  }

  function roll(one: Hung) {
    if (one.video || !one.shot.clip || saves()) return;

    const video = document.createElement("video");

    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = one.shot.clip;
    one.video = video;

    const next = () => {
      if (gone) return;

      one.fresh = true;
      if (!video.paused) wake();
      if ("requestVideoFrameCallback" in video) video.requestVideoFrameCallback(next);
      else window.setTimeout(next, 42);
    };

    if ("requestVideoFrameCallback" in video) video.requestVideoFrameCallback(next);
    else (video as HTMLVideoElement).addEventListener("playing", next, { once: true });
  }

  return {
    /** Something the reader comes to soon. */
    near(id: PictureId) {
      if (!gone) hang(id);
    },
    /** The one picture on stage, if any, and whether it may move. */
    stage(on: PictureId | null, moves: boolean) {
      if (gone) return;

      if (on) {
        const one = hang(on);

        // The still first: the clip begins on the same frame.
        if (moves && one.still) roll(one);
      }

      each(({ video }, id) => {
        if (!video) return;
        if (id === on && moves) {
          if (video.paused) video.play().catch(() => undefined);
        } else if (!video.paused) video.pause();
      });
    },
    look(id: PictureId): Look | null {
      const one = hang(id);

      if (one.video && one.fresh && one.video.readyState >= 2) {
        one.clip = picture(gl, one.video, one.clip, false);
        one.fresh = false;
        one.stamp += 1;
      }

      const texture = one.clip ?? one.still;

      return texture ? { texture, shot: one.shot, stamp: one.stamp } : null;
    },
    dispose() {
      gone = true;
      each(({ video, still, clip }) => {
        if (video) {
          video.pause();
          video.removeAttribute("src");
          video.load();
        }
        if (gl.isContextLost()) return;
        gl.deleteTexture(still);
        gl.deleteTexture(clip);
      });
    }
  };
}
