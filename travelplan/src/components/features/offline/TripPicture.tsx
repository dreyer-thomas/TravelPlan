"use client";

import { useState, type ReactNode } from "react";
import { Box, type BoxProps } from "@mui/material";
import { useOfflineState, type FileSource } from "@/components/features/offline/TripReadProvider";

type TripPictureProps = Omit<BoxProps<"img">, "component" | "src" | "alt" | "onError"> & {
  src: string | null | undefined;
  alt: string;
  /** Shown offline in place of a picture that is not on the device. */
  placeholder: ReactNode;
};

/**
 * Story 17.2. A picture of the trip. Live it is a plain `<img>`. Offline it is the same `<img>` with the stored
 * file, or the placeholder if the file was not saved or the browser has removed it since. Never a broken image.
 */
export default function TripPicture({ src, placeholder, ...image }: TripPictureProps) {
  const { offline, fileSrc } = useOfflineState();
  // With the files it failed for: once those have changed, the picture may be there again.
  const [failed, setFailed] = useState<{ address: string; files: FileSource } | null>(null);
  const address = fileSrc(src);

  if (!offline) return <Box component="img" src={address ?? undefined} {...image} />;
  if (address === null || (failed?.address === address && failed.files === fileSrc)) return placeholder;
  return <Box component="img" src={address} {...image} onError={() => setFailed({ address, files: fileSrc })} />;
}
