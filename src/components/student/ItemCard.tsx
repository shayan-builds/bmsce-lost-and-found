import React from "react"
import type { Item, ItemStatus } from "../../types"
import StatusBadge from "../common/StatusBadge"
import { CATEGORIES } from "./HeroSection"
import {
  MapPin,
  Clock,
  ClipboardList,
  ArrowRight,
  ImageOff,
} from "lucide-react"

export interface ItemCardProps {
  item: Item
  onViewDetails: (item: Item) => void
}

const rasterImagePath = /\.(?:avif|bmp|gif|jpe?g|png|tiff?|webp)$/i
const rasterDataImage =
  /^data:image\/(?:avif|bmp|gif|jpe?g|png|tiff?|webp)(?:;|,)/i

function isRasterImageSource(src?: string) {
  if (!src) return false
  if (src.startsWith("data:")) return rasterDataImage.test(src)
  const path = src.split(/[?#]/, 1)[0]
  return rasterImagePath.test(path)
}

const statusDotTone: Record<ItemStatus, string> = {
  Lost: "bg-warning",
  Found: "bg-accent",
  "In Vault": "bg-info",
  Claimed: "bg-accent",
  Disposed: "bg-neutral",
  Pending: "bg-warning",
}

export const ItemCard: React.FC<ItemCardProps> = ({ item, onViewDetails }) => {
  const [imageCheck, setImageCheck] = React.useState<{
    src: string
    valid: boolean
  } | null>(null)
  const imageSource = item.image
  const rasterSource = isRasterImageSource(imageSource)
  const imageValid = Boolean(
    imageSource && imageCheck?.src === imageSource && imageCheck.valid,
  )
  const imageRejected = Boolean(
    imageSource && imageCheck?.src === imageSource && !imageCheck.valid,
  )
  const categoryInfo = CATEGORIES.find(
    (category) => category.code === item.categoryCode,
  )
  const categoryLabel = categoryInfo?.label ?? `Cat ${item.categoryCode}`
  const friendlyCategory =
    categoryLabel.split(":").slice(1).join(":").trim() || categoryLabel
  const shortReference = `LF-${item.id.slice(0, 6).toUpperCase()}`

  const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const image = event.currentTarget
    const source = image.getAttribute("src") ?? imageSource
    const valid =
      source === imageSource &&
      image.naturalWidth >= 48 &&
      image.naturalHeight >= 48
    if (source) setImageCheck({ src: source, valid })
  }

  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const source = event.currentTarget.getAttribute("src") ?? imageSource
    if (source) setImageCheck({ src: source, valid: false })
  }

  return (
    <article className="item-card group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-[transform,box-shadow,border-color] duration-200 ease-ui hover:-translate-y-1 hover:border-line-strong hover:shadow-raised active:translate-y-0 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-fg/60 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-page">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-2">
        {rasterSource && !imageRejected && imageSource ? (
          <img
            src={imageSource}
            alt=""
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={`h-full w-full object-cover transition-transform duration-500 ease-ui group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none ${
              imageValid ? "opacity-100" : "absolute inset-0 opacity-0"
            }`}
            loading="lazy"
            decoding="async"
            aria-hidden="true"
          />
        ) : null}
        {!imageValid && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface-2 text-center">
            <ImageOff size={24} className="text-muted" aria-hidden="true" />
            <span className="text-xs text-muted">No photo provided</span>
          </div>
        )}

        <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <span
            aria-label={categoryLabel}
            title={categoryLabel}
            className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-line bg-surface/90 px-2.5 text-xs font-medium text-heading"
          >
            <span
              className="h-1.5 w-1.5 rounded-full bg-accent"
              aria-hidden="true"
            />
            {friendlyCategory}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/90 px-2.5 py-1">
            <span
              className={`h-1.5 w-1.5 rounded-full ${statusDotTone[item.status]}`}
              aria-hidden="true"
            />
            <StatusBadge
              status={item.status}
              className="!border-0 !bg-transparent !px-0 !py-0"
            />
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 text-left">
        <span className="font-mono text-xs text-muted" title={item.id}>
          {shortReference}
        </span>
        <div>
          <h3 className="line-clamp-2 text-base font-semibold text-heading transition-colors group-hover:text-accent-fg">
            {item.title}
          </h3>
          {item.description && (
            <p className="mt-2 line-clamp-2 text-sm text-body">
              {item.description}
            </p>
          )}
        </div>

        <div className="space-y-2 border-t border-line pt-3 text-sm text-body">
          <div className="flex min-w-0 items-center gap-2">
            <MapPin
              size={15}
              className="shrink-0 text-muted"
              aria-hidden="true"
            />
            <span className="truncate">
              {item.location}
              {item.floor ? ` · Floor ${item.floor}` : ""}
            </span>
          </div>
          <div className="flex min-w-0 items-center gap-2 text-sm text-body">
            <Clock
              size={15}
              className="shrink-0 text-muted"
              aria-hidden="true"
            />
            <span className="truncate">{item.date}</span>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <ClipboardList size={14} aria-hidden="true" />
            Campus report
          </span>
          <button
            type="button"
            onClick={() => onViewDetails(item)}
            className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-accent-fg after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-accent-fg/60 focus-visible:ring-offset-2 focus-visible:ring-offset-page"
          >
            View details
            <ArrowRight
              size={15}
              className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  )
}

export default ItemCard
