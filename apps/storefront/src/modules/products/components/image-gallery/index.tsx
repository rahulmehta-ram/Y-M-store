import { HttpTypes } from "@medusajs/types"
import { Container } from "@modules/common/components/ui"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import Image from "next/image"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
}

const ImageGallery = ({ images }: ImageGalleryProps) => {
  if (!images.length) {
    return (
      <Container className="relative aspect-[4/5] w-full overflow-hidden bg-ym-surface border border-ym-border rounded-none shadow-none flex items-center justify-center">
        <PlaceholderImage size={32} />
      </Container>
    )
  }

  return (
    <div className="flex items-start relative w-full">
      <div className="grid grid-cols-1 gap-4 w-full">
        {images.map((image, index) => {
          return (
            <Container
              key={image.id}
              className="relative aspect-[4/5] w-full overflow-hidden bg-ym-surface border border-ym-border/70 rounded-none shadow-none"
              id={image.id}
            >
              {!!image.url && (
                <Image
                  src={image.url}
                  priority={index <= 2 ? true : false}
                  className="absolute inset-0 object-cover object-center"
                  alt={`Product image ${index + 1}`}
                  fill
                  sizes="(max-width: 576px) 360px, (max-width: 992px) 600px, 800px"
                />
              )}
            </Container>
          )
        })}
      </div>
    </div>
  )
}

export default ImageGallery
