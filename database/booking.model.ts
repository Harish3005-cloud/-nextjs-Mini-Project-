import mongoose, { type Model, Schema, Types } from "mongoose"
import { Event } from "./event.model"

export type Booking = {
  eventId: Types.ObjectId
  email: string
}

export type BookingDoc = mongoose.HydratedDocument<Booking>

const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

const BookingSchema = new Schema<Booking>(
  {
    // Indexed for common lookups (e.g., all bookings for an event).
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"] as const,
      trim: true,
      lowercase: true,
      validate: {
        validator: (v: unknown) => typeof v === "string" && isValidEmail(v),
        message: "Invalid email",
      },
    },
  },
  {
    timestamps: true,
    strict: "throw",
  }
)

BookingSchema.pre("save", async function (this: BookingDoc) {
  // Ensure the referenced Event exists before persisting a booking.
  if (this.isNew || this.isModified("eventId")) {
    const exists = await Event.exists({ _id: this.eventId })
    if (!exists) throw new Error("Event does not exist")
  }
})

export const Booking: Model<Booking> =
  (mongoose.models.Booking as Model<Booking> | undefined) ??
  mongoose.model<Booking>("Booking", BookingSchema)
