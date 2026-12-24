"use client"
import { Card } from "@/components/ui/card"
import type { WardrobeItem } from "@/lib/definitions"

export default function ClothingGridCard({
  item,
  onClick,
}: {
  item: WardrobeItem
  onClick: () => void
}) {
  return (
    <Card
      className="relative cursor-pointer p-2 has-focus-visible:ring-2 has-focus-visible:ring-ring"
      onClick={onClick}
    >
      <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
        {item.thumbUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- presigned S3 URL, small thumbnail
          <img
            src={item.thumbUrl}
            alt={item.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
            No image
          </div>
        )}
      </div>
      <h3>
        <button
          type="button"
          aria-haspopup="dialog"
          className="text-left outline-none after:absolute after:inset-0"
        >
          {item.name}
        </button>
      </h3>
      <p>Category: {item.category?.name || "None"}</p>
      <p>
        Season:{" "}
        {item.season
          ? item.season.charAt(0).toUpperCase() + item.season.slice(1)
          : "None"}
      </p>
      {item.colours &&
        item.colours.length > 0 &&
        (item.colours.length == 1 ? (
          <p>Colour: {item.colours[0]}</p>
        ) : (
          <p>Colours: {item.colours.join(", ")}</p>
        ))}
    </Card>
  )
}