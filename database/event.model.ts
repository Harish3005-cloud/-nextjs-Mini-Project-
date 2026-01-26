import mongoose, { type Model, Schema, type SchemaTypeOptions } from "mongoose"

export type EventMode = "online" | "offline" | "hybrid" | (string & {})

export type Event = {
  title: string
  slug: string
  description: string
  overview: string
  image: string
  venue: string
  location: string
  date: string
  time: string
  mode: EventMode
  audience: string
  agenda: string[]
  organizer: string
  tags: string[]
}

export type EventDoc = mongoose.HydratedDocument<Event>

const isNonEmptyString = (value: unknown): boolean =>
  typeof value === "string" && value.trim().length > 0

const normalizeDateToISO = (value: string): string => {
  // Normalize to ISO calendar date (YYYY-MM-DD) for consistent storage.
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) throw new Error("Invalid date")
  return d.toISOString().slice(0, 10)
}

const normalizeTime = (value: string): string => {
  // Store time as 24h HH:mm.
  const v = value.trim()
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(v)
  if (!match) throw new Error("Invalid time. Expected HH:mm")
  return `${match[1]}:${match[2]}`
}

const slugify = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")

const requiredString = (label: string): SchemaTypeOptions<string> => ({
  type: String,
  required: [true, `${label} is required`],
  trim: true,
  validate: {
    // Required validators don't reject whitespace-only strings.
    validator: (v: string) => v.trim().length > 0,
    message: `${label} cannot be empty`,
  },
})

const EventSchema = new Schema<Event>(
  {
    title: requiredString("Title"),

    // Slug is derived from title and indexed uniquely for stable URLs.
    // Default avoids failing `required` validation before the pre-save hook runs.
    slug: {
      type: String,
      required: true,
      default: "",
      trim: true,
      index: true,
      unique: true,
    },

    description: requiredString("Description"),
    overview: requiredString("Overview"),
    image: requiredString("Image"),
    venue: requiredString("Venue"),
    location: requiredString("Location"),
    date: requiredString("Date"),
    time: requiredString("Time"),
    mode: requiredString("Mode"),
    audience: requiredString("Audience"),

    agenda: {
      type: [String],
      required: [true, "Agenda is required"] as const,
      validate: {
        validator: (v: unknown) =>
          Array.isArray(v) && v.length > 0 && v.every(isNonEmptyString),
        message: "Agenda must be a non-empty array of non-empty strings",
      },
    },

    organizer: requiredString("Organizer"),

    tags: {
      type: [String],
      required: [true, "Tags are required"] as const,
      validate: {
        validator: (v: unknown) =>
          Array.isArray(v) && v.length > 0 && v.every(isNonEmptyString),
        message: "Tags must be a non-empty array of non-empty strings",
      },
    },
  },
  {
    timestamps: true,
    strict: "throw",
  }
)

EventSchema.index({ slug: 1 }, { unique: true })

EventSchema.pre("save", function (this: EventDoc) {
  // Only regenerate slug when the title changes.
  if (this.isModified("title")) {
    this.slug = slugify(this.title)
  }

  // Normalize and validate date/time on every save for consistency.
  this.date = normalizeDateToISO(this.date)
  this.time = normalizeTime(this.time)
})

export const Event: Model<Event> =
  (mongoose.models.Event as Model<Event> | undefined) ??
  mongoose.model<Event>("Event", EventSchema)
