import { model, models, Schema, type InferSchemaType, Types } from "mongoose";

const chatMessageSchema = new Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true
    },
    timestamp: {
      type: Date,
      required: true
    }
  },
  {
    _id: false
  }
);

const chatTabSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
      maxlength: 64
    },
    messages: {
      type: [chatMessageSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

chatTabSchema.index({ userId: 1, updatedAt: -1 });

export type ChatTabDocument = InferSchemaType<typeof chatTabSchema> & {
  _id: Types.ObjectId;
};

export const ChatTab = models.ChatTab || model("ChatTab", chatTabSchema);
