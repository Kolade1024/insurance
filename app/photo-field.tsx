"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

const SIZE = 640;

/** Crops to a square and saves a new JPEG, which also removes the location a phone stores in its photos. */
async function square(file: File) {
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
  const side = Math.min(picture.width, picture.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, SIZE, SIZE);
  // Tall photos keep more of the top, where the face usually is.
  context.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 4, side, side, 0, 0, SIZE, SIZE);
  picture.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.86));
  if (!blob) throw new Error("No picture");
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export function PhotoField({ current }: { current: string | null }) {
  const [shown, setShown] = useState(current ? `/agent-photo/${current}` : null);
  const [problem, setProblem] = useState("");
  const pick = useRef<HTMLInputElement>(null);
  const send = useRef<HTMLInputElement>(null);
  const latest = useRef(0);

  useEffect(() => () => void (shown?.startsWith("blob:") && URL.revokeObjectURL(shown)), [shown]);

  async function chosen(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const turn = ++latest.current;
    setProblem("");
    // Stops the form being sent before the new photo is in it.
    input.setCustomValidity("Your photo is still being prepared. Try again in a moment.");
    try {
      const ready = await square(file);
      if (turn !== latest.current) return;
      const files = new DataTransfer();
      files.items.add(ready);
      send.current!.files = files.files;
      setShown(URL.createObjectURL(ready));
    } catch {
      if (turn !== latest.current) return;
      input.value = "";
      setProblem("This photo can't be opened. Choose a JPG or PNG.");
    }
    input.setCustomValidity("");
  }

  function remove() {
    latest.current++;
    pick.current!.value = "";
    pick.current!.setCustomValidity("");
    send.current!.value = "";
    setShown(null);
    setProblem("");
  }

  return (
    <div className="field photo-field">
      <label htmlFor="photo-pick">
        Photo<small> (optional)</small>
      </label>
      {shown && <Image src={shown} alt="The photo clients will see" width={120} height={120} unoptimized />}
      <input ref={pick} id="photo-pick" type="file" accept="image/jpeg,image/png,image/webp" onChange={chosen} aria-describedby="photo-note" />
      <input ref={send} type="file" name="photo" hidden />
      <input type="hidden" name="keepPhoto" value={shown ? "yes" : "no"} />
      <p className="note" id="photo-note" role="status" data-error={Boolean(problem)}>
        {problem || "A clear photo of the face works best. It's cropped to a square."}
      </p>
      {shown && (
        <button type="button" className="btn btn-outline" onClick={remove}>
          Remove photo
        </button>
      )}
    </div>
  );
}
