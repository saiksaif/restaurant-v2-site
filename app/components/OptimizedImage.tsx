import Image, { type ImageProps } from "next/image";
import { BLUE_BLUR_DATA_URL, DUMMY_BLUE_IMAGE } from "../lib/images";

type OptimizedImageProps = Omit<ImageProps, "src" | "placeholder" | "blurDataURL"> & {
  src?: string | null;
};

export function OptimizedImage({ src, alt, ...props }: OptimizedImageProps) {
  return (
    <Image
      {...props}
      alt={alt}
      src={src || DUMMY_BLUE_IMAGE}
      placeholder="blur"
      blurDataURL={BLUE_BLUR_DATA_URL}
    />
  );
}
